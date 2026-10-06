package expo.modules.sitalarm

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.PowerManager

// Plays bells on the media stream, so they follow headphones and media volume like ambient sound.
// No audio focus request: a bell must not pause or duck ambient sound or other apps.
object BellPlayer {
  private var player: MediaPlayer? = null
  private var onDone: (() -> Unit)? = null

  val playing get() = player != null

  // sound is a res/raw name. The expo-notifications plugin copies the bell files there.
  @SuppressLint("DiscouragedApi")
  fun play(ctx: Context, sound: String?, done: () -> Unit) {
    stop()
    val res = sound?.let { ctx.resources.getIdentifier(it, "raw", ctx.packageName) } ?: 0
    if (res == 0) return done()
    val p = MediaPlayer()
    try {
      ctx.resources.openRawResourceFd(res).use { p.setDataSource(it.fileDescriptor, it.startOffset, it.length) }
      p.setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(AudioAttributes.USAGE_MEDIA)
          .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
          .build(),
      )
      p.setWakeMode(ctx.applicationContext, PowerManager.PARTIAL_WAKE_LOCK)
      p.setOnCompletionListener { stop() }
      p.setOnErrorListener { _, _, _ -> stop(); true }
      p.prepare()
      p.start()
    } catch (e: Exception) {
      p.release()
      return done()
    }
    player = p
    onDone = done
  }

  fun stop() {
    player?.release()
    player = null
    val done = onDone
    onDone = null
    done?.invoke()
  }
}
