package dev.spefi.tether

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Binder
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager

class TetherService : Service() {
    data class Snapshot(
        val running: Boolean = false,
        val macConnected: Boolean = false,
        val cellular: Boolean = false,
        val flows: Int = 0,
        val detail: String = "Stopped",
    )

    inner class LocalBinder : Binder() {
        fun snapshot(): Snapshot = this@TetherService.snapshot
        fun isRunning(): Boolean = started
    }

    @Volatile private var snapshot = Snapshot()
    @Volatile private var started = false

    private var relay: RelayServer? = null
    private var cellular: CellularBinder? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private val gate = Any()
    private val main = Handler(Looper.getMainLooper())

    override fun onBind(intent: Intent?): IBinder = LocalBinder()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            shutdown()
            stopSelf()
            return START_NOT_STICKY
        }
        ensureStarted()
        return START_STICKY
    }

    override fun onDestroy() {
        shutdown()
        super.onDestroy()
    }

    private fun ensureStarted() {
        if (started) return
        started = true
        promoteToForeground("Starting cellular relay")
        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "spefi:tether").apply {
            setReferenceCounted(false)
            acquire()
        }
        val binder = CellularBinder(this) { up ->
            publish { it.copy(cellular = up) }
        }
        cellular = binder
        binder.start()
        val server = RelayServer(
            cellular = binder,
            onMac = { connected ->
                publish {
                    it.copy(
                        macConnected = connected,
                        flows = if (connected) it.flows else 0,
                    )
                }
            },
            onFlows = { n -> publish { it.copy(flows = n) } },
        )
        relay = server
        server.start()
        publish { _ ->
            Snapshot(
                running = true,
                macConnected = false,
                cellular = binder.network != null,
                flows = 0,
                detail = "Listening on 127.0.0.1:${Protocol.PORT}",
            )
        }
    }

    private fun shutdown() {
        if (!started && relay == null) return
        started = false
        relay?.stop()
        relay = null
        cellular?.stop()
        cellular = null
        wakeLock?.let { if (it.isHeld) it.release() }
        wakeLock = null
        snapshot = Snapshot()
        stopForeground(STOP_FOREGROUND_REMOVE)
    }

    private fun detailLine(mac: Boolean, cell: Boolean, flows: Int): String {
        val cellText = if (cell) "cellular pinned" else "waiting for cellular"
        val macText = if (mac) "Mac connected" else "waiting for Mac"
        return "$macText · $cellText · $flows flows"
    }

    private fun publish(transform: (Snapshot) -> Snapshot) {
        val next: Snapshot
        synchronized(gate) {
            val base = transform(snapshot)
            next = base.copy(
                running = started,
                detail = if (base.detail == snapshot.detail || base.detail.isEmpty()) {
                    detailLine(base.macConnected, base.cellular, base.flows)
                } else {
                    base.detail
                },
            )
            snapshot = next
        }
        main.post {
            if (started) promoteToForeground(next.detail)
        }
    }

    private fun promoteToForeground(text: String) {
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(
                NotificationChannel(CHANNEL, "USB tether", NotificationManager.IMPORTANCE_LOW),
            )
        }
        val stop = PendingIntent.getService(
            this,
            1,
            Intent(this, TetherService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val open = PendingIntent.getActivity(
            this,
            2,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val notification: Notification = Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_upload)
            .setContentTitle("Spefi USB tether")
            .setContentText(text)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(open)
            .addAction(0, "Stop", stop)
            .build()
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    companion object {
        const val ACTION_STOP = "dev.spefi.tether.STOP"
        private const val CHANNEL = "spefi"
        private const val NOTIF_ID = 7
    }
}
