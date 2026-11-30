package dev.spefi.tether

import android.app.Activity
import android.content.Intent
import android.hardware.usb.UsbManager
import android.os.Build
import android.os.Bundle
import androidx.core.content.ContextCompat

/**
 * Receives USB_ACCESSORY_ATTACHED without joining MainActivity's task.
 * Charging-limit renegotiation re-dispatches that broadcast; this activity
 * hands the accessory to the service and finishes before anything is drawn.
 */
class UsbAccessoryTrampolineActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        silence(open = true)
        try {
            val accessory = TetherService.accessoryExtra(intent)
            val service = Intent(this, TetherService::class.java)
                .setAction(TetherService.ACTION_USB_ACCESSORY_ATTACHED)
            if (accessory != null) service.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
            ContextCompat.startForegroundService(this, service)
        } catch (_: Exception) {
        } finally {
            finish()
            silence(open = false)
        }
    }

    private fun silence(open: Boolean) {
        if (Build.VERSION.SDK_INT >= 34) {
            overrideActivityTransition(
                if (open) OVERRIDE_TRANSITION_OPEN else OVERRIDE_TRANSITION_CLOSE,
                0,
                0,
            )
        } else {
            @Suppress("DEPRECATION")
            overridePendingTransition(0, 0)
        }
    }
}
