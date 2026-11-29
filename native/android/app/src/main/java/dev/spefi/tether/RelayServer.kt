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
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Localhost splice. The Mac NAT speaks TCP/UDP state; this process only opens
 * real sockets on the cellular network and copies bytes. That is what keeps
 * throughput near line rate instead of checksum-ing every packet in Kotlin.
 */
class RelayServer(
    private val cellular: CellularBinder,
    private val onMac: (Boolean) -> Unit,
    private val onFlows: (Int) -> Unit,
) {
    private val running = AtomicBoolean(false)
    private var server: ServerSocket? = null
    private var acceptThread: Thread? = null

    fun start() {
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
            onMac(true)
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

    /**
     * One Mac session on an already-open stream. The accessory path uses this
     * directly. The TCP listener passes `running` so Stop closes that session.
     */
    fun serveConnection(nextFrame: () -> Protocol.Frame, output: OutputStream) {
        onMac(true)
        try {
            serve(nextFrame, output) { true }
        } finally {
            onMac(false)
            onFlows(0)
        }
    }

    private fun serve(
        nextFrame: () -> Protocol.Frame,
        output: OutputStream,
        active: () -> Boolean,
    ) {
        val writer = FrameWriter(output)
        val tcp = ConcurrentHashMap<Int, Socket>()
        val udp = ConcurrentHashMap<Int, UdpLeg>()
        val alive = AtomicBoolean(true)

        fun flowCount() = tcp.size + udp.size

        try {
            while (alive.get() && active()) {
                val frame = nextFrame()
                when (frame.type) {
                    Protocol.HELLO -> writer.send(Protocol.HELLO_ACK, 0, byteArrayOf(0, Protocol.VERSION.toByte()))
                    Protocol.PING -> writer.send(Protocol.PONG, 0)
                    Protocol.TCP_OPEN -> openTcp(frame.id, frame.payload, writer, tcp, alive, ::flowCount)
                    Protocol.TCP_DATA -> {
                        val socket = tcp[frame.id] ?: continue
                        try {
                            socket.getOutputStream().write(frame.payload)
                        } catch (_: Exception) {
                            closeTcp(frame.id, tcp, writer, alive, ::flowCount)
                        }
                    }
                    Protocol.TCP_CLOSE -> {
                        val socket = tcp.remove(frame.id) ?: continue
                        try {
                            socket.shutdownOutput()
                        } catch (_: Exception) {
                            try {
                                socket.close()
                            } catch (_: Exception) {
                            }
                        }
                        onFlows(flowCount())
                    }
                    Protocol.UDP_OPEN -> openUdp(frame.id, frame.payload, writer, udp, alive, ::flowCount)
                    Protocol.UDP_DATA -> udp[frame.id]?.send(frame.payload)
                    Protocol.UDP_CLOSE -> {
                        udp.remove(frame.id)?.close()
                        onFlows(flowCount())
                    }
                }
            }
        } catch (_: EOFException) {
        } finally {
            alive.set(false)
            tcp.values.forEach { try { it.close() } catch (_: Exception) {} }
            udp.values.forEach { it.close() }
            tcp.clear()
            udp.clear()
        }
    }

    private fun openTcp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        tcp: ConcurrentHashMap<Int, Socket>,
        alive: AtomicBoolean,
        flowCount: () -> Int,
    ) {
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (e: Exception) {
            writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(1))
            return
        }
        Thread({
            val socket = Socket()
            try {
                socket.tcpNoDelay = true
                socket.keepAlive = true
                socket.sendBufferSize = 256 * 1024
                socket.receiveBufferSize = 256 * 1024
                cellular.bind(socket)
                socket.connect(InetSocketAddress(host, port), 12_000)
                tcp[id] = socket
                writer.send(Protocol.TCP_OPEN_OK, id)
                onFlows(flowCount())
                val buf = ByteArray(32 * 1024)
                val remote = socket.getInputStream()
                while (alive.get()) {
                    val n = remote.read(buf)
                    if (n < 0) break
                    if (n == 0) continue
                    writer.send(Protocol.TCP_DATA, id, buf.copyOf(n))
                }
            } catch (_: Exception) {
                if (tcp[id] == null) writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(2))
            } finally {
                tcp.remove(id)
                try {
                    socket.close()
                } catch (_: Exception) {
                }
                if (alive.get()) writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(0))
                onFlows(flowCount())
            }
        }, "spefi-tcp-$id").start()
    }

    private fun closeTcp(
        id: Int,
        tcp: ConcurrentHashMap<Int, Socket>,
        writer: FrameWriter,
        alive: AtomicBoolean,
        flowCount: () -> Int,
    ) {
        val socket = tcp.remove(id) ?: return
        try {
            socket.close()
        } catch (_: Exception) {
        }
        if (alive.get()) writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(1))
        onFlows(flowCount())
    }

    private fun openUdp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        udp: ConcurrentHashMap<Int, UdpLeg>,
        alive: AtomicBoolean,
        flowCount: () -> Int,
    ) {
        if (udp.containsKey(id)) return
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (_: Exception) {
            return
        }
        try {
            val leg = UdpLeg(host, port, cellular, writer, id, alive) {
                udp.remove(id)
                onFlows(flowCount())
            }
            udp[id] = leg
            leg.start()
            onFlows(flowCount())
        } catch (_: Exception) {
            writer.send(Protocol.UDP_CLOSE, id)
        }
    }

    private class UdpLeg(
        private val host: InetAddress,
        private val port: Int,
        cellular: CellularBinder,
        private val writer: FrameWriter,
        private val id: Int,
        private val alive: AtomicBoolean,
        private val onDead: () -> Unit,
    ) {
        private val socket = DatagramSocket(null).apply {
            reuseAddress = true
            soTimeout = 1500
            cellular.bind(this)
            bind(InetSocketAddress(0))
        }
        @Volatile private var last = System.nanoTime()
        private var thread: Thread? = null

        fun start() {
            val t = Thread({
                val buf = ByteArray(4096)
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
                        writer.send(Protocol.UDP_DATA, id, packet.data.copyOf(packet.length))
                    }
                } catch (_: Exception) {
                } finally {
                    close()
                    if (alive.get()) writer.send(Protocol.UDP_CLOSE, id)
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
    }
}
