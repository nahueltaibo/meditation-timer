package expo.modules.sitalarm

import android.app.ActivityManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Build

object Notifications {
  private const val ONGOING_CHANNEL = "sit-ongoing"
  private const val DONE_CHANNEL = "sit-done"
  const val ONGOING_ID = 7301
  private const val DONE_ID = 7302

  fun ensureChannels(ctx: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    // Both channels stay silent: BellPlayer rings the bells on the alarm stream.
    val ongoing = NotificationChannel(ONGOING_CHANNEL, "Sit in progress", NotificationManager.IMPORTANCE_LOW).apply {
      setSound(null, null)
      setShowBadge(false)
    }
    val done = NotificationChannel(DONE_CHANNEL, "Sit complete", NotificationManager.IMPORTANCE_HIGH).apply {
      setSound(null, null)
      enableVibration(true)
    }
    manager(ctx).createNotificationChannels(listOf(ongoing, done))
  }

  fun enabled(ctx: Context): Boolean {
    val nm = manager(ctx)
    if (!nm.areNotificationsEnabled()) return false
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return true
    return listOf(ONGOING_CHANNEL, DONE_CHANNEL).all { (nm.getNotificationChannel(it)?.importance ?: 1) != NotificationManager.IMPORTANCE_NONE }
  }

  // The chronometer counts down natively, so the notification stays right while JS is suspended.
  fun ongoing(ctx: Context, endAt: Long?): Notification {
    val b = builder(ctx, ONGOING_CHANNEL)
      .setSmallIcon(R.drawable.ic_sit)
      .setContentTitle("Meditating")
      .setContentIntent(openApp(ctx))
      .setOngoing(true)
      .setShowWhen(false)
    if (endAt != null && endAt > System.currentTimeMillis()) {
      b.setWhen(endAt).setShowWhen(true).setUsesChronometer(true).setChronometerCountDown(true)
    } else {
      b.setContentText("Your sit is complete.")
    }
    return b.build()
  }

  // In the foreground the app shows its Complete screen instead.
  fun done(ctx: Context) {
    if (inForeground()) return
    val n = builder(ctx, DONE_CHANNEL)
      .setSmallIcon(R.drawable.ic_sit)
      .setContentTitle("Well done.")
      .setContentText("Your sit is complete.")
      .setContentIntent(openApp(ctx))
      .setAutoCancel(true)
      .setCategory(Notification.CATEGORY_ALARM)
      .build()
    try {
      manager(ctx).notify(DONE_ID, n)
    } catch (e: SecurityException) {
      // Notification permission denied; the bell still rang.
    }
  }

  fun openApp(ctx: Context): PendingIntent {
    val intent = ctx.packageManager.getLaunchIntentForPackage(ctx.packageName)
    return PendingIntent.getActivity(ctx, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun inForeground(): Boolean {
    val info = ActivityManager.RunningAppProcessInfo()
    ActivityManager.getMyMemoryState(info)
    return info.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
  }

  @Suppress("DEPRECATION")
  private fun builder(ctx: Context, channel: String) =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(ctx, channel) else Notification.Builder(ctx)

  private fun manager(ctx: Context) = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
}
