package dev.spefi.tether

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
import java.util.concurrent.atomic.AtomicLong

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

    private val cellRxBytes = AtomicLong(0)
    private val usbTxBytes = AtomicLong(0)

    fun metrics(): Pair<Long, Long> = cellRxBytes.get() to usbTxBytes.get()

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

    fun stop() {
        running.set(false)
        try {
            server?.close()
        } catch (_: Exception) {
        }
        acceptThread?.join(1500)
        server = null
        onMac(false)
        onFlows(0)
    }

    private fun acceptLoop(ss: ServerSocket) {
        while (running.get()) {
            val client = try {
                ss.accept()
            } catch (_: Exception) {
                break
            }
            client.tcpNoDelay = true
            client.keepAlive = true
            try {
                client.sendBufferSize = 512 * 1024
                client.receiveBufferSize = 512 * 1024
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
            serve(nextFrame, output) { true }
        } finally {
            onMac(false)
            onFlows(0)
        }
    }

    private fun write64(value: Long): ByteArray {
        val b = ByteArray(8)
        for (i in 0..7) {
            b[i] = ((value ushr ((7 - i) * 8)) and 0xFFL).toByte()
        }
        return b
    }

    private fun serve(
        nextFrame: () -> Protocol.Frame,
        output: OutputStream,
        active: () -> Boolean,
    ) {
        val writer = FrameWriter(output)
        val tcp = ConcurrentHashMap<Int, TcpLeg>()
        val udp = ConcurrentHashMap<Int, UdpLeg>()
        val alive = AtomicBoolean(true)
        var remoteDisconnect = false
        var linked = false

        fun flowCount() = tcp.size + udp.size

        fun failLink() {
            if (alive.compareAndSet(true, false)) {
                onBroken()
            }
        }

        try {
            while (alive.get() && active()) {
                val frame = nextFrame()
                when (frame.type) {
                    Protocol.HELLO -> try {
                        tcp.values.forEach { it.close() }
                        udp.values.forEach { it.close() }
                        tcp.clear()
                        udp.clear()
                        cellRxBytes.set(0)
                        usbTxBytes.set(0)
                        onFlows(0)
                        writer.send(Protocol.HELLO_ACK, 0, byteArrayOf(0, Protocol.VERSION.toByte()))
                        linked = true
                        onMac(true)
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.PING -> try {
                        writer.send(Protocol.PONG, 0, write64(usbTxBytes.get()))
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.DISCONNECT -> {
                        Log.i(TAG, "Received remote DISCONNECT from macOS")
                        remoteDisconnect = true
                        try {
                            writer.send(Protocol.DISCONNECT_ACK, 0)
                        } catch (_: Exception) {
                        }
                        alive.set(false)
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
                            closeTcp(frame.id, tcp, writer, alive, ::failLink, ::flowCount)
                        }
                    }
                    Protocol.TCP_CLOSE -> {
                        if (frame.payload.firstOrNull() == 1.toByte()) {
                            tcp.remove(frame.id)?.close()
                            onFlows(flowCount())
                        } else {
                            tcp[frame.id]?.finishOutput()
                        }
                    }
                    Protocol.UDP_OPEN -> if (linked) {
                        openUdp(frame.id, frame.payload, writer, udp, alive, ::failLink, ::flowCount)
                    }
                    Protocol.UDP_DATA -> udp[frame.id]?.send(frame.payload)
                    Protocol.UDP_CLOSE -> {
                        udp.remove(frame.id)?.close()
                        onFlows(flowCount())
                    }
                }
            }
        } catch (_: EOFException) {
            if (!remoteDisconnect) onRemoteDisconnect()
        } catch (_: Exception) {
            if (!remoteDisconnect) onLinkClosed()
        } finally {
            alive.set(false)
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
                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(1))
            } catch (_: Exception) {
                failLink()
            }
            return
        }
        val socket = Socket()
        // Older peers send only the 19-byte endpoint and ignore upload credit.
        val creditEnabled = payload.getOrNull(19) == Protocol.UPLOAD_CREDIT_CAPABILITY
        val leg = TcpLeg(socket, alive, creditEnabled, onCredit = { bytes ->
            writer.send(Protocol.TCP_UPLOAD_CREDIT, id, creditPayload(bytes))
        }, onError = {
            closeTcp(id, tcp, writer, alive, failLink, flowCount)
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
                socket.sendBufferSize = 1024 * 1024
                socket.receiveBufferSize = 1024 * 1024
                cellular.bind(socket)
                socket.connect(InetSocketAddress(host, port), 12_000)
                if (!alive.get() || tcp[id] !== leg) return@Thread
                val initialCredit = if (creditEnabled) creditPayload(UPLOAD_BUFFER_BYTES) else ByteArray(0)
                try {
                    writer.send(Protocol.TCP_OPEN_OK, id, initialCredit)
                } catch (_: Exception) {
                    failLink()
                    return@Thread
                }
                opened = true
                leg.start(id)
                onFlows(flowCount())
                val buf = ByteArray(12 * 1024)
                val remote = socket.getInputStream()
                while (alive.get() && !leg.closed) {
                    val n = remote.read(buf)
                    if (n < 0) break
                    if (n == 0) continue
                    cellRxBytes.addAndGet(n.toLong())
                    try {
                        writer.send(Protocol.TCP_DATA, id, buf.copyOf(n))
                        usbTxBytes.addAndGet(n.toLong())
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
                                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(0))
                            } else {
                                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(2))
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
    ) {
        val leg = tcp.remove(id) ?: return
        leg.close()
        if (alive.get()) {
            try {
                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(1))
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
        try {
            val leg = UdpLeg(host, port, cellular, writer, id, alive, cellRxBytes, usbTxBytes, failLink) {
                udp.remove(id)
                onFlows(flowCount())
            }
            udp[id] = leg
            leg.start()
            onFlows(flowCount())
        } catch (_: Exception) {
            if (alive.get()) {
                try {
                    writer.send(Protocol.UDP_CLOSE, id)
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

    private class UdpLeg(
        private val host: InetAddress,
        private val port: Int,
        cellular: CellularBinder,
        private val writer: FrameWriter,
        private val id: Int,
        private val alive: AtomicBoolean,
        private val cellRxBytes: AtomicLong,
        private val usbTxBytes: AtomicLong,
        private val failLink: () -> Unit,
        private val onDead: () -> Unit,
    ) {
        private val socket = DatagramSocket(null).apply {
            reuseAddress = true
            soTimeout = 1500
            receiveBufferSize = 256 * 1024
            sendBufferSize = 256 * 1024
            cellular.bind(this)
            bind(InetSocketAddress(0))
        }
        @Volatile private var last = System.nanoTime()
        private var thread: Thread? = null

        fun start() {
            val t = Thread({
                val buf = ByteArray(65535)
                try {
                    while (alive.get()) {
                        if (System.nanoTime() - last > 45_000_000_000L) break
                        val packet = DatagramPacket(buf, buf.size)
                        try {
                            socket.receive(packet)
                        } catch (_: SocketTimeoutException) {
                            continue
                        }
                        last = System.nanoTime()
                        cellRxBytes.addAndGet(packet.length.toLong())
                        try {
                            writer.send(Protocol.UDP_DATA, id, packet.data.copyOf(packet.length))
                            usbTxBytes.addAndGet(packet.length.toLong())
                        } catch (_: Exception) {
                            failLink()
                            break
                        }
                    }
                } catch (_: Exception) {
                } finally {
                    close()
                    if (alive.get()) {
                        try {
                            writer.send(Protocol.UDP_CLOSE, id)
                        } catch (_: Exception) {
                            failLink()
                        }
                    }
                    onDead()
                }
            }, "spefi-udp-$id")
            thread = t
            t.start()
        }

        fun send(payload: ByteArray) {
            last = System.nanoTime()
            try {
                socket.send(DatagramPacket(payload, payload.size, host, port))
            } catch (_: Exception) {
            }
        }

        fun close() {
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
    }
}
