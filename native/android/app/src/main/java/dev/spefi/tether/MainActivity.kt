package dev.spefi.tether

import android.Manifest
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import com.google.android.material.button.MaterialButton

class MainActivity : AppCompatActivity() {
    private var service: TetherService? = null
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            service = (binder as TetherService.LocalBinder).let { b ->
                // The binder's service is this process; snapshot() is enough,
                // but we keep the typed service via a second lookup through the binder owner.
                boundBinder = b
                null
            }
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            boundBinder = null
            service = null
            render()
        }
    }

    private var boundBinder: TetherService.LocalBinder? = null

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
    }

    override fun onStart() {
        super.onStart()
        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)
        handler.post(tick)
    }

    override fun onStop() {
        handler.removeCallbacks(tick)
        try {
            unbindService(connection)
        } catch (_: Exception) {
        }
        super.onStop()
    }

    private fun toggle() {
        val running = boundBinder?.isRunning() == true
        if (running) {
            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
        } else {
            val intent = Intent(this, TetherService::class.java)
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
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
        status.text = when {
            !snap.running -> "Stopped"
            snap.macConnected -> "Relaying"
            else -> "Waiting for the Mac"
        }
        detail.text = if (snap.running) snap.detail else "Tap start, accept the notification, then press Connect on the Mac."
        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)
    }
}
