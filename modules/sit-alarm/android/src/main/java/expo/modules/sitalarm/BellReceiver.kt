package expo.modules.sitalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper

class BellReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    val bell = Schedule.bellFrom(intent) ?: return
    if (!Schedule.take(ctx, bell)) return
    val pending = goAsync()
    ring(ctx, bell) { pending.finish() }
  }

  companion object {
    // An interval bell this late (inexact fallback, or the device was off) would only confuse.
    private const val STALE_MS = 30_000L
    // Broadcasts must finish within 10 s; the service keeps the process alive past that.
    private const val HOLD_MS = 9_000L

    // Call on the main thread, after Schedule.take succeeded.
    fun ring(ctx: Context, bell: Bell, finished: () -> Unit = {}) {
      val app = ctx.applicationContext
      var released = false
      val release = {
        if (!released) {
          released = true
          finished()
        }
      }
      Handler(Looper.getMainLooper()).postDelayed(release, HOLD_MS)
      if (bell.end) Notifications.done(app)
      if (!bell.end && System.currentTimeMillis() - bell.at > STALE_MS) {
        release()
        return
      }
      SitService.start(app)
      BellPlayer.play(app, bell.sound) {
        SitService.stopIfIdle(app)
        release()
      }
    }
  }
}
