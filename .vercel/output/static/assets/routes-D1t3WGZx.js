import{i as e,n as t,r as n,t as r}from"./index-CNI_H9AG.js";var i=r(`cable`,[[`path`,{d:`M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1`,key:`10bnsj`}],[`path`,{d:`M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9`,key:`1eqmu1`}],[`path`,{d:`M21 21v-2h-4`,key:`14zm7j`}],[`path`,{d:`M3 5h4V3`,key:`z442eg`}],[`path`,{d:`M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3`,key:`ebdjd7`}]]),a=r(`check`,[[`path`,{d:`M20 6 9 17l-5-5`,key:`1gmf2c`}]]),o=r(`copy`,[[`rect`,{width:`14`,height:`14`,x:`8`,y:`8`,rx:`2`,ry:`2`,key:`17jyea`}],[`path`,{d:`M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`,key:`zix9uf`}]]),s=r(`download`,[[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}],[`polyline`,{points:`7 10 12 15 17 10`,key:`2ggqvy`}],[`line`,{x1:`12`,x2:`12`,y1:`15`,y2:`3`,key:`1vk2je`}]]),c=r(`laptop`,[[`path`,{d:`M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z`,key:`1pdavp`}],[`path`,{d:`M20.054 15.987H3.946`,key:`14rxg9`}]]),l=r(`radio`,[[`path`,{d:`M4.9 19.1C1 15.2 1 8.8 4.9 4.9`,key:`1vaf9d`}],[`path`,{d:`M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5`,key:`u1ii0m`}],[`circle`,{cx:`12`,cy:`12`,r:`2`,key:`1c9p78`}],[`path`,{d:`M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5`,key:`1j5fej`}],[`path`,{d:`M19.1 4.9C23 8.8 23 15.1 19.1 19`,key:`10b0cb`}]]),u=r(`smartphone`,[[`rect`,{width:`14`,height:`20`,x:`5`,y:`2`,rx:`2`,ry:`2`,key:`1yt0o3`}],[`path`,{d:`M12 18h.01`,key:`mhygvu`}]]),d=e(n(),1),ee=[{path:`README.md`,platform:`doc`,body:`# Spefi

One-click USB-C tether from an Android phone to a Mac, including when Wi-Fi is off.

Normal use does not need Developer Options, USB debugging, or \`adb\`.

## Transport

Not a SOCKS proxy on the Wi-Fi service. That setting is ignored when the Wi-Fi interface is down.

\`\`\`
Mac apps
  → utun (default route via 0/1 + 128/1, plus IPv6 /1s)
  → userspace NAT (TCP window scale 7, UDP datagrams)
  → length-prefixed frames on AOA bulk interface 0
  → Android foreground service
  → real sockets pinned to the cellular network
\`\`\`

The Mac sends the AOA 2.0 handshake (requests 51, 52, 53), closes that USB handle, and waits until the phone re-enumerates as Google \`18d1:2d00\` or \`18d1:2d01\`. Only interface 0 is claimed. Interface 1 on \`2d01\` is adb and is left alone.

Identity strings, identical in \`aoa.h\`, \`AoaIdentity.kt\`, and \`accessory_filter.xml\`:

| Field | Value |
| --- | --- |
| Manufacturer | Spefi |
| Model | Tether |
| Description | USB tether |
| Version | 1 |
| URI | https://spefi.dev |
| Serial | spefi-1 |

Frames are \`u32be bodyLength | u8 type | u32be connId | payload\`. Both sides read USB in chunks of at least 16 KB (the code uses 32 KB) and parse headers from that buffer. A 4-byte read on the Android accessory stream drops the rest of the USB packet.

\`--adb\` on \`spefi-tun\` is the debug fallback: \`adb forward tcp:8400 tcp:8400\` to \`127.0.0.1\`. Leave it off unless you are debugging.

Loopback is more specific than the /1 routes, so the debug socket cannot capture itself. The accessory pipe is USB, not an IP route. DNS is \`State:/Network/Global/DNS\` (1.1.1.1 and 8.8.8.8). Lookups are ordinary UDP/53 inside the tunnel.

## What is intentionally limited

- Ping will not work. Android does not allow raw ICMP without root. TCP and UDP do.
- One shared frame stream can head-of-line block. That is the throughput ceiling, not USB-C bulk.
- Wireless adb, if you turned the debug checkbox on, breaks once the default route moves. Use a cable.
- The packet-tunnel Network Extension needs a paid Apple Developer team. The build you run tonight is the menu bar app plus a root \`utun\` helper. macOS asks for an admin password on Connect. That password is for utun, not for USB.
- A free Apple ID can ad-hoc sign the menu bar app. It cannot sign \`packet-tunnel-provider\`.
- \`spefi-tun\` is not sandboxed and links IOKit. This ad-hoc build needs no USB entitlement. Quit Android File Transfer if it has already claimed the phone.

## Android

1. Install Android Studio and open \`android/\`.
2. Let it install SDK 35 and create the Gradle wrapper if it asks.
3. Run \`dev.spefi.tether\` on the phone. Do not turn on Developer Options.
4. Tap **Start tethering**. Leave the notification up.
5. Plug in the cable. Accept Android’s “open Spefi for this accessory?” prompt the first time.
6. Tap **Allow background running** and, on Xiaomi / Oppo / Vivo / Samsung, set Spefi to Unrestricted plus autostart.

The service is a \`specialUse\` foreground service with a partial wake lock. Unplugging the cable tears down the Mac routes immediately. The phone notification stays until you tap Stop, so Doze does not kill the process while you plug the cable back in.

The **ADB debug fallback** checkbox is off by default. Turn it on only when you also enable USB debugging. It listens on \`127.0.0.1:8400\`.

## Mac

From \`macos/\`:

\`\`\`bash
chmod +x build.sh
./build.sh
open build/Spefi.app
\`\`\`

\`build.sh\` compiles \`Sources/Tun/aoa.c\` with clang, then links \`spefi-tun\` with \`-import-objc-header Sources/Tun/aoa.h -framework IOKit -framework CoreFoundation\`. The menu bar app itself does not link IOKit.

First launch: right-click the app, choose Open, confirm the ad-hoc signature.

The cable icon is in the menu bar. Connect:

1. Runs \`spefi-tun\` as root. No \`adb\` download unless **ADB debug fallback** is on.
2. Performs the AOA handshake and opens bulk interface 0.
3. Exchanges HELLO, then brings up \`utun\`, installs routes, and overrides global DNS.
4. Disconnect, a USB unplug, or a missed keepalive removes the routes and restores DNS.

Requires macOS 14 or later, Apple Silicon (\`arm64\`).

## Paid-team Network Extension

When you have a Developer ID team:

1. Create an app target plus a Packet Tunnel Extension target.
2. Extension principal class: \`PacketTunnelProvider\` (\`Sources/Extension/PacketTunnelProvider.swift\`).
3. Extension Info.plist: \`PacketTunnel.Info.plist\`.
4. Entitlements: \`PacketTunnel.entitlements\` (\`packet-tunnel-provider\`).
5. Embed the appex and use a development provisioning profile that includes Network Extensions.
6. That extension still uses the adb TCP fallback. AOA stays in the unsandboxed root helper. A sandboxed appex is the wrong place to claim a USB interface.

Do not ad-hoc sign that entitlement. macOS will refuse to start the extension.
`},{path:`android/settings.gradle.kts`,platform:`android`,body:`pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Spefi"
include(":app")
`},{path:`android/build.gradle.kts`,platform:`android`,body:`plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.1.0" apply false
}
`},{path:`android/gradle.properties`,platform:`android`,body:`org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`},{path:`android/app/build.gradle.kts`,platform:`android`,body:`plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "dev.spefi.tether"
    compileSdk = 35

    defaultConfig {
        applicationId = "dev.spefi.tether"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`},{path:`android/app/src/main/AndroidManifest.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CHANGE_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <uses-feature android:name="android.hardware.usb.accessory" android:required="false" />

    <application
        android:allowBackup="false"
        android:icon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.Spefi"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.hardware.usb.action.USB_ACCESSORY_ATTACHED" />
            </intent-filter>
            <meta-data
                android:name="android.hardware.usb.action.USB_ACCESSORY_ATTACHED"
                android:resource="@xml/accessory_filter" />
        </activity>

        <service
            android:name=".TetherService"
            android:exported="false"
            android:foregroundServiceType="specialUse"
            android:stopWithTask="false">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="usb_cellular_relay_for_macos" />
        </service>
    </application>
</manifest>
`},{path:`android/.../Protocol.kt`,platform:`android`,body:`package dev.spefi.tether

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
`},{path:`android/.../RelayServer.kt`,platform:`android`,body:`package dev.spefi.tether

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
        Log.i(TAG, "listening on 127.0.0.1:\${Protocol.PORT}")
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
                Log.i(TAG, "mac session ended: \${e.message}")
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
     * directly. The TCP listener passes \`running\` so Stop closes that session.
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
`},{path:`android/.../CellularBinder.kt`,platform:`android`,body:`package dev.spefi.tether

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import java.net.DatagramSocket
import java.net.Socket

/**
 * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)
 * cannot steal the 5G path. The Mac's packets never enter a VPN on this phone;
 * they leave through ordinary sockets on the mobile network.
 */
class CellularBinder(
    context: Context,
    private val onChanged: (Boolean) -> Unit,
) {
    private val cm = context.getSystemService(ConnectivityManager::class.java)
    @Volatile var network: Network? = null
        private set

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            this@CellularBinder.network = network
            cm.bindProcessToNetwork(network)
            onChanged(true)
        }

        override fun onLost(network: Network) {
            if (this@CellularBinder.network == network) {
                this@CellularBinder.network = null
                cm.bindProcessToNetwork(null)
                onChanged(false)
            }
        }
    }

    fun start() {
        val request = NetworkRequest.Builder()
            .addTransportType(NetworkCapabilities.TRANSPORT_CELLULAR)
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        cm.requestNetwork(request, callback)
    }

    fun stop() {
        try {
            cm.unregisterNetworkCallback(callback)
        } catch (_: Exception) {
        }
        cm.bindProcessToNetwork(null)
        network = null
    }

    fun bind(socket: Socket) {
        network?.bindSocket(socket)
    }

    fun bind(socket: DatagramSocket) {
        network?.bindSocket(socket)
    }
}
`},{path:`android/.../TetherService.kt`,platform:`android`,body:`package dev.spefi.tether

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
import android.util.Log
import java.io.FileInputStream
import java.io.FileOutputStream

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
    private var accessoryPfd: ParcelFileDescriptor? = null
    private var accessoryThread: Thread? = null
    private var detachRegistered = false
    private val gate = Any()
    private val usbGate = Any()
    private val main = Handler(Looper.getMainLooper())

    private val detachReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != UsbManager.ACTION_USB_ACCESSORY_DETACHED) return
            closeAccessory()
            publish {
                it.copy(
                    macConnected = false,
                    flows = 0,
                    detail = "Cable unplugged. Plug it back in. The relay stays awake.",
                )
            }
        }
    }

    override fun onBind(intent: Intent?): IBinder = LocalBinder()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            shutdown()
            stopSelf()
            return START_NOT_STICKY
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

    private fun ensureCore() {
        if (started) return
        started = true
        promoteToForeground("Starting cellular relay")
        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "spefi:tether").apply {
            setReferenceCounted(false)
            acquire()
        }
        val filter = IntentFilter(UsbManager.ACTION_USB_ACCESSORY_DETACHED)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(detachReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(detachReceiver, filter)
        }
        detachRegistered = true
        val binder = CellularBinder(this) { up ->
            publish { it.copy(cellular = up) }
        }
        cellular = binder
        binder.start()
        Log.i(
            TAG,
            "AOA \${AoaIdentity.MANUFACTURER} \${AoaIdentity.MODEL} \${AoaIdentity.DESCRIPTION} \${AoaIdentity.VERSION} \${AoaIdentity.URI} \${AoaIdentity.SERIAL}",
        )
        publish { _ ->
            Snapshot(
                running = true,
                macConnected = false,
                cellular = binder.network != null,
                flows = 0,
                detail = "Waiting for the USB accessory",
            )
        }
    }

    private fun startAdbRelay() {
        if (relay != null) return
        val binder = cellular ?: return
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
        publish { it.copy(detail = "ADB fallback listening on 127.0.0.1:\${Protocol.PORT}") }
    }

    private fun claimAttached() {
        val usb = getSystemService(UsbManager::class.java) ?: return
        val list = usb.accessoryList ?: return
        for (accessory in list) {
            if (usb.hasPermission(accessory)) openAccessory(accessory)
        }
    }

    private fun openAccessory(accessory: UsbAccessory) {
        val binder = cellular ?: return
        synchronized(usbGate) {
            if (accessoryThread?.isAlive == true) return
            val usb = getSystemService(UsbManager::class.java)
            if (!usb.hasPermission(accessory)) {
                publish { it.copy(detail = "Accept the USB accessory prompt, then tap start again.") }
                return
            }
            val pfd = usb.openAccessory(accessory)
            if (pfd == null) {
                publish { it.copy(detail = "Could not open the USB accessory.") }
                return
            }
            accessoryPfd = pfd
            val thread = Thread({
                val session = RelayServer(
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
                try {
                    val input = FileInputStream(pfd.fileDescriptor)
                    val output = FileOutputStream(pfd.fileDescriptor)
                    val reader = AccessoryReader(input)
                    publish { it.copy(detail = "USB accessory open") }
                    session.serveConnection({ reader.readFrame() }, output)
                } catch (e: Exception) {
                    Log.i(TAG, "accessory ended: \${e.message}")
                } finally {
                    closeAccessory()
                    publish {
                        it.copy(
                            macConnected = false,
                            flows = 0,
                            detail = "Cable unplugged. Plug it back in. The relay stays awake.",
                        )
                    }
                }
            }, "spefi-aoa")
            accessoryThread = thread
            thread.start()
        }
    }

    private fun closeAccessory() {
        val pfd: ParcelFileDescriptor?
        synchronized(usbGate) {
            pfd = accessoryPfd
            accessoryPfd = null
        }
        try {
            pfd?.close()
        } catch (_: Exception) {
        }
    }

    private fun shutdown() {
        if (!started && relay == null && accessoryThread == null) return
        started = false
        closeAccessory()
        accessoryThread?.join(1500)
        accessoryThread = null
        relay?.stop()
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
`},{path:`android/.../MainActivity.kt`,platform:`android`,body:`package dev.spefi.tether

import android.Manifest
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.widget.CheckBox
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import com.google.android.material.button.MaterialButton

class MainActivity : AppCompatActivity() {
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            boundBinder = binder as? TetherService.LocalBinder
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            boundBinder = null
            render()
        }
    }

    private var boundBinder: TetherService.LocalBinder? = null
    private var permissionRegistered = false

    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != ACTION_USB_PERMISSION) return
            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
            val accessory = TetherService.accessoryExtra(intent) ?: return
            if (granted) startTether(accessory)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
        findViewById<MaterialButton>(R.id.toggle).setOnClickListener { toggle() }
        findViewById<MaterialButton>(R.id.battery).setOnClickListener { askBatteryExemption() }
        handleUsb(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleUsb(intent)
    }

    override fun onStart() {
        super.onStart()
        val filter = IntentFilter(ACTION_USB_PERMISSION)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(permissionReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(permissionReceiver, filter)
        }
        permissionRegistered = true
        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)
        handler.post(tick)
    }

    override fun onStop() {
        handler.removeCallbacks(tick)
        if (permissionRegistered) {
            try {
                unregisterReceiver(permissionReceiver)
            } catch (_: Exception) {
            }
            permissionRegistered = false
        }
        try {
            unbindService(connection)
        } catch (_: Exception) {
        }
        super.onStop()
    }

    private fun handleUsb(intent: Intent?) {
        val accessory = TetherService.accessoryExtra(intent) ?: return
        startTether(accessory)
    }

    private fun toggle() {
        val running = boundBinder?.isRunning() == true
        if (running) {
            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
            return
        }
        val usb = getSystemService(UsbManager::class.java)
        val accessory = usb.accessoryList?.firstOrNull()
        if (accessory != null && !usb.hasPermission(accessory)) {
            val flags = PendingIntentFlags()
            val pending = android.app.PendingIntent.getBroadcast(
                this,
                3,
                Intent(ACTION_USB_PERMISSION).setPackage(packageName),
                flags,
            )
            usb.requestPermission(accessory, pending)
            return
        }
        startTether(accessory)
    }

    private fun startTether(accessory: UsbAccessory?) {
        val adb = findViewById<CheckBox>(R.id.adb_fallback).isChecked
        val intent = Intent(this, TetherService::class.java)
            .putExtra(TetherService.EXTRA_ADB, adb)
        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
    }

    private fun PendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= 31) {
            android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            android.app.PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    private fun askBatteryExemption() {
        val pm = getSystemService(PowerManager::class.java)
        if (pm.isIgnoringBatteryOptimizations(packageName)) return
        val intent = Intent(
            Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
            Uri.parse("package:$packageName"),
        )
        try {
            startActivity(intent)
        } catch (_: Exception) {
            startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
        }
    }

    private fun render() {
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val status = findViewById<TextView>(R.id.status)
        val detail = findViewById<TextView>(R.id.detail)
        val toggle = findViewById<MaterialButton>(R.id.toggle)
        val adb = findViewById<CheckBox>(R.id.adb_fallback)
        status.text = when {
            !snap.running -> "Stopped"
            snap.macConnected -> "Relaying"
            else -> "Waiting for the Mac"
        }
        detail.text = if (snap.running) {
            snap.detail
        } else {
            "Tap start, plug in the cable, and accept the USB accessory prompt."
        }
        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)
        adb.isEnabled = !snap.running
    }

    companion object {
        private const val ACTION_USB_PERMISSION = "dev.spefi.tether.USB_PERMISSION"
    }
}
`},{path:`android/.../activity_main.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#101410"
    android:orientation="vertical"
    android:padding="24dp">

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="@string/app_name"
        android:textColor="#E7F0E6"
        android:textSize="32sp"
        android:textStyle="bold" />

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="@string/subtitle"
        android:textColor="#93A396"
        android:textSize="15sp" />

    <TextView
        android:id="@+id/status"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="28dp"
        android:text="Stopped"
        android:textColor="#E7F0E6"
        android:textSize="20sp" />

    <TextView
        android:id="@+id/detail"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Tap start, plug in the cable, and accept the USB accessory prompt."
        android:textColor="#93A396"
        android:textSize="14sp" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/toggle"
        android:layout_width="match_parent"
        android:layout_height="88dp"
        android:layout_marginTop="28dp"
        android:backgroundTint="#D6FF4A"
        android:text="@string/start"
        android:textAllCaps="false"
        android:textColor="#142000"
        android:textSize="18sp" />

    <CheckBox
        android:id="@+id/adb_fallback"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:buttonTint="#D6FF4A"
        android:checked="false"
        android:minHeight="48dp"
        android:text="@string/adb_fallback"
        android:textColor="#93A396"
        android:textSize="14sp" />

    <com.google.android.material.button.MaterialButton
        android:id="@+id/battery"
        style="@style/Widget.Material3.Button.OutlinedButton"
        android:layout_width="match_parent"
        android:layout_height="56dp"
        android:layout_marginTop="12dp"
        android:text="@string/keep_awake"
        android:textAllCaps="false"
        android:textColor="#E7F0E6" />

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="24dp"
        android:text="On Xiaomi, Oppo, Vivo and Samsung, also set Spefi to Unrestricted battery and allow autostart. The foreground notification must stay visible while the screen is off."
        android:textColor="#93A396"
        android:textSize="13sp" />
</LinearLayout>
`},{path:`android/.../strings.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Spefi</string>
    <string name="start">Start tethering</string>
    <string name="stop">Stop tethering</string>
    <string name="keep_awake">Allow background running</string>
    <string name="subtitle">Shares this phone’s cellular link with a Mac over a USB cable. Developer Options stay off.</string>
    <string name="adb_fallback">ADB debug fallback (needs USB debugging)</string>
</resources>
`},{path:`android/.../themes.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Spefi" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">#D6FF4A</item>
        <item name="colorOnPrimary">#142000</item>
        <item name="android:statusBarColor">#101410</item>
        <item name="android:navigationBarColor">#101410</item>
        <item name="android:windowBackground">#101410</item>
    </style>
</resources>
`},{path:`android/.../ic_launcher.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#101410"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#D6FF4A"
        android:pathData="M22,54h64v8h-64z" />
    <path
        android:fillColor="#D6FF4A"
        android:pathData="M50,30h8v48h-8z" />
</vector>
`},{path:`android/.../accessory_filter.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- These three strings must match SPEFI_AOA_* in aoa.h and AoaIdentity.kt. -->
    <usb-accessory manufacturer="Spefi" model="Tether" version="1" />
</resources>
`},{path:`android/.../AoaIdentity.kt`,platform:`android`,body:`package dev.spefi.tether

/**
 * AOA identity sent by spefi-tun. accessory_filter.xml must use the same
 * manufacturer, model, and version, or Android will not offer this app.
 */
object AoaIdentity {
    const val MANUFACTURER = "Spefi"
    const val MODEL = "Tether"
    const val DESCRIPTION = "USB tether"
    const val VERSION = "1"
    const val URI = "https://spefi.dev"
    const val SERIAL = "spefi-1"
}
`},{path:`android/.../AccessoryReader.kt`,platform:`android`,body:`package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream

/**
 * Accessory InputStream rule: one read must ask for at least 16 KB.
 * Android drops the rest of a USB packet when the read is shorter than the
 * packet. Frame headers are parsed from this buffer. Never read 4 bytes
 * directly from the accessory stream.
 */
class AccessoryReader(private val input: InputStream) {
    private val chunk = ByteArray(32 * 1024)
    private var buf = ByteArray(64 * 1024)
    private var start = 0
    private var end = 0

    fun readFrame(): Protocol.Frame {
        while (true) {
            val available = end - start
            if (available >= 4) {
                val bodyLen = Protocol.read32(buf, start)
                if (bodyLen < 5 || bodyLen > Protocol.MAX_BODY) {
                    throw IOException("bad frame length $bodyLen")
                }
                val total = 4 + bodyLen
                if (available >= total) {
                    val type = buf[start + 4].toInt() and 0xFF
                    val id = Protocol.read32(buf, start + 5)
                    val payload = if (bodyLen == 5) {
                        ByteArray(0)
                    } else {
                        buf.copyOfRange(start + 9, start + total)
                    }
                    start += total
                    if (start == end) {
                        start = 0
                        end = 0
                    } else if (start >= chunk.size) {
                        compact()
                    }
                    return Protocol.Frame(type, id, payload)
                }
            }
            val n = readChunk()
            if (buf.size - end < n) {
                compact()
                if (buf.size - end < n) buf = buf.copyOf(end + n)
            }
            chunk.copyInto(buf, end, 0, n)
            end += n
        }
    }

    private fun readChunk(): Int {
        while (true) {
            val n = input.read(chunk)
            if (n < 0) throw EOFException()
            if (n > 0) return n
        }
    }

    private fun compact() {
        if (start == 0) return
        buf.copyInto(buf, 0, start, end)
        end -= start
        start = 0
    }
}
`},{path:`macos/build.sh`,platform:`macos`,body:`#!/bin/bash
# Ad-hoc menu bar app for Apple Silicon. No paid developer account.
# spefi-tun links IOKit itself. An unsandboxed ad-hoc binary needs no USB
# entitlement. The Network Extension target is source-only.
set -euo pipefail
cd "$(dirname "$0")"

SDK="$(xcrun --sdk macosx --show-sdk-path)"
TARGET="arm64-apple-macos14.0"
OUT="build"
APP="$OUT/Spefi.app"

rm -rf "$OUT"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

swiftc -O -sdk "$SDK" -target "$TARGET" -parse-as-library \\
  -framework SwiftUI -framework AppKit \\
  Sources/App/*.swift \\
  -o "$APP/Contents/MacOS/Spefi"

clang -O2 -arch arm64 -isysroot "$SDK" -mmacosx-version-min=14.0 \\
  -c Sources/Tun/aoa.c -o "$OUT/aoa.o"

swiftc -O -sdk "$SDK" -target "$TARGET" \\
  -import-objc-header Sources/Tun/aoa.h \\
  -framework IOKit -framework CoreFoundation \\
  Sources/Shared/*.swift Sources/Tun/*.swift \\
  "$OUT/aoa.o" \\
  -o "$APP/Contents/MacOS/spefi-tun"

cp Info.plist "$APP/Contents/Info.plist"
chmod +x "$APP/Contents/MacOS/Spefi" "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP"

echo "Built $APP"
echo "IOKit is linked into spefi-tun. No USB entitlement is required for this ad-hoc, unsandboxed helper."
echo "Right-click Spefi.app → Open the first time (ad-hoc signature)."
echo "The cable icon lives in the menu bar, not the Dock."
echo "Quit Android File Transfer if the phone is already claimed and the accessory handshake fails."
`},{path:`macos/Info.plist`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleExecutable</key>
    <string>Spefi</string>
    <key>CFBundleIdentifier</key>
    <string>dev.spefi.macos</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>Spefi</string>
    <key>CFBundleDisplayName</key>
    <string>Spefi</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>0.1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>14.0</string>
    <key>LSUIElement</key>
    <true/>
    <key>NSHighResolutionCapable</key>
    <true/>
</dict>
</plist>
`},{path:`macos/PacketTunnel.Info.plist`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDisplayName</key>
    <string>Spefi Tunnel</string>
    <key>CFBundleExecutable</key>
    <string>SpefiTunnel</string>
    <key>CFBundleIdentifier</key>
    <string>dev.spefi.macos.tunnel</string>
    <key>CFBundleName</key>
    <string>SpefiTunnel</string>
    <key>CFBundlePackageType</key>
    <string>XPC!</string>
    <key>CFBundleShortVersionString</key>
    <string>0.1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>14.0</string>
    <key>NSExtension</key>
    <dict>
        <key>NSExtensionPointIdentifier</key>
        <string>com.apple.networkextension.packet-tunnel</string>
        <key>NSExtensionPrincipalClass</key>
        <string>PacketTunnelProvider</string>
    </dict>
</dict>
</plist>
`},{path:`macos/Spefi.entitlements`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Not sandboxed. spefi-tun is a separate unsandboxed binary that links
         IOKit. An ad-hoc build needs no USB entitlement: IOKit user clients
         work outside the App Sandbox. packet-tunnel-provider is not granted here. -->
    <key>com.apple.security.app-sandbox</key>
    <false/>
    <key>com.apple.security.network.client</key>
    <true/>
</dict>
</plist>
`},{path:`macos/PacketTunnel.entitlements`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Requires a paid Apple Developer team and a provisioning profile. -->
    <key>com.apple.developer.networking.networkextension</key>
    <array>
        <string>packet-tunnel-provider</string>
    </array>
    <key>com.apple.security.app-sandbox</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.network.server</key>
    <true/>
</dict>
</plist>
`},{path:`macos/Sources/Shared/Protocol.swift`,platform:`macos`,body:`import Darwin

enum SpefiProto {
    static let version: UInt16 = 1
    static let port: UInt16 = 8400
    static let maxBody = 256 * 1024

    static let hello: UInt8 = 1
    static let helloAck: UInt8 = 2
    static let tcpOpen: UInt8 = 3
    static let tcpOpenOk: UInt8 = 4
    static let tcpOpenFail: UInt8 = 5
    static let tcpData: UInt8 = 6
    static let tcpClose: UInt8 = 7
    static let udpOpen: UInt8 = 8
    static let udpData: UInt8 = 9
    static let udpClose: UInt8 = 10
    static let ping: UInt8 = 11
    static let pong: UInt8 = 12
}

struct Frame {
    var type: UInt8
    var id: UInt32
    var payload: [UInt8]
}

enum LinkError: Error, CustomStringConvertible {
    case message(String)
    var description: String {
        switch self {
        case .message(let text): return text
        }
    }
}

func spefiErrno(_ what: String) -> LinkError {
    LinkError.message("\\(what): \\(String(cString: strerror(errno)))")
}

func encodeFrame(type: UInt8, id: UInt32, payload: [UInt8]) -> [UInt8] {
    var frame = [UInt8](repeating: 0, count: 9 + payload.count)
    put32(UInt32(1 + 4 + payload.count), &frame, 0)
    frame[4] = type
    put32(id, &frame, 5)
    if !payload.isEmpty {
        frame.replaceSubrange(9..<frame.count, with: payload)
    }
    return frame
}

/// Pulls one frame out of an in-memory buffer. Returns nil when the buffer
/// does not yet hold a whole frame and does not consume bytes in that case.
/// USB accessory streams must use this. A 4-byte read on that stream drops
/// the rest of the USB packet.
func takeFrame(from buffer: inout [UInt8]) throws -> Frame? {
    if buffer.count < 4 { return nil }
    let bodyLen = Int(read32(buffer, 0))
    if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
        throw LinkError.message("bad frame length \\(bodyLen)")
    }
    if buffer.count < 4 + bodyLen { return nil }
    let body = Array(buffer[4..<(4 + bodyLen)])
    buffer.removeFirst(4 + bodyLen)
    let payload = bodyLen == 5 ? [UInt8]() : Array(body[5..<bodyLen])
    return Frame(type: body[0], id: read32(body, 1), payload: payload)
}
`},{path:`macos/Sources/Shared/Checksum.swift`,platform:`macos`,body:`import Foundation

func put16(_ value: UInt16, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8(value >> 8)
    buf[offset + 1] = UInt8(value & 0xFF)
}

func put32(_ value: UInt32, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8((value >> 24) & 0xFF)
    buf[offset + 1] = UInt8((value >> 16) & 0xFF)
    buf[offset + 2] = UInt8((value >> 8) & 0xFF)
    buf[offset + 3] = UInt8(value & 0xFF)
}

func read16(_ buf: [UInt8], _ offset: Int) -> UInt16 {
    (UInt16(buf[offset]) << 8) | UInt16(buf[offset + 1])
}

func read32(_ buf: [UInt8], _ offset: Int) -> UInt32 {
    (UInt32(buf[offset]) << 24) | (UInt32(buf[offset + 1]) << 16) |
        (UInt32(buf[offset + 2]) << 8) | UInt32(buf[offset + 3])
}

/// One's complement internet checksum. A result of 0 is valid; TCP callers
/// must substitute 0xFFFF when the computed checksum is 0.
func internetChecksum(_ data: [UInt8]) -> UInt16 {
    var sum: UInt32 = 0
    var i = 0
    while i + 1 < data.count {
        sum &+= (UInt32(data[i]) << 8) | UInt32(data[i + 1])
        i += 2
    }
    if i < data.count { sum &+= UInt32(data[i]) << 8 }
    while sum > 0xFFFF {
        sum = (sum & 0xFFFF) &+ (sum >> 16)
    }
    return ~UInt16(truncatingIfNeeded: sum)
}

func tcpChecksum4(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(12 + tcp.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    buf.append(0)
    buf.append(6)
    let len = UInt16(tcp.count)
    buf.append(UInt8(len >> 8))
    buf.append(UInt8(len & 0xFF))
    buf.append(contentsOf: tcp)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}

func udpChecksum6(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: udp, proto: 17)
}

func tcpChecksum6(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: tcp, proto: 6)
}

private func transportChecksum6(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(40 + segment.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    let len = UInt32(segment.count)
    buf.append(UInt8((len >> 24) & 0xFF))
    buf.append(UInt8((len >> 16) & 0xFF))
    buf.append(UInt8((len >> 8) & 0xFF))
    buf.append(UInt8(len & 0xFF))
    buf.append(0)
    buf.append(0)
    buf.append(0)
    buf.append(proto)
    buf.append(contentsOf: segment)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}
`},{path:`macos/Sources/Shared/FrameLink.swift`,platform:`macos`,body:`import Darwin
import Foundation

protocol RelayLink: AnyObject {
    func hello() throws
    func close()
    func waitReadable(ms: Int32) -> Bool
    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws
    func recv() throws -> Frame
}

/// TCP connection to 127.0.0.1. Only the \`--adb\` debug path uses this.
/// \`adb forward\` bridges it to the phone. Normal connects use AOA bulk pipes.
final class FrameLink: RelayLink {
    let fd: Int32
    private let writeLock = NSLock()
    private var dead = false

    private init(fd: Int32) { self.fd = fd }

    static func connect(port: UInt16) throws -> FrameLink {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { throw spefiErrno("socket") }
        var one: Int32 = 1
        setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))
        var buf: Int32 = 512 * 1024
        setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &buf, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &buf, socklen_t(MemoryLayout<Int32>.size))

        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = port.bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc != 0 {
            let err = errno
            close(fd)
            errno = err
            throw spefiErrno("connect 127.0.0.1:\\(port)")
        }
        return FrameLink(fd: fd)
    }

    func hello() throws {
        try send(type: SpefiProto.hello, id: 0, payload: [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ])
        let reply = try recv()
        if reply.type != SpefiProto.helloAck {
            throw LinkError.message("phone did not ack hello (type \\(reply.type))")
        }
    }

    func close() {
        writeLock.lock()
        dead = true
        writeLock.unlock()
        Darwin.close(fd)
    }

    func waitReadable(ms: Int32) -> Bool {
        var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0)
        let rc = poll(&p, 1, ms)
        return rc > 0
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        var frame = [UInt8](repeating: 0, count: 9 + payload.count)
        put32(UInt32(1 + 4 + payload.count), &frame, 0)
        frame[4] = type
        put32(id, &frame, 5)
        if !payload.isEmpty {
            frame.replaceSubrange(9..<frame.count, with: payload)
        }
        try writeFully(frame)
    }

    func recv() throws -> Frame {
        let lenBuf = try readFully(4)
        let bodyLen = Int(read32(lenBuf, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
            throw LinkError.message("bad frame length \\(bodyLen)")
        }
        let body = try readFully(bodyLen)
        let type = body[0]
        let id = read32(body, 1)
        let payload = bodyLen == 5 ? [] : Array(body[5..<bodyLen])
        return Frame(type: type, id: id, payload: payload)
    }

    private func writeFully(_ bytes: [UInt8]) throws {
        writeLock.lock()
        defer { writeLock.unlock() }
        if dead { throw LinkError.message("link closed") }
        try bytes.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    throw spefiErrno("write")
                }
                off += n
            }
        }
    }

    private func readFully(_ count: Int) throws -> [UInt8] {
        var buf = [UInt8](repeating: 0, count: count)
        var off = 0
        while off < count {
            let n = buf.withUnsafeMutableBytes { raw -> Int in
                guard let base = raw.baseAddress else { return -1 }
                return Darwin.read(fd, base.advanced(by: off), count - off)
            }
            if n == 0 { throw LinkError.message("phone closed the relay") }
            if n < 0 {
                if errno == EINTR { continue }
                throw spefiErrno("read")
            }
            off += n
        }
        return buf
    }
}

func endpointPayload(af: UInt8, addr: [UInt8], port: UInt16) -> [UInt8] {
    var payload = [UInt8](repeating: 0, count: 19)
    payload[0] = af
    for i in 0..<min(16, addr.count) { payload[1 + i] = addr[i] }
    put16(port, &payload, 17)
    return payload
}
`},{path:`macos/Sources/Shared/NatEngine.swift`,platform:`macos`,body:`import Foundation

struct FlowKey: Hashable {
    var af: UInt8
    var src: Data
    var srcPort: UInt16
    var dst: Data
    var dstPort: UInt16
}

private struct Effects {
    var frames: [(UInt8, UInt32, [UInt8])] = []
    var packets: [(UInt8, [UInt8])] = []
}

final class Flow {
    let id: UInt32
    let key: FlowKey
    let udp: Bool
    var peerScale: UInt8 = 0
    var clientNext: UInt32 = 0
    var ourIsn: UInt32 = 0
    var sndUna: UInt32 = 0
    var sndNxt: UInt32 = 0
    var peerWindow: UInt32 = 65535
    var sendBuf: [UInt8] = []
    var clientFin = false
    var serverFin = false
    var synAckSent = false
    var opening = false
    var lastActive = Date()

    init(id: UInt32, key: FlowKey, udp: Bool) {
        self.id = id
        self.key = key
        self.udp = udp
    }
}

/// Userspace NAT. Apps on the Mac think they are talking to the real server.
/// Each TCP flow becomes one spliced socket on the phone; UDP datagrams are
/// framed the same way. Window scale 7 keeps the local window near 8 MB so a
/// 300 Mbps 5G path is not capped by a 64 KB window.
final class NatEngine {
    let link: RelayLink
    var onOutgoingPacket: ((UInt8, [UInt8]) -> Void)?
    private(set) var linkDead = false
    private(set) var lastPong = Date()
    private(set) var sawPong = false

    private var flows: [FlowKey: Flow] = [:]
    private var byId: [UInt32: Flow] = [:]
    private var nextId: UInt32 = 1
    private var ipIdent: UInt16 = 1
    private let lock = NSLock()
    private var stopped = false
    private var lastPing = Date.distantPast

    init(link: RelayLink) {
        self.link = link
    }

    var flowCount: Int {
        lock.lock()
        defer { lock.unlock() }
        return flows.count
    }

    func requestStop() {
        lock.lock()
        stopped = true
        lock.unlock()
        link.close()
    }

    func ingest(ip: [UInt8]) {
        let effects = mutate { effects in
            self.handleIP(ip, effects: &effects)
        }
        flush(effects)
    }

    /// Blocks until the phone link dies or \`requestStop\` closes it.
    func pumpPhone() {
        while !isStopped {
            if buffersTooFull() {
                Thread.sleep(forTimeInterval: 0.002)
                continue
            }
            if Date().timeIntervalSince(lastPing) > 3 {
                lastPing = Date()
                try? link.send(type: SpefiProto.ping, id: 0, payload: [])
                sweepUdp()
            }
            if !link.waitReadable(ms: 200) { continue }
            do {
                let frame = try link.recv()
                let effects = mutate { effects in
                    self.handleFrame(frame, effects: &effects)
                }
                flush(effects)
            } catch {
                break
            }
        }
        linkDead = true
    }

    private func isStopped() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return stopped
    }

    private func buffersTooFull() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        for flow in flows.values where flow.sendBuf.count > 1_000_000 { return true }
        return false
    }

    private func sweepUdp() {
        let effects = mutate { effects in
            let now = Date()
            for flow in self.flows.values where flow.udp && now.timeIntervalSince(flow.lastActive) > 45 {
                effects.frames.append((SpefiProto.udpClose, flow.id, []))
                self.flows.removeValue(forKey: flow.key)
                self.byId.removeValue(forKey: flow.id)
            }
        }
        flush(effects)
    }

    private func mutate(_ body: (inout Effects) -> Void) -> Effects {
        var effects = Effects()
        lock.lock()
        body(&effects)
        lock.unlock()
        return effects
    }

    private func flush(_ effects: Effects) {
        for frame in effects.frames {
            try? link.send(type: frame.0, id: frame.1, payload: frame.2)
        }
        for packet in effects.packets {
            onOutgoingPacket?(packet.0, packet.1)
        }
    }

    private func handleFrame(_ frame: Frame, effects: inout Effects) {
        switch frame.type {
        case SpefiProto.pong:
            lastPong = Date()
            sawPong = true
        case SpefiProto.tcpOpenOk:
            guard let flow = byId[frame.id], !flow.udp else { return }
            sendSynAck(flow, effects: &effects)
        case SpefiProto.tcpOpenFail:
            guard let flow = byId[frame.id] else { return }
            effects.packets.append((flow.key.af, rstPacket(flow)))
            drop(flow)
        case SpefiProto.tcpData:
            guard let flow = byId[frame.id], flow.synAckSent else { return }
            flow.lastActive = Date()
            flow.sendBuf.append(contentsOf: frame.payload)
            flushSend(flow, effects: &effects)
        case SpefiProto.tcpClose:
            guard let flow = byId[frame.id] else { return }
            if !flow.serverFin {
                flow.serverFin = true
                if flow.synAckSent { sendFin(flow, effects: &effects) }
            }
            if flow.clientFin { drop(flow) }
        case SpefiProto.udpData:
            guard let flow = byId[frame.id], flow.udp else { return }
            flow.lastActive = Date()
            effects.packets.append((flow.key.af, udpPacket(flow, payload: frame.payload)))
        case SpefiProto.udpClose:
            if let flow = byId[frame.id] { drop(flow) }
        default:
            break
        }
    }

    private func handleIP(_ ip: [UInt8], effects: inout Effects) {
        guard let first = ip.first else { return }
        if first >> 4 == 4 {
            handle4(ip, effects: &effects)
        } else if first >> 4 == 6 {
            handle6(ip, effects: &effects)
        }
    }

    private func handle4(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 20 else { return }
        let ihl = Int(ip[0] & 0x0F) * 4
        guard ihl >= 20, ip.count >= ihl else { return }
        let frag = (UInt16(ip[6]) << 8) | UInt16(ip[7])
        if (frag & 0x3FFF) != 0 { return }
        let total = Int(read16(ip, 2))
        let end = min(ip.count, max(total, ihl))
        let src = Array(ip[12..<16])
        let dst = Array(ip[16..<20])
        if dst[0] >= 224 || dst == [255, 255, 255, 255] { return }
        let segment = Array(ip[ihl..<end])
        switch ip[9] {
        case 6:
            handleTcp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        case 17:
            handleUdp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        default:
            break
        }
    }

    private func handle6(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 40 else { return }
        let next = ip[6]
        guard next == 6 || next == 17 else { return }
        let payloadLen = Int(read16(ip, 4))
        let end = min(ip.count, 40 + payloadLen)
        guard end >= 40 else { return }
        let src = Array(ip[8..<24])
        let dst = Array(ip[24..<40])
        if dst[0] == 0xFF { return }
        let segment = Array(ip[40..<end])
        if next == 6 {
            handleTcp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        } else {
            handleUdp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        }
    }

    private func handleTcp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 20 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let seq = read32(segment, 4)
        let ack = read32(segment, 8)
        let dataOff = Int(segment[12] >> 4) * 4
        guard dataOff >= 20, segment.count >= dataOff else { return }
        let flags = segment[13]
        let window = read16(segment, 14)
        let payload = Array(segment[dataOff...])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)

        if flags & 0x02 != 0 && flags & 0x10 == 0 {
            if flows[key] != nil { return }
            let flow = Flow(id: nextId, key: key, udp: false)
            nextId &+= 1
            flow.opening = true
            flow.clientNext = seq &+ 1
            flow.ourIsn = UInt32.random(in: 1...UInt32.max - 2)
            flow.peerScale = parseScale(segment, dataOff: dataOff)
            flow.peerWindow = UInt32(window) << UInt32(flow.peerScale)
            if flow.peerWindow == 0 { flow.peerWindow = 65535 }
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.tcpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))
            return
        }

        guard let flow = flows[key] else { return }
        flow.lastActive = Date()
        if flags & 0x04 != 0 {
            effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
            drop(flow)
            return
        }
        if flags & 0x10 != 0, flow.synAckSent {
            let advance = Int32(bitPattern: ack &- flow.sndUna)
            let within = Int32(bitPattern: ack &- flow.sndNxt) <= 0
            if advance > 0 && within { flow.sndUna = ack }
            let scaled = UInt32(window) << UInt32(flow.peerScale)
            flow.peerWindow = scaled == 0 ? 0 : scaled
            flushSend(flow, effects: &effects)
        }
        if !flow.synAckSent { return }
        if !payload.isEmpty {
            if seq == flow.clientNext {
                effects.frames.append((SpefiProto.tcpData, flow.id, payload))
                flow.clientNext &+= UInt32(payload.count)
                sendAck(flow, effects: &effects)
            } else if Int32(bitPattern: seq &- flow.clientNext) < 0 {
                sendAck(flow, effects: &effects)
            }
        }
        if flags & 0x01 != 0 {
            let finSeq = seq &+ UInt32(payload.count)
            if finSeq == flow.clientNext && !flow.clientFin {
                flow.clientFin = true
                flow.clientNext &+= 1
                effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))
                sendFin(flow, effects: &effects)
                if flow.serverFin { drop(flow) }
            }
        }
    }

    private func handleUdp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 8 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let length = Int(read16(segment, 4))
        let end = min(segment.count, max(length, 8))
        guard end >= 8 else { return }
        let payload = Array(segment[8..<end])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)
        let flow: Flow
        if let existing = flows[key] {
            flow = existing
        } else {
            flow = Flow(id: nextId, key: key, udp: true)
            nextId &+= 1
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.udpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))
        }
        flow.lastActive = Date()
        effects.frames.append((SpefiProto.udpData, flow.id, payload))
    }

    private func sendSynAck(_ flow: Flow, effects: inout Effects) {
        if flow.synAckSent { return }
        flow.synAckSent = true
        flow.opening = false
        flow.sndUna = flow.ourIsn
        flow.sndNxt = flow.ourIsn &+ 1
        let options = synOptions()
        let packet = tcpPacket(
            flow: flow,
            seq: flow.ourIsn,
            ack: flow.clientNext,
            flags: 0x12,
            payload: [],
            options: options
        )
        effects.packets.append((flow.key.af, packet))
    }

    private func sendAck(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x10, payload: [], options: [])
        effects.packets.append((flow.key.af, packet))
    }

    private func sendFin(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x11, payload: [], options: [])
        flow.sndNxt &+= 1
        effects.packets.append((flow.key.af, packet))
    }

    private func flushSend(_ flow: Flow, effects: inout Effects) {
        guard flow.synAckSent else { return }
        while !flow.sendBuf.isEmpty {
            let room = Int32(bitPattern: (flow.sndUna &+ flow.peerWindow) &- flow.sndNxt)
            if room <= 0 { break }
            let n = min(flow.sendBuf.count, Int(room), 1240)
            let chunk = Array(flow.sendBuf.prefix(n))
            flow.sendBuf.removeFirst(n)
            let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x18, payload: chunk, options: [])
            flow.sndNxt &+= UInt32(n)
            effects.packets.append((flow.key.af, packet))
        }
    }

    private func drop(_ flow: Flow) {
        flows.removeValue(forKey: flow.key)
        byId.removeValue(forKey: flow.id)
    }

    private func rstPacket(_ flow: Flow) -> [UInt8] {
        tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x14, payload: [], options: [])
    }

    private func synOptions() -> [UInt8] {
        let mss: UInt16 = 1240
        return [
            2, 4, UInt8(mss >> 8), UInt8(mss & 0xFF),
            1,
            3, 3, 7,
            1, 1,
            4, 2,
        ]
    }

    private func parseScale(_ tcp: [UInt8], dataOff: Int) -> UInt8 {
        var i = 20
        while i < dataOff && i < tcp.count {
            let kind = tcp[i]
            if kind == 0 { break }
            if kind == 1 { i += 1; continue }
            if i + 1 >= tcp.count { break }
            let len = Int(tcp[i + 1])
            if len < 2 || i + len > dataOff { break }
            if kind == 3 && len == 3 && i + 2 < tcp.count {
                return tcp[i + 2]
            }
            i += len
        }
        return 0
    }

    private func tcpPacket(flow: Flow, seq: UInt32, ack: UInt32, flags: UInt8, payload: [UInt8], options: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        let srcPort = flow.key.dstPort
        let dstPort = flow.key.srcPort
        if flow.key.af == 6 {
            return build6(proto: 6, src: src, dst: dst, segment: tcpSegment(
                srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,
                checksum: { tcp in tcpChecksum6(src: src, dst: dst, tcp: tcp) }
            ))
        }
        return build4(proto: 6, src: src, dst: dst, segment: tcpSegment(
            srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,
            checksum: { tcp in tcpChecksum4(src: src, dst: dst, tcp: tcp) }
        ))
    }

    private func udpPacket(_ flow: Flow, payload: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        var udp = [UInt8](repeating: 0, count: 8 + payload.count)
        put16(flow.key.dstPort, &udp, 0)
        put16(flow.key.srcPort, &udp, 2)
        put16(UInt16(udp.count), &udp, 4)
        udp.replaceSubrange(8..<udp.count, with: payload)
        if flow.key.af == 6 {
            let c = udpChecksum6(src: src, dst: dst, udp: udp)
            put16(c, &udp, 6)
            return build6(proto: 17, src: src, dst: dst, segment: udp)
        }
        return build4(proto: 17, src: src, dst: dst, segment: udp)
    }

    private func tcpSegment(
        srcPort: UInt16, dstPort: UInt16, seq: UInt32, ack: UInt32, flags: UInt8,
        payload: [UInt8], options: [UInt8], checksum: ([UInt8]) -> UInt16
    ) -> [UInt8] {
        let headerLen = 20 + options.count
        var tcp = [UInt8](repeating: 0, count: headerLen + payload.count)
        put16(srcPort, &tcp, 0)
        put16(dstPort, &tcp, 2)
        put32(seq, &tcp, 4)
        put32(ack, &tcp, 8)
        tcp[12] = UInt8(headerLen / 4) << 4
        tcp[13] = flags
        put16(65535, &tcp, 14)
        if !options.isEmpty { tcp.replaceSubrange(20..<20 + options.count, with: options) }
        if !payload.isEmpty { tcp.replaceSubrange(headerLen..<tcp.count, with: payload) }
        let c = checksum(tcp)
        put16(c, &tcp, 16)
        return tcp
    }

    private func build4(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 20 + segment.count)
        ip[0] = 0x45
        put16(UInt16(ip.count), &ip, 2)
        put16(ipIdent, &ip, 4)
        ipIdent &+= 1
        put16(0x4000, &ip, 6)
        ip[8] = 64
        ip[9] = proto
        ip.replaceSubrange(12..<16, with: src.prefix(4))
        ip.replaceSubrange(16..<20, with: dst.prefix(4))
        let c = internetChecksum(Array(ip[0..<20]))
        put16(c, &ip, 10)
        ip.replaceSubrange(20..<ip.count, with: segment)
        return ip
    }

    private func build6(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 40 + segment.count)
        ip[0] = 0x60
        put16(UInt16(segment.count), &ip, 4)
        ip[6] = proto
        ip[7] = 64
        let src16 = pad16(src)
        let dst16 = pad16(dst)
        ip.replaceSubrange(8..<24, with: src16)
        ip.replaceSubrange(24..<40, with: dst16)
        ip.replaceSubrange(40..<ip.count, with: segment)
        return ip
    }

    private func pad16(_ addr: [UInt8]) -> [UInt8] {
        if addr.count >= 16 { return Array(addr.prefix(16)) }
        return addr + [UInt8](repeating: 0, count: 16 - addr.count)
    }
}
`},{path:`macos/Sources/Tun/Utun.swift`,platform:`macos`,body:`import Darwin
import Foundation

struct Utun {
    let fd: Int32
    let name: String

    static func open() throws -> Utun {
        let fd = socket(PF_SYSTEM, SOCK_DGRAM, SYSPROTO_CONTROL)
        if fd < 0 { throw spefiErrno("socket") }

        // ctl_info is u32 id + 96-byte name. CTLIOCGINFO = _IOWR('N', 3, ctl_info).
        var info = [UInt8](repeating: 0, count: 100)
        let cName = Array("com.apple.net.utun_control".utf8)
        for (i, byte) in cName.enumerated() { info[4 + i] = byte }
        let ioctlRc = info.withUnsafeMutableBytes { raw -> Int32 in
            guard let p = raw.baseAddress else { return -1 }
            return ioctl(fd, CUnsignedLong(0xC0644E03), p)
        }
        if ioctlRc != 0 {
            close(fd)
            throw spefiErrno("CTLIOCGINFO")
        }
        let ctlId = info.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 0, as: UInt32.self) }

        var addr = sockaddr_ctl()
        addr.sc_len = UInt8(MemoryLayout<sockaddr_ctl>.size)
        addr.sc_family = UInt8(AF_SYSTEM)
        addr.ss_sysaddr = UInt16(AF_SYS_CONTROL)
        addr.sc_id = ctlId
        addr.sc_unit = 0
        let connectRc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                connect(fd, sap, socklen_t(MemoryLayout<sockaddr_ctl>.size))
            }
        }
        if connectRc != 0 {
            let err = errno
            close(fd)
            errno = err
            throw spefiErrno("connect utun")
        }

        var ifname = [CChar](repeating: 0, count: Int(IFNAMSIZ))
        var iflen = socklen_t(ifname.count)
        if getsockopt(fd, SYSPROTO_CONTROL, 2, &ifname, &iflen) != 0 {
            close(fd)
            throw spefiErrno("UTUN_OPT_IFNAME")
        }
        var tv = timeval(tv_sec: 0, tv_usec: 400_000)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        return Utun(fd: fd, name: String(cString: ifname))
    }

    /// Darwin prefixes utun packets with a 4-byte address family in network order.
    func readPacket() -> (af: UInt8, ip: [UInt8])? {
        var buf = [UInt8](repeating: 0, count: 65536)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let p = raw.baseAddress else { return -1 }
            return Darwin.read(fd, p, raw.count)
        }
        if n < 0 {
            if errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR { return nil }
            return nil
        }
        if n <= 4 { return nil }
        let ip = Array(buf[4..<n])
        let af: UInt8 = (ip[0] >> 4) == 6 ? 6 : 4
        return (af, ip)
    }

    func writePacket(ip: [UInt8]) throws {
        guard let first = ip.first else { return }
        var frame = [UInt8](repeating: 0, count: 4 + ip.count)
        frame[3] = (first >> 4) == 6 ? 30 : 2
        frame.replaceSubrange(4..<frame.count, with: ip)
        try frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    throw spefiErrno("utun write")
                }
                off += n
            }
        }
    }

    func closeFd() { close(fd) }
}
`},{path:`macos/Sources/Tun/Routes.swift`,platform:`macos`,body:`import Foundation

@discardableResult
func runTool(_ path: String, _ args: [String]) -> (Int32, String) {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: path)
    process.arguments = args
    let pipe = Pipe()
    process.standardOutput = pipe
    process.standardError = pipe
    do {
        try process.run()
    } catch {
        return (-1, "\\(error)")
    }
    process.waitUntilExit()
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
}

/// Owns the utun addresses, the two /1 default routes, and a global DNS
/// override. None of this touches the Wi-Fi service, so it still works when
/// Wi-Fi is powered off.
final class RouteKeeper {
    let ifname: String
    private var installed: [([String])] = []
    private var replacedDNS = false
    private var hadDNS = false

    init(ifname: String) { self.ifname = ifname }

    func install() throws {
        let ifconfig = "/sbin/ifconfig"
        let v4 = runTool(ifconfig, [ifname, "inet", "10.66.66.1", "10.66.66.1", "netmask", "255.255.255.255", "up"])
        if v4.0 != 0 {
            let alt = runTool(ifconfig, [ifname, "inet", "10.66.66.1/32", "10.66.66.1", "up"])
            if alt.0 != 0 { throw LinkError.message("ifconfig failed: \\(v4.1) \\(alt.1)") }
        }
        _ = runTool(ifconfig, [ifname, "mtu", "1280"])
        _ = runTool(ifconfig, [ifname, "inet6", "fd66:66::1", "prefixlen", "128"])

        try addRoute(["-net", "0.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        try addRoute(["-net", "128.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "::", "-prefixlen", "1", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "8000::", "-prefixlen", "1", "-interface", ifname])
        saveAndSetDNS()
    }

    func restore() {
        for args in installed.reversed() {
            _ = runTool("/sbin/route", ["-n", "delete"] + args)
        }
        installed.removeAll()
        restoreDNS()
    }

    private func addRoute(_ args: [String]) throws {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 != 0 { throw LinkError.message("route \\(args.joined(separator: " ")): \\(result.1)") }
        installed.append(args)
    }

    private func addRouteOptional(_ args: [String]) -> Bool {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 == 0 { installed.append(args) }
        return result.0 == 0
    }

    private func saveAndSetDNS() {
        let probe = shellScutil("show State:/Network/Global/DNS\\nquit\\n")
        hadDNS = probe.contains("ServerAddresses")
        if hadDNS {
            _ = shellScutil("get State:/Network/Global/DNS\\nset State:/Network/Spefi/SavedDNS\\nquit\\n")
        }
        _ = shellScutil("d.init\\nd.add ServerAddresses * 1.1.1.1 8.8.8.8\\nset State:/Network/Global/DNS\\nquit\\n")
        replacedDNS = true
    }

    private func restoreDNS() {
        guard replacedDNS else { return }
        if hadDNS {
            _ = shellScutil(
                "get State:/Network/Spefi/SavedDNS\\nset State:/Network/Global/DNS\\nremove State:/Network/Spefi/SavedDNS\\nquit\\n"
            )
        } else {
            _ = shellScutil("remove State:/Network/Global/DNS\\nquit\\n")
        }
        replacedDNS = false
    }

    private func shellScutil(_ script: String) -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/sbin/scutil")
        let input = Pipe()
        let output = Pipe()
        process.standardInput = input
        process.standardOutput = output
        process.standardError = output
        do { try process.run() } catch { return "\\(error)" }
        input.fileHandleForWriting.write(Data(script.utf8))
        input.fileHandleForWriting.closeFile()
        process.waitUntilExit()
        let data = output.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8) ?? ""
    }
}
`},{path:`macos/Sources/Tun/aoa.h`,platform:`macos`,body:`#pragma once
#include <stdint.h>

/* These six strings are the AOA identity. accessory_filter.xml and
   AoaIdentity.kt must use the same manufacturer, model, and version. */
#define SPEFI_AOA_MANUFACTURER "Spefi"
#define SPEFI_AOA_MODEL "Tether"
#define SPEFI_AOA_DESCRIPTION "USB tether"
#define SPEFI_AOA_VERSION "1"
#define SPEFI_AOA_URI "https://spefi.dev"
#define SPEFI_AOA_SERIAL "spefi-1"

typedef struct SpefiAoa SpefiAoa;

/* 0 on success. On failure *out is NULL and err is a short message. */
int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len);
void spefi_aoa_close(SpefiAoa *dev);
/* >0 bytes, 0 on timeout, <0 on unplug or I/O error. */
int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms);
int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms);
`},{path:`macos/Sources/Tun/aoa.c`,platform:`macos`,body:`#include "aoa.h"

#include <CoreFoundation/CoreFoundation.h>
#include <IOKit/IOCFPlugIn.h>
#include <IOKit/IOKitLib.h>
#include <IOKit/usb/IOUSBLib.h>
#include <IOKit/usb/USB.h>

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <pthread.h>

#define GOOGLE_VID 0x18D1
#define APPLE_VID 0x05AC

struct SpefiAoa {
    IOUSBDeviceInterface500 **dev;
    IOUSBInterfaceInterface500 **intf;
    UInt8 in_pipe;
    UInt8 out_pipe;
    pthread_mutex_t mu;
    int refs;
    int closed;
};

/* refs starts at 1 for the owner. In-flight read/write take another ref so
   close can AbortPipe without freeing the interface under IOKit. */

static void set_err(char *err, int err_len, const char *msg) {
    if (err == NULL || err_len <= 0) return;
    snprintf(err, (size_t)err_len, "%s", msg);
}

static int vid_pid(io_service_t service, int *vid, int *pid) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBVendorID), kCFAllocatorDefault, 0);
    CFTypeRef p = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBProductID), kCFAllocatorDefault, 0);
    int ok = 0;
    if (v && p && CFGetTypeID(v) == CFNumberGetTypeID() && CFGetTypeID(p) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, vid);
        CFNumberGetValue((CFNumberRef)p, kCFNumberSInt32Type, pid);
        ok = 1;
    }
    if (v) CFRelease(v);
    if (p) CFRelease(p);
    return ok;
}

static int is_accessory_pid(int pid) {
    return pid >= 0x2D00 && pid <= 0x2D05;
}

static int is_hub(io_service_t service) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBDeviceClass), kCFAllocatorDefault, 0);
    int cls = -1;
    if (v && CFGetTypeID(v) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, &cls);
    }
    if (v) CFRelease(v);
    return cls == kUSBHubClass;
}

static IOUSBDeviceInterface500 **open_device(io_service_t service, int seize) {
    IOCFPlugInInterface **plugin = NULL;
    SInt32 score = 0;
    IOUSBDeviceInterface500 **dev = NULL;
    if (IOCreatePlugInInterfaceForService(service, kIOUSBDeviceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) != kIOReturnSuccess || plugin == NULL) {
        return NULL;
    }
    (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBDeviceInterfaceID500), (LPVOID *)&dev);
    (*plugin)->Release(plugin);
    if (dev == NULL) return NULL;
    IOReturn kr = seize ? (*dev)->USBDeviceOpenSeize(dev) : (*dev)->USBDeviceOpen(dev);
    if (kr != kIOReturnSuccess) {
        (*dev)->Release(dev);
        return NULL;
    }
    return dev;
}

static void close_device(IOUSBDeviceInterface500 **dev) {
    if (dev == NULL) return;
    (*dev)->USBDeviceClose(dev);
    (*dev)->Release(dev);
}

static IOReturn control(IOUSBDeviceInterface500 **dev, UInt8 request_type, UInt8 request, UInt16 index, void *data, UInt16 length) {
    IOUSBDevRequestTO req;
    memset(&req, 0, sizeof(req));
    req.bmRequestType = request_type;
    req.bRequest = request;
    req.wValue = 0;
    req.wIndex = index;
    req.wLength = length;
    req.pData = data;
    req.noDataTimeout = 300;
    req.completionTimeout = 800;
    return (*dev)->DeviceRequestTO(dev, &req);
}

static int get_protocol(IOUSBDeviceInterface500 **dev, UInt16 *version) {
    UInt16 value = 0;
    IOReturn kr = control(
        dev,
        USBmakebmRequestType(kUSBIn, kUSBVendor, kUSBDevice),
        51,
        0,
        &value,
        sizeof(value));
    if (kr != kIOReturnSuccess) return 0;
    *version = value;
    return value >= 1;
}

static int send_identity(IOUSBDeviceInterface500 **dev) {
    const char *strings[6] = {
        SPEFI_AOA_MANUFACTURER,
        SPEFI_AOA_MODEL,
        SPEFI_AOA_DESCRIPTION,
        SPEFI_AOA_VERSION,
        SPEFI_AOA_URI,
        SPEFI_AOA_SERIAL,
    };
    UInt8 out_type = USBmakebmRequestType(kUSBOut, kUSBVendor, kUSBDevice);
    for (UInt16 i = 0; i < 6; i++) {
        /* AOA wants the trailing NUL inside wLength. */
        UInt16 len = (UInt16)(strlen(strings[i]) + 1);
        if (control(dev, out_type, 52, i, (void *)strings[i], len) != kIOReturnSuccess) return 0;
    }
    if (control(dev, out_type, 53, 0, NULL, 0) != kIOReturnSuccess) return 0;
    return 1;
}

/* Returns 1 if a phone was switched. The device handle is closed before return
   so the kernel can drop the old enumeration. */
static int switch_one(io_service_t service) {
    int vid = 0, pid = 0;
    if (!vid_pid(service, &vid, &pid)) return 0;
    if (vid == APPLE_VID || vid == 0) return 0;
    if (is_hub(service)) return 0;
    if (is_accessory_pid(pid) && vid == GOOGLE_VID) return 0;
    /* Open first so a keyboard is not seized. Seize only if a driver already
       holds the phone (Android File Transfer is the usual one). */
    IOUSBDeviceInterface500 **dev = open_device(service, 0);
    if (dev == NULL) dev = open_device(service, 1);
    if (dev == NULL) return 0;
    UInt16 version = 0;
    int switched = 0;
    if (get_protocol(dev, &version) && version >= 1 && send_identity(dev)) switched = 1;
    close_device(dev);
    return switched;
}

static IOUSBInterfaceInterface500 **claim_interface0(IOUSBDeviceInterface500 **dev, UInt8 *in_pipe, UInt8 *out_pipe) {
    UInt8 config = 0;
    (*dev)->GetConfiguration(dev, &config);
    if (config != 1) (*dev)->SetConfiguration(dev, 1);

    IOUSBFindInterfaceRequest find;
    find.bInterfaceClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceSubClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceProtocol = kIOUSBFindInterfaceDontCare;
    find.bAlternateSetting = kIOUSBFindInterfaceDontCare;
    io_iterator_t iter = 0;
    if ((*dev)->CreateInterfaceIterator(dev, &find, &iter) != kIOReturnSuccess) return NULL;

    IOUSBInterfaceInterface500 **found = NULL;
    io_service_t svc;
    while ((svc = IOIteratorNext(iter))) {
        IOCFPlugInInterface **plugin = NULL;
        SInt32 score = 0;
        IOUSBInterfaceInterface500 **intf = NULL;
        if (IOCreatePlugInInterfaceForService(svc, kIOUSBInterfaceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) == kIOReturnSuccess && plugin != NULL) {
            (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBInterfaceInterfaceID500), (LPVOID *)&intf);
            (*plugin)->Release(plugin);
        }
        IOObjectRelease(svc);
        if (intf == NULL) continue;
        UInt8 number = 0xFF;
        (*intf)->GetInterfaceNumber(intf, &number);
        if (number != 0) {
            (*intf)->Release(intf);
            continue;
        }
        IOReturn kr = (*intf)->USBInterfaceOpen(intf);
        if (kr != kIOReturnSuccess) kr = (*intf)->USBInterfaceOpenSeize(intf);
        if (kr != kIOReturnSuccess) {
            (*intf)->Release(intf);
            continue;
        }
        UInt8 pipes = 0;
        (*intf)->GetNumEndpoints(intf, &pipes);
        UInt8 in_ref = 0, out_ref = 0;
        for (UInt8 pipe = 1; pipe <= pipes; pipe++) {
            UInt8 direction = 0, ep = 0, transfer = 0, interval = 0;
            UInt16 packet = 0;
            if ((*intf)->GetPipeProperties(intf, pipe, &direction, &ep, &transfer, &packet, &interval) != kIOReturnSuccess) continue;
            if (transfer != kUSBBulk) continue;
            if (direction == kUSBIn) in_ref = pipe;
            else if (direction == kUSBOut) out_ref = pipe;
        }
        if (in_ref == 0 || out_ref == 0) {
            (*intf)->USBInterfaceClose(intf);
            (*intf)->Release(intf);
            continue;
        }
        *in_pipe = in_ref;
        *out_pipe = out_ref;
        found = intf;
        break;
    }
    IOObjectRelease(iter);
    return found;
}

static IOUSBDeviceInterface500 **find_accessory_device(void) {
    CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
    io_iterator_t iter = 0;
    if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) return NULL;
    io_service_t svc;
    IOUSBDeviceInterface500 **dev = NULL;
    while ((svc = IOIteratorNext(iter))) {
        int vid = 0, pid = 0;
        if (vid_pid(svc, &vid, &pid) && vid == GOOGLE_VID && is_accessory_pid(pid)) {
            dev = open_device(svc, 1);
            if (dev == NULL) dev = open_device(svc, 0);
        }
        IOObjectRelease(svc);
        if (dev != NULL) break;
    }
    IOObjectRelease(iter);
    return dev;
}

int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len) {
    *out = NULL;
    IOUSBDeviceInterface500 **dev = find_accessory_device();
    if (dev == NULL) {
        CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
        io_iterator_t iter = 0;
        if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) {
            set_err(err, err_len, "USB scan failed");
            return 1;
        }
        int switched = 0;
        io_service_t svc;
        while ((svc = IOIteratorNext(iter))) {
            if (!switched && switch_one(svc)) switched = 1;
            IOObjectRelease(svc);
        }
        IOObjectRelease(iter);
        if (!switched) {
            set_err(err, err_len, "No Android phone answered the AOA handshake. Unlock it and accept the USB accessory prompt.");
            return 1;
        }
        for (int i = 0; i < 40 && dev == NULL; i++) {
            usleep(200000);
            dev = find_accessory_device();
        }
        if (dev == NULL) {
            set_err(err, err_len, "Phone switched to accessory mode but did not reappear as 18d1:2d00.");
            return 1;
        }
    }

    UInt8 in_pipe = 0, out_pipe = 0;
    IOUSBInterfaceInterface500 **intf = claim_interface0(dev, &in_pipe, &out_pipe);
    if (intf == NULL) {
        close_device(dev);
        set_err(err, err_len, "Accessory interface 0 has no bulk in/out pair.");
        return 1;
    }
    SpefiAoa *aoa = calloc(1, sizeof(*aoa));
    if (aoa == NULL) {
        (*intf)->USBInterfaceClose(intf);
        (*intf)->Release(intf);
        close_device(dev);
        set_err(err, err_len, "out of memory");
        return 1;
    }
    aoa->dev = dev;
    aoa->intf = intf;
    aoa->in_pipe = in_pipe;
    aoa->out_pipe = out_pipe;
    pthread_mutex_init(&aoa->mu, NULL);
    aoa->refs = 1;
    aoa->closed = 0;
    *out = aoa;
    return 0;
}

static void release_aoa(SpefiAoa *dev) {
    pthread_mutex_lock(&dev->mu);
    dev->refs--;
    int done = dev->refs == 0;
    pthread_mutex_unlock(&dev->mu);
    if (!done) return;
    if (dev->intf != NULL) {
        (*dev->intf)->USBInterfaceClose(dev->intf);
        (*dev->intf)->Release(dev->intf);
        dev->intf = NULL;
    }
    close_device(dev->dev);
    dev->dev = NULL;
    pthread_mutex_destroy(&dev->mu);
    free(dev);
}

void spefi_aoa_close(SpefiAoa *dev) {
    if (dev == NULL) return;
    pthread_mutex_lock(&dev->mu);
    if (!dev->closed) {
        dev->closed = 1;
        if (dev->intf != NULL) {
            (*dev->intf)->AbortPipe(dev->intf, dev->in_pipe);
            (*dev->intf)->AbortPipe(dev->intf, dev->out_pipe);
        }
    }
    pthread_mutex_unlock(&dev->mu);
    release_aoa(dev);
}

int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms) {
    if (dev == NULL || cap <= 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->in_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    UInt32 size = (UInt32)cap;
    IOReturn kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);
    release_aoa(dev);
    if (kr == kIOReturnSuccess) return (int)size;
    if (kr == kIOReturnTimeout || kr == kIOUSBTransactionTimeout) return 0;
    return -1;
}

int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms) {
    if (dev == NULL || len < 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->out_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    const UInt8 *bytes = (const UInt8 *)buf;
    IOReturn kr = (*intf)->WritePipeTO(
        intf,
        pipe,
        (void *)bytes,
        (UInt32)len,
        (UInt32)timeout_ms,
        (UInt32)timeout_ms);
    release_aoa(dev);
    if (kr != kIOReturnSuccess) return -1;
    return len;
}
`},{path:`macos/Sources/Tun/AoaLink.swift`,platform:`macos`,body:`import Foundation

/// Framed NAT stream over AOA bulk endpoints.
/// Every USB read is 32 KB. Frame headers are parsed from \`inbox\`.
/// A short read is the Android accessory bug: the rest of that USB packet is dropped.
final class AoaLink: RelayLink {
    private var dev: OpaquePointer?
    private var inbox = [UInt8]()
    private var dead = false
    private let writeLock = NSLock()

    private init(dev: OpaquePointer) { self.dev = dev }

    static func connect() throws -> AoaLink {
        var raw: OpaquePointer?
        var err = [CChar](repeating: 0, count: 512)
        let rc: Int32 = err.withUnsafeMutableBufferPointer { buf in
            spefi_aoa_connect(&raw, buf.baseAddress, Int32(buf.count))
        }
        guard rc == 0, let raw else {
            let text = String(cString: err)
            throw LinkError.message(text.isEmpty ? "AOA connect failed" : text)
        }
        return AoaLink(dev: raw)
    }

    func hello() throws {
        try send(type: SpefiProto.hello, id: 0, payload: [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ])
        let deadline = Date().addingTimeInterval(25)
        while Date() < deadline {
            if let reply = try pull(timeoutMs: 500) {
                if reply.type != SpefiProto.helloAck {
                    throw LinkError.message("phone did not ack hello (type \\(reply.type))")
                }
                return
            }
        }
        throw LinkError.message("phone did not ack hello. Accept the USB accessory prompt on the phone.")
    }

    func close() {
        writeLock.lock()
        dead = true
        let current = dev
        dev = nil
        writeLock.unlock()
        if let current {
            spefi_aoa_close(current)
        }
    }

    /// True when \`recv()\` can return without another USB read, or when the
    /// cable is already dead so \`recv()\` can throw. Does not consume a frame.
    func waitReadable(ms: Int32) -> Bool {
        if dead || frameReady() { return true }
        if !readChunk(timeoutMs: ms) { return false }
        return dead || frameReady()
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        let frame = encodeFrame(type: type, id: id, payload: payload)
        writeLock.lock()
        defer { writeLock.unlock() }
        guard let dev, !dead else { throw LinkError.message("USB closed") }
        let n: Int32 = frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return -1 }
            return spefi_aoa_write(dev, base, Int32(raw.count), 2000)
        }
        if n != Int32(frame.count) {
            dead = true
            throw LinkError.message("USB unplugged")
        }
    }

    func recv() throws -> Frame {
        if dead { throw LinkError.message("USB unplugged") }
        if let frame = try takeFrame(from: &inbox) { return frame }
        throw LinkError.message("USB unplugged")
    }

    private func pull(timeoutMs: Int32) throws -> Frame? {
        if let frame = try takeFrame(from: &inbox) { return frame }
        if !readChunk(timeoutMs: timeoutMs) { return nil }
        if dead { throw LinkError.message("USB unplugged") }
        return try takeFrame(from: &inbox)
    }

    /// Appends one USB transfer. Returns false only on a timeout with no new bytes.
    private func readChunk(timeoutMs: Int32) -> Bool {
        if dead || dev == nil {
            dead = true
            return true
        }
        var chunk = [UInt8](repeating: 0, count: 32 * 1024)
        let n: Int32 = chunk.withUnsafeMutableBytes { raw in
            guard let base = raw.baseAddress, let dev else { return -1 }
            return spefi_aoa_read(dev, base, Int32(raw.count), timeoutMs)
        }
        if n < 0 {
            dead = true
            return true
        }
        if n == 0 { return false }
        inbox.append(contentsOf: chunk[0..<Int(n)])
        return true
    }

    private func frameReady() -> Bool {
        if inbox.count < 4 { return false }
        let bodyLen = Int(read32(inbox, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody { return true }
        return inbox.count >= 4 + bodyLen
    }
}
`},{path:`macos/Sources/Tun/main.swift`,platform:`macos`,body:`import Darwin
import Foundation

// Opened as root by the menu bar app. Default link is AOA bulk interface 0.
// \`--adb\` keeps the localhost TCP fallback. Routes stay down until HELLO_ACK
// and come down as soon as the USB read fails.

var stopFlag: Int32 = 0
signal(SIGPIPE, SIG_IGN)
signal(SIGTERM, { _ in stopFlag = 1 })
signal(SIGINT, { _ in stopFlag = 1 })

if geteuid() != 0 {
    fputs("spefi-tun must run as root to open a utun interface\\n", stderr)
    exit(2)
}

var port = SpefiProto.port
var useAdb = false
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--port", index + 1 < CommandLine.arguments.count {
        port = UInt16(CommandLine.arguments[index + 1]) ?? port
        index += 2
    } else if arg == "--adb" {
        useAdb = true
        index += 1
    } else {
        index += 1
    }
}

let statusPath = "/tmp/spefi-status.json"
var state = "starting"
var detail = "opening utun"
var ifname = ""
var engineBox: NatEngine?

func writeStatus() {
    let flows = engineBox?.flowCount ?? 0
    let pongAgo: Int
    if let engine = engineBox {
        pongAgo = Int(Date().timeIntervalSince(engine.lastPong) * 1000)
    } else {
        pongAgo = -1
    }
    let safe = detail.replacingOccurrences(of: "\\\\", with: "\\\\\\\\").replacingOccurrences(of: "\\"", with: "\\\\\\"")
    let json = """
    {"pid":\\(getpid()),"state":"\\(state)","ifname":"\\(ifname)","flows":\\(flows),"lastPongAgoMs":\\(pongAgo),"detail":"\\(safe)"}
    """
    let url = URL(fileURLWithPath: statusPath)
    try? json.data(using: .utf8)?.write(to: url, options: .atomic)
    chmod(statusPath, 0o644)
}

func controlLoop() {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    if fd < 0 { return }
    var one: Int32 = 1
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, socklen_t(MemoryLayout<Int32>.size))
    var addr = sockaddr_in()
    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = UInt16(8755).bigEndian
    addr.sin_addr.s_addr = inet_addr("127.0.0.1")
    let bound = withUnsafePointer(to: &addr) { ptr -> Int32 in
        ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
            bind(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
        }
    }
    if bound != 0 || listen(fd, 4) != 0 {
        state = "error"
        detail = "control port 8755 is already in use"
        writeStatus()
        stopFlag = 1
        close(fd)
        return
    }
    var tv = timeval(tv_sec: 1, tv_usec: 0)
    setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
    while stopFlag == 0 {
        var clientAddr = sockaddr_in()
        var len = socklen_t(MemoryLayout<sockaddr_in>.size)
        let cfd = withUnsafeMutablePointer(to: &clientAddr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                accept(fd, sap, &len)
            }
        }
        if cfd < 0 { continue }
        var buf = [UInt8](repeating: 0, count: 64)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let base = raw.baseAddress else { return -1 }
            return Darwin.read(cfd, base, raw.count)
        }
        let text = n > 0 ? String(bytes: buf[0..<n], encoding: .utf8) ?? "" : ""
        if text.hasPrefix("STOP") {
            stopFlag = 1
            engineBox?.requestStop()
        }
        let reply = Array("OK\\n".utf8)
        _ = reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { Darwin.write(cfd, base, raw.count) }
        }
        close(cfd)
    }
    close(fd)
}

let utun: Utun
do {
    utun = try Utun.open()
    ifname = utun.name
} catch {
    state = "error"
    detail = "\\(error)"
    writeStatus()
    fputs("\\(detail)\\n", stderr)
    exit(1)
}

Thread(block: controlLoop).start()
writeStatus()

var keeper: RouteKeeper?
func teardownRoutes() {
    keeper?.restore()
    keeper = nil
}

while stopFlag == 0 {
    state = "connecting"
    detail = useAdb
        ? "waiting for adb forward on 127.0.0.1:\\(port)"
        : "USB accessory handshake (Spefi / Tether / 1)"
    writeStatus()
    var link: RelayLink?
    if useAdb {
        for _ in 0..<40 {
            if stopFlag != 0 { break }
            if let connected = try? FrameLink.connect(port: port) {
                do {
                    try connected.hello()
                    link = connected
                    break
                } catch {
                    connected.close()
                    detail = "\\(error)"
                }
            }
            Thread.sleep(forTimeInterval: 0.5)
        }
    } else {
        while stopFlag == 0 && link == nil {
            do {
                let connected = try AoaLink.connect()
                do {
                    try connected.hello()
                    link = connected
                } catch {
                    connected.close()
                    detail = "\\(error)"
                    writeStatus()
                    Thread.sleep(forTimeInterval: 0.6)
                }
            } catch {
                detail = "\\(error)"
                writeStatus()
                if stopFlag != 0 { break }
                Thread.sleep(forTimeInterval: 0.8)
            }
        }
    }
    guard let link, stopFlag == 0 else { break }

    let routes = RouteKeeper(ifname: utun.name)
    do {
        try routes.install()
        keeper = routes
    } catch {
        link.close()
        state = "error"
        detail = "\\(error)"
        writeStatus()
        teardownRoutes()
        break
    }

    let engine = NatEngine(link: link)
    let utunWrite = NSLock()
    engine.onOutgoingPacket = { _, ip in
        utunWrite.lock()
        try? utun.writePacket(ip: ip)
        utunWrite.unlock()
    }
    engineBox = engine
    state = "up"
    detail = useAdb
        ? "routing through \\(utun.name) via adb, Wi-Fi service not used"
        : "routing through \\(utun.name) via AOA, Wi-Fi service not used"
    writeStatus()
    let pump = Thread { engine.pumpPhone() }
    pump.start()

    let upSince = Date()
    while stopFlag == 0 && !engine.linkDead {
        if let packet = utun.readPacket() {
            engine.ingest(ip: packet.ip)
        }
        let quiet = Date().timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 8 : Date().timeIntervalSince(upSince) > 8
        if missed {
            detail = "keepalive missed, reconnecting"
            engine.requestStop()
            break
        }
        writeStatus()
    }
    engine.requestStop()
    pump.join()
    teardownRoutes()
    engineBox = nil
    if stopFlag != 0 { break }
    state = "reconnecting"
    detail = "relay dropped, routes removed until it returns"
    writeStatus()
    Thread.sleep(forTimeInterval: 0.4)
}

state = "stopping"
detail = stopFlag != 0 ? "routes restored" : detail
writeStatus()
teardownRoutes()
utun.closeFd()
if stopFlag != 0 {
    try? FileManager.default.removeItem(atPath: statusPath)
}
exit(stopFlag != 0 ? 0 : 1)
`},{path:`macos/Sources/App/SpefiApp.swift`,platform:`macos`,body:`import SwiftUI

@main
struct SpefiApp: App {
    var body: some Scene {
        MenuBarExtra {
            MenuContentView()
        } label: {
            Image(systemName: "cable.connector")
        }
        .menuBarExtraStyle(.window)
    }
}
`},{path:`macos/Sources/App/MenuContentView.swift`,platform:`macos`,body:`import SwiftUI

struct MenuContentView: View {
    @StateObject private var model = AppModel()

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Spefi")
                .font(.headline)
            Text(model.deviceLine)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button(model.busy ? "Working…" : (model.up ? "Disconnect" : "Connect")) {
                if model.up { model.disconnect() } else { model.connect() }
            }
            .disabled(model.busy)
            .keyboardShortcut(.defaultAction)
            Toggle("ADB debug fallback", isOn: $model.adbFallback)
                .disabled(model.up || model.busy)
                .font(.caption)
            Text(model.detail)
                .font(.caption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Text(model.adbFallback
                ? "Debug path uses USB debugging and adb forward. Use a cable. Wireless debugging breaks once the route moves."
                : "Normal connect is a USB accessory. No Developer Options. Wi-Fi can stay off. The password is only for utun. Quit Android File Transfer if the phone is busy.")
                .font(.caption2)
                .foregroundStyle(.tertiary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(16)
        .frame(width: 340)
        .onAppear { model.refreshDevices() }
        .onChange(of: model.adbFallback) { _, _ in
            model.refreshDevices()
        }
    }
}
`},{path:`macos/Sources/App/AppModel.swift`,platform:`macos`,body:`import Darwin
import Foundation
import SwiftUI

@MainActor
final class AppModel: ObservableObject {
    @Published var deviceLine = "USB accessory. No Developer Options."
    @Published var detail = "Start Spefi on the phone, plug in the cable, then connect."
    @Published var busy = false
    @Published var up = false
    @Published var adbFallback = false

    private var adbURL: URL?
    private var forwardTimer: Timer?
    private var statusTimer: Timer?
    private var helper: Process?

    func refreshDevices() {
        if !adbFallback {
            deviceLine = "USB accessory. No Developer Options."
            return
        }
        Task { await self.lookForDevice() }
    }

    func connect() {
        guard !busy else { return }
        busy = true
        if adbFallback {
            detail = "Preparing adb and the tunnel helper."
        } else {
            detail = "Opening the USB accessory. The password is only for utun."
        }
        Task { await self.startTunnel() }
    }

    func disconnect() {
        busy = true
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        sendStop()
        if let adb = adbURL {
            _ = run(adb, ["forward", "--remove", "tcp:8400"])
        }
        up = false
        busy = false
        detail = "Disconnected. Routes are removed by the helper."
        refreshDevices()
    }

    private func startTunnel() async {
        do {
            if adbFallback {
                let adb = try await resolveAdb()
                adbURL = adb
                _ = run(adb, ["start-server"])
                let devices = run(adb, ["devices"])
                let line = parseDevice(devices.1)
                deviceLine = line ?? "No phone in adb devices"
                guard line != nil else {
                    busy = false
                    detail = "ADB fallback needs USB debugging and the RSA prompt. Leave the checkbox off for a normal cable."
                    return
                }
                let forwarded = run(adb, ["forward", "tcp:8400", "tcp:8400"])
                if forwarded.0 != 0 {
                    busy = false
                    detail = "adb forward failed: \\(forwarded.1)"
                    return
                }
                try launchHelper(arguments: ["--adb"])
            } else {
                adbURL = nil
                deviceLine = "USB accessory. No Developer Options."
                try launchHelper(arguments: [])
            }
            busy = false
            up = true
            detail = "Helper is up. If macOS asked for a password, that was for the utun interface."
            watch()
        } catch {
            busy = false
            up = false
            detail = "\\(error)"
        }
    }

    private func lookForDevice() async {
        guard let adb = try? await resolveAdb() else {
            deviceLine = "adb will download on first connect"
            return
        }
        adbURL = adb
        let devices = run(adb, ["devices"])
        deviceLine = parseDevice(devices.1) ?? "No phone yet"
    }

    private func watch() {
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        forwardTimer = Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.adbFallback, let adb = self.adbURL, self.up else { return }
                _ = self.run(adb, ["forward", "tcp:8400", "tcp:8400"])
            }
        }
        statusTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.readStatus() }
        }
    }

    private func readStatus() {
        guard let data = try? Data(contentsOf: URL(fileURLWithPath: "/tmp/spefi-status.json")),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else { return }
        let state = json["state"] as? String ?? ""
        let text = json["detail"] as? String ?? ""
        let flows = json["flows"] as? Int ?? 0
        if state == "error" {
            up = false
            detail = text
        } else if state == "up" {
            up = true
            detail = "\\(text) · \\(flows) flows"
        } else if !text.isEmpty {
            detail = text
        }
    }

    private func launchHelper(arguments: [String]) throws {
        guard let exe = Bundle.main.executableURL else {
            throw LinkBox(message: "missing bundle executable")
        }
        let helper = exe.deletingLastPathComponent().appendingPathComponent("spefi-tun")
        guard FileManager.default.isExecutableFile(atPath: helper.path) else {
            throw LinkBox(message: "spefi-tun is not in the app bundle")
        }
        let pieces = ([helper.path] + arguments).map(shellQuote).joined(separator: " ")
        let script = "do shell script \\"\\(pieces)\\" with administrator privileges"
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
        process.arguments = ["-e", script]
        let pipe = Pipe()
        process.standardError = pipe
        process.standardOutput = pipe
        try process.run()
        helper = process
        Task.detached { [weak self] in
            process.waitUntilExit()
            let data = pipe.fileHandleForReading.readDataToEndOfFile()
            let text = String(data: data, encoding: .utf8) ?? ""
            await MainActor.run {
                guard let self else { return }
                self.up = false
                self.busy = false
                if process.terminationStatus != 0 && !text.isEmpty {
                    self.detail = text.trimmingCharacters(in: .whitespacesAndNewlines)
                }
            }
        }
    }

    private func sendStop() {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { return }
        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = UInt16(8755).bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc == 0 {
            let bytes = Array("STOP\\n".utf8)
            _ = bytes.withUnsafeBytes { raw in
                if let base = raw.baseAddress { Darwin.write(fd, base, raw.count) }
            }
        }
        close(fd)
    }

    private func shellQuote(_ value: String) -> String {
        "'" + value.replacingOccurrences(of: "'", with: "'\\\\''") + "'"
    }

    private func resolveAdb() async throws -> URL {
        if let adbURL, FileManager.default.isExecutableFile(atPath: adbURL.path) { return adbURL }
        let home = FileManager.default.homeDirectoryForCurrentUser
        let candidates = [
            home.appendingPathComponent("Library/Android/sdk/platform-tools/adb"),
            URL(fileURLWithPath: "/opt/homebrew/bin/adb"),
            URL(fileURLWithPath: "/usr/local/bin/adb"),
            supportDir().appendingPathComponent("platform-tools/adb"),
        ]
        for url in candidates where FileManager.default.isExecutableFile(atPath: url.path) {
            return url
        }
        return try await downloadAdb()
    }

    private func downloadAdb() async throws -> URL {
        let dir = supportDir()
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let zip = dir.appendingPathComponent("platform-tools.zip")
        let (file, response) = try await URLSession.shared.download(
            from: URL(string: "https://dl.google.com/android/repository/platform-tools-latest-darwin.zip")!
        )
        if let http = response as? HTTPURLResponse, http.statusCode != 200 {
            throw LinkBox(message: "adb download HTTP \\(http.statusCode)")
        }
        if FileManager.default.fileExists(atPath: zip.path) {
            try FileManager.default.removeItem(at: zip)
        }
        try FileManager.default.moveItem(at: file, to: zip)
        let unzip = run(URL(fileURLWithPath: "/usr/bin/unzip"), ["-o", zip.path, "-d", dir.path])
        if unzip.0 != 0 { throw LinkBox(message: "unzip failed: \\(unzip.1)") }
        let adb = dir.appendingPathComponent("platform-tools/adb")
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: adb.path)
        return adb
    }

    private func supportDir() -> URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("Spefi", isDirectory: true)
    }

    private func parseDevice(_ text: String) -> String? {
        for line in text.split(separator: "\\n") {
            let parts = line.split(whereSeparator: { $0 == "\\t" || $0 == " " })
            if parts.count >= 2 && parts[1] == "device" {
                return String(parts[0])
            }
            if parts.count >= 2 && parts[1] == "unauthorized" {
                return nil
            }
        }
        return nil
    }

    private func run(_ url: URL, _ args: [String]) -> (Int32, String) {
        let process = Process()
        process.executableURL = url
        process.arguments = args
        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = pipe
        do { try process.run() } catch { return (-1, "\\(error)") }
        process.waitUntilExit()
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
    }
}

private struct LinkBox: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}
`},{path:`macos/Sources/Extension/PacketTunnelProvider.swift`,platform:`macos`,body:`import Foundation
import NetworkExtension

/// No-sudo path. This file is not built by \`build.sh\`.
/// It needs a paid Apple Developer team, the packet-tunnel entitlement, and an
/// embedded .appex. Ad-hoc signing cannot load a packet tunnel provider.
/// This extension still uses the adb TCP fallback. The default menu-bar path
/// is AOA inside the unsandboxed root helper, which a sandboxed appex cannot host.
@objc(PacketTunnelProvider)
final class PacketTunnelProvider: NEPacketTunnelProvider {
    private var link: FrameLink?
    private var engine: NatEngine?
    private var stopped = false

    override func startTunnel(options: [String: NSObject]?, completionHandler: @escaping (Error?) -> Void) {
        let settings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: "10.66.66.2")
        let v4 = NEIPv4Settings(addresses: ["10.66.66.1"], subnetMasks: ["255.255.255.255"])
        v4.includedRoutes = [NEIPv4Route.default()]
        settings.ipv4Settings = v4
        let v6 = NEIPv6Settings(addresses: ["fd66:66::1"], networkPrefixLengths: [128])
        v6.includedRoutes = [NEIPv6Route.default()]
        settings.ipv6Settings = v6
        let dns = NEDNSSettings(servers: ["1.1.1.1", "8.8.8.8"])
        dns.matchDomains = [""]
        settings.dnsSettings = dns
        settings.mtu = 1280

        setTunnelNetworkSettings(settings) { error in
            if let error {
                completionHandler(error)
                return
            }
            do {
                let link = try FrameLink.connect(port: SpefiProto.port)
                try link.hello()
                self.link = link
                let engine = NatEngine(link: link)
                self.engine = engine
                engine.onOutgoingPacket = { [weak self] _, ip in
                    let proto: NSNumber = (ip.first ?? 0) >> 4 == 6 ? NSNumber(value: AF_INET6) : NSNumber(value: AF_INET)
                    self?.packetFlow.writePackets([Data(ip)], withProtocols: [proto])
                }
                Thread { engine.pumpPhone() }.start()
                self.readFromFlow(engine)
                completionHandler(nil)
            } catch {
                completionHandler(error)
            }
        }
    }

    private func readFromFlow(_ engine: NatEngine) {
        packetFlow.readPackets { [weak self] packets, _ in
            guard let self, !self.stopped else { return }
            for packet in packets {
                engine.ingest(ip: [UInt8](packet))
            }
            if !self.stopped { self.readFromFlow(engine) }
        }
    }

    override func stopTunnel(with reason: NEProviderStopReason, completionHandler: @escaping () -> Void) {
        stopped = true
        engine?.requestStop()
        link?.close()
        completionHandler()
    }
}
`}];function f(e){var t,n,r=``;if(typeof e==`string`||typeof e==`number`)r+=e;else if(typeof e==`object`){if(Array.isArray(e)){var i=e.length;for(t=0;t<i;t++)e[t]&&(n=f(e[t]))&&(r&&(r+=` `),r+=n)}else for(n in e)e[n]&&(r&&(r+=` `),r+=n)}return r}function te(){for(var e,t,n=0,r=``,i=arguments.length;n<i;n++)(e=arguments[n])&&(t=f(e))&&(r&&(r+=` `),r+=t);return r}var p=(e,t)=>{let n=Array(e.length+t.length);for(let t=0;t<e.length;t++)n[t]=e[t];for(let r=0;r<t.length;r++)n[e.length+r]=t[r];return n},m=(e,t)=>({classGroupId:e,validator:t}),h=(e=new Map,t=null,n)=>({nextPart:e,validators:t,classGroupId:n}),g=`-`,_=[],v=`arbitrary..`,y=e=>{let t=S(e),{conflictingClassGroups:n,conflictingClassGroupModifiers:r}=e;return{getClassGroupId:e=>{if(e.startsWith(`[`)&&e.endsWith(`]`))return x(e);let n=e.split(g);return b(n,+(n[0]===``&&n.length>1),t)},getConflictingClassGroupIds:(e,t)=>{if(t){let t=r[e],i=n[e];return t?i?p(i,t):t:i||_}return n[e]||_}}},b=(e,t,n)=>{if(e.length-t===0)return n.classGroupId;let r=e[t],i=n.nextPart.get(r);if(i){let n=b(e,t+1,i);if(n)return n}let a=n.validators;if(a===null)return;let o=t===0?e.join(g):e.slice(t).join(g),s=a.length;for(let e=0;e<s;e++){let t=a[e];if(t.validator(o))return t.classGroupId}},x=e=>e.slice(1,-1).indexOf(`:`)===-1?void 0:(()=>{let t=e.slice(1,-1),n=t.indexOf(`:`),r=t.slice(0,n);return r?v+r:void 0})(),S=e=>{let{theme:t,classGroups:n}=e;return C(n,t)},C=(e,t)=>{let n=h();for(let r in e){let i=e[r];w(i,n,r,t)}return n},w=(e,t,n,r)=>{let i=e.length;for(let a=0;a<i;a++){let i=e[a];ne(i,t,n,r)}},ne=(e,t,n,r)=>{typeof e==`string`?T(e,t,n):typeof e==`function`?re(e,t,n,r):E(e,t,n,r)},T=(e,t,n)=>{let r=e===``?t:D(t,e);r.classGroupId=n},re=(e,t,n,r)=>{O(e)?w(e(r),t,n,r):(t.validators===null&&(t.validators=[]),t.validators.push(m(n,e)))},E=(e,t,n,r)=>{let i=Object.entries(e),a=i.length;for(let e=0;e<a;e++){let[a,o]=i[e];w(o,D(t,a),n,r)}},D=(e,t)=>{let n=e,r=t.split(g),i=r.length;for(let e=0;e<i;e++){let t=r[e],i=n.nextPart.get(t);i||(i=h(),n.nextPart.set(t,i)),n=i}return n},O=e=>`isThemeGetter`in e&&e.isThemeGetter===!0,k=e=>{if(e<1)return{get:()=>void 0,set:()=>{}};let t=0,n=Object.create(null),r=Object.create(null),i=(i,a)=>{n[i]=a,t++,t>e&&(t=0,r=n,n=Object.create(null))};return{get(e){let t=n[e];if(t!==void 0)return t;if((t=r[e])!==void 0)return i(e,t),t},set(e,t){e in n?n[e]=t:i(e,t)}}},A=`!`,j=`:`,M=[],N=(e,t,n,r,i)=>({modifiers:e,hasImportantModifier:t,baseClassName:n,maybePostfixModifierPosition:r,isExternal:i}),ie=e=>{let{prefix:t,experimentalParseClassName:n}=e,r=e=>{let t=[],n=0,r=0,i=0,a,o=e.length;for(let s=0;s<o;s++){let o=e[s];if(n===0&&r===0){if(o===j){t.push(e.slice(i,s)),i=s+1;continue}if(o===`/`){a=s;continue}}o===`[`?n++:o===`]`?n--:o===`(`?r++:o===`)`&&r--}let s=t.length===0?e:e.slice(i),c=s,l=!1;s.endsWith(A)?(c=s.slice(0,-1),l=!0):s.startsWith(A)&&(c=s.slice(1),l=!0);let u=a&&a>i?a-i:void 0;return N(t,l,c,u)};if(t){let e=t+j,n=r;r=t=>t.startsWith(e)?n(t.slice(e.length)):N(M,!1,t,void 0,!0)}if(n){let e=r;r=t=>n({className:t,parseClassName:e})}return r},ae=e=>{let t=new Map;return e.orderSensitiveModifiers.forEach((e,n)=>{t.set(e,1e6+n)}),e=>{let n=[],r=[];for(let i=0;i<e.length;i++){let a=e[i],o=a[0]===`[`,s=t.has(a);o||s?(r.length>0&&(r.sort(),n.push(...r),r=[]),n.push(a)):r.push(a)}return r.length>0&&(r.sort(),n.push(...r)),n}},oe=e=>({cache:k(e.cacheSize),parseClassName:ie(e),sortModifiers:ae(e),postfixLookupClassGroupIds:P(e),...y(e)}),P=e=>{let t=Object.create(null),n=e.postfixLookupClassGroups;if(n)for(let e=0;e<n.length;e++)t[n[e]]=!0;return t},F=/\s+/,I=(e,t)=>{let{parseClassName:n,getClassGroupId:r,getConflictingClassGroupIds:i,sortModifiers:a,postfixLookupClassGroupIds:o}=t,s=[],c=e.trim().split(F),l=``;for(let e=c.length-1;e>=0;--e){let t=c[e],{isExternal:u,modifiers:d,hasImportantModifier:ee,baseClassName:f,maybePostfixModifierPosition:te}=n(t);if(u){l=t+(l.length>0?` `+l:l);continue}let p=!!te,m;if(p){m=r(f.substring(0,te));let e=m&&o[m]?r(f):void 0;e&&e!==m&&(m=e,p=!1)}else m=r(f);if(!m){if(!p||(m=r(f),!m)){l=t+(l.length>0?` `+l:l);continue}p=!1}let h=d.length===0?``:d.length===1?d[0]:a(d).join(`:`),g=ee?h+A:h,_=g+m;if(s.indexOf(_)>-1)continue;s.push(_);let v=i(m,p);for(let e=0;e<v.length;++e){let t=v[e];s.push(g+t)}l=t+(l.length>0?` `+l:l)}return l},se=(...e)=>{let t=0,n,r,i=``;for(;t<e.length;)(n=e[t++])&&(r=L(n))&&(i&&(i+=` `),i+=r);return i},L=e=>{if(typeof e==`string`)return e;let t,n=``;for(let r=0;r<e.length;r++)e[r]&&(t=L(e[r]))&&(n&&(n+=` `),n+=t);return n},ce=(e,...t)=>{let n,r,i,a,o=o=>(n=oe(t.reduce((e,t)=>t(e),e())),r=n.cache.get,i=n.cache.set,a=s,s(o)),s=e=>{let t=r(e);if(t)return t;let a=I(e,n);return i(e,a),a};return a=o,(...e)=>a(se(...e))},R=[],z=e=>{let t=t=>t[e]||R;return t.isThemeGetter=!0,t.themeKey=e,t},B=/^\[(?:(\w[\w-]*):)?(.+)\]$/i,V=/^\((?:(\w[\w-]*):)?(.+)\)$/i,H=/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/,le=/^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/,ue=/\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/,de=/^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark)\(.+\)$/,fe=/^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/,pe=/^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/,U=e=>H.test(e),W=e=>!!e&&!Number.isNaN(Number(e)),G=e=>!!e&&Number.isInteger(Number(e)),me=e=>e.endsWith(`%`)&&W(e.slice(0,-1)),K=e=>le.test(e),he=()=>!0,ge=e=>ue.test(e)&&!de.test(e),_e=()=>!1,ve=e=>fe.test(e),ye=e=>pe.test(e),be=e=>!q(e)&&!Y(e),xe=e=>e.startsWith(`@container`)&&(e[10]===`/`&&e[11]!==void 0||e[11]===`s`&&e[16]!==void 0&&e.startsWith(`-size/`,10)||e[11]===`n`&&e[18]!==void 0&&e.startsWith(`-normal/`,10)),Se=e=>Z(e,Le,_e),q=e=>B.test(e),J=e=>Z(e,Re,ge),Ce=e=>Z(e,ze,W),we=e=>Z(e,Ve,he),Te=e=>Z(e,Be,_e),Ee=e=>Z(e,Fe,_e),De=e=>Z(e,Ie,ye),Oe=e=>Z(e,He,ve),Y=e=>V.test(e),X=e=>Q(e,Re),ke=e=>Q(e,Be),Ae=e=>Q(e,Fe),je=e=>Q(e,Le),Me=e=>Q(e,Ie),Ne=e=>Q(e,He,!0),Pe=e=>Q(e,Ve,!0),Z=(e,t,n)=>{let r=B.exec(e);return r?r[1]?t(r[1]):n(r[2]):!1},Q=(e,t,n=!1)=>{let r=V.exec(e);return r?r[1]?t(r[1]):n:!1},Fe=e=>e===`position`||e===`percentage`,Ie=e=>e===`image`||e===`url`,Le=e=>e===`length`||e===`size`||e===`bg-size`,Re=e=>e===`length`,ze=e=>e===`number`,Be=e=>e===`family-name`,Ve=e=>e===`number`||e===`weight`,He=e=>e===`shadow`,Ue=ce(()=>{let e=z(`color`),t=z(`font`),n=z(`text`),r=z(`font-weight`),i=z(`tracking`),a=z(`leading`),o=z(`breakpoint`),s=z(`container`),c=z(`spacing`),l=z(`radius`),u=z(`shadow`),d=z(`inset-shadow`),ee=z(`text-shadow`),f=z(`drop-shadow`),te=z(`blur`),p=z(`perspective`),m=z(`aspect`),h=z(`ease`),g=z(`animate`),_=()=>[`auto`,`avoid`,`all`,`avoid-page`,`page`,`left`,`right`,`column`],v=()=>[`center`,`top`,`bottom`,`left`,`right`,`top-left`,`left-top`,`top-right`,`right-top`,`bottom-right`,`right-bottom`,`bottom-left`,`left-bottom`],y=()=>[...v(),Y,q],b=()=>[`auto`,`hidden`,`clip`,`visible`,`scroll`],x=()=>[`auto`,`contain`,`none`],S=()=>[Y,q,c],C=()=>[U,`full`,`auto`,...S()],w=()=>[G,`none`,`subgrid`,Y,q],ne=()=>[`auto`,{span:[`full`,G,Y,q]},G,Y,q],T=()=>[G,`auto`,Y,q],re=()=>[`auto`,`min`,`max`,`fr`,Y,q],E=()=>[`start`,`end`,`center`,`between`,`around`,`evenly`,`stretch`,`baseline`,`center-safe`,`end-safe`],D=()=>[`start`,`end`,`center`,`stretch`,`center-safe`,`end-safe`],O=()=>[`auto`,...S()],k=()=>[U,`auto`,`full`,`dvw`,`dvh`,`lvw`,`lvh`,`svw`,`svh`,`min`,`max`,`fit`,...S()],A=()=>[s,U,`screen`,`full`,`dvw`,`lvw`,`svw`,`min`,`max`,`fit`,...S()],j=()=>[U,`screen`,`full`,`lh`,`dvh`,`lvh`,`svh`,`min`,`max`,`fit`,...S()],M=()=>[e,Y,q],N=()=>[...v(),Ae,Ee,{position:[Y,q]}],ie=()=>[`no-repeat`,{repeat:[``,`x`,`y`,`space`,`round`]}],ae=()=>[`auto`,`cover`,`contain`,je,Se,{size:[Y,q]}],oe=()=>[me,X,J],P=()=>[``,`none`,`full`,l,Y,q],F=()=>[``,W,X,J],I=()=>[`solid`,`dashed`,`dotted`,`double`],se=()=>[`normal`,`multiply`,`screen`,`overlay`,`darken`,`lighten`,`color-dodge`,`color-burn`,`hard-light`,`soft-light`,`difference`,`exclusion`,`hue`,`saturation`,`color`,`luminosity`],L=()=>[W,me,Ae,Ee],ce=()=>[``,`none`,te,Y,q],R=()=>[`none`,W,Y,q],B=()=>[`none`,W,Y,q],V=()=>[W,Y,q],H=()=>[U,`full`,...S()];return{cacheSize:500,theme:{animate:[`spin`,`ping`,`pulse`,`bounce`],aspect:[`video`],blur:[K],breakpoint:[K],color:[he],container:[K],"drop-shadow":[K],ease:[`in`,`out`,`in-out`],font:[be],"font-weight":[`thin`,`extralight`,`light`,`normal`,`medium`,`semibold`,`bold`,`extrabold`,`black`],"inset-shadow":[K],leading:[`none`,`tight`,`snug`,`normal`,`relaxed`,`loose`],perspective:[`dramatic`,`near`,`normal`,`midrange`,`distant`,`none`],radius:[K],shadow:[K],spacing:[`px`,W],text:[K],"text-shadow":[K],tracking:[`tighter`,`tight`,`normal`,`wide`,`wider`,`widest`]},classGroups:{aspect:[{aspect:[`auto`,`square`,U,q,Y,m]}],container:[`container`],"container-type":[{"@container":[``,`normal`,`size`,Y,q]}],"container-named":[xe],columns:[{columns:[W,`auto`,q,Y,s]}],"break-after":[{"break-after":_()}],"break-before":[{"break-before":_()}],"break-inside":[{"break-inside":[`auto`,`avoid`,`avoid-page`,`avoid-column`]}],"box-decoration":[{"box-decoration":[`slice`,`clone`]}],box:[{box:[`border`,`content`]}],display:[`block`,`inline-block`,`inline`,`flex`,`inline-flex`,`table`,`inline-table`,`table-caption`,`table-cell`,`table-column`,`table-column-group`,`table-footer-group`,`table-header-group`,`table-row-group`,`table-row`,`flow-root`,`grid`,`inline-grid`,`contents`,`list-item`,`hidden`],sr:[`sr-only`,`not-sr-only`],float:[{float:[`right`,`left`,`none`,`start`,`end`]}],clear:[{clear:[`left`,`right`,`both`,`none`,`start`,`end`]}],isolation:[`isolate`,`isolation-auto`],"object-fit":[{object:[`contain`,`cover`,`fill`,`none`,`scale-down`]}],"object-position":[{object:y()}],overflow:[{overflow:b()}],"overflow-x":[{"overflow-x":b()}],"overflow-y":[{"overflow-y":b()}],overscroll:[{overscroll:x()}],"overscroll-x":[{"overscroll-x":x()}],"overscroll-y":[{"overscroll-y":x()}],position:[`static`,`fixed`,`absolute`,`relative`,`sticky`],inset:[{inset:C()}],"inset-x":[{"inset-x":C()}],"inset-y":[{"inset-y":C()}],start:[{"inset-s":C(),start:C()}],end:[{"inset-e":C(),end:C()}],"inset-bs":[{"inset-bs":C()}],"inset-be":[{"inset-be":C()}],top:[{top:C()}],right:[{right:C()}],bottom:[{bottom:C()}],left:[{left:C()}],visibility:[`visible`,`invisible`,`collapse`],z:[{z:[G,`auto`,Y,q]}],basis:[{basis:[U,`full`,`auto`,s,...S()]}],"flex-direction":[{flex:[`row`,`row-reverse`,`col`,`col-reverse`]}],"flex-wrap":[{flex:[`nowrap`,`wrap`,`wrap-reverse`]}],flex:[{flex:[W,U,`auto`,`initial`,`none`,q]}],grow:[{grow:[``,W,Y,q]}],shrink:[{shrink:[``,W,Y,q]}],order:[{order:[G,`first`,`last`,`none`,Y,q]}],"grid-cols":[{"grid-cols":w()}],"col-start-end":[{col:ne()}],"col-start":[{"col-start":T()}],"col-end":[{"col-end":T()}],"grid-rows":[{"grid-rows":w()}],"row-start-end":[{row:ne()}],"row-start":[{"row-start":T()}],"row-end":[{"row-end":T()}],"grid-flow":[{"grid-flow":[`row`,`col`,`dense`,`row-dense`,`col-dense`]}],"auto-cols":[{"auto-cols":re()}],"auto-rows":[{"auto-rows":re()}],gap:[{gap:S()}],"gap-x":[{"gap-x":S()}],"gap-y":[{"gap-y":S()}],"justify-content":[{justify:[...E(),`normal`]}],"justify-items":[{"justify-items":[...D(),`normal`]}],"justify-self":[{"justify-self":[`auto`,...D()]}],"align-content":[{content:[`normal`,...E()]}],"align-items":[{items:[...D(),{baseline:[``,`last`]}]}],"align-self":[{self:[`auto`,...D(),{baseline:[``,`last`]}]}],"place-content":[{"place-content":E()}],"place-items":[{"place-items":[...D(),`baseline`]}],"place-self":[{"place-self":[`auto`,...D()]}],p:[{p:S()}],px:[{px:S()}],py:[{py:S()}],ps:[{ps:S()}],pe:[{pe:S()}],pbs:[{pbs:S()}],pbe:[{pbe:S()}],pt:[{pt:S()}],pr:[{pr:S()}],pb:[{pb:S()}],pl:[{pl:S()}],m:[{m:O()}],mx:[{mx:O()}],my:[{my:O()}],ms:[{ms:O()}],me:[{me:O()}],mbs:[{mbs:O()}],mbe:[{mbe:O()}],mt:[{mt:O()}],mr:[{mr:O()}],mb:[{mb:O()}],ml:[{ml:O()}],"space-x":[{"space-x":S()}],"space-x-reverse":[`space-x-reverse`],"space-y":[{"space-y":S()}],"space-y-reverse":[`space-y-reverse`],size:[{size:k()}],"inline-size":[{inline:[`auto`,...A()]}],"min-inline-size":[{"min-inline":[`auto`,...A()]}],"max-inline-size":[{"max-inline":[`none`,...A()]}],"block-size":[{block:[`auto`,...j()]}],"min-block-size":[{"min-block":[`auto`,...j()]}],"max-block-size":[{"max-block":[`none`,...j()]}],w:[{w:[s,`screen`,...k()]}],"min-w":[{"min-w":[s,`screen`,`none`,...k()]}],"max-w":[{"max-w":[s,`screen`,`none`,`prose`,{screen:[o]},...k()]}],h:[{h:[`screen`,`lh`,...k()]}],"min-h":[{"min-h":[`screen`,`lh`,`none`,...k()]}],"max-h":[{"max-h":[`screen`,`lh`,`none`,...k()]}],"font-size":[{text:[`base`,n,X,J]}],"font-smoothing":[`antialiased`,`subpixel-antialiased`],"font-style":[`italic`,`not-italic`],"font-weight":[{font:[r,Pe,we]}],"font-stretch":[{"font-stretch":[`ultra-condensed`,`extra-condensed`,`condensed`,`semi-condensed`,`normal`,`semi-expanded`,`expanded`,`extra-expanded`,`ultra-expanded`,me,q]}],"font-family":[{font:[ke,Te,t]}],"font-features":[{"font-features":[q]}],"fvn-normal":[`normal-nums`],"fvn-ordinal":[`ordinal`],"fvn-slashed-zero":[`slashed-zero`],"fvn-figure":[`lining-nums`,`oldstyle-nums`],"fvn-spacing":[`proportional-nums`,`tabular-nums`],"fvn-fraction":[`diagonal-fractions`,`stacked-fractions`],tracking:[{tracking:[i,Y,q]}],"line-clamp":[{"line-clamp":[W,`none`,Y,Ce]}],leading:[{leading:[`none`,a,...S()]}],"list-image":[{"list-image":[`none`,Y,q]}],"list-style-position":[{list:[`inside`,`outside`]}],"list-style-type":[{list:[`disc`,`decimal`,`none`,Y,q]}],"text-alignment":[{text:[`left`,`center`,`right`,`justify`,`start`,`end`]}],"placeholder-color":[{placeholder:M()}],"text-color":[{text:M()}],"text-decoration":[`underline`,`overline`,`line-through`,`no-underline`],"text-decoration-style":[{decoration:[...I(),`wavy`]}],"text-decoration-thickness":[{decoration:[W,`from-font`,`auto`,Y,J]}],"text-decoration-color":[{decoration:M()}],"underline-offset":[{"underline-offset":[W,`auto`,Y,q]}],"text-transform":[`uppercase`,`lowercase`,`capitalize`,`normal-case`],"text-overflow":[`truncate`,`text-ellipsis`,`text-clip`],"text-wrap":[{text:[`wrap`,`nowrap`,`balance`,`pretty`]}],indent:[{indent:S()}],"tab-size":[{tab:[G,Y,q]}],"vertical-align":[{align:[`baseline`,`top`,`middle`,`bottom`,`text-top`,`text-bottom`,`sub`,`super`,Y,q]}],whitespace:[{whitespace:[`normal`,`nowrap`,`pre`,`pre-line`,`pre-wrap`,`break-spaces`]}],break:[{break:[`normal`,`words`,`all`,`keep`]}],wrap:[{wrap:[`break-word`,`anywhere`,`normal`]}],hyphens:[{hyphens:[`none`,`manual`,`auto`]}],content:[{content:[`none`,Y,q]}],"bg-attachment":[{bg:[`fixed`,`local`,`scroll`]}],"bg-clip":[{"bg-clip":[`border`,`padding`,`content`,`text`]}],"bg-origin":[{"bg-origin":[`border`,`padding`,`content`]}],"bg-position":[{bg:N()}],"bg-repeat":[{bg:ie()}],"bg-size":[{bg:ae()}],"bg-image":[{bg:[`none`,{linear:[{to:[`t`,`tr`,`r`,`br`,`b`,`bl`,`l`,`tl`]},G,Y,q],radial:[``,Y,q],conic:[``,G,Y,q]},Me,De]}],"bg-color":[{bg:M()}],"gradient-from-pos":[{from:oe()}],"gradient-via-pos":[{via:oe()}],"gradient-to-pos":[{to:oe()}],"gradient-from":[{from:M()}],"gradient-via":[{via:M()}],"gradient-to":[{to:M()}],rounded:[{rounded:P()}],"rounded-s":[{"rounded-s":P()}],"rounded-e":[{"rounded-e":P()}],"rounded-t":[{"rounded-t":P()}],"rounded-r":[{"rounded-r":P()}],"rounded-b":[{"rounded-b":P()}],"rounded-l":[{"rounded-l":P()}],"rounded-ss":[{"rounded-ss":P()}],"rounded-se":[{"rounded-se":P()}],"rounded-ee":[{"rounded-ee":P()}],"rounded-es":[{"rounded-es":P()}],"rounded-tl":[{"rounded-tl":P()}],"rounded-tr":[{"rounded-tr":P()}],"rounded-br":[{"rounded-br":P()}],"rounded-bl":[{"rounded-bl":P()}],"border-w":[{border:F()}],"border-w-x":[{"border-x":F()}],"border-w-y":[{"border-y":F()}],"border-w-s":[{"border-s":F()}],"border-w-e":[{"border-e":F()}],"border-w-bs":[{"border-bs":F()}],"border-w-be":[{"border-be":F()}],"border-w-t":[{"border-t":F()}],"border-w-r":[{"border-r":F()}],"border-w-b":[{"border-b":F()}],"border-w-l":[{"border-l":F()}],"divide-x":[{"divide-x":F()}],"divide-x-reverse":[`divide-x-reverse`],"divide-y":[{"divide-y":F()}],"divide-y-reverse":[`divide-y-reverse`],"border-style":[{border:[...I(),`hidden`,`none`]}],"divide-style":[{divide:[...I(),`hidden`,`none`]}],"border-color":[{border:M()}],"border-color-x":[{"border-x":M()}],"border-color-y":[{"border-y":M()}],"border-color-s":[{"border-s":M()}],"border-color-e":[{"border-e":M()}],"border-color-bs":[{"border-bs":M()}],"border-color-be":[{"border-be":M()}],"border-color-t":[{"border-t":M()}],"border-color-r":[{"border-r":M()}],"border-color-b":[{"border-b":M()}],"border-color-l":[{"border-l":M()}],"divide-color":[{divide:M()}],"outline-style":[{outline:[...I(),`none`,`hidden`]}],"outline-offset":[{"outline-offset":[W,Y,q]}],"outline-w":[{outline:[``,W,X,J]}],"outline-color":[{outline:M()}],shadow:[{shadow:[``,`inner`,`none`,u,Ne,Oe]}],"shadow-color":[{shadow:M()}],"inset-shadow":[{"inset-shadow":[`none`,d,Ne,Oe]}],"inset-shadow-color":[{"inset-shadow":M()}],"ring-w":[{ring:F()}],"ring-w-inset":[`ring-inset`],"ring-color":[{ring:M()}],"ring-offset-w":[{"ring-offset":[W,J]}],"ring-offset-color":[{"ring-offset":M()}],"inset-ring-w":[{"inset-ring":F()}],"inset-ring-color":[{"inset-ring":M()}],"text-shadow":[{"text-shadow":[`none`,ee,Ne,Oe]}],"text-shadow-color":[{"text-shadow":M()}],opacity:[{opacity:[W,Y,q]}],"mix-blend":[{"mix-blend":[...se(),`plus-darker`,`plus-lighter`]}],"bg-blend":[{"bg-blend":se()}],"mask-clip":[{"mask-clip":[`border`,`padding`,`content`,`fill`,`stroke`,`view`]},`mask-no-clip`],"mask-composite":[{mask:[`add`,`subtract`,`intersect`,`exclude`]}],"mask-image-linear-pos":[{"mask-linear":[W]}],"mask-image-linear-from-pos":[{"mask-linear-from":L()}],"mask-image-linear-to-pos":[{"mask-linear-to":L()}],"mask-image-linear-from-color":[{"mask-linear-from":M()}],"mask-image-linear-to-color":[{"mask-linear-to":M()}],"mask-image-t-from-pos":[{"mask-t-from":L()}],"mask-image-t-to-pos":[{"mask-t-to":L()}],"mask-image-t-from-color":[{"mask-t-from":M()}],"mask-image-t-to-color":[{"mask-t-to":M()}],"mask-image-r-from-pos":[{"mask-r-from":L()}],"mask-image-r-to-pos":[{"mask-r-to":L()}],"mask-image-r-from-color":[{"mask-r-from":M()}],"mask-image-r-to-color":[{"mask-r-to":M()}],"mask-image-b-from-pos":[{"mask-b-from":L()}],"mask-image-b-to-pos":[{"mask-b-to":L()}],"mask-image-b-from-color":[{"mask-b-from":M()}],"mask-image-b-to-color":[{"mask-b-to":M()}],"mask-image-l-from-pos":[{"mask-l-from":L()}],"mask-image-l-to-pos":[{"mask-l-to":L()}],"mask-image-l-from-color":[{"mask-l-from":M()}],"mask-image-l-to-color":[{"mask-l-to":M()}],"mask-image-x-from-pos":[{"mask-x-from":L()}],"mask-image-x-to-pos":[{"mask-x-to":L()}],"mask-image-x-from-color":[{"mask-x-from":M()}],"mask-image-x-to-color":[{"mask-x-to":M()}],"mask-image-y-from-pos":[{"mask-y-from":L()}],"mask-image-y-to-pos":[{"mask-y-to":L()}],"mask-image-y-from-color":[{"mask-y-from":M()}],"mask-image-y-to-color":[{"mask-y-to":M()}],"mask-image-radial":[{"mask-radial":[Y,q]}],"mask-image-radial-from-pos":[{"mask-radial-from":L()}],"mask-image-radial-to-pos":[{"mask-radial-to":L()}],"mask-image-radial-from-color":[{"mask-radial-from":M()}],"mask-image-radial-to-color":[{"mask-radial-to":M()}],"mask-image-radial-shape":[{"mask-radial":[`circle`,`ellipse`]}],"mask-image-radial-size":[{"mask-radial":[{closest:[`side`,`corner`],farthest:[`side`,`corner`]}]}],"mask-image-radial-pos":[{"mask-radial-at":v()}],"mask-image-conic-pos":[{"mask-conic":[W]}],"mask-image-conic-from-pos":[{"mask-conic-from":L()}],"mask-image-conic-to-pos":[{"mask-conic-to":L()}],"mask-image-conic-from-color":[{"mask-conic-from":M()}],"mask-image-conic-to-color":[{"mask-conic-to":M()}],"mask-mode":[{mask:[`alpha`,`luminance`,`match`]}],"mask-origin":[{"mask-origin":[`border`,`padding`,`content`,`fill`,`stroke`,`view`]}],"mask-position":[{mask:N()}],"mask-repeat":[{mask:ie()}],"mask-size":[{mask:ae()}],"mask-type":[{"mask-type":[`alpha`,`luminance`]}],"mask-image":[{mask:[`none`,Y,q]}],filter:[{filter:[``,`none`,Y,q]}],blur:[{blur:ce()}],brightness:[{brightness:[W,Y,q]}],contrast:[{contrast:[W,Y,q]}],"drop-shadow":[{"drop-shadow":[``,`none`,f,Ne,Oe]}],"drop-shadow-color":[{"drop-shadow":M()}],grayscale:[{grayscale:[``,W,Y,q]}],"hue-rotate":[{"hue-rotate":[W,Y,q]}],invert:[{invert:[``,W,Y,q]}],saturate:[{saturate:[W,Y,q]}],sepia:[{sepia:[``,W,Y,q]}],"backdrop-filter":[{"backdrop-filter":[``,`none`,Y,q]}],"backdrop-blur":[{"backdrop-blur":ce()}],"backdrop-brightness":[{"backdrop-brightness":[W,Y,q]}],"backdrop-contrast":[{"backdrop-contrast":[W,Y,q]}],"backdrop-grayscale":[{"backdrop-grayscale":[``,W,Y,q]}],"backdrop-hue-rotate":[{"backdrop-hue-rotate":[W,Y,q]}],"backdrop-invert":[{"backdrop-invert":[``,W,Y,q]}],"backdrop-opacity":[{"backdrop-opacity":[W,Y,q]}],"backdrop-saturate":[{"backdrop-saturate":[W,Y,q]}],"backdrop-sepia":[{"backdrop-sepia":[``,W,Y,q]}],"border-collapse":[{border:[`collapse`,`separate`]}],"border-spacing":[{"border-spacing":S()}],"border-spacing-x":[{"border-spacing-x":S()}],"border-spacing-y":[{"border-spacing-y":S()}],"table-layout":[{table:[`auto`,`fixed`]}],caption:[{caption:[`top`,`bottom`]}],transition:[{transition:[``,`all`,`colors`,`opacity`,`shadow`,`transform`,`none`,Y,q]}],"transition-behavior":[{transition:[`normal`,`discrete`]}],duration:[{duration:[W,`initial`,Y,q]}],ease:[{ease:[`linear`,`initial`,h,Y,q]}],delay:[{delay:[W,Y,q]}],animate:[{animate:[`none`,g,Y,q]}],backface:[{backface:[`hidden`,`visible`]}],perspective:[{perspective:[p,Y,q]}],"perspective-origin":[{"perspective-origin":y()}],rotate:[{rotate:R()}],"rotate-x":[{"rotate-x":R()}],"rotate-y":[{"rotate-y":R()}],"rotate-z":[{"rotate-z":R()}],scale:[{scale:B()}],"scale-x":[{"scale-x":B()}],"scale-y":[{"scale-y":B()}],"scale-z":[{"scale-z":B()}],"scale-3d":[`scale-3d`],skew:[{skew:V()}],"skew-x":[{"skew-x":V()}],"skew-y":[{"skew-y":V()}],transform:[{transform:[Y,q,``,`none`,`gpu`,`cpu`]}],"transform-origin":[{origin:y()}],"transform-style":[{transform:[`3d`,`flat`]}],translate:[{translate:H()}],"translate-x":[{"translate-x":H()}],"translate-y":[{"translate-y":H()}],"translate-z":[{"translate-z":H()}],"translate-none":[`translate-none`],zoom:[{zoom:[G,Y,q]}],accent:[{accent:M()}],appearance:[{appearance:[`none`,`auto`]}],"caret-color":[{caret:M()}],"color-scheme":[{scheme:[`normal`,`dark`,`light`,`light-dark`,`only-dark`,`only-light`]}],cursor:[{cursor:[`auto`,`default`,`pointer`,`wait`,`text`,`move`,`help`,`not-allowed`,`none`,`context-menu`,`progress`,`cell`,`crosshair`,`vertical-text`,`alias`,`copy`,`no-drop`,`grab`,`grabbing`,`all-scroll`,`col-resize`,`row-resize`,`n-resize`,`e-resize`,`s-resize`,`w-resize`,`ne-resize`,`nw-resize`,`se-resize`,`sw-resize`,`ew-resize`,`ns-resize`,`nesw-resize`,`nwse-resize`,`zoom-in`,`zoom-out`,Y,q]}],"field-sizing":[{"field-sizing":[`fixed`,`content`]}],"pointer-events":[{"pointer-events":[`auto`,`none`]}],resize:[{resize:[`none`,``,`y`,`x`]}],"scroll-behavior":[{scroll:[`auto`,`smooth`]}],"scrollbar-thumb-color":[{"scrollbar-thumb":M()}],"scrollbar-track-color":[{"scrollbar-track":M()}],"scrollbar-gutter":[{"scrollbar-gutter":[`auto`,`stable`,`both`]}],"scrollbar-w":[{scrollbar:[`auto`,`thin`,`none`]}],"scroll-m":[{"scroll-m":S()}],"scroll-mx":[{"scroll-mx":S()}],"scroll-my":[{"scroll-my":S()}],"scroll-ms":[{"scroll-ms":S()}],"scroll-me":[{"scroll-me":S()}],"scroll-mbs":[{"scroll-mbs":S()}],"scroll-mbe":[{"scroll-mbe":S()}],"scroll-mt":[{"scroll-mt":S()}],"scroll-mr":[{"scroll-mr":S()}],"scroll-mb":[{"scroll-mb":S()}],"scroll-ml":[{"scroll-ml":S()}],"scroll-p":[{"scroll-p":S()}],"scroll-px":[{"scroll-px":S()}],"scroll-py":[{"scroll-py":S()}],"scroll-ps":[{"scroll-ps":S()}],"scroll-pe":[{"scroll-pe":S()}],"scroll-pbs":[{"scroll-pbs":S()}],"scroll-pbe":[{"scroll-pbe":S()}],"scroll-pt":[{"scroll-pt":S()}],"scroll-pr":[{"scroll-pr":S()}],"scroll-pb":[{"scroll-pb":S()}],"scroll-pl":[{"scroll-pl":S()}],"snap-align":[{snap:[`start`,`end`,`center`,`align-none`]}],"snap-stop":[{snap:[`normal`,`always`]}],"snap-type":[{snap:[`none`,`x`,`y`,`both`]}],"snap-strictness":[{snap:[`mandatory`,`proximity`]}],touch:[{touch:[`auto`,`none`,`manipulation`]}],"touch-x":[{"touch-pan":[`x`,`left`,`right`]}],"touch-y":[{"touch-pan":[`y`,`up`,`down`]}],"touch-pz":[`touch-pinch-zoom`],select:[{select:[`none`,`text`,`all`,`auto`]}],"will-change":[{"will-change":[`auto`,`scroll`,`contents`,`transform`,Y,q]}],fill:[{fill:[`none`,...M()]}],"stroke-w":[{stroke:[W,X,J,Ce]}],stroke:[{stroke:[`none`,...M()]}],"forced-color-adjust":[{"forced-color-adjust":[`auto`,`none`]}]},conflictingClassGroups:{"container-named":[`container-type`],overflow:[`overflow-x`,`overflow-y`],overscroll:[`overscroll-x`,`overscroll-y`],inset:[`inset-x`,`inset-y`,`inset-bs`,`inset-be`,`start`,`end`,`top`,`right`,`bottom`,`left`],"inset-x":[`start`,`end`,`right`,`left`],"inset-y":[`inset-bs`,`inset-be`,`top`,`bottom`],flex:[`basis`,`grow`,`shrink`],gap:[`gap-x`,`gap-y`],p:[`px`,`py`,`ps`,`pe`,`pbs`,`pbe`,`pt`,`pr`,`pb`,`pl`],px:[`ps`,`pe`,`pr`,`pl`],py:[`pbs`,`pbe`,`pt`,`pb`],m:[`mx`,`my`,`ms`,`me`,`mbs`,`mbe`,`mt`,`mr`,`mb`,`ml`],mx:[`ms`,`me`,`mr`,`ml`],my:[`mbs`,`mbe`,`mt`,`mb`],size:[`w`,`h`],"font-size":[`leading`],"fvn-normal":[`fvn-ordinal`,`fvn-slashed-zero`,`fvn-figure`,`fvn-spacing`,`fvn-fraction`],"fvn-ordinal":[`fvn-normal`],"fvn-slashed-zero":[`fvn-normal`],"fvn-figure":[`fvn-normal`],"fvn-spacing":[`fvn-normal`],"fvn-fraction":[`fvn-normal`],"line-clamp":[`display`,`overflow`],rounded:[`rounded-s`,`rounded-e`,`rounded-t`,`rounded-r`,`rounded-b`,`rounded-l`,`rounded-ss`,`rounded-se`,`rounded-ee`,`rounded-es`,`rounded-tl`,`rounded-tr`,`rounded-br`,`rounded-bl`],"rounded-s":[`rounded-ss`,`rounded-es`],"rounded-e":[`rounded-se`,`rounded-ee`],"rounded-t":[`rounded-tl`,`rounded-tr`],"rounded-r":[`rounded-tr`,`rounded-br`],"rounded-b":[`rounded-br`,`rounded-bl`],"rounded-l":[`rounded-tl`,`rounded-bl`],"border-spacing":[`border-spacing-x`,`border-spacing-y`],"border-w":[`border-w-x`,`border-w-y`,`border-w-s`,`border-w-e`,`border-w-bs`,`border-w-be`,`border-w-t`,`border-w-r`,`border-w-b`,`border-w-l`],"border-w-x":[`border-w-s`,`border-w-e`,`border-w-r`,`border-w-l`],"border-w-y":[`border-w-bs`,`border-w-be`,`border-w-t`,`border-w-b`],"border-color":[`border-color-x`,`border-color-y`,`border-color-s`,`border-color-e`,`border-color-bs`,`border-color-be`,`border-color-t`,`border-color-r`,`border-color-b`,`border-color-l`],"border-color-x":[`border-color-s`,`border-color-e`,`border-color-r`,`border-color-l`],"border-color-y":[`border-color-bs`,`border-color-be`,`border-color-t`,`border-color-b`],translate:[`translate-x`,`translate-y`,`translate-none`],"translate-none":[`translate`,`translate-x`,`translate-y`,`translate-z`],"scroll-m":[`scroll-mx`,`scroll-my`,`scroll-ms`,`scroll-me`,`scroll-mbs`,`scroll-mbe`,`scroll-mt`,`scroll-mr`,`scroll-mb`,`scroll-ml`],"scroll-mx":[`scroll-ms`,`scroll-me`,`scroll-mr`,`scroll-ml`],"scroll-my":[`scroll-mbs`,`scroll-mbe`,`scroll-mt`,`scroll-mb`],"scroll-p":[`scroll-px`,`scroll-py`,`scroll-ps`,`scroll-pe`,`scroll-pbs`,`scroll-pbe`,`scroll-pt`,`scroll-pr`,`scroll-pb`,`scroll-pl`],"scroll-px":[`scroll-ps`,`scroll-pe`,`scroll-pr`,`scroll-pl`],"scroll-py":[`scroll-pbs`,`scroll-pbe`,`scroll-pt`,`scroll-pb`],touch:[`touch-x`,`touch-y`,`touch-pz`],"touch-x":[`touch`],"touch-y":[`touch`],"touch-pz":[`touch`]},conflictingClassGroupModifiers:{"font-size":[`leading`]},postfixLookupClassGroups:[`container-type`],orderSensitiveModifiers:[`*`,`**`,`after`,`backdrop`,`before`,`details-content`,`file`,`first-letter`,`first-line`,`marker`,`placeholder`,`selection`]}});function We(...e){return Ue(te(e))}var $=t(),Ge=[{id:`stack`,label:`Stack`},{id:`path`,label:`Path`},{id:`source`,label:`Source`},{id:`build`,label:`Build`}],Ke=[{title:`Phone service`,body:`Spefi starts a specialUse foreground service, takes a partial wake lock, and pins process sockets to cellular. The cable opens a USB accessory. The adb port stays off unless the debug checkbox is on.`},{title:`AOA handshake`,body:`The Mac sends control requests 51, 52, and 53, then closes that handle. Strings are Spefi, Tether, USB tether, 1, https://spefi.dev, spefi-1. The phone comes back as 18d1:2d00 or 2d01. Only interface 0 is claimed.`},{title:`Hello`,body:`spefi-tun exchanges HELLO on the bulk pipe before any route changes. Both sides read 32 KB USB chunks and parse frames in memory. A 4-byte accessory read would drop the rest of the packet.`},{title:`utun routes`,body:`Two IPv4 /1 routes and two IPv6 /1 routes point at utun. Loopback stays on lo0. The accessory pipe is USB, not an IP route, so it cannot capture itself. Wi-Fi can be off.`},{title:`DNS`,body:`State:/Network/Global/DNS becomes 1.1.1.1 and 8.8.8.8. Lookups are ordinary UDP/53 inside the tunnel, not a SOCKS handshake.`},{title:`Splice`,body:`The Mac NAT turns each TCP flow into TCP_OPEN plus a byte stream. The phone opens a real socket on cellular. Window scale 7 keeps the local window near 8 MB.`},{title:`Teardown`,body:`USB unplug fails the bulk read, so utun, the /1 routes, and the DNS override come down immediately. The phone notification stays until Stop, so the process is still awake when the cable returns.`}];function qe(){let[e,t]=(0,d.useState)(`stack`);return(0,$.jsxs)(`main`,{className:`mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 sm:py-10`,children:[(0,$.jsxs)(`header`,{className:`border-b border-border pb-6`,children:[(0,$.jsx)(`p`,{className:`font-mono text-xs tracking-widest text-primary`,children:`SPEFI`}),(0,$.jsx)(`h1`,{className:`mt-2 text-3xl font-semibold tracking-tight sm:text-4xl`,children:`USB-C tether that does not touch Wi-Fi`}),(0,$.jsx)(`p`,{className:`mt-3 max-w-2xl text-base leading-relaxed text-muted`,children:`Android foreground relay and a macOS menu bar app. The cable is Android Open Accessory, not adb. This preview is the architecture and the starter source. A browser cannot open USB or a Mac utun.`})]}),(0,$.jsx)(`nav`,{className:`mt-6 flex flex-wrap gap-2`,"aria-label":`Sections`,children:Ge.map(n=>(0,$.jsx)(`button`,{type:`button`,onClick:()=>t(n.id),className:We(`rounded-lg border px-4 py-2 text-sm font-medium`,e===n.id?`border-primary bg-primary text-primary-fg`:`border-border bg-surface text-fg`),children:n.label},n.id))}),(0,$.jsxs)(`div`,{className:`mt-6`,children:[e===`stack`&&(0,$.jsx)(Je,{}),e===`path`&&(0,$.jsx)(Xe,{}),e===`source`&&(0,$.jsx)(Ze,{}),e===`build`&&(0,$.jsx)(Qe,{})]})]})}function Je(){return(0,$.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,$.jsxs)(`div`,{className:`grid gap-3 md:grid-cols-3`,children:[(0,$.jsx)(Ye,{icon:u,title:`Android`,lines:[`USB accessory prompt. Developer Options stay off`,`32 KB accessory reads, frames parsed in memory`,`specialUse foreground service, partial wake lock, cellular bind`,`127.0.0.1:8400 only if the ADB checkbox is on`]}),(0,$.jsx)(Ye,{icon:i,title:`USB`,lines:[`AOA 2.0 bulk, interface 0 only`,`Identity Spefi / Tether / 1`,`VID 18D1, PID 2D00 or 2D01`,`adb forward is a debug flag, not the default`]}),(0,$.jsx)(Ye,{icon:c,title:`macOS`,lines:[`Menu bar app. Unsandboxed ad-hoc build`,`spefi-tun links IOKit. No USB entitlement`,`Root helper opens utun`,`Routes 0/1 and 128/1, not networksetup on Wi-Fi`]})]}),(0,$.jsxs)(`section`,{className:`rounded-lg border border-border bg-surface p-4`,children:[(0,$.jsx)(`h2`,{className:`text-lg font-semibold`,children:`Why the old SOCKS setup dies`}),(0,$.jsxs)(`p`,{className:`mt-2 leading-relaxed text-muted`,children:[(0,$.jsx)(`span`,{className:`font-mono text-sm text-fg`,children:`networksetup -setsocksfirewallproxy "Wi-Fi"`}),` `,`attaches a proxy to the Wi-Fi service. When that service is offline, macOS drops it. Spefi never configures Wi-Fi. The default route is the utun interface, which exists with the radio off.`]})]}),(0,$.jsxs)(`section`,{className:`rounded-lg border border-border bg-surface p-4`,children:[(0,$.jsxs)(`h2`,{className:`flex items-center gap-2 text-lg font-semibold`,children:[(0,$.jsx)(l,{className:`size-5 text-primary`,"aria-hidden":`true`}),`Rejected alternatives`]}),(0,$.jsxs)(`ul`,{className:`mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted`,children:[(0,$.jsx)(`li`,{children:`usbmux is the iOS lockdownd transport. Android does not speak it.`}),(0,$.jsx)(`li`,{children:`ADB needs Developer Options. AOA is the normal path because Android prompts to open Spefi when the cable is plugged in.`}),(0,$.jsx)(`li`,{children:`A SOCKS proxy still needs something to capture packets when no network service is up. That something is utun or a Network Extension.`})]})]}),(0,$.jsxs)(`section`,{className:`rounded-lg border border-warn bg-surface p-4`,children:[(0,$.jsx)(`h2`,{className:`text-lg font-semibold text-warn`,children:`300 Mbps, with the real ceiling named`}),(0,$.jsx)(`p`,{className:`mt-2 leading-relaxed text-muted`,children:`The 5G path is a normal phone socket, so it is not limited by a 64 KB TCP window: the Mac advertises window scale 7. USB-C bulk is enough for 300 Mbps. The ceiling is one shared frame stream, which can head-of-line block. Ping is not implemented — Android blocks raw ICMP. QUIC is UDP and is relayed.`})]})]})}function Ye({icon:e,title:t,lines:n}){return(0,$.jsxs)(`section`,{className:`rounded-lg border border-border bg-surface p-4`,children:[(0,$.jsxs)(`h2`,{className:`flex items-center gap-2 text-lg font-semibold`,children:[(0,$.jsx)(e,{className:`size-5 text-primary`,"aria-hidden":`true`}),t]}),(0,$.jsx)(`ul`,{className:`mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted`,children:n.map(e=>(0,$.jsx)(`li`,{children:e},e))})]})}function Xe(){let[e,t]=(0,d.useState)(0),n=Ke[e];return(0,$.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,$.jsx)(`p`,{className:`text-sm leading-relaxed text-muted`,children:`A rehearsal of one connect, not a live tether.`}),(0,$.jsxs)(`div`,{className:`flex flex-wrap gap-2`,children:[(0,$.jsx)(`button`,{type:`button`,className:`rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg`,onClick:()=>t(e=>(e+1)%Ke.length),children:`Next hop`}),(0,$.jsx)(`button`,{type:`button`,className:`rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-fg`,onClick:()=>t(0),children:`Reset`})]}),(0,$.jsx)(`ol`,{className:`flex flex-col gap-2`,children:Ke.map((n,r)=>(0,$.jsx)(`li`,{children:(0,$.jsxs)(`button`,{type:`button`,onClick:()=>t(r),className:We(`w-full rounded-lg border px-4 py-3 text-left`,r===e?`border-primary bg-surface-2`:`border-border bg-surface`),children:[(0,$.jsxs)(`span`,{className:`font-mono text-xs text-primary`,children:[`0`,r+1]}),(0,$.jsx)(`span`,{className:`ml-3 font-medium`,children:n.title})]})},n.title))}),(0,$.jsxs)(`section`,{className:`rounded-lg border border-border bg-surface p-4`,children:[(0,$.jsx)(`h2`,{className:`text-lg font-semibold`,children:n.title}),(0,$.jsx)(`p`,{className:`mt-2 leading-relaxed text-muted`,children:n.body})]})]})}function Ze(){let[e,t]=(0,d.useState)(`all`),n=(0,d.useMemo)(()=>ee.filter(t=>e===`all`||t.platform===e),[e]),[r,i]=(0,d.useState)(ee[0]?.path??``),c=n.find(e=>e.path===r)??n[0],[l,u]=(0,d.useState)(!1);async function f(){if(c)try{await navigator.clipboard.writeText(c.body),u(!0),window.setTimeout(()=>u(!1),1200)}catch{u(!1)}}return(0,$.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,$.jsxs)(`div`,{className:`flex flex-wrap items-center gap-2`,children:[[`all`,`android`,`macos`,`doc`].map(n=>(0,$.jsx)(`button`,{type:`button`,onClick:()=>t(n),className:We(`rounded-lg border px-3 py-2 text-sm`,e===n?`border-primary bg-primary text-primary-fg`:`border-border bg-surface text-fg`),children:n},n)),(0,$.jsxs)(`a`,{href:`/spefi-native.zip`,download:!0,className:`ml-auto inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg`,children:[(0,$.jsx)(s,{className:`size-4`,"aria-hidden":`true`}),`Download project`]})]}),(0,$.jsxs)(`div`,{className:`grid gap-3 lg:grid-cols-[16rem_1fr]`,children:[(0,$.jsx)(`ul`,{className:`max-h-screen overflow-auto rounded-lg border border-border bg-surface`,children:n.map(e=>(0,$.jsx)(`li`,{children:(0,$.jsx)(`button`,{type:`button`,onClick:()=>i(e.path),className:We(`w-full px-3 py-2 text-left font-mono text-xs`,c?.path===e.path?`bg-surface-2 text-primary`:`text-muted`),children:e.path})},e.path))}),(0,$.jsxs)(`section`,{className:`min-w-0 rounded-lg border border-border bg-surface`,children:[(0,$.jsxs)(`div`,{className:`flex items-center justify-between gap-3 border-b border-border px-3 py-2`,children:[(0,$.jsx)(`h2`,{className:`truncate font-mono text-xs text-fg`,children:c?.path}),(0,$.jsxs)(`button`,{type:`button`,onClick:f,className:`inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-fg`,children:[l?(0,$.jsx)(a,{className:`size-4`,"aria-hidden":`true`}):(0,$.jsx)(o,{className:`size-4`,"aria-hidden":`true`}),l?`Copied`:`Copy`]})]}),(0,$.jsx)(`pre`,{className:`max-h-screen overflow-auto p-4 font-mono text-xs leading-snug text-fg`,children:c?.body})]})]})]})}function Qe(){return(0,$.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,$.jsx)($e,{title:`Android`,lines:[`Open the android folder in Android Studio and let it install SDK 35. Accept the Gradle wrapper if it offers to create one.`,`Run the app on the phone. Leave Developer Options off.`,`Tap Start tethering and leave the notification visible. Plug in the cable and accept the USB accessory prompt. The filter matches Spefi / Tether / 1.`,`Tap Allow background running. On Xiaomi, Oppo, Vivo, and Samsung also set Unrestricted battery and autostart. The ADB checkbox stays off unless you are debugging.`]}),(0,$.jsx)($e,{title:`Mac tonight, no paid developer account`,lines:[`On the Mac, from the macos folder, run chmod +x build.sh and then ./build.sh. clang compiles aoa.c. swiftc links spefi-tun with -import-objc-header Sources/Tun/aoa.h and the IOKit and CoreFoundation frameworks.`,`Right-click Spefi.app and choose Open the first time so Gatekeeper accepts the ad-hoc signature. The icon is a cable in the menu bar, not a Dock icon.`,`No USB entitlement is required. The helper is unsandboxed. Quit Android File Transfer if it already holds the phone.`,`Start the phone service, plug in the cable, accept the accessory prompt, then press Connect. The password dialog is the utun helper. adb is not downloaded unless ADB debug fallback is on.`,`Unplug or Disconnect removes the /1 routes and restores the DNS state that was saved before connect.`]}),(0,$.jsx)($e,{title:`Packet tunnel, paid team only`,lines:[`A free Apple ID cannot grant com.apple.developer.networking.networkextension / packet-tunnel-provider. Do not ad-hoc sign that entitlement.`,`Add an app extension target whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.`,`Embed the appex with a development profile that includes Network Extensions. That extension still uses the adb fallback. AOA stays in the unsandboxed root helper.`]})]})}function $e({title:e,lines:t}){return(0,$.jsxs)(`section`,{className:`rounded-lg border border-border bg-surface p-4`,children:[(0,$.jsx)(`h2`,{className:`text-lg font-semibold`,children:e}),(0,$.jsx)(`ol`,{className:`mt-3 flex list-decimal flex-col gap-3 pl-5 text-sm leading-relaxed text-muted`,children:t.map(e=>(0,$.jsx)(`li`,{children:e},e))})]})}function et(){return(0,$.jsx)(qe,{})}export{et as component};