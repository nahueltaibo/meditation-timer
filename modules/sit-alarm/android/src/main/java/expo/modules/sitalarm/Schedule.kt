package expo.modules.sitalarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject

data class Bell(val at: Long, val sound: String?, val end: Boolean)

// The sit's pending bells, persisted so a reboot can re-arm them and so each bell fires at most once.
object Schedule {
  private const val PREFS = "expo.modules.sitalarm"
  private const val KEY = "bells"
  private const val ACTION = "expo.modules.sitalarm.BELL"

  fun load(ctx: Context): List<Bell> {
    val json = prefs(ctx).getString(KEY, null) ?: return emptyList()
    val arr = JSONArray(json)
    return (0 until arr.length()).map {
      val o = arr.getJSONObject(it)
      Bell(o.getLong("at"), if (o.isNull("sound")) null else o.getString("sound"), o.getBoolean("end"))
    }
  }

  private fun save(ctx: Context, bells: List<Bell>) {
    val arr = JSONArray()
    bells.forEach { arr.put(JSONObject().put("at", it.at).put("sound", it.sound ?: JSONObject.NULL).put("end", it.end)) }
    // commit, not apply: the process may die right after an alarm fires.
    prefs(ctx).edit().putString(KEY, arr.toString()).commit()
  }

  fun endAt(ctx: Context): Long? = load(ctx).firstOrNull { it.end }?.at

  fun canExact(ctx: Context): Boolean =
    Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms(ctx).canScheduleExactAlarms()

  fun arm(ctx: Context, bells: List<Bell>) {
    disarm(ctx)
    save(ctx, bells)
    val am = alarms(ctx)
    bells.forEachIndexed { i, bell ->
      val pi = pending(ctx, i, bell)
      // setAlarmClock is exempt from Doze and the alarm type OEM battery managers leave alone.
      if (canExact(ctx)) am.setAlarmClock(AlarmManager.AlarmClockInfo(bell.at, Notifications.openApp(ctx)), pi)
      else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, bell.at, pi)
    }
  }

  fun disarm(ctx: Context) {
    val am = alarms(ctx)
    load(ctx).forEachIndexed { i, bell -> am.cancel(pending(ctx, i, bell)) }
    save(ctx, emptyList())
  }

  // Returns false when the bell was already handled, by an earlier delivery or by finish().
  fun take(ctx: Context, bell: Bell): Boolean {
    val bells = load(ctx)
    if (bell !in bells) return false
    save(ctx, if (bell.end) emptyList() else bells - bell)
    return true
  }

  fun bellFrom(intent: Intent): Bell? {
    if (intent.action != ACTION) return null
    return Bell(intent.getLongExtra("at", 0), intent.getStringExtra("sound"), intent.getBooleanExtra("end", false))
  }

  // The request code is the bell's index, so disarm can rebuild a matching PendingIntent to cancel it.
  private fun pending(ctx: Context, index: Int, bell: Bell): PendingIntent {
    // Foreground queue: one stuck receiver in another app can stall the background queue indefinitely.
    val intent = Intent(ctx, BellReceiver::class.java)
      .setAction(ACTION)
      .addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
      .putExtra("at", bell.at)
      .putExtra("sound", bell.sound)
      .putExtra("end", bell.end)
    return PendingIntent.getBroadcast(ctx, index, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun alarms(ctx: Context) = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager

  private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
