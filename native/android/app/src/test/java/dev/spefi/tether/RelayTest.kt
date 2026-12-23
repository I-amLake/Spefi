package dev.spefi.tether

import java.io.OutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CountDownLatch
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import org.junit.Assert.*
import org.junit.Test

class RelayTest {
    @Test fun pollOnlyWhileWaitingForAnAccessory() {
        assertFalse(shouldPollAccessory(false, false, false, false))
        assertTrue(shouldPollAccessory(true, false, false, false))
        assertFalse(shouldPollAccessory(true, false, false, true)) // open, awaiting HELLO
        assertFalse(shouldPollAccessory(true, false, true, true))
        assertFalse(shouldPollAccessory(true, false, true, false)) // ADB session
        assertFalse(shouldPollAccessory(true, true, false, false)) // remote stop
    }

    @Test fun accessoryHealthyProtectsLiveSessionAndAllowsFastUnlinkedReattach() {
        // Missing pipe or dead reader is never healthy.
        assertFalse(isAccessoryHealthy(pipeOpen = false, readerAlive = true, linked = true, openedAgeMs = 10))
        assertFalse(isAccessoryHealthy(pipeOpen = true, readerAlive = false, linked = true, openedAgeMs = 10))
        // Live linked session is protected regardless of age or re-dispatch metadata.
        assertTrue(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = true, openedAgeMs = 60_000))
        // Short same-accessory burst while unlinked is deduplicated.
        assertTrue(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = false, openedAgeMs = 0))
        assertTrue(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = false, openedAgeMs = UNLINKED_REATTACH_GUARD_MS - 1))
        // Once past the short burst window, or after a reader failure, allow re-attach to replace the unlinked pipe.
        assertFalse(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = false, openedAgeMs = UNLINKED_REATTACH_GUARD_MS))
        assertFalse(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = false, openedAgeMs = 1_500))
        assertFalse(isAccessoryHealthy(pipeOpen = true, readerAlive = true, linked = false, openedAgeMs = 100, pipeFailed = true))
    }

    @Test fun handshakeEchoesNonceAndRejectsRetiredCallbacks() {
        val output = LinkedBlockingQueue<ByteArray>()
        val writer = FrameWriter(object : OutputStream() {
            override fun write(b: Int) = error("unexpected byte")
            override fun write(b: ByteArray, off: Int, len: Int) {
                output.add(b.copyOfRange(off, off + len))
            }
        })
        try {
            for (id in listOf(0, 42, -1)) {
                val old = writer.delivery
                writer.beginSession()
                writer.send(Protocol.TCP_CLOSE, 1, session = old)
                writer.send(Protocol.TCP_UPLOAD_CREDIT, 1, session = old)
                writer.sendHelloAck(id)
                val frame = output.poll(2, TimeUnit.SECONDS)!!
                assertEquals(11, frame.size)
                assertEquals(Protocol.HELLO_ACK.toByte(), frame[4])
                assertEquals(id, java.nio.ByteBuffer.wrap(frame).getInt(5))
            }
        } finally { writer.close() }
    }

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
            val queue = LinkedBlockingQueue<OutboundDatagram>(1)
            repeat(3) { enqueueDatagram(queue, byteArrayOf(it.toByte()), writer) }
            val metrics = writer.delivery.snapshot()
            assertEquals(35L, metrics.usbEnqueuedBytes)
            assertEquals(0L, metrics.usbWrittenBytes)
            assertEquals(3L, metrics.usbEvictedBytes)
            assertEquals(32, metrics.udpRtQueuePeak)
            assertEquals(3L, metrics.udpTxEnqueued)
            assertEquals(1, metrics.udpTxQueuePeak)
            val stats = writer.takeTelemetry()
            val ping = byteArrayOf(1,2,3,4,5,6,7,8)
            val pong = buildPongPayload(55, ping, stats)
            assertEquals(44, pong.size)
            assertArrayEquals(pong, buildPongPayload(55, ping + byteArrayOf(0,0,0,14), stats))
            assertEquals(55, Protocol.read32(pong, 4))
            assertArrayEquals(ping, pong.copyOfRange(8,16))
            assertEquals(35, Protocol.read32(pong, 16))
            assertEquals(5, Protocol.read32(pong, 24))
            assertEquals(3, Protocol.read32(pong, 36))
            assertEquals(2, Protocol.read32(pong, 40))
            assertEquals(8, buildPongPayload(55, byteArrayOf(), stats).size)
            assertEquals(0, writer.takeTelemetry().udpRtDropped)
            val drained = object : LinkedBlockingQueue<OutboundDatagram>(1) {
                override fun offer(e: OutboundDatagram): Boolean {
                    if (super.offer(e)) return true
                    poll() // Concurrent drain immediately after failed offer.
                    return false
                }
            }
            repeat(2) { enqueueDatagram(drained, byteArrayOf(it.toByte()), writer) }
            assertEquals(0, writer.takeTelemetry().udpTxDropped)
            assertArrayEquals(byteArrayOf(1), requireNotNull(drained.poll()).bytes)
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

    @Test fun datagramPolicyAndOptionalPingSuffix() {
        assertFalse(expediteUdp(443))
        assertTrue(expediteUdp(53))
        assertTrue(expediteUdp(444))
        assertEquals(120000, receiveTimeoutMs(443, 0))
        assertEquals(10000, receiveTimeoutMs(53, 0))
        assertEquals(1, receiveTimeoutMs(53, 9_999_999_999))
        assertNull(pingRttMs(ByteArray(8)))
        val ping = ByteArray(12)
        Protocol.write32(ping, 8, 14)
        assertEquals(1.4, pingRttMs(ping)!!, 0.0)
        Protocol.write32(ping, 8, -1)
        assertNull(pingRttMs(ping))
    }

    @Test fun idleSenderResumesAndStopsOnReplacement() {
        val local = InetAddress.getLoopbackAddress()
        val writer = FrameWriter(java.io.ByteArrayOutputStream())
        try {
            DatagramSocket(0, local).use { peer ->
                peer.soTimeout = 2000
                repeat(2) { generation ->
                    val dead = CountDownLatch(1)
                    val leg = RelayServer.UdpLeg(local, peer.localPort, {}, writer, 987654,
                        AtomicBoolean(true), { fail("USB failed") }) { dead.countDown() }
                    leg.start()
                    try {
                        Thread.sleep(600)
                        leg.enqueue(byteArrayOf(generation.toByte()))
                        val packet = DatagramPacket(ByteArray(4), 4)
                        peer.receive(packet)
                        assertEquals(generation.toByte(), packet.data[0])
                        peer.send(packet)
                        val deadline = System.nanoTime() + 2_000_000_000
                        while (writer.delivery.written.get() == 0L && System.nanoTime() < deadline) Thread.sleep(2)
                        assertEquals(1L, writer.delivery.cell.get())
                        assertEquals(1L, writer.delivery.written.get())
                    } finally {
                        leg.close()
                    }
                    assertTrue(dead.await(1, TimeUnit.SECONDS))
                    val sender = Thread.getAllStackTraces().keys.firstOrNull { it.name == "spefi-udp-w-987654" }
                    sender?.join(500)
                    assertFalse(sender?.isAlive == true)
                    writer.beginSession()
                }
            }
        } finally {
            writer.close()
        }
    }

    @Test fun onlyCompletedPayloadWritesCount() {
        val failed = CountDownLatch(1)
        val writer = FrameWriter(object : OutputStream() {
            override fun write(b: Int) {}
            override fun flush() { throw java.io.IOException("disconnected") }
        }) { failed.countDown() }
        writer.send(Protocol.TCP_DATA, 7, ByteArray(16384))
        assertTrue(failed.await(2, TimeUnit.SECONDS))
        assertEquals(16384L, writer.delivery.enqueued.get())
        assertEquals(0L, writer.delivery.written.get())

        val gate = CountDownLatch(1)
        val waiting = CountDownLatch(1)
        val ok = FrameWriter(object : OutputStream() {
            override fun write(b: Int) {}
            override fun flush() { waiting.countDown(); gate.await(2, TimeUnit.SECONDS) }
        })
        try {
            ok.send(Protocol.TCP_DATA, 1, ByteArray(16384))
            assertTrue(waiting.await(2, TimeUnit.SECONDS))
            ok.send(Protocol.PONG, 0, ByteArray(44))
            ok.send(Protocol.TCP_DATA, 2, ByteArray(11))
            ok.sendRealtimeUdp(3, ByteArray(13))
            ok.send(Protocol.UDP_DATA, 4, ByteArray(17))
            ok.dropFlow(4)
            assertEquals(0L, ok.delivery.written.get())
            gate.countDown()
            ok.sendDisconnectAck()
            val deadline = System.nanoTime() + 2_000_000_000
            while (ok.delivery.written.get() < 16408 && System.nanoTime() < deadline) Thread.sleep(2)
            assertEquals(16408L, ok.delivery.written.get())
            assertEquals(17L, ok.delivery.evicted.get())
        } finally {
            gate.countDown()
            ok.close()
        }
    }

    @Test fun replacementIsolatesQueuedAndInFlightBytes() {
        val blocked = CountDownLatch(1)
        val resume = CountDownLatch(1)
        val writer = FrameWriter(object : OutputStream() {
            override fun write(b: Int) {}
            override fun flush() { blocked.countDown(); resume.await(2, TimeUnit.SECONDS) }
        })
        try {
            val old = writer.delivery
            writer.sendRealtimeUdp(1, ByteArray(10))
            assertTrue(blocked.await(2, TimeUnit.SECONDS))
            writer.sendRealtimeUdp(1, ByteArray(31))
            writer.beginSession()
            writer.sendRealtimeUdp(1, ByteArray(33), old)
            writer.sendRealtimeUdp(1, ByteArray(7))
            writer.dropFlow(1, old)
            writer.send(Protocol.TCP_DATA, 1, ByteArray(8), session = old)
            resume.countDown()
            val deadline = System.nanoTime() + 2_000_000_000
            while (writer.delivery.written.get() == 0L && System.nanoTime() < deadline) Thread.sleep(2)
            assertEquals(10L, old.written.get())
            assertEquals(31L, old.evicted.get())
            assertEquals(7L, writer.delivery.enqueued.get())
            assertEquals(7L, writer.delivery.written.get())
        } finally {
            resume.countDown()
            writer.close()
        }
    }
}
