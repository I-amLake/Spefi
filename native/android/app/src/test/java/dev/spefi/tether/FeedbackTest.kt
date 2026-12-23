package dev.spefi.tether

import android.media.AudioAttributes
import android.media.AudioManager
import org.junit.Assert.*
import org.junit.Test

class FeedbackTest {
    @Test fun effectsFollowMediaVolume() {
        assertEquals(AudioAttributes.USAGE_MEDIA, FeedbackAudio.USAGE)
        assertEquals(AudioManager.STREAM_MUSIC, FeedbackAudio.STREAM)
        assertFalse(FeedbackAudio.audible(0, false))
        assertFalse(FeedbackAudio.audible(6, true))
        assertTrue(FeedbackAudio.audible(1, false))
    }
}
