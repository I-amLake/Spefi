package dev.spefi.tether

import android.Manifest
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.widget.CheckBox
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import com.google.android.material.button.MaterialButton

class MainActivity : AppCompatActivity() {
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            boundBinder = binder as? TetherService.LocalBinder
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            boundBinder = null
            render()
        }
    }

    private var boundBinder: TetherService.LocalBinder? = null
    private var permissionRegistered = false

    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != ACTION_USB_PERMISSION) return
            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
            val accessory = TetherService.accessoryExtra(intent) ?: return
            if (granted) startTether(accessory)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
        findViewById<MaterialButton>(R.id.toggle).setOnClickListener { toggle() }
        findViewById<MaterialButton>(R.id.battery).setOnClickListener { askBatteryExemption() }
        handleUsb(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleUsb(intent)
    }

    override fun onStart() {
        super.onStart()
        val filter = IntentFilter(ACTION_USB_PERMISSION)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(permissionReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(permissionReceiver, filter)
        }
        permissionRegistered = true
        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)
        handler.post(tick)
    }

    override fun onStop() {
        handler.removeCallbacks(tick)
        if (permissionRegistered) {
            try {
                unregisterReceiver(permissionReceiver)
            } catch (_: Exception) {
            }
            permissionRegistered = false
        }
        try {
            unbindService(connection)
        } catch (_: Exception) {
        }
        super.onStop()
    }

    private fun handleUsb(intent: Intent?) {
        val accessory = TetherService.accessoryExtra(intent) ?: return
        startTether(accessory)
    }

    private fun toggle() {
        val running = boundBinder?.isRunning() == true
        if (running) {
            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
            return
        }
        val usb = getSystemService(UsbManager::class.java)
        val accessory = usb.accessoryList?.firstOrNull()
        if (accessory != null && !usb.hasPermission(accessory)) {
            val flags = PendingIntentFlags()
            val pending = android.app.PendingIntent.getBroadcast(
                this,
                3,
                Intent(ACTION_USB_PERMISSION).setPackage(packageName),
                flags,
            )
            usb.requestPermission(accessory, pending)
            return
        }
        startTether(accessory)
    }

    private fun startTether(accessory: UsbAccessory?) {
        val adb = findViewById<CheckBox>(R.id.adb_fallback).isChecked
        val intent = Intent(this, TetherService::class.java)
            .putExtra(TetherService.EXTRA_ADB, adb)
        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
    }

    private fun PendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= 31) {
            android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            android.app.PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    private fun askBatteryExemption() {
        val pm = getSystemService(PowerManager::class.java)
        if (pm.isIgnoringBatteryOptimizations(packageName)) return
        val intent = Intent(
            Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
            Uri.parse("package:$packageName"),
        )
        try {
            startActivity(intent)
        } catch (_: Exception) {
            startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
        }
    }

    private fun render() {
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val status = findViewById<TextView>(R.id.status)
        val detail = findViewById<TextView>(R.id.detail)
        val toggle = findViewById<MaterialButton>(R.id.toggle)
        val adb = findViewById<CheckBox>(R.id.adb_fallback)
        status.text = when {
            !snap.running -> "Stopped"
            snap.macConnected -> "Relaying"
            else -> "Waiting for the Mac"
        }
        detail.text = if (snap.running) {
            snap.detail
        } else {
            "Tap start, plug in the cable, and accept the USB accessory prompt."
        }
        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)
        adb.isEnabled = !snap.running
    }

    companion object {
        private const val ACTION_USB_PERMISSION = "dev.spefi.tether.USB_PERMISSION"
    }
}
