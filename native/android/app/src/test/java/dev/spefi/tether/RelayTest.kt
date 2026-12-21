package dev.spefi.tether

import java.io.OutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CountDownLatch
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import org.junit.Assert.*
import org.junit.Test

class RelayTest {
    @Test fun fullCapacityAfterShortDatagram() {
        val local = InetAddress.getLoopbackAddress()
        DatagramSocket(0, local).use { rx ->
            rx.soTimeout = 3000
            DatagramSocket(0, local).use { tx ->
                val packet = DatagramPacket(ByteArray(65535), 65535)
                for (n in listOf(3, 4097, 8192, 65507)) {
                    val body = ByteArray(n) { it.toByte() }
                    tx.send(DatagramPacket(body, n, local, rx.localPort))
                    receiveDatagram(rx, packet)
                    assertArrayEquals(body, packet.data.copyOf(packet.length))
                }
            }
        }
    }

    @Test fun splitDropsAndLegacyPrefix() {
        val blocked = CountDownLatch(1)
        val resume = CountDownLatch(1)
        val writer = FrameWriter(object : OutputStream() {
            override fun write(b: Int) {}
            override fun write(b: ByteArray, off: Int, len: Int) {
                blocked.countDown()
                resume.await(5, TimeUnit.SECONDS)
            }
        })
        try {
            writer.send(Protocol.PONG, 0)
            assertTrue(blocked.await(3, TimeUnit.SECONDS))
            repeat(35) { writer.sendRealtimeUdp(9, byteArrayOf(1)) }
            val queue = LinkedBlockingQueue<ByteArray>(1)
            repeat(3) { enqueueDatagram(queue, byteArrayOf(it.toByte()), writer) }
            val stats = writer.takeTelemetry()
            val ping = byteArrayOf(1,2,3,4,5,6,7,8)
            val pong = buildPongPayload(55, ping, stats)
            assertEquals(44, pong.size)
            assertEquals(55, Protocol.read32(pong, 4))
            assertArrayEquals(ping, pong.copyOfRange(8,16))
            assertEquals(35, Protocol.read32(pong, 16))
            assertEquals(5, Protocol.read32(pong, 24))
            assertEquals(3, Protocol.read32(pong, 36))
            assertEquals(2, Protocol.read32(pong, 40))
            assertEquals(8, buildPongPayload(55, byteArrayOf(), stats).size)
            assertEquals(0, writer.takeTelemetry().udpRtDropped)
            val drained = object : LinkedBlockingQueue<ByteArray>(1) {
                override fun offer(e: ByteArray): Boolean {
                    if (super.offer(e)) return true
                    poll() // Concurrent drain immediately after failed offer.
                    return false
                }
            }
            repeat(2) { enqueueDatagram(drained, byteArrayOf(it.toByte()), writer) }
            assertEquals(0, writer.takeTelemetry().udpTxDropped)
            assertArrayEquals(byteArrayOf(1), drained.poll())
        } finally {
            resume.countDown()
            writer.close()
        }
    }

    @Test fun expiryAndLateCleanup() {
        assertFalse(udpExpired(53, 9_999_999_999L))
        assertTrue(udpExpired(53, 10_000_000_000L))
        assertFalse(udpExpired(443, 60_000_000_000L))
        assertTrue(udpExpired(443, 120_000_000_000L))
        val map = ConcurrentHashMap<Int, Any>()
        val old = Any()
        val fresh = Any()
        map[7] = old
        map[7] = fresh
        assertFalse(retireLeg(map, 7, old))
        assertSame(fresh, map[7])
        assertTrue(retireLeg(map, 7, fresh))
    }

    @Test fun meterSettlesAndSkipsIdenticalReadings() {
        val meter = MeterReading(5)
        assertFalse(meter.update(0, 5))
        assertTrue(meter.update(90, 10))
        meter.shown = 43f
        assertTrue(meter.update(90, 20))
        meter.settle()
        assertEquals(90f, meter.shown, 0f)
        assertEquals(20, meter.tone)
        assertFalse(meter.update(90, 20))
    }
}
