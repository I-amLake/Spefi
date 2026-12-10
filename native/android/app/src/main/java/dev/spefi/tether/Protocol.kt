package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress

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

class FrameWriter(private val out: OutputStream) {
    private val lock = Any()

    fun send(type: Int, id: Int, payload: ByteArray = ByteArray(0)) {
        val bodyLen = 1 + 4 + payload.size
        val frame = ByteArray(4 + bodyLen)
        Protocol.write32(frame, 0, bodyLen)
        frame[4] = type.toByte()
        Protocol.write32(frame, 5, id)
        if (payload.isNotEmpty()) payload.copyInto(frame, destinationOffset = 9)
        synchronized(lock) {
            out.write(frame)
            out.flush()
        }
    }
}
