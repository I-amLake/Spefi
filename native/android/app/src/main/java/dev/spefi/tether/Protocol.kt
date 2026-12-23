package dev.spefi.tether

import android.os.Process
import java.io.EOFException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress
import java.util.ArrayDeque
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.locks.ReentrantLock
import kotlin.concurrent.withLock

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

// Session totals stay local. Only the successful payload count uses the existing PONG field.
data class DeliveryMetrics(
    val cellRxBytes: Long = 0,
    val usbEnqueuedBytes: Long = 0,
    val usbWrittenBytes: Long = 0,
    val usbEvictedBytes: Long = 0,
    val udpTxEnqueued: Long = 0,
    val udpRtQueuePeak: Int = 0,
    val udpTxQueuePeak: Int = 0,
    val udpRtWaitMaxMs: Int = 0,
    val udpTxWaitMaxMs: Int = 0,
)

internal class DeliveryCounters {
    val cell = AtomicLong()
    val enqueued = AtomicLong()
    val written = AtomicLong()
    val evicted = AtomicLong()
    val txCount = AtomicLong()
    val rtPeak = AtomicInteger()
    val txPeak = AtomicInteger()
    val rtWait = AtomicInteger()
    val txWait = AtomicInteger()

    fun snapshot() = DeliveryMetrics(cell.get(), enqueued.get(), written.get(), evicted.get(),
        txCount.get(), rtPeak.get(), txPeak.get(), rtWait.get(), txWait.get())
}

/**
 * 4-tier Priority + Deficit Round-Robin (DRR) frame scheduler over the single
 * AOA/ADB output stream:
 *   1. Control frames (HELLO_ACK, PONG, DNS_CONFIG, OPEN/CLOSE, CREDIT)
 *   2. Real-time UDP (DNS + sparse/gaming UDP, non-blocking drop-oldest)
 *   3. Interactive TCP (handshakes, manifests, small chunks)
 *   4. Bulk TCP / high-bitrate UDP (fair DRR with 16 KB quantum)
 *
 * Ready frames are coalesced with zero artificial delay up to 16,384 bytes
 * (matching Android f_accessory.c's USB bulk buffer) to cut syscall churn.
 */
class FrameWriter(
    private val out: OutputStream,
    private val onWriteError: () -> Unit = {},
) {
    data class Telemetry(
        val udpRtFrames: Int,
        val udpBulkFrames: Int,
        val udpRtDropped: Int,
        val udpTxDropped: Int,
        val writerWaitMaxMs: Int,
        val usbWriteMaxMs: Int,
    )

    private data class Pending(val bytes: ByteArray, val priority: Boolean, val enqueuedNs: Long)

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
    private val realtimeFlows = HashMap<Int, FlowQueue>()
    private val realtime = ArrayDeque<FlowQueue>()
    private val flows = HashMap<Int, FlowQueue>()
    private val interactive = ArrayDeque<FlowQueue>()
    private val bulk = ArrayDeque<FlowQueue>()
    private val disconnectWritten = CountDownLatch(1)
    private var priorityBytes = 0
    private var closed = false

    @Volatile internal var delivery = DeliveryCounters()
        private set

    fun beginSession() = lock.withLock {
        // Keep the counters of any in-flight write attached to the previous HELLO.
        clearQueues()
        takeTelemetry()
        delivery = DeliveryCounters()
    }

    internal fun noteTxQueued(depth: Int) {
        delivery.txCount.incrementAndGet()
        updateMax(delivery.txPeak, depth)
    }

    internal fun noteTxWait(ns: Long) {
        updateMax(delivery.txWait, (ns / 1_000_000).toInt())
    }

    private fun payloadBytes(frame: ByteArray): Int = when (frame[4].toInt()) {
        Protocol.TCP_DATA, Protocol.UDP_DATA -> frame.size - 9
        else -> 0
    }

    private fun discard(flow: FlowQueue) {
        for (pending in flow.frames) delivery.evicted.addAndGet(payloadBytes(pending.bytes).toLong())
    }

    private val udpRtFrames = AtomicInteger(0)
    private val udpBulkFrames = AtomicInteger(0)
    private val udpRtDropped = AtomicInteger(0)
    private val udpTxDropped = AtomicInteger(0)
    private val writerWaitMaxMs = AtomicInteger(0)
    private val usbWriteMaxMs = AtomicInteger(0)

    init {
        Thread({
            try {
                Process.setThreadPriority(Process.THREAD_PRIORITY_MORE_FAVORABLE)
            } catch (_: Throwable) {
            }
            drainLoop()
        }, "spefi-frame-writer").apply {
            isDaemon = true
            start()
        }
    }

    fun takeTelemetry(): Telemetry = Telemetry(
        udpRtFrames = udpRtFrames.getAndSet(0),
        udpBulkFrames = udpBulkFrames.getAndSet(0),
        udpRtDropped = udpRtDropped.getAndSet(0),
        udpTxDropped = udpTxDropped.getAndSet(0),
        writerWaitMaxMs = writerWaitMaxMs.getAndSet(0),
        usbWriteMaxMs = usbWriteMaxMs.getAndSet(0),
    )

    fun noteTxDrop() {
        udpTxDropped.incrementAndGet()
    }

    internal fun sendRealtimeUdp(id: Int, payload: ByteArray, session: DeliveryCounters = delivery) {
        val frame = encode(Protocol.UDP_DATA, id, payload)
        val nowNs = System.nanoTime()
        lock.withLock {
            if (closed) throw IOException("Frame writer closed")
            if (session !== delivery) return
            val flow = realtimeFlows.getOrPut(id) { FlowQueue(id) }
            while (flow.frames.size >= MAX_REALTIME_UDP_FRAMES ||
                (flow.queuedBytes + frame.size > MAX_REALTIME_UDP_BYTES && flow.frames.isNotEmpty())
            ) {
                val evicted = flow.frames.removeFirst()
                flow.queuedBytes -= evicted.bytes.size
                delivery.evicted.addAndGet(payloadBytes(evicted.bytes).toLong())
                udpRtDropped.incrementAndGet()
            }
            flow.frames.addLast(Pending(frame, priority = true, enqueuedNs = nowNs))
            flow.queuedBytes += frame.size
            delivery.enqueued.addAndGet(payload.size.toLong())
            updateMax(delivery.rtPeak, flow.frames.size)
            if (flow.frames.size == 1) realtime.addLast(flow)
            udpRtFrames.incrementAndGet()
            notEmpty.signal()
        }
    }

    internal fun send(type: Int, id: Int, payload: ByteArray = ByteArray(0),
                      highPriority: Boolean = false, session: DeliveryCounters = delivery) {
        val frame = encode(type, id, payload)
        val ordered = type == Protocol.TCP_DATA || type == Protocol.UDP_DATA ||
            (type == Protocol.TCP_CLOSE && payload.firstOrNull() != 1.toByte())
        if (type == Protocol.UDP_DATA) {
            udpBulkFrames.incrementAndGet()
        }
        try {
            lock.withLock {
                if (closed) throw IOException("Frame writer closed")
                if (session !== delivery) return
                if (ordered) {
                    enqueueOrdered(id, Pending(frame, highPriority, System.nanoTime()))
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

    internal fun sendHelloAck(id: Int) {
        send(Protocol.HELLO_ACK, id, byteArrayOf(0, Protocol.VERSION.toByte()), highPriority = true)
    }

    fun sendDisconnectAck() {
        send(Protocol.DISCONNECT_ACK, 0)
        // The Mac allows 150 ms before closing USB. Do not discard the queued ACK on teardown.
        disconnectWritten.await(140, TimeUnit.MILLISECONDS)
    }

    private fun encode(type: Int, id: Int, payload: ByteArray): ByteArray {
        val frame = ByteArray(9 + payload.size)
        Protocol.write32(frame, 0, frame.size - 4)
        frame[4] = type.toByte()
        Protocol.write32(frame, 5, id)
        payload.copyInto(frame, destinationOffset = 9)
        return frame
    }

    private fun enqueueOrdered(id: Int, frame: Pending) {
        if (frame.bytes.size > MAX_FLOW_QUEUE_BYTES) throw IOException("Oversized relay frame")
        while (true) {
            if (closed) throw IOException("Frame writer closed")
            val flow = flows.getOrPut(id) { FlowQueue(id) }
            if (flow.queuedBytes + frame.bytes.size <= MAX_FLOW_QUEUE_BYTES) {
                flow.frames.addLast(frame)
                delivery.enqueued.addAndGet(payloadBytes(frame.bytes).toLong())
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

    internal fun dropFlow(id: Int, session: DeliveryCounters = delivery) {
        lock.withLock {
            if (session !== delivery) return
            realtimeFlows.remove(id)?.let { rt ->
                discard(rt)
                rt.dropped = true
                realtime.remove(rt)
            }
            val flow = flows.remove(id) ?: return
            discard(flow)
            flow.dropped = true
            interactive.remove(flow)
            bulk.remove(flow)
            spaceAvailable.signalAll()
        }
    }

    private fun clearQueues() {
        realtimeFlows.values.forEach(::discard)
        flows.values.forEach {
            it.dropped = true
            discard(it)
        }
        controls.clear()
        realtimeFlows.clear()
        realtime.clear()
        flows.clear()
        interactive.clear()
        bulk.clear()
        priorityBytes = 0
        spaceAvailable.signalAll()
    }

    fun close() {
        lock.withLock {
            closed = true
            clearQueues()
            notEmpty.signalAll()
        }
    }

    private fun updateMax(atom: AtomicInteger, candidate: Int) {
        while (true) {
            val cur = atom.get()
            if (candidate <= cur) return
            if (atom.compareAndSet(cur, candidate)) return
        }
    }

    private fun drainLoop() {
        val batch = ByteArray(MAX_COALESCE_BYTES)
        try {
            while (true) {
                var directFrame: ByteArray? = null
                var batchLen = 0
                var payloadLen: Int
                val counters: DeliveryCounters
                var sawDisconnectAck = false

                lock.withLock {
                    val first = nextFrameBlocking() ?: return
                    counters = delivery
                    payloadLen = payloadBytes(first)
                    if (first[4] == Protocol.DISCONNECT_ACK.toByte()) sawDisconnectAck = true
                    if (first.size > MAX_COALESCE_BYTES) {
                        directFrame = first
                    } else {
                        first.copyInto(batch, destinationOffset = 0)
                        batchLen = first.size
                        while (true) {
                            val nextSize = peekNextSize() ?: break
                            if (batchLen + nextSize > MAX_COALESCE_BYTES) break
                            val next = pollNextReady() ?: break
                            payloadLen += payloadBytes(next)
                            if (next[4] == Protocol.DISCONNECT_ACK.toByte()) sawDisconnectAck = true
                            next.copyInto(batch, destinationOffset = batchLen)
                            batchLen += next.size
                        }
                    }
                }

                val t0 = System.nanoTime()
                if (directFrame != null) {
                    out.write(directFrame)
                } else {
                    out.write(batch, 0, batchLen)
                }
                out.flush()
                if (payloadLen > 0) counters.written.addAndGet(payloadLen.toLong())
                val writeMs = ((System.nanoTime() - t0) / 1_000_000L).toInt().coerceAtLeast(0)
                updateMax(usbWriteMaxMs, writeMs)
                if (sawDisconnectAck) disconnectWritten.countDown()
            }
        } catch (_: Exception) {
            close()
            onWriteError()
        }
    }

    private fun nextFrameBlocking(): ByteArray? {
        while (!closed) {
            pollNextReady()?.let { return it }
            notEmpty.await()
        }
        return null
    }

    private fun peekNextSize(): Int? {
        controls.peekFirst()?.let { return it.size }
        realtime.peekFirst()?.let { return it.frames.first.bytes.size }
        if (bulk.isEmpty() && interactive.isEmpty()) return null
        val urgent = interactive.isNotEmpty() && (bulk.isEmpty() || priorityBytes < DRR_QUANTUM_BYTES)
        val flow = if (urgent) interactive.peekFirst() else bulk.peekFirst()
        return flow?.frames?.first?.bytes?.size
    }

    private fun pollNextReady(): ByteArray? {
        controls.pollFirst()?.let { return it }
        realtime.pollFirst()?.let { rt ->
            val pending = rt.frames.removeFirst()
            rt.queuedBytes -= pending.bytes.size
            if (rt.frames.isEmpty()) realtimeFlows.remove(rt.id) else realtime.addLast(rt)
            val waitMs = ((System.nanoTime() - pending.enqueuedNs) / 1_000_000L).toInt().coerceAtLeast(0)
            updateMax(delivery.rtWait, waitMs)
            updateMax(writerWaitMaxMs, waitMs)
            return pending.bytes
        }
        while (!closed) {
            if (bulk.isEmpty() && interactive.isEmpty()) return null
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
            val pending = flow.frames.removeFirst()
            flow.queuedBytes -= size
            if (flow.frames.isEmpty()) flows.remove(flow.id) else schedule(flow)
            spaceAvailable.signalAll()
            val waitMs = ((System.nanoTime() - pending.enqueuedNs) / 1_000_000L).toInt().coerceAtLeast(0)
            updateMax(writerWaitMaxMs, waitMs)
            return pending.bytes
        }
        return null
    }

    companion object {
        private const val DRR_QUANTUM_BYTES = 16 * 1024
        private const val MAX_COALESCE_BYTES = 16 * 1024
        private const val MAX_FLOW_QUEUE_BYTES = 512 * 1024
        private const val MAX_REALTIME_UDP_FRAMES = 32
        private const val MAX_REALTIME_UDP_BYTES = 64 * 1024
    }
}
