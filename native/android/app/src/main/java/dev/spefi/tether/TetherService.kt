package dev.spefi.tether

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.os.Binder
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.PowerManager
import android.os.Process
import android.os.SystemClock
import android.util.Log
import java.io.FileInputStream
import java.io.FileOutputStream

internal const val UNLINKED_REATTACH_GUARD_MS = 1_200L

internal fun shouldPollAccessory(started: Boolean, stopping: Boolean, linked: Boolean, pipeOpen: Boolean) =
    started && !stopping && !linked && !pipeOpen

internal fun isAccessoryHealthy(
    pipeOpen: Boolean,
    readerAlive: Boolean,
    linked: Boolean,
    openedAgeMs: Long,
    pipeFailed: Boolean = false,
): Boolean {
    if (!pipeOpen || !readerAlive || pipeFailed) return false
    // Protect live sessions (charging-limit re-dispatch) unconditionally.
    if (linked) return true
    // For an unlinked pipe, only deduplicate short same-accessory attach bursts.
    return openedAgeMs in 0L until UNLINKED_REATTACH_GUARD_MS
}

class TetherService : Service() {
    data class Snapshot(
        val running: Boolean = false,
        val macConnected: Boolean = false,
        val cellular: Boolean = false,
        val flows: Int = 0,
        val usbRttMs: Double? = null,
        val delivery: DeliveryMetrics = DeliveryMetrics(),
        val sentPct: Int = 0,
        val sentMbps: Double = 0.0,
        val detail: String = "Stopped",
    )

    inner class LocalBinder : Binder() {
        fun snapshot(): Snapshot {
            val state = this@TetherService.snapshot
            if (!state.macConnected) return state
            val session = activeSession ?: relay ?: return state
            return state.copy(usbRttMs = session.usbRttMs(), delivery = session.metrics())
        }
        fun isRunning(): Boolean = started
    }

    @Volatile private var snapshot = Snapshot()
    @Volatile private var remoteStopping = false
    @Volatile private var started = false
    @Volatile private var activeSession: RelayServer? = null

    private var relay: RelayServer? = null
    private var cellular: CellularBinder? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var accessoryPfd: ParcelFileDescriptor? = null
    private var pipeFailed = false
    private var accessoryThread: Thread? = null
    private var accessoryOpenedAtMs: Long = 0L
    private var serviceGeneration: Long = 0L
    private var pendingRemoteStop: Runnable? = null
    private var detachRegistered = false
    private val gate = Any()
    private val usbGate = Any()
    private val main = Handler(Looper.getMainLooper())

    private var lastCellRx: Long = 0
    private var lastUsbTx: Long = 0
    private var lastMeterNs: Long = 0

    // All scheduling and descriptor changes run on the main looper. A reader
    // owns an open pipe until its close callback, even before the first HELLO.
    private fun waitingForAccessory() =
        shouldPollAccessory(started, remoteStopping, snapshot.macConnected, accessoryPfd != null)

    private val accessoryWatchdog = Runnable {
        if (waitingForAccessory()) {
            claimAttached()
            syncAccessoryWatchdog()
        }
    }

    private fun syncAccessoryWatchdog() {
        main.removeCallbacks(accessoryWatchdog)
        if (waitingForAccessory()) main.postDelayed(accessoryWatchdog, 350L)
    }

    private val renewWakeLock = object : Runnable {
        override fun run() {
            val lock = wakeLock ?: return
            lock.acquire(WAKE_LOCK_TIMEOUT_MS)
            main.postDelayed(this, WAKE_LOCK_TIMEOUT_MS / 2)
        }
    }

    private val metricsTicker = object : Runnable {
        override fun run() {
            if (!started || remoteStopping) return
            val now = System.nanoTime()
            val session = activeSession ?: relay
            val connected = snapshot.macConnected
            if (connected && session != null) {
                val metrics = session.metrics()
                val cellRx = metrics.cellRxBytes
                val usbTx = metrics.usbWrittenBytes
                val elapsedSec = if (lastMeterNs > 0) (now - lastMeterNs) / 1_000_000_000.0 else 5.0
                val deltaCell = (cellRx - lastCellRx).coerceAtLeast(0L)
                val deltaUsb = (usbTx - lastUsbTx).coerceAtLeast(0L)
                val mbps = if (elapsedSec > 0.1) (deltaUsb * 8.0) / (elapsedSec * 1_000_000.0) else 0.0
                val pct = if (deltaCell > 0L) {
                    ((deltaUsb * 100.0) / deltaCell).toInt().coerceIn(0, 100)
                } else {
                    100
                }
                lastCellRx = cellRx
                lastUsbTx = usbTx
                lastMeterNs = now
                publish(notify = false) { it.copy(sentPct = pct, sentMbps = mbps) }
            } else {
                lastCellRx = 0
                lastUsbTx = 0
                lastMeterNs = now
                if (snapshot.sentPct != 0 || snapshot.sentMbps != 0.0) {
                    publish(notify = false) { it.copy(sentPct = 0, sentMbps = 0.0) }
                }
            }
            main.postDelayed(this, 5000)
        }
    }

    private val detachReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != UsbManager.ACTION_USB_ACCESSORY_DETACHED) return
            closeAccessory(detail = "Cable unplugged. Plug it back in. The relay stays awake.")
        }
    }

    override fun onBind(intent: Intent?): IBinder = LocalBinder()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            shutdown()
            stopSelf()
            return START_NOT_STICKY
        }
        cancelPendingRemoteStop()
        if (intent?.action == ACTION_USB_ACCESSORY_ATTACHED) {
            ensureCore()
            val accessory = accessoryExtra(intent)
            if (accessoryHealthy()) {
                Log.i(TAG, "USB re-attach ignored; accessory pipe is already healthy")
                return START_STICKY
            }
            // Replace a stale unlinked pipe if one is still sitting open.
            closeAccessory()
            if (accessory != null) openAccessory(accessory) else claimAttached()
            return START_STICKY
        }
        ensureCore()
        if (intent?.getBooleanExtra(EXTRA_ADB, false) == true) startAdbRelay()
        val accessory = accessoryExtra(intent)
        if (accessory != null) openAccessory(accessory) else claimAttached()
        return START_STICKY
    }

    override fun onDestroy() {
        shutdown()
        super.onDestroy()
    }

    private fun cancelPendingRemoteStop() {
        val pending = synchronized(usbGate) {
            val task = pendingRemoteStop ?: return
            pendingRemoteStop = null
            remoteStopping = false
            task
        }
        main.removeCallbacks(pending)
        // A new start supersedes an explicit stop. Never reuse the retiring reader.
        closeAccessory(detail = "Waiting for the USB accessory")
        syncAccessoryWatchdog()
        main.removeCallbacks(metricsTicker)
        main.postDelayed(metricsTicker, 5000)
    }

    private fun ensureCore() {
        if (started) return
        synchronized(usbGate) {
            serviceGeneration += 1
            remoteStopping = false
        }
        started = true
        promoteToForeground("Starting cellular relay")
        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "spefi:tether").apply {
            setReferenceCounted(false)
            acquire(WAKE_LOCK_TIMEOUT_MS)
        }
        main.postDelayed(renewWakeLock, WAKE_LOCK_TIMEOUT_MS / 2)
        val filter = IntentFilter(UsbManager.ACTION_USB_ACCESSORY_DETACHED)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(detachReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(detachReceiver, filter)
        }
        detachRegistered = true
        val gen = serviceGeneration
        val binder = CellularBinder(this) { up ->
            main.post {
                if (started && gen == serviceGeneration) publish { it.copy(cellular = up) }
            }
        }
        cellular = binder
        binder.start()
        lastCellRx = 0
        lastUsbTx = 0
        lastMeterNs = System.nanoTime()
        syncAccessoryWatchdog()
        main.removeCallbacks(metricsTicker)
        main.postDelayed(metricsTicker, 5000)
        Log.i(
            TAG,
            "AOA ${AoaIdentity.MANUFACTURER} ${AoaIdentity.MODEL} ${AoaIdentity.DESCRIPTION} ${AoaIdentity.VERSION} ${AoaIdentity.URI} ${AoaIdentity.SERIAL}",
        )
        publish { _ ->
            Snapshot(
                running = true,
                macConnected = false,
                cellular = binder.network != null,
                flows = 0,
                sentPct = 0,
                sentMbps = 0.0,
                detail = "Waiting for the USB accessory",
            )
        }
    }

    private fun startAdbRelay() {
        if (relay != null) return
        val binder = cellular ?: return
        val gen = synchronized(usbGate) { serviceGeneration }
        val server = RelayServer(
            cellular = binder,
            onMac = { connected -> main.post {
                if (!started || gen != serviceGeneration) return@post
                publish {
                    it.copy(
                        macConnected = connected,
                        flows = if (connected) it.flows else 0,
                        sentPct = if (connected) 100 else 0,
                        sentMbps = if (connected) it.sentMbps else 0.0,
                    )
                }
            } },
            onFlows = { n -> main.post {
                if (started && gen == serviceGeneration) publish { it.copy(flows = n) }
            } },
            onRemoteDisconnect = { noteRemoteDisconnect(gen) },
            onLinkClosed = { noteLinkClosed(gen) },
        )
        relay = server
        server.startAdbFallback()
        publish { it.copy(detail = "ADB fallback listening on 127.0.0.1:${Protocol.PORT}") }
    }

    // The descriptor object identifies a reader generation even when USB metadata is identical.
    private fun notePipeFailure(pfd: ParcelFileDescriptor) {
        synchronized(usbGate) {
            if (accessoryPfd === pfd) pipeFailed = true
        }
    }

    private fun accessoryHealthy(): Boolean {
        val now = SystemClock.elapsedRealtime()
        synchronized(usbGate) {
            return isAccessoryHealthy(
                pipeOpen = accessoryPfd != null,
                readerAlive = accessoryThread?.isAlive == true,
                linked = snapshot.macConnected,
                openedAgeMs = now - accessoryOpenedAtMs,
                pipeFailed = pipeFailed,
            )
        }
    }

    private fun claimAttached() {
        val usb = getSystemService(UsbManager::class.java) ?: return
        val list = usb.accessoryList ?: return
        for (accessory in list) {
            if (usb.hasPermission(accessory)) openAccessory(accessory)
        }
    }

    // All USB session swaps and their visible effects run on the main looper.
    // Check ownership when the callback runs, even if it was queued before a reattach.
    private fun postAccessory(pfd: ParcelFileDescriptor, action: () -> Unit) {
        main.post {
            if (started && !remoteStopping && accessoryPfd === pfd) action()
        }
    }

    private fun openAccessory(accessory: UsbAccessory) {
        val binder = cellular ?: return
        var detailMsg: String? = null
        synchronized(usbGate) {
            if (!started || remoteStopping || accessoryPfd != null) return
            val usb = getSystemService(UsbManager::class.java)
            if (!usb.hasPermission(accessory)) {
                detailMsg = "Accept the USB accessory prompt, then tap start again."
            } else {
                val pfd = try {
                    usb.openAccessory(accessory)
                } catch (e: Exception) {
                    Log.i(TAG, "accessory open will retry: ${e.message}")
                    null
                }
                if (pfd == null) {
                    detailMsg = "Could not open the USB accessory."
                } else {
                    val gen = serviceGeneration
                    accessoryPfd = pfd
                    pipeFailed = false
                    main.removeCallbacks(accessoryWatchdog)
                    accessoryOpenedAtMs = SystemClock.elapsedRealtime()
                    val session = RelayServer(
                        cellular = binder,
                        onMac = { connected -> postAccessory(pfd) {
                            if (connected) {
                                lastCellRx = 0
                                lastUsbTx = 0
                                lastMeterNs = System.nanoTime()
                            }
                            publish {
                                it.copy(
                                    macConnected = connected,
                                    flows = if (connected) it.flows else 0,
                                    sentPct = if (connected) 100 else 0,
                                    sentMbps = if (connected) it.sentMbps else 0.0,
                                )
                            }
                        } },
                        onFlows = { n ->
                            postAccessory(pfd) { publish { it.copy(flows = n) } }
                        },
                        onBroken = {
                            notePipeFailure(pfd)
                            main.post { closeAccessory(pfd, "USB link interrupted. Waiting for Mac.") }
                        },
                        onRemoteDisconnect = { noteRemoteDisconnect(gen, pfd) },
                        // The reader's finally block handles EOF and non-command disconnects.
                    )
                    activeSession = session
                    val thread = Thread({
                        try {
                            Process.setThreadPriority(Process.THREAD_PRIORITY_MORE_FAVORABLE)
                        } catch (_: Throwable) {
                        }
                        try {
                            val input = FileInputStream(pfd.fileDescriptor)
                            val output = FileOutputStream(pfd.fileDescriptor)
                            val reader = AccessoryReader(input)
                            postAccessory(pfd) {
                                publish { it.copy(detail = "USB accessory open") }
                            }
                            session.serveConnection({ reader.readFrame() }, output)
                        } catch (e: Exception) {
                            Log.i(TAG, "accessory ended: ${e.message}")
                        } finally {
                            notePipeFailure(pfd)
                            main.post { closeAccessory(pfd, "USB link closed. Waiting for Mac.") }
                        }
                    }, "spefi-aoa")
                    accessoryThread = thread
                    thread.start()
                }
            }
        }
        if (detailMsg != null && detailMsg != snapshot.detail) {
            publish { it.copy(detail = detailMsg!!) }
        }
    }

    // Never hold usbGate across blocking close() or publish() calls, and never
    // let a delayed callback from a previous reader close a newer session's pipe.
    private fun closeAccessory(expected: ParcelFileDescriptor? = null, detail: String? = null): Thread? {
        val pfd: ParcelFileDescriptor?
        val session: RelayServer?
        val thread: Thread?
        val shouldPublish: Boolean
        synchronized(usbGate) {
            if (expected != null && accessoryPfd !== expected) return null
            pfd = accessoryPfd
            session = activeSession
            thread = accessoryThread
            if (pfd == null && session == null && thread == null) return null
            activeSession = null
            accessoryPfd = null
            accessoryThread = null
            accessoryOpenedAtMs = 0L
            shouldPublish = detail != null && started && !remoteStopping
        }
        session?.cancelAccessory()
        try {
            pfd?.close()
        } catch (_: Exception) {
        }
        if (shouldPublish && detail != null) {
            publish {
                it.copy(macConnected = false, flows = 0, sentPct = 0, sentMbps = 0.0, detail = detail)
            }
        }
        syncAccessoryWatchdog()
        return thread
    }

    private fun noteLinkClosed(gen: Long) {
        main.post {
            val active = synchronized(usbGate) { gen == serviceGeneration && started && !remoteStopping }
            if (!active) return@post
            publish {
                it.copy(
                    macConnected = false,
                    flows = 0,
                    sentPct = 0,
                    sentMbps = 0.0,
                    detail = "Mac disconnected. Relay is idle.",
                )
            }
        }
    }

    private fun noteRemoteDisconnect(gen: Long, expected: ParcelFileDescriptor? = null) {
        val prev: Runnable?
        val task = Runnable { handleRemoteDisconnect(gen) }
        synchronized(usbGate) {
            if (!started || gen != serviceGeneration) return
            if (expected != null && accessoryPfd !== expected) return
            remoteStopping = true
            prev = pendingRemoteStop
            pendingRemoteStop = task
        }
        if (prev != null) main.removeCallbacks(prev)
        main.post(task)
    }

    private fun handleRemoteDisconnect(gen: Long) {
        val shouldStop = synchronized(usbGate) {
            if (gen != serviceGeneration || !remoteStopping) return@synchronized false
            pendingRemoteStop = null
            true
        }
        if (!shouldStop) return
        Log.i(TAG, "Stopping TetherService due to macOS disconnect")
        publish {
            it.copy(
                macConnected = false,
                flows = 0,
                sentPct = 0,
                sentMbps = 0.0,
                detail = "Idle. Stopped by the Mac.",
            )
        }
        shutdown()
        stopSelf()
    }

    private fun shutdown() {
        if (!started && relay == null && accessoryThread == null && accessoryPfd == null) return
        val pending: Runnable?
        synchronized(usbGate) {
            serviceGeneration += 1
            pending = pendingRemoteStop
            pendingRemoteStop = null
        }
        if (pending != null) main.removeCallbacks(pending)
        started = false
        main.removeCallbacks(accessoryWatchdog)
        main.removeCallbacks(metricsTicker)
        val previousReader = closeAccessory()
        val previousAccept = relay?.stop()
        if (previousReader != null || previousAccept != null) {
            teardown.execute {
                previousReader?.join(1500)
                previousAccept?.join(1500)
            }
        }
        relay = null
        cellular?.stop()
        cellular = null
        if (detachRegistered) {
            try {
                unregisterReceiver(detachReceiver)
            } catch (_: Exception) {
            }
            detachRegistered = false
        }
        main.removeCallbacks(renewWakeLock)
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

    private fun publish(notify: Boolean = true, transform: (Snapshot) -> Snapshot) {
        val next: Snapshot
        val changedDetail: Boolean
        val linkChanged: Boolean
        synchronized(gate) {
            val prevDetail = snapshot.detail
            val base = transform(snapshot)
            next = base.copy(
                running = started,
                detail = if (base.detail == snapshot.detail || base.detail.isEmpty()) {
                    detailLine(base.macConnected, base.cellular, base.flows)
                } else {
                    base.detail
                },
            )
            changedDetail = next.detail != prevDetail
            linkChanged = next.macConnected != snapshot.macConnected
            snapshot = next
        }
        if (linkChanged) syncAccessoryWatchdog()
        if (notify && changedDetail) {
            main.post {
                if (started && snapshot.detail == next.detail) promoteToForeground(next.detail)
            }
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
        private val teardown = java.util.concurrent.Executors.newSingleThreadExecutor { task ->
            Thread(task, "spefi-teardown")
        }
        private const val WAKE_LOCK_TIMEOUT_MS = 30 * 60 * 1000L
        const val ACTION_STOP = "dev.spefi.tether.STOP"
        const val ACTION_USB_ACCESSORY_ATTACHED = "dev.spefi.tether.USB_ACCESSORY_ATTACHED"
        const val EXTRA_ADB = "dev.spefi.tether.ADB"
        private const val CHANNEL = "spefi"
        private const val NOTIF_ID = 7
        private const val TAG = "Spefi"

        fun accessoryExtra(intent: Intent?): UsbAccessory? {
            if (intent == null) return null
            return if (Build.VERSION.SDK_INT >= 33) {
                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY, UsbAccessory::class.java)
            } else {
                @Suppress("DEPRECATION")
                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY)
            }
        }
    }
}
