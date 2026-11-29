# Spefi

One-click USB-C tether from an Android phone to a Mac, including when Wi-Fi is off.

Normal use does not need Developer Options, USB debugging, or `adb`.

## Transport

Not a SOCKS proxy on the Wi-Fi service. That setting is ignored when the Wi-Fi interface is down.

```
Mac apps
  → utun (default route via 0/1 + 128/1, plus IPv6 /1s)
  → userspace NAT (TCP window scale 7, UDP datagrams)
  → length-prefixed frames on AOA bulk interface 0
  → Android foreground service
  → real sockets pinned to the cellular network
```

The Mac sends the AOA 2.0 handshake (requests 51, 52, 53), closes that USB handle, and waits until the phone re-enumerates as Google `18d1:2d00` or `18d1:2d01`. Only interface 0 is claimed. Interface 1 on `2d01` is adb and is left alone.

Identity strings, identical in `aoa.h`, `AoaIdentity.kt`, and `accessory_filter.xml`:

| Field | Value |
| --- | --- |
| Manufacturer | Spefi |
| Model | Tether |
| Description | USB tether |
| Version | 1 |
| URI | https://spefi.dev |
| Serial | spefi-1 |

Frames are `u32be bodyLength | u8 type | u32be connId | payload`. Both sides read USB in chunks of at least 16 KB (the code uses 32 KB) and parse headers from that buffer. A 4-byte read on the Android accessory stream drops the rest of the USB packet.

`--adb` on `spefi-tun` is the debug fallback: `adb forward tcp:8400 tcp:8400` to `127.0.0.1`. Leave it off unless you are debugging.

Loopback is more specific than the /1 routes, so the debug socket cannot capture itself. The accessory pipe is USB, not an IP route. DNS is `State:/Network/Global/DNS` (1.1.1.1 and 8.8.8.8). Lookups are ordinary UDP/53 inside the tunnel.

## What is intentionally limited

- Ping will not work. Android does not allow raw ICMP without root. TCP and UDP do.
- One shared frame stream can head-of-line block. That is the throughput ceiling, not USB-C bulk.
- Wireless adb, if you turned the debug checkbox on, breaks once the default route moves. Use a cable.
- The packet-tunnel Network Extension needs a paid Apple Developer team. The build you run tonight is the menu bar app plus a root `utun` helper. macOS asks for an admin password on Connect. That password is for utun, not for USB.
- A free Apple ID can ad-hoc sign the menu bar app. It cannot sign `packet-tunnel-provider`.
- `spefi-tun` is not sandboxed and links IOKit. This ad-hoc build needs no USB entitlement. Quit Android File Transfer if it has already claimed the phone.

## Android

1. Install Android Studio and open `android/`.
2. Let it install SDK 35 and create the Gradle wrapper if it asks.
3. Run `dev.spefi.tether` on the phone. Do not turn on Developer Options.
4. Tap **Start tethering**. Leave the notification up.
5. Plug in the cable. Accept Android’s “open Spefi for this accessory?” prompt the first time.
6. Tap **Allow background running** and, on Xiaomi / Oppo / Vivo / Samsung, set Spefi to Unrestricted plus autostart.

The service is a `specialUse` foreground service with a partial wake lock. Unplugging the cable tears down the Mac routes immediately. The phone notification stays until you tap Stop, so Doze does not kill the process while you plug the cable back in.

The **ADB debug fallback** checkbox is off by default. Turn it on only when you also enable USB debugging. It listens on `127.0.0.1:8400`.

## Mac

From `macos/`:

```bash
chmod +x build.sh
./build.sh
open build/Spefi.app
```

`build.sh` compiles `Sources/Tun/aoa.c` with clang, then links `spefi-tun` with `-import-objc-header Sources/Tun/aoa.h -framework IOKit -framework CoreFoundation`. The menu bar app itself does not link IOKit.

First launch: right-click the app, choose Open, confirm the ad-hoc signature.

The cable icon is in the menu bar. Connect:

1. Runs `spefi-tun` as root. No `adb` download unless **ADB debug fallback** is on.
2. Performs the AOA handshake and opens bulk interface 0.
3. Exchanges HELLO, then brings up `utun`, installs routes, and overrides global DNS.
4. Disconnect, a USB unplug, or a missed keepalive removes the routes and restores DNS.

Requires macOS 14 or later, Apple Silicon (`arm64`).

## Paid-team Network Extension

When you have a Developer ID team:

1. Create an app target plus a Packet Tunnel Extension target.
2. Extension principal class: `PacketTunnelProvider` (`Sources/Extension/PacketTunnelProvider.swift`).
3. Extension Info.plist: `PacketTunnel.Info.plist`.
4. Entitlements: `PacketTunnel.entitlements` (`packet-tunnel-provider`).
5. Embed the appex and use a development provisioning profile that includes Network Extensions.
6. That extension still uses the adb TCP fallback. AOA stays in the unsandboxed root helper. A sandboxed appex is the wrong place to claim a USB interface.

Do not ad-hoc sign that entitlement. macOS will refuse to start the extension.
