package expo.modules.sitalarm

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder

// Keeps the process in the foreground for the whole sit, so OEM battery managers don't freeze or kill it.
class SitService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    Notifications.ensureChannels(this)
    val n = Notifications.ongoing(this, Schedule.endAt(this))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(Notifications.ONGOING_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(Notifications.ONGOING_ID, n)
    }
    // The alarms survive a kill on their own; restarting would show a countdown nobody asked for.
    return START_NOT_STICKY
  }

  companion object {
    fun start(ctx: Context) {
      val intent = Intent(ctx, SitService::class.java)
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(intent) else ctx.startService(intent)
      } catch (e: Exception) {
        // Android 12+ can refuse a background start. The alarms still ring without the service.
      }
    }

    fun stopIfIdle(ctx: Context) {
      if (Schedule.load(ctx).isEmpty() && !BellPlayer.playing) ctx.stopService(Intent(ctx, SitService::class.java))
    }
  }
}
