package expo.modules.sitalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

// Reboots and app updates clear alarms; re-arm the bells still to come.
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(ctx: Context, intent: Intent) {
    val bells = Schedule.load(ctx)
    if (bells.isEmpty()) return
    val now = System.currentTimeMillis()
    val end = bells.firstOrNull { it.end }
    if (end == null || end.at <= now) {
      Schedule.disarm(ctx)
      return
    }
    Schedule.arm(ctx, bells.filter { it.at > now })
    SitService.start(ctx)
  }
}
