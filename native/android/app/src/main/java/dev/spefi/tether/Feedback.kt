package dev.spefi.tether

import android.content.Context
import android.content.SharedPreferences
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.SoundPool
import android.os.Build
import android.view.HapticFeedbackConstants
import android.view.View

/** Only the visible activity owns feedback. No audio focus or relay callbacks. */
internal class Feedback(private val context: Context, private val prefs: SharedPreferences) {
    private val audio = context.getSystemService(AudioManager::class.java)
    private var pool: SoundPool? = null
    private val clips = mutableMapOf<Int, Int>()
    private var stream = 0

    fun start(first: Int = 0) {
        if (pool != null || !prefs.getBoolean("sounds", true)) return
        try {
            val player = SoundPool.Builder().setMaxStreams(1)
                .setAudioAttributes(AudioAttributes.Builder()
                    .setUsage(FeedbackAudio.USAGE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .build()
            pool = player
            player.setOnLoadCompleteListener { source, id, status ->
                if (first != 0 && pool === source && status == 0 && id == clips[first] && stream == 0) play(first)
            }
            for (res in listOf(first, R.raw.fx_open, R.raw.fx_close, R.raw.fx_press,
                R.raw.fx_on, R.raw.fx_off, R.raw.fx_dark, R.raw.fx_light, R.raw.fx_tap,
                R.raw.fx_error, R.raw.fx_stop).filter { it != 0 }.distinct()) clips[res] = player.load(context, res, 1)
        } catch (_: RuntimeException) {
            release() // Audio is optional even on devices with unavailable audio services.
        }
    }

    fun release() {
        val old = pool
        pool = null
        old?.release()
        clips.clear()
        stream = 0
    }

    fun play(res: Int) {
        val player = pool ?: return
        val id = clips[res] ?: return
        try {
            if (audio.ringerMode != AudioManager.RINGER_MODE_NORMAL ||
                audio.mode != AudioManager.MODE_NORMAL || audio.isMusicActive ||
                !FeedbackAudio.audible(audio.getStreamVolume(FeedbackAudio.STREAM),
                    audio.isStreamMute(FeedbackAudio.STREAM))) return
            stream = player.play(id, 1f, 1f, 1, 0, 1f)
        } catch (_: RuntimeException) { /* No audio on this device. */ }
    }

    fun touch(view: View, sound: Int = 0, strong: Boolean = false) {
        if (sound != 0) play(sound)
        if (!prefs.getBoolean("haptics", true)) return
        view.performHapticFeedback(when {
            Build.VERSION.SDK_INT >= 30 && sound == R.raw.fx_error -> HapticFeedbackConstants.REJECT
            Build.VERSION.SDK_INT >= 30 && strong -> HapticFeedbackConstants.CONFIRM
            strong -> HapticFeedbackConstants.CONTEXT_CLICK
            Build.VERSION.SDK_INT >= 27 -> HapticFeedbackConstants.CLOCK_TICK
            else -> HapticFeedbackConstants.KEYBOARD_TAP
        })
    }
}

internal object FeedbackAudio {
    const val USAGE = AudioAttributes.USAGE_MEDIA
    const val STREAM = AudioManager.STREAM_MUSIC

    fun audible(volume: Int, muted: Boolean) = volume > 0 && !muted
}
