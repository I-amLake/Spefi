package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress
import java.util.ArrayDeque
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import kotlin.concurrent.withLock
import java.util.concurrent.locks.ReentrantLock

/**
 * Frame format shared by the AOA bulk pipe and the adb debug socket.
 * u32be bodyLength | u8 type | u32be connId | payload.
 * Body length counts type + id + payload (minimum 5, maximum 256 KB).
 *
 * readFrame() is only for a TCP stream. The accessory InputStream must use
 * AccessoryReader, which never issues a short read.
 */
object Protocol {
    const val VERSION: Int = 1
    const val PORT: Int = 8400
    const val MAX_BODY: Int = 256 * 1024

    const val HELLO: Int = 1
    const val HELLO_ACK: Int = 2
    const val TCP_OPEN: Int = 3
    const val TCP_OPEN_OK: Int = 4
    const val TCP_OPEN_FAIL: Int = 5
    const val TCP_DATA: Int = 6
    const val TCP_CLOSE: Int = 7
    const val UDP_OPEN: Int = 8
    const val UDP_DATA: Int = 9
    const val UDP_CLOSE: Int = 10
    const val PING: Int = 11
    const val PONG: Int = 12
    const val DISCONNECT: Int = 13
    const val DISCONNECT_ACK: Int = 14
    const val TCP_UPLOAD_CREDIT: Int = 15
    const val DNS_CONFIG: Int = 16
    const val UPLOAD_CREDIT_CAPABILITY: Byte = 1

    data class Frame(val type: Int, val id: Int, val payload: ByteArray)

    fun readFully(input: InputStream, buf: ByteArray) {
        var off = 0
        while (off < buf.size) {
            val n = input.read(buf, off, buf.size - off)
            if (n < 0) throw EOFException()
            off += n
        }
    }

    fun read32(buf: ByteArray, offset: Int): Int {
        return ((buf[offset].toInt() and 0xFF) shl 24) or
            ((buf[offset + 1].toInt() and 0xFF) shl 16) or
            ((buf[offset + 2].toInt() and 0xFF) shl 8) or
            (buf[offset + 3].toInt() and 0xFF)
    }

    fun write32(buf: ByteArray, offset: Int, value: Int) {
        buf[offset] = (value ushr 24).toByte()
        buf[offset + 1] = (value ushr 16).toByte()
        buf[offset + 2] = (value ushr 8).toByte()
        buf[offset + 3] = value.toByte()
    }

    fun readFrame(input: InputStream): Frame {
        val lenBuf = ByteArray(4)
        readFully(input, lenBuf)
        val bodyLen = read32(lenBuf, 0)
        if (bodyLen < 5 || bodyLen > MAX_BODY) {
            throw IOException("bad frame length $bodyLen")
        }
        val body = ByteArray(bodyLen)
        readFully(input, body)
        val type = body[0].toInt() and 0xFF
        val id = read32(body, 1)
        val payload = if (bodyLen == 5) ByteArray(0) else body.copyOfRange(5, bodyLen)
        return Frame(type, id, payload)
    }

    /** af (1) + address (16, IPv4 in the first 4 bytes) + port (2). */
    fun parseEndpoint(payload: ByteArray): Pair<InetAddress, Int> {
        if (payload.size < 19) throw IOException("short endpoint")
        val af = payload[0].toInt() and 0xFF
        val port = ((payload[17].toInt() and 0xFF) shl 8) or (payload[18].toInt() and 0xFF)
        val bytes = if (af == 6) payload.copyOfRange(1, 17) else payload.copyOfRange(1, 5)
        return InetAddress.getByAddress(bytes) to port
    }
}

/**
 * Priority + Deficit Round-Robin (DRR) frame scheduler over the single AOA/ADB
 * output stream. Control frames, DNS, and small interactive/manifest/DRM chunks
 * drain ahead of sustained video bursts, and bulk flows take fair turns with
 * bounded per-flow backpressure so one 4K stream cannot starve other flows.
 */
class FrameWriter(
    private val out: OutputStream,
    private val onWriteError: () -> Unit = {},
) {
    private data class Pending(val bytes: ByteArray, val priority: Boolean)

    private class FlowQueue(val id: Int) {
        val frames = ArrayDeque<Pending>()
        var queuedBytes = 0
        var deficit = 0
        var dropped = false
    }

    private val lock = ReentrantLock()
    private val notEmpty = lock.newCondition()
    private val spaceAvailable = lock.newCondition()
    private val controls = ArrayDeque<ByteArray>()
    private val flows = HashMap<Int, FlowQueue>()
    private val interactive = ArrayDeque<FlowQueue>()
    private val bulk = ArrayDeque<FlowQueue>()
    private val disconnectWritten = CountDownLatch(1)
    private var priorityBytes = 0
    private var closed = false

    init {
        Thread({ drainLoop() }, "spefi-frame-writer").apply {
            isDaemon = true
            start()
        }
    }

    fun send(type: Int, id: Int, payload: ByteArray = ByteArray(0), highPriority: Boolean = false) {
        val frame = ByteArray(9 + payload.size)
        Protocol.write32(frame, 0, frame.size - 4)
        frame[4] = type.toByte()
        Protocol.write32(frame, 5, id)
        payload.copyInto(frame, destinationOffset = 9)
        val ordered = type == Protocol.TCP_DATA || type == Protocol.UDP_DATA ||
            (type == Protocol.TCP_CLOSE && payload.firstOrNull() != 1.toByte())
        try {
            lock.withLock {
                if (closed) throw IOException("Frame writer closed")
                if (ordered) {
                    enqueueOrdered(id, Pending(frame, highPriority))
                } else if (type == Protocol.DISCONNECT_ACK) {
                    controls.addFirst(frame)
                } else {
                    controls.addLast(frame)
                }
                notEmpty.signal()
            }
        } catch (e: InterruptedException) {
            Thread.currentThread().interrupt()
            throw IOException("Interrupted while queuing a frame", e)
        }
    }

    fun sendDisconnectAck() {
        send(Protocol.DISCONNECT_ACK, 0)
        // The Mac allows 150 ms before closing USB. Do not discard the queued ACK on teardown.
        disconnectWritten.await(140, TimeUnit.MILLISECONDS)
    }

    private fun enqueueOrdered(id: Int, frame: Pending) {
        if (frame.bytes.size > MAX_FLOW_QUEUE_BYTES) throw IOException("Oversized relay frame")
        while (true) {
            if (closed) throw IOException("Frame writer closed")
            val flow = flows.getOrPut(id) { FlowQueue(id) }
            if (flow.queuedBytes + frame.bytes.size <= MAX_FLOW_QUEUE_BYTES) {
                flow.frames.addLast(frame)
                flow.queuedBytes += frame.bytes.size
                if (flow.frames.size == 1) schedule(flow)
                return
            }
            spaceAvailable.await()
            if (flow.dropped) return
        }
    }

    // Schedule only the head of each flow. A short TLS record or FIN must never
    // jump ahead of bytes already queued on the same TCP connection.
    private fun schedule(flow: FlowQueue) {
        val head = flow.frames.first
        when {
            head.priority -> interactive.addLast(flow)
            head.bytes.size <= flow.deficit -> bulk.addFirst(flow)
            else -> bulk.addLast(flow)
        }
    }

    fun dropFlow(id: Int) {
        lock.withLock {
            val flow = flows.remove(id) ?: return
            flow.dropped = true
            interactive.remove(flow)
            bulk.remove(flow)
            spaceAvailable.signalAll()
        }
    }

    fun close() {
        lock.withLock {
            closed = true
            controls.clear()
            flows.clear()
            interactive.clear()
            bulk.clear()
            notEmpty.signalAll()
            spaceAvailable.signalAll()
        }
    }

    private fun drainLoop() {
        try {
            while (true) {
                val frame = lock.withLock { nextFrame() } ?: return
                out.write(frame)
                out.flush()
                if (frame[4] == Protocol.DISCONNECT_ACK.toByte()) disconnectWritten.countDown()
            }
        } catch (_: Exception) {
            close()
            onWriteError()
        }
    }

    private fun nextFrame(): ByteArray? {
        while (!closed) {
            controls.pollFirst()?.let { return it }
            if (bulk.isEmpty() && interactive.isEmpty()) {
                notEmpty.await()
                continue
            }
            val urgent = interactive.isNotEmpty() && (bulk.isEmpty() || priorityBytes < DRR_QUANTUM_BYTES)
            val flow = if (urgent) interactive.removeFirst() else bulk.removeFirst()
            val size = flow.frames.first.bytes.size
            if (urgent) {
                priorityBytes = minOf(DRR_QUANTUM_BYTES, priorityBytes + size)
            } else {
                if (flow.deficit < size) flow.deficit += DRR_QUANTUM_BYTES
                if (flow.deficit < size) {
                    bulk.addLast(flow)
                    continue
                }
                priorityBytes = 0
                flow.deficit -= size
            }
            val frame = flow.frames.removeFirst()
            flow.queuedBytes -= size
            if (flow.frames.isEmpty()) flows.remove(flow.id) else schedule(flow)
            spaceAvailable.signalAll()
            return frame.bytes
        }
        return null
    }

    companion object {
        private const val DRR_QUANTUM_BYTES = 32 * 1024
        private const val MAX_FLOW_QUEUE_BYTES = 512 * 1024
    }
}
