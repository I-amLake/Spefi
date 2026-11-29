# Spefi

One-click USB-C tether from an Android phone to a Mac, including when Wi-Fi is off.

## Transport

Not a SOCKS proxy on the Wi-Fi service. That setting is ignored when the Wi-Fi interface is down.

```
Mac apps
  → utun (default route via 0/1 + 128/1, plus IPv6 /1s)
  → userspace NAT (TCP window scale 7, UDP datagrams)
  → one TCP stream to 127.0.0.1:8400
  → adb forward over the USB cable
  → Android foreground service on 127.0.0.1:8400
  → real sockets pinned to the cellular network
```

`adb` over USB-C is the bus. usbmux is an iOS protocol. AOA does not go faster than USB bulk and is worse to ship.

Loopback is more specific than the /1 routes, so the adb connection cannot capture itself. DNS is `State:/Network/Global/DNS` (1.1.1.1 and 8.8.8.8) and real UDP/53 is relayed, so resolution does not depend on the Wi-Fi service.

## What is intentionally limited

- Ping will not work. Android does not allow raw ICMP without root. TCP and UDP do.
- Wireless adb will break once the default route moves. Use a cable.
- The packet-tunnel Network Extension needs a paid Apple Developer team. Tonight's build is the menu bar app plus a root `utun` helper. macOS asks for an admin password on Connect.
- A free Apple ID can ad-hoc sign the menu bar app. It cannot sign `packet-tunnel-provider`.

## Android

1. Install Android Studio and open `android/`.
2. Let it install SDK 35 and create the Gradle wrapper if it asks.
3. Run `dev.spefi.tether` on the phone.
4. Enable Developer options and USB debugging. Accept the RSA prompt.
5. Tap **Start tethering**. Leave the notification up.
6. Tap **Allow background running** and, on Xiaomi / Oppo / Vivo / Samsung, set Spefi to Unrestricted plus autostart.

The service is a `specialUse` foreground service with a partial wake lock. It listens only on `127.0.0.1:8400`.

## Mac

From `macos/`:

```bash
chmod +x build.sh
./build.sh
open build/Spefi.app
```

First launch: right-click the app, choose Open, confirm the ad-hoc signature.

The cable icon is in the menu bar. Connect downloads Google's `platform-tools` zip on first use if `adb` is not already installed, then:

1. `adb forward tcp:8400 tcp:8400`
2. Asks for an admin password and runs `spefi-tun`
3. Brings up `utun`, installs routes, overrides global DNS
4. Re-applies the forward every 3 seconds
5. Disconnect, cable pull, or a missed keepalive removes the routes and restores DNS

Requires macOS 14 or later, Apple Silicon (`arm64`).

## Paid-team Network Extension

When you have a Developer ID team:

1. Create an app target plus a Packet Tunnel Extension target.
2. Extension principal class: `PacketTunnelProvider` (`Sources/Extension/PacketTunnelProvider.swift`).
3. Extension Info.plist: `PacketTunnel.Info.plist`.
4. Entitlements: `PacketTunnel.entitlements` (`packet-tunnel-provider`).
5. Embed the appex and use a development provisioning profile that includes Network Extensions.
6. The extension uses the same NAT and still expects `adb forward` to `127.0.0.1:8400`, which the menu bar app owns.

Do not ad-hoc sign that entitlement. macOS will refuse to start the extension.
