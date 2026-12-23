package dev.spefi.tether

import android.os.Process
import android.util.Log
import java.io.EOFException
import java.io.OutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.SocketTimeoutException
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.Semaphore
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

private fun write64(value: Long, dst: ByteArray = ByteArray(8), offset: Int = 0): ByteArray {
    for (i in 0..7) {
        dst[offset + i] = ((value ushr ((7 - i) * 8)) and 0xFFL).toByte()
    }
    return dst
}

internal fun buildPongPayload(txBytes: Long, pingPayload: ByteArray, t: FrameWriter.Telemetry): ByteArray {
    if (pingPayload.size < 8) {
        return write64(txBytes)
    }
    val b = ByteArray(44)
    write64(txBytes, b, 0)
    pingPayload.copyInto(b, destinationOffset = 8, startIndex = 0, endIndex = 8)
    Protocol.write32(b, 16, t.udpRtFrames)
    Protocol.write32(b, 20, t.udpBulkFrames)
    Protocol.write32(b, 24, t.udpRtDropped + t.udpTxDropped)
    Protocol.write32(b, 28, t.writerWaitMaxMs)
    Protocol.write32(b, 32, t.usbWriteMaxMs)
    Protocol.write32(b, 36, t.udpRtDropped)
    Protocol.write32(b, 40, t.udpTxDropped)
    return b
}

internal fun receiveDatagram(socket: DatagramSocket, packet: DatagramPacket) {
    packet.length = packet.data.size
    socket.receive(packet)
}

private fun idleLimitNs(port: Int) = if (port == 53) 10_000_000_000L else 120_000_000_000L

internal fun udpExpired(port: Int, idleNs: Long) = idleNs >= idleLimitNs(port)

internal fun receiveTimeoutMs(port: Int, idleNs: Long) =
    ((idleLimitNs(port) - idleNs + 999_999L) / 1_000_000L).coerceAtLeast(1).toInt()

internal fun expediteUdp(destinationPort: Int) = destinationPort != 443

internal data class OutboundDatagram(val bytes: ByteArray, val queuedNs: Long = System.nanoTime())

internal fun enqueueDatagram(queue: LinkedBlockingQueue<OutboundDatagram>, payload: ByteArray, writer: FrameWriter) {
    val item = OutboundDatagram(payload)
    if (!queue.offer(item)) {
        if (queue.poll() != null) writer.noteTxDrop()
        if (!queue.offer(item)) { writer.noteTxDrop(); return }
    }
    writer.noteTxQueued(queue.size.coerceAtLeast(1))
}

internal fun pingRttMs(payload: ByteArray): Double? {
    if (payload.size != 12) return null
    return Protocol.read32(payload, 8).takeIf { it in 0..50000 }?.div(10.0)
}

internal fun <T : Any> retireLeg(legs: ConcurrentHashMap<Int, T>, id: Int, leg: T) =
    legs.remove(id, leg)

class RelayServer(
    private val cellular: CellularBinder,
    private val onMac: (Boolean) -> Unit,
    private val onFlows: (Int) -> Unit,
    private val onBroken: () -> Unit = {},
    private val onRemoteDisconnect: () -> Unit = {},
    private val onLinkClosed: () -> Unit = {},
) {
    private val running = AtomicBoolean(false)
    private var server: ServerSocket? = null
    private var acceptThread: Thread? = null
    @Volatile private var adbClient: Socket? = null

    private val accessoryUdp = ConcurrentHashMap<Int, UdpLeg>()
    private val accessoryAlive = AtomicBoolean(true)
    @Volatile private var accessoryWriter: FrameWriter? = null

    fun cancelAccessory() {
        accessoryAlive.set(false)
        accessoryWriter?.close()
        accessoryUdp.values.forEach { it.close() }
    }

    @Volatile private var counters = DeliveryCounters()
    @Volatile private var rtt: Pair<Long, Double>? = null

    fun metrics() = counters.snapshot()
    fun usbRttMs(): Double? = rtt?.takeIf { System.nanoTime() - it.first < 5_000_000_000L }?.second

    fun startAdbFallback() {
        if (!running.compareAndSet(false, true)) return
        val ss = ServerSocket()
        ss.reuseAddress = true
        ss.bind(InetSocketAddress("127.0.0.1", Protocol.PORT))
        server = ss
        val thread = Thread({ acceptLoop(ss) }, "spefi-accept")
        acceptThread = thread
        thread.start()
        Log.i(TAG, "listening on 127.0.0.1:${Protocol.PORT}")
    }

    fun stop(): Thread? {
        running.set(false)
        try {
            server?.close()
        } catch (_: Exception) {
        }
        // Closing the listener does not unblock an already accepted socket.
        try {
            adbClient?.close()
        } catch (_: Exception) {
        }
        val retiring = acceptThread
        server = null
        onMac(false)
        onFlows(0)
        return retiring
    }

    private fun acceptLoop(ss: ServerSocket) {
        while (running.get()) {
            val client = try {
                ss.accept()
            } catch (_: Exception) {
                break
            }
            adbClient = client
            if (!running.get()) {
                adbClient = null
                runCatching { client.close() }
                break
            }
            try {
                client.tcpNoDelay = true
                client.keepAlive = true
                client.sendBufferSize = 1024 * 1024
                client.receiveBufferSize = 1024 * 1024
            } catch (_: Exception) {
            }
            try {
                serve(
                    { Protocol.readFrame(client.getInputStream()) },
                    client.getOutputStream(),
                ) { running.get() }
            } catch (e: Exception) {
                Log.i(TAG, "mac session ended: ${e.message}")
            } finally {
                adbClient = null
                try {
                    client.close()
                } catch (_: Exception) {
                }
                onMac(false)
                onFlows(0)
            }
        }
    }

    fun serveConnection(nextFrame: () -> Protocol.Frame, output: OutputStream) {
        try {
            serve(nextFrame, output, accessoryAlive) { accessoryAlive.get() }
        } finally {
            onMac(false)
            onFlows(0)
        }
    }

    private fun sendCarrierDns(writer: FrameWriter, info: CarrierNetworkInfo) {
        val lines = ArrayList<String>(info.dnsServers.size + 1)
        if (info.carrier.isNotEmpty()) {
            lines.add("carrier=${info.carrier}")
        }
        lines.addAll(info.dnsServers)
        val payload = lines.joinToString("\n").toByteArray(Charsets.UTF_8)
        writer.send(Protocol.DNS_CONFIG, 0, payload, highPriority = true)
    }

    private fun serve(
        nextFrame: () -> Protocol.Frame,
        output: OutputStream,
        alive: AtomicBoolean = AtomicBoolean(true),
        active: () -> Boolean,
    ) {
        fun failLink() {
            if (alive.compareAndSet(true, false)) {
                onBroken()
            }
        }

        val writer = FrameWriter(output, onWriteError = ::failLink)
        if (alive === accessoryAlive) accessoryWriter = writer
        val tcp = ConcurrentHashMap<Int, TcpLeg>()
        val udp = if (alive === accessoryAlive) accessoryUdp else ConcurrentHashMap<Int, UdpLeg>()
        var remoteDisconnect = false
        var lastHelloId = 0
        var linked = false
        var lastNetInfo: CarrierNetworkInfo? = null

        fun flowCount() = tcp.size + udp.size

        try {
            while (alive.get() && active()) {
                val frame = nextFrame()
                if (!alive.get() || !active()) break
                when (frame.type) {
                    Protocol.HELLO -> try {
                        // A retry of the same handshake must not destroy newly opened flows.
                        if (linked && frame.id != 0 && frame.id == lastHelloId) {
                            writer.sendHelloAck(frame.id)
                            continue
                        }
                        lastHelloId = frame.id
                        tcp.values.forEach { it.close() }
                        udp.values.forEach { it.close() }
                        tcp.clear()
                        udp.clear()
                        writer.beginSession()
                        counters = writer.delivery
                        rtt = null
                        onFlows(0)
                        writer.sendHelloAck(frame.id)
                        val info = cellular.carrierNetworkInfo()
                        lastNetInfo = info
                        sendCarrierDns(writer, info)
                        linked = true
                        onMac(true)
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.PING -> try {
                        rtt = pingRttMs(frame.payload)?.let { System.nanoTime() to it }
                        val pong = buildPongPayload(writer.delivery.written.get(), frame.payload, writer.takeTelemetry())
                        writer.send(Protocol.PONG, 0, pong, highPriority = true)
                        val info = cellular.carrierNetworkInfo()
                        if (linked && info != lastNetInfo) {
                            lastNetInfo = info
                            sendCarrierDns(writer, info)
                        }
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.DISCONNECT -> {
                        Log.i(TAG, "Received remote DISCONNECT from macOS")
                        remoteDisconnect = true
                        // A failed ACK write must not turn an explicit stop into a cable loss.
                        alive.set(false)
                        try {
                            writer.sendDisconnectAck()
                        } catch (_: Exception) {
                        }
                        tcp.values.forEach { it.close() }
                        udp.values.forEach { it.close() }
                        tcp.clear()
                        udp.clear()
                        onFlows(0)
                        onRemoteDisconnect()
                        break
                    }
                    Protocol.TCP_OPEN -> if (linked) {
                        openTcp(frame.id, frame.payload, writer, tcp, alive, ::failLink, ::flowCount)
                    }
                    Protocol.TCP_DATA -> {
                        val leg = tcp[frame.id] ?: continue
                        if (!leg.enqueue(frame.payload)) {
                            closeTcp(frame.id, tcp, writer, alive, ::failLink, ::flowCount, leg, writer.delivery)
                        }
                    }
                    Protocol.TCP_CLOSE -> {
                        if (frame.payload.firstOrNull() == 1.toByte()) {
                            writer.dropFlow(frame.id)
                            tcp.remove(frame.id)?.close()
                            onFlows(flowCount())
                        } else {
                            tcp[frame.id]?.finishOutput()
                        }
                    }
                    Protocol.UDP_OPEN -> if (linked) {
                        openUdp(frame.id, frame.payload, writer, udp, alive, ::failLink, ::flowCount)
                    }
                    Protocol.UDP_DATA -> udp[frame.id]?.enqueue(frame.payload)
                    Protocol.UDP_CLOSE -> {
                        writer.dropFlow(frame.id)
                        udp[frame.id]?.let { leg -> if (retireLeg(udp, frame.id, leg)) leg.close() }
                        onFlows(flowCount())
                    }
                }
            }
        } catch (_: EOFException) {
            // Keep the accessory service awake across cable loss or USB reset.
            // The ADB fallback path retains its existing EOF/remote-disconnect behavior.
            if (!remoteDisconnect) {
                if (alive === accessoryAlive) onLinkClosed() else onRemoteDisconnect()
            }
        } catch (_: Exception) {
            if (!remoteDisconnect) onLinkClosed()
        } finally {
            alive.set(false)
            rtt = null
            writer.close()
            if (accessoryWriter === writer) accessoryWriter = null
            tcp.values.forEach { it.close() }
            udp.values.forEach { it.close() }
            tcp.clear()
            udp.clear()
        }
    }

    private fun openTcp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        tcp: ConcurrentHashMap<Int, TcpLeg>,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
    ) {
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (_: Exception) {
            try {
                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(1), highPriority = true)
            } catch (_: Exception) {
                failLink()
            }
            return
        }
        val socket = Socket()
        // Older peers send only the 19-byte endpoint and ignore upload credit.
        val creditEnabled = payload.getOrNull(19) == Protocol.UPLOAD_CREDIT_CAPABILITY
        val session = writer.delivery
        lateinit var leg: TcpLeg
        leg = TcpLeg(socket, alive, creditEnabled, onCredit = { bytes ->
            writer.send(Protocol.TCP_UPLOAD_CREDIT, id, creditPayload(bytes), highPriority = true, session = session)
        }, onError = {
            closeTcp(id, tcp, writer, alive, failLink, flowCount, leg, session)
        })
        if (tcp.putIfAbsent(id, leg) != null) {
            leg.close()
            return
        }
        Thread({
            var opened = false
            try {
                socket.tcpNoDelay = true
                socket.keepAlive = true
                try {
                    socket.sendBufferSize = 2 * 1024 * 1024
                    socket.receiveBufferSize = 2 * 1024 * 1024
                } catch (_: Exception) {
                    socket.sendBufferSize = 1024 * 1024
                    socket.receiveBufferSize = 1024 * 1024
                }
                cellular.bind(socket)
                socket.connect(InetSocketAddress(host, port), 12_000)
                if (!alive.get() || tcp[id] !== leg) return@Thread
                val initialCredit = if (creditEnabled) creditPayload(UPLOAD_BUFFER_BYTES) else ByteArray(0)
                try {
                    writer.send(Protocol.TCP_OPEN_OK, id, initialCredit, highPriority = true, session = session)
                } catch (_: Exception) {
                    failLink()
                    return@Thread
                }
                opened = true
                leg.start(id)
                onFlows(flowCount())
                val buf = ByteArray(16 * 1024)
                val remote = socket.getInputStream()
                var flowRxTotal = 0L
                while (alive.get() && !leg.closed) {
                    val n = remote.read(buf)
                    if (n < 0) break
                    if (n == 0) continue
                    session.cell.addAndGet(n.toLong())
                    flowRxTotal += n.toLong()
                    // Prioritize TLS handshakes, DASH/HLS manifests, and DRM license calls
                    // ahead of sustained 1080p/4K video segment bursts.
                    val prioritize = flowRxTotal <= INTERACTIVE_BURST_BYTES || n <= SMALL_FRAME_BYTES
                    try {
                        writer.send(Protocol.TCP_DATA, id, buf.copyOf(n), highPriority = prioritize, session = session)
                    } catch (_: Exception) {
                        failLink()
                        break
                    }
                }
            } catch (_: Exception) {
                // The close in finally also wakes a writer blocked on the cellular socket.
            } finally {
                if (tcp.remove(id, leg)) {
                    leg.close()
                    if (alive.get()) {
                        try {
                            if (opened) {
                                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(0), session = session)
                            } else {
                                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(2), highPriority = true, session = session)
                            }
                        } catch (_: Exception) {
                            failLink()
                        }
                    }
                    onFlows(flowCount())
                } else {
                    leg.close()
                }
            }
        }, "spefi-tcp-$id").start()
    }

    private fun creditPayload(bytes: Int): ByteArray =
        ByteArray(4).also { Protocol.write32(it, 0, bytes) }

    private fun closeTcp(
        id: Int,
        tcp: ConcurrentHashMap<Int, TcpLeg>,
        writer: FrameWriter,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
        leg: TcpLeg,
        session: DeliveryCounters,
    ) {
        if (!tcp.remove(id, leg)) return
        writer.dropFlow(id, session)
        leg.close()
        if (alive.get()) {
            try {
                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(1), highPriority = true, session = session)
            } catch (_: Exception) {
                failLink()
            }
        }
        onFlows(flowCount())
    }

    private fun openUdp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        udp: ConcurrentHashMap<Int, UdpLeg>,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
    ) {
        if (udp.containsKey(id)) return
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (_: Exception) {
            return
        }
        val session = writer.delivery
        try {
            val leg = UdpLeg(host, port, cellular::bind, writer, id, alive, failLink) { retiring ->
                if (retireLeg(udp, id, retiring)) {
                    writer.dropFlow(id, session)
                    onFlows(flowCount())
                    if (alive.get()) {
                        try {
                            writer.send(Protocol.UDP_CLOSE, id, highPriority = true, session = session)
                        } catch (_: Exception) {
                            failLink()
                        }
                    }
                }
            }
            udp[id] = leg
            leg.start()
            onFlows(flowCount())
        } catch (_: Exception) {
            if (alive.get()) {
                try {
                    writer.send(Protocol.UDP_CLOSE, id, highPriority = true, session = session)
                } catch (_: Exception) {
                    failLink()
                }
            }
        }
    }

    private class TcpLeg(
        private val socket: Socket,
        private val alive: AtomicBoolean,
        private val creditEnabled: Boolean,
        private val onCredit: (Int) -> Unit,
        private val onError: () -> Unit,
    ) {
        private val queue = LinkedBlockingQueue<ByteArray>()
        private val space = Semaphore(UPLOAD_BUFFER_BYTES)
        private var outputFinished = false
        @Volatile var closed = false
            private set

        fun start(id: Int) {
            Thread({
                try {
                    val out = socket.getOutputStream()
                    var consumed = 0
                    while (alive.get() && !closed) {
                        val chunk = queue.poll(500, TimeUnit.MILLISECONDS) ?: continue
                        if (chunk.isEmpty()) {
                            socket.shutdownOutput()
                            break
                        }
                        out.write(chunk)
                        space.release(chunk.size)
                        if (creditEnabled && !closed) {
                            consumed += chunk.size
                            if (consumed >= CREDIT_BATCH_BYTES || queue.isEmpty()) {
                                onCredit(consumed)
                                consumed = 0
                            }
                        }
                    }
                } catch (_: Exception) {
                    if (!closed) onError()
                }
            }, "spefi-tcp-w-$id").start()
        }

        @Synchronized
        fun enqueue(data: ByteArray): Boolean {
            if (closed || outputFinished) return false
            if (data.isEmpty()) return true
            // The shared reader must always be free to handle control frames.
            // With credits, a conforming peer never overfills this queue.
            if (!space.tryAcquire(data.size)) return false
            queue.add(data)
            return true
        }

        @Synchronized
        fun finishOutput() {
            if (!closed && !outputFinished) {
                outputFinished = true
                queue.add(ByteArray(0))
            }
        }

        @Synchronized
        fun close() {
            if (closed) return
            closed = true
            queue.clear()
            try {
                socket.close()
            } catch (_: Exception) {
            }
        }
    }

    internal class UdpLeg(
        private val host: InetAddress,
        private val port: Int,
        bindNetwork: (DatagramSocket) -> Unit,
        private val writer: FrameWriter,
        private val id: Int,
        private val alive: AtomicBoolean,
        private val failLink: () -> Unit,
        private val onDead: (UdpLeg) -> Unit,
    ) {
        private val session = writer.delivery
        private val socket = DatagramSocket(null).apply {
            reuseAddress = true
            try {
                receiveBufferSize = 1024 * 1024
                sendBufferSize = 1024 * 1024
            } catch (_: Exception) {
                receiveBufferSize = 256 * 1024
                sendBufferSize = 256 * 1024
            }
            if (expediteUdp(this@UdpLeg.port)) {
                try {
                    trafficClass = 0xB8 // DSCP EF for real-time gaming/DNS datagrams
                } catch (_: Exception) {
                }
            }
            try {
                bindNetwork(this)
                bind(InetSocketAddress(0))
            } catch (e: Exception) {
                close()
                throw e
            }
        }
        private val sendQueue = LinkedBlockingQueue<OutboundDatagram>(if (port == 443) UDP_QUIC_SEND_QUEUE_LIMIT else UDP_SEND_QUEUE_LIMIT)
        @Volatile private var closed = false
        @Volatile private var last = System.nanoTime()

        private var sender: Thread? = null

        @Synchronized
        fun start() {
            if (closed || !alive.get()) return close()
            val tx = Thread({
                try {
                    Process.setThreadPriority(Process.THREAD_PRIORITY_MORE_FAVORABLE)
                } catch (_: Throwable) {
                }
                val outPacket = DatagramPacket(ByteArray(0), 0, host, port)
                try {
                    while (alive.get() && !closed) {
                        val item = sendQueue.take()
                        if (closed || !alive.get()) break
                        val payload = item.bytes
                        writer.noteTxWait(System.nanoTime() - item.queuedNs)
                        last = System.nanoTime()
                        outPacket.setData(payload, 0, payload.size)
                        socket.send(outPacket)
                    }
                } catch (_: Exception) {
                    // Close socket so the reader thread exits and notifies macOS via UDP_CLOSE.
                    close()
                }
            }, "spefi-udp-w-$id")
            sender = tx
            tx.start()

            val rx = Thread({
                try {
                    Process.setThreadPriority(Process.THREAD_PRIORITY_MORE_FAVORABLE)
                } catch (_: Throwable) {
                }
                val buf = ByteArray(65535)
                val packet = DatagramPacket(buf, buf.size)
                val priority = UdpPriority()
                var timeout = 0
                try {
                    while (alive.get() && !closed) {
                        val idle = System.nanoTime() - last
                        if (udpExpired(port, idle) && retireIfIdle()) break
                        val remaining = receiveTimeoutMs(port, idle)
                        if (timeout != remaining) {
                            socket.soTimeout = remaining
                            timeout = remaining
                        }
                        try {
                            receiveDatagram(socket, packet)
                        } catch (_: SocketTimeoutException) {
                            continue
                        }
                        if (closed || !alive.get()) break
                        val nowNs = System.nanoTime()
                        last = nowNs
                        session.cell.addAndGet(packet.length.toLong())
                        val isRealtime = priority.isRealtime(port, packet.length, nowNs)
                        val copy = packet.data.copyOf(packet.length)
                        try {
                            if (isRealtime) {
                                writer.sendRealtimeUdp(id, copy, session)
                            } else {
                                writer.send(Protocol.UDP_DATA, id, copy, session = session)
                            }
                        } catch (_: Exception) {
                            failLink()
                            break
                        }
                    }
                } catch (_: Exception) {
                } finally {
                    close()
                    onDead(this)
                }
            }, "spefi-udp-$id")
            rx.start()
        }

        @Synchronized
        private fun retireIfIdle(): Boolean {
            if (sendQueue.isNotEmpty() || !udpExpired(port, System.nanoTime() - last)) return false
            close()
            return true
        }

        @Synchronized
        fun enqueue(payload: ByteArray) {
            if (closed) return
            last = System.nanoTime()
            enqueueDatagram(sendQueue, payload, writer)
        }

        @Synchronized
        fun close() {
            if (closed) return
            closed = true
            sender?.interrupt()
            sendQueue.clear()
            try {
                socket.close()
            } catch (_: Exception) {
            }
        }
    }

    companion object {
        private const val TAG = "Spefi"
        private const val UPLOAD_BUFFER_BYTES = 4 * 1024 * 1024
        private const val CREDIT_BATCH_BYTES = 32 * 1024
        private const val INTERACTIVE_BURST_BYTES = 24 * 1024L
        private const val SMALL_FRAME_BYTES = 1400
        private const val UDP_SEND_QUEUE_LIMIT = 64
        private const val UDP_QUIC_SEND_QUEUE_LIMIT = 128
    }
}
