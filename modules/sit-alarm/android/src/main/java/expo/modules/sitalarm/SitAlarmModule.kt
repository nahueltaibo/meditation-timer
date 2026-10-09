package expo.modules.sitalarm

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class BellRecord : Record {
  @Field val at: Double = 0.0
  @Field val sound: String? = null
  @Field val end: Boolean = false
}

class SitAlarmModule : Module() {
  private val ctx: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  // Everything runs on the main queue so it can't race BellReceiver over the schedule.
  override fun definition() = ModuleDefinition {
    Name("SitAlarm")

    AsyncFunction("schedule") { bells: List<BellRecord> ->
      Notifications.ensureChannels(ctx)
      Schedule.arm(ctx, bells.map { Bell(it.at.toLong(), it.sound, it.end) })
      SitService.start(ctx)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("cancel") {
      Schedule.disarm(ctx)
      SitService.stopIfIdle(ctx)
    }.runOnQueue(Queues.MAIN)

    // The sit reached its end in JS. Ring the end bell now unless its alarm already did.
    AsyncFunction("finish") {
      val end = Schedule.load(ctx).firstOrNull { it.end }
      if (end != null && Schedule.take(ctx, end)) BellReceiver.ring(ctx, end)
      Schedule.disarm(ctx)
      SitService.stopIfIdle(ctx)
    }.runOnQueue(Queues.MAIN)

    // Same player and media stream as a sit, so the volume keys set the real bell level.
    AsyncFunction("preview") { sound: String ->
      BellPlayer.play(ctx, sound) {}
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("stopPreview") {
      BellPlayer.stop()
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("getStatus") {
      val power = ctx.getSystemService(Context.POWER_SERVICE) as PowerManager
      val activity = ctx.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val audio = ctx.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      Notifications.ensureChannels(ctx)
      mapOf(
        "notifications" to Notifications.enabled(ctx),
        "exactAlarms" to Schedule.canExact(ctx),
        "batteryOptimized" to !power.isIgnoringBatteryOptimizations(ctx.packageName),
        "batteryRestricted" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && activity.isBackgroundRestricted),
        "mediaVolume" to audio.getStreamVolume(AudioManager.STREAM_MUSIC),
        "manufacturer" to Build.MANUFACTURER.lowercase(),
      )
    }

    Function("openSettings") { kind: String ->
      val pkg = Uri.fromParts("package", ctx.packageName, null)
      val intent = when {
        kind == "exactAlarms" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
          Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, pkg)
        kind == "notifications" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O ->
          Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, ctx.packageName)
        kind == "mediaVolume" -> Intent(Settings.ACTION_SOUND_SETTINGS)
        // Battery usage lives on the app's info screen from Android 12.
        else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkg)
      }
      ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
  }
}
