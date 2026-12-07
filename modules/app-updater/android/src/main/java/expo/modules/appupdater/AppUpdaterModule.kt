package expo.modules.appupdater

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import androidx.core.content.pm.PackageInfoCompat
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

private const val ACTION_INSTALL_STATUS = "expo.modules.appupdater.INSTALL_STATUS"

class AppUpdaterModule : Module() {
  private val ctx: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("AppUpdater")

    Events("downloadProgress", "installStatus")

    Function("getInfo") {
      val info = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
      mapOf(
        "versionCode" to PackageInfoCompat.getLongVersionCode(info).toDouble(),
        "versionName" to (info.versionName ?: ""),
        "canInstall" to canInstall(),
      )
    }

    Function("openInstallSettings") {
      val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${ctx.packageName}"))
      ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    // Runs on the module's background queue.
    AsyncFunction("download") { url: String, fileName: String ->
      download(url, fileName).absolutePath
    }

    AsyncFunction("install") { path: String ->
      install(File(path))
    }

    OnDestroy {
      receiver?.let { runCatching { ctx.unregisterReceiver(it) } }
      receiver = null
    }
  }

  private fun canInstall() = ctx.packageManager.canRequestPackageInstalls()

  private fun download(url: String, fileName: String): File {
    val dir = File(ctx.cacheDir, "updates").apply { mkdirs() }
    val safeName = fileName.replace(Regex("[^A-Za-z0-9._-]"), "_")
    val target = File(dir, safeName)
    // Keep only this release's file, so a retry after a failed install skips the download.
    dir.listFiles()?.filter { it.name != safeName && it.name != "$safeName.part" }?.forEach { it.delete() }
    if (target.length() > 0) return target

    val part = File(dir, "$safeName.part")
    val conn = (URL(url).openConnection() as HttpURLConnection).apply {
      instanceFollowRedirects = true
      connectTimeout = 15_000
      readTimeout = 30_000
      setRequestProperty("User-Agent", "${ctx.packageName}-updater")
      setRequestProperty("Accept", "application/octet-stream")
    }
    try {
      if (conn.responseCode !in 200..299) throw UpdateException("Download failed: HTTP ${conn.responseCode}")
      val total = conn.contentLengthLong
      var received = 0L
      var lastSent = 0L
      conn.inputStream.use { input ->
        part.outputStream().use { output ->
          val buf = ByteArray(64 * 1024)
          while (true) {
            val n = input.read(buf)
            if (n < 0) break
            output.write(buf, 0, n)
            received += n
            val now = System.currentTimeMillis()
            if (now - lastSent > 250) {
              lastSent = now
              sendEvent("downloadProgress", mapOf("received" to received.toDouble(), "total" to total.toDouble()))
            }
          }
        }
      }
      if (total > 0 && received != total) throw UpdateException("Download incomplete: $received of $total bytes")
      sendEvent("downloadProgress", mapOf("received" to received.toDouble(), "total" to received.toDouble()))
      if (!part.renameTo(target)) throw UpdateException("Could not save the update")
      return target
    } catch (e: Exception) {
      part.delete()
      throw if (e is CodedException) e else UpdateException(e.message ?: "Download failed", e)
    } finally {
      conn.disconnect()
    }
  }

  private fun install(apk: File) {
    if (!apk.isFile) throw UpdateException("The downloaded update is missing")
    if (!canInstall()) throw UpdateException("Installing updates is not allowed for this app")
    ensureReceiver()

    val installer = ctx.packageManager.packageInstaller
    val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
      setAppPackageName(ctx.packageName)
      setSize(apk.length())
      // Android 12+ skips the confirm dialog once this app installed the current version itself.
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
      }
    }
    val sessionId = installer.createSession(params)
    try {
      installer.openSession(sessionId).use { session ->
        session.openWrite("base.apk", 0, apk.length()).use { out ->
          apk.inputStream().use { it.copyTo(out) }
          session.fsync(out)
        }
        val intent = Intent(ACTION_INSTALL_STATUS).setPackage(ctx.packageName)
        // Mutable so PackageInstaller can add the status extras.
        val flags = PendingIntent.FLAG_UPDATE_CURRENT or
          (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0)
        val pending = PendingIntent.getBroadcast(ctx, sessionId, intent, flags)
        session.commit(pending.intentSender)
      }
    } catch (e: Exception) {
      runCatching { installer.abandonSession(sessionId) }
      throw UpdateException(e.message ?: "Install failed", e)
    }
  }

  private fun ensureReceiver() {
    if (receiver != null) return
    val r = object : BroadcastReceiver() {
      override fun onReceive(context: Context, intent: Intent) {
        val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        val message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)
        when (status) {
          PackageInstaller.STATUS_PENDING_USER_ACTION -> {
            IntentCompat.getParcelableExtra(intent, Intent.EXTRA_INTENT, Intent::class.java)?.let { confirm ->
              val activity = appContext.currentActivity
              if (activity != null) activity.startActivity(confirm)
              else context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            emit("pendingUserAction", message)
          }
          PackageInstaller.STATUS_SUCCESS -> emit("success", message)
          else -> emit("failure", message ?: "Install failed ($status)")
        }
      }
    }
    ContextCompat.registerReceiver(ctx, r, IntentFilter(ACTION_INSTALL_STATUS), ContextCompat.RECEIVER_NOT_EXPORTED)
    receiver = r
  }

  private fun emit(status: String, message: String?) {
    sendEvent("installStatus", mapOf("status" to status, "message" to message))
  }
}

private class UpdateException(message: String, cause: Throwable? = null) : CodedException("ERR_APP_UPDATE", message, cause)
