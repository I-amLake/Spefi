const STEPS = [
  { n: "01", title: "Plug in", body: "The phone is still a normal USB device. Spefi on Android is already started, with its notification up. Developer Options stay off." },
  { n: "02", title: "Requests 51, 52, 53", body: "spefi-tun asks the phone if it speaks accessory protocol, sends the Spefi name, then tells it to switch. The Mac closes that USB handle before it waits." },
  { n: "03", title: "18d1:2d00", body: "The phone disconnects and comes back as a Google accessory. The Mac claims only bulk interface 0. Interface 1, when present, is adb and is never opened." },
  { n: "04", title: "utun live", body: "HELLO is exchanged, utun comes up, the /1 routes and DNS override are installed, and Mac apps are online with Wi-Fi still off." },
];

const FRAMES = [
  ["1 HELLO", "Mac → phone. Payload is a big-endian version, value 1. The phone closes every TCP and UDP leg, zeroes both byte counters, then answers."],
  ["2 HELLO_ACK", "Phone → Mac. Same version word. Routes are installed only after this succeeds."],
  ["3 TCP_OPEN", "Mac → phone. Starts with a 19-byte endpoint: address family, 16 address bytes, big-endian port. IPv4 uses the first 4 address bytes. An optional capability byte enables upload credit."],
  ["4 TCP_OPEN_OK", "The phone connected. Credit-capable peers receive the initial upload credit. The Mac then emits SYN-ACK to the local app."],
  ["5 TCP_OPEN_FAIL", "One byte of reason. 1 means the endpoint was short. 2 means the cellular connect failed. Connect timeout is 12 seconds."],
  ["6 TCP_DATA", "Payload is raw TCP bytes for that connId, in either direction. The phone never puts more than 16 KiB in one of these."],
  ["7 TCP_CLOSE", "Mac sends a one-byte reason (0 idle, 1 reset). The phone’s half-close removes the leg and finishes the socket output."],
  ["8 UDP_OPEN", "Same 19-byte endpoint. DNS and QUIC are ordinary UDP, not a special case."],
  ["9 UDP_DATA", "One datagram. The phone binds a DatagramSocket to cellular and writes the payload."],
  ["10 UDP_CLOSE", "Sent when a UDP flow has been idle for 120 seconds."],
  ["11 PING", "Mac → phone, every 2.5 seconds, empty payload, connId 0."],
  ["12 PONG", "Phone → Mac. Eight-byte big-endian count of bytes the phone has written back onto USB since HELLO."],
  ["13 DISCONNECT", "Mac asks the phone to stop the relay before closing the USB pipe."],
  ["14 DISCONNECT_ACK", "Phone acknowledges the disconnect request."],
  ["15 TCP_UPLOAD_CREDIT", "Phone returns flow credit after writing upload bytes to the cellular socket."],
  ["16 DNS_CONFIG", "Phone sends the current carrier label and DNS servers after HELLO and when they change."],
];

const FILES = [
  ["aoa.h / aoa.c", "IOKit user client. Vendor control requests, device re-enumeration, interface 0 bulk pipes, stall clear, and the rule that a timeout returns 0 instead of killing the link."],
  ["AoaLink.swift", "Owns the 32 KB read buffer for the accessory pipe, parses frames out of that buffer, and refuses to treat a short read as a frame boundary."],
  ["Utun.swift", "PF_SYSTEM / SOCK_DGRAM / SYSPROTO_CONTROL against com.apple.net.utun_control, unit 0. Asks for 2 MB send and receive buffers, falls back to 516 KB, and sets a 400 ms receive timeout. Darwin prefixes each packet with a 4-byte address family."],
  ["Routes.swift", "ifconfig the utun to 10.66.66.1/32 and fd66:66::1/128, MTU 1400. Installs 0.0.0.0/1 and 128.0.0.0/1 plus the two IPv6 /1 routes. Writes and later removes the Spefi scutil services. Never calls networksetup."],
  ["NatEngine.swift", "Userspace TCP and UDP NAT. Window scale 7, MSS up to 1348 bytes on IPv4 and 1328 on IPv6, per-flow stall eviction at 30 seconds, opening timeout 20 seconds, TCP idle 10 minutes, UDP idle 120 seconds. Generates ICMP feedback for oversized outbound UDP and optional QUIC fallback."],
  ["Protocol.swift / Protocol.kt", "The shared frame codec. readFrame() exists only for a real TCP stream. The accessory path must not call it."],
  ["FrameLink.swift", "The --adb fallback. Connects to 127.0.0.1:8400. Not used on a normal plug."],
  ["main.swift", "Root process. Connects, installs routes, pumps utun into the NAT, meters every 5 seconds, treats a 30 second missed pong as death, and on linkDead sets reconnectFailures to 2 so the next pass resets USB."],
  ["AppModel.swift", "Menu-bar state. Password helper install. Session versus forever. No Keychain."],
  ["SpefiApp.swift / MenuContentView.swift", "Menu-bar status item and the panel: connect, restart, the adb checkbox, and the password sheet."],
  ["PacketTunnelProvider.swift", "Source-only Network Extension. It still speaks the adb socket, because a sandboxed appex is the wrong place to claim USB. Not the default build."],
  ["TetherService.kt", "specialUse foreground service, PARTIAL_WAKE_LOCK named spefi:tether, accessory claim loop every 1.5 seconds, detach receiver, and the 5 second delivery meter."],
  ["RelayServer.kt", "Demuxes frames onto real sockets. HELLO wipes the maps. TCP reads are capped at 16 KiB. TCP sockets request 2 MiB send and receive buffers with a 1 MiB fallback. tcpNoDelay and keepAlive are on."],
  ["CellularBinder.kt", "NetworkRequest for TRANSPORT_CELLULAR plus NET_CAPABILITY_INTERNET. bindProcessToNetwork, then bindSocket on every TCP and UDP socket."],
  ["AccessoryReader.kt", "32 KB reads into a 64 KB parse buffer. A 4-byte read on UsbAccessory InputStream drops the rest of the USB packet. That class exists so nobody does that."],
  ["AoaIdentity.kt / accessory_filter.xml", "Manufacturer Spefi, model Tether, version 1. The filter matches those three. The Mac’s URI string is empty and is skipped on the wire."],
  ["MainActivity.kt", "XML Views, not Compose. Faces: STANDBY, SEARCHING, READY, LINKED, WEAK, DEBUG. Weak is mac-connected and sent percent under 60."],
  ["build.sh", "clang on aoa.c, then the Swift helper linked with IOKit and CoreFoundation, then the menu-bar app. Ad-hoc codesign --sign -. App sandbox off. No USB entitlement."],
];

export function EngineeringGuide() {
  return (
    <div className="mt-16 flex min-w-0 flex-col gap-16 [overflow-wrap:anywhere]">
      <section>
        <p className="stamp">The path</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Mac apps never see the phone.</h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel sm:text-base">
          This is not a SOCKS proxy parked on the Wi-Fi service. macOS ignores that service when the radio is off, which is why the old Every Proxy setup died the moment Wi-Fi went down. Spefi installs its own interface. Applications open ordinary TCP and UDP sockets. The kernel delivers those packets to a utun device. A userspace NAT on the Mac turns each flow into a length-prefixed frame. The frame crosses USB bulk interface 0. The phone opens a real socket, pinned to the cellular network, and splices the bytes. The phone is not a VPN. Nothing on the Mac is told to use a proxy.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2">
          {STEPS.map((step) => (
            <li key={step.n} className="rounded-card border bg-panel p-5" style={{ borderColor: "var(--border-subtle)" }}>
              <p className="stamp">{step.n}</p>
              <h3 className="mt-3 font-display text-xl text-ink">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-steel">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <p className="stamp">AOA 2.0</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Requests 51, 52, and 53.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            spefi_aoa_connect scans IOKit for a device that is already a Google accessory. If it does not find one, switch_one walks every USB device, skips Apple’s own vendor id, skips hubs, and skips anything already in accessory mode. It opens the device without seizing it first, so a keyboard is not stolen. If a driver already holds the phone, it opens again with seize. Android File Transfer and ptpcamera are the usual holders. Quit them.
          </p>
          <p>
            Request 51 is a vendor IN control transfer: get the AOA protocol version. The phone must answer 1 or higher. Control timeouts are 300 ms with no data and 800 ms to complete. Request 52 is a vendor OUT, once per identity string, index 0 through 5. The trailing NUL is included in wLength, which is what the accessory spec requires. An empty string is skipped, not sent. Request 53 is START, index 0, no data. After START the device handle is closed before the function returns. The kernel has to be allowed to drop the old enumeration. Leaving the handle open races the re-plug.
          </p>
          <p>
            The Mac then polls for up to 8 seconds, 200 ms apart, for a device with vendor 0x18D1 and product 0x2D00 through 0x2D05. 0x2D00 and 0x2D01 are the common ones. 0x2D01 also exposes adb on interface 1. Spefi never opens interface 1. claim_interface0 sets configuration 1 if needed, takes the interface whose number is 0, and keeps the first bulk IN pipe and the first bulk OUT pipe. Anything else is released.
          </p>
          <p>
            The first plug shows Android’s accessory dialog. The manifest intent USB_ACCESSORY_ATTACHED points at res/xml/accessory_filter.xml, which matches manufacturer Spefi, model Tether, version 1. Those three strings are the contract. They are duplicated in aoa.h and AoaIdentity.kt. The URI on the wire is an empty string, so request 52 never sends index 4. A previous URI of https://spefi.dev made Android say that no installed app worked with the accessory, because the string the Mac sent was not the string the app had registered. AoaIdentity.URI still holds that old URL, and the service logs it, but it is not part of the handshake. The serial is spefi-1. Description is “USB tether”.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">Bulk reads</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">32 KB on the pipe. 16 KiB of TCP payload.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            Android’s accessory InputStream drops the rest of a USB packet when the read is shorter than the packet. A 4-byte read of the length prefix throws away the type, the id, and the payload. Both sides therefore read at least 16 KB. The code uses 32 KB. AccessoryReader keeps a 32 KB chunk and a 64 KB parse buffer, copies each successful read onto the end, and only then looks for a frame. AoaLink does the same on the Mac: readChunk fills 32 KB, frameReady decides whether a full frame is sitting in memory. Protocol.readFrame, which does readFully of 4 bytes, is legal only on the adb TCP socket. It must never be pointed at the accessory stream.
          </p>
          <p>
            RelayServer reads up to 16 KiB of TCP payload from the cellular socket per frame. USB read boundaries are independent of frame boundaries. The receiver buffers partial frames until there are enough bytes to decode them.
          </p>
          <p>
            On the Mac, a stalled pipe (kIOUSBPipeStalled) calls ClearPipeStallBothEnds and retries the same read or write once. A timeout (kIOReturnTimeout or kIOUSBTransactionTimeout) returns 0. The read loop treats 0 as “try again”, not as “the cable died”. A negative return is the unplug. Writes that fail after the stall retry return -1 and the link comes down.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">Frames</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">One stream. Sixteen frame types.</h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel sm:text-base">
          Every message is big-endian: a 4-byte body length, then one byte of type, then a 4-byte connection id, then the payload. The body length counts the type, the id, and the payload. It is at least 5 and at most 256 KB. The connection id is how a single bulk pipe carries many sockets. Version is 1. The debug port, 8400, is not used on this path.
        </p>
        <div className="mt-6 min-w-0 rounded-card border" style={{ borderColor: "var(--border-subtle)" }}>
          <table role="table" className="block w-full text-left text-sm sm:table">
            <tbody role="rowgroup" className="block sm:table-row-group">
              {FRAMES.map(([name, body]) => (
                <tr key={name} role="row" className="block border-b align-top last:border-b-0 sm:table-row" style={{ borderColor: "var(--border-subtle)" }}>
                  <th scope="row" role="rowheader" className="block break-words px-4 pb-1 pt-3 sm:table-cell sm:py-3 font-mono text-xs font-medium text-copper sm:w-44">{name}</th>
                  <td role="cell" className="block [overflow-wrap:anywhere] px-4 pb-4 leading-relaxed sm:table-cell sm:py-3 text-steel">{body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel sm:text-base">
          The Android writer schedules control frames, DNS, and short bursts ahead of bulk traffic while preserving order within each TCP flow. DNS and QUIC can both ride UDP_DATA. Optional QUIC fallback blocks outbound UDP port 443.
        </p>
      </section>

      <section>
        <p className="stamp">Hello and the meter</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">A new session starts clean.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            HELLO is not a polite greeting that leaves old sockets around. The phone closes every TcpLeg and UdpLeg, clears both maps, sets cellRxBytes and usbTxBytes back to zero, reports zero flows, and only then writes HELLO_ACK with version 1. A reconnect cannot inherit a half-open flow from the previous cable.
          </p>
          <p>
            The Mac sends PING every 2.5 seconds from the phone pump, and the same timer runs the flow sweep. PONG carries the phone’s usbTxBytes as an 8-byte big-endian integer. The Mac stores that as phoneTxBytes. Every 5 seconds main.swift compares how many bytes it received from USB with how many the phone says it sent. If the phone sent nothing, the delivery percent is 100. Idle is healthy. If the Mac received bytes the phone did not account, the percent is also 100. Only a real phone-side send pulls the ratio down. The phone computes the mirror image: bytes it wrote to USB divided by bytes it read from cellular. If cellular moved nothing, the phone also shows 100. The face goes WEAK only when the Mac is connected and that percent is under 60. Otherwise a live Mac is LINKED. Stopped is STANDBY. Searching and ready are the states before the Mac has finished HELLO.
          </p>
          <p>
            If a pong was seen and then nothing arrives for 30 seconds, or if no pong ever arrives within 30 seconds of the session coming up, the Mac logs a missed keepalive, stops the engine, and tears the routes down immediately. The phone notification does not go away. It stays until Stop, so Doze does not kill the process while you plug the cable back in.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">The phone</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Real sockets, pinned to cellular.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            CellularBinder asks ConnectivityManager for a network that is TRANSPORT_CELLULAR and has NET_CAPABILITY_INTERNET. On available it calls bindProcessToNetwork, then bindSocket on each TCP Socket and each DatagramSocket. Phone Wi-Fi, if it happens to be on, cannot steal the flow. On lost, the callback clears the process bind and tells the service the cell path is gone.
          </p>
          <p>
            A TCP_OPEN is answered on its own thread. The socket sets tcpNoDelay, keepAlive, and 2 MiB send and receive buffers (1 MiB fallback), binds to the cellular network, and connects with a 12 second timeout. On success the leg is registered and TCP_OPEN_OK is written. The read loop then copies up to 16 KiB at a time into TCP_DATA and adds those bytes to both counters. A bad endpoint sends TCP_OPEN_FAIL reason 1. A connect failure sends reason 2. TCP_CLOSE from the Mac finishes the socket output and drops the leg. When the cellular read hits EOF, the leg is removed and the socket is closed.
          </p>
          <p>
            TetherService is a foreground service with type specialUse and subtype usb_cellular_relay_for_macos. stopWithTask is false. It takes a PARTIAL_WAKE_LOCK named spefi:tether. The notification channel has to stay visible. On Android 13 and later the POST_NOTIFICATIONS permission has to be accepted, or the service is not allowed to stay in the foreground. A watchdog every 1.5 seconds tries to claim an already-attached accessory if the file descriptor is idle. ACTION_USB_ACCESSORY_DETACHED closes that descriptor, clears the flow count, and sets the detail line to the cable being unplugged, but it does not stop the service. Min SDK 26, compile and target 35, package dev.spefi.tether. The UI is XML Views. Compose is not used. Color resources cannot be named void, because aapt treats that word as reserved. The delivery meter is 16 segments.
          </p>
          <p>
            Xiaomi, Oppo, Vivo, and Samsung will still kill a foreground service unless battery is unrestricted and autostart is on. The manifest requests REQUEST_IGNORE_BATTERY_OPTIMIZATIONS so the app can send the user there. The accessory feature is declared but not required, so the package can install on a device that has no USB accessory port. Cleartext traffic is off. Backup is off.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">utun</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">A port that exists only while the cable does.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            spefi-tun refuses to start unless it is root. utun is a PF_SYSTEM datagram socket with SYSPROTO_CONTROL. It looks up com.apple.net.utun_control with CTLIOCGINFO, connects with sc_unit 0, and reads the interface name back with UTUN_OPT_IFNAME. The kernel picks the actual unit, usually utun0 or the next free one. Socket buffers are requested at 2 MB. If the kernel refuses, the code retries at 516 KB. The receive timeout is 400 ms so the control loop can notice a stop flag and a dead link without blocking forever. Each read is prefixed with a 4-byte address family in network order. That prefix is stripped before the NAT sees the IP packet, and written back on the way out.
          </p>
          <p>
            Addresses are installed with ifconfig, not with the Network preference pane. IPv4 is 10.66.66.1 with netmask 255.255.255.255, peer 10.66.66.1. If that form fails, the helper retries the 10.66.66.1/32 syntax. IPv6 is fd66:66::1 with prefix length 128. MTU is 1400 bytes. The NAT clamps TCP MSS by address family and generates ICMP feedback for oversized outbound UDP.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">Routes and DNS</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Two /1 routes. Wi-Fi is never touched.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            A single default route of 0.0.0.0/0 fights whatever macOS already installed, and it loses when the Wi-Fi service flaps. Spefi installs two more-specific routes that together cover the whole IPv4 internet: 0.0.0.0 mask 128.0.0.0, and 128.0.0.0 mask 128.0.0.0, both pointed at the utun interface with route -n add. IPv6 is the same idea, optional so a failure there does not abort the session: :: prefixlen 1, and 8000:: prefixlen 1. Loopback is 127.0.0.0/8, which is more specific than either /1, so it stays on lo0. That is why the adb debug socket cannot capture itself, and why local services keep working.
          </p>
          <p>
            Routes.swift uses scutil to install separate DNS, IPv4 and IPv6 keys for the Spefi service. Carrier mode starts with dual-stack fallback resolvers and switches to the phone’s DNS when it receives DNS_CONFIG. Cloudflare and Google modes keep their selected provider. Disconnect, cable removal and missed keepalives remove the tunnel routes and all three Spefi service keys.
          </p>
          <p>
            Lookups are ordinary UDP/53 from Mac apps. They enter utun, become UDP_OPEN plus UDP_DATA, and leave the phone on cellular toward the selected resolvers. The phone does not run its own DNS proxy.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">NAT</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">The Mac pretends to be the server.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            NatEngine reads IP packets from utun. It relays TCP and UDP and walks supported IPv6 extension headers to find the transport. It generates ICMP feedback locally for oversized outbound UDP and optional QUIC fallback. ICMP echo requests from Mac apps are not relayed.
          </p>
          <p>
            A TCP SYN with no ACK allocates a flow. The key is address family, source address, source port, destination address, destination port. The engine parses the peer’s window scale from the SYN options, shifts the advertised window by that scale, and sends TCP_OPEN. It does not answer the local app yet. When TCP_OPEN_OK comes back, it emits a SYN-ACK. The options on that SYN-ACK are MSS up to 1348 bytes on IPv4 and 1328 on IPv6, a NOP, window scale 7, two NOPs, and SACK permitted. When upload credit is enabled, the Mac limits its advertised window to the remaining credit, up to 256 KB. The local sequence number is random. Checksums are computed in Checksum.swift for both IPv4 and IPv6.
          </p>
          <p>
            Later data from the Mac app is forwarded as TCP_DATA only when the sequence number matches what the engine expects. An old sequence is acked again and not re-forwarded. Data from the phone is written back toward the app in chunks up to the flow’s negotiated MSS, and only while the peer window has room. If the send buffer is non-empty and the peer window will not advance, stalledSince is set. The sweep, which runs on the 2.5 second ping timer, resets that flow if the stall lasts more than 30 seconds: a TCP_CLOSE with reason 1, and an RST back to the local app. One stuck download cannot freeze every other flow. A flow that is still opening after 20 seconds is reset the same way. A TCP flow idle for 600 seconds is closed with reason 0, without an RST. A UDP flow idle for 120 seconds gets UDP_CLOSE.
          </p>
          <p>
            The phone’s reply path is the reverse. TCP bytes arrive, the engine builds an IP packet whose source is the real server and whose destination is the Mac app, and writes it to utun. The app’s stack thinks it is talking to the internet. There is no TUN IP that the app has to be configured to use beyond the routes already installed.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">When it breaks</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Unplug is immediate. Recovery resets USB.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            The control loop reads utun and hands each packet to the engine. A parallel thread, pumpPhone, reads frames until recv throws or a ping send throws, then sets linkDead. The control loop also exits if the keepalive window closes. Either way, requestStop closes the link, the pump is given up to 2 seconds to finish, and teardownRoutes runs before the function considers reconnecting. The utun file descriptor itself stays open for the life of the process. Only the addresses, routes, and DNS keys are removed. Mac apps lose the default path the moment the cable does. They do not keep sending into a black hole route.
          </p>
          <p>
            After a drop that was not a user stop, main.swift sets reconnectFailures to 2. The top of the connect loop treats 2 as “reset now”: it calls spefi_aoa_reset, which finds the accessory device and calls USBDeviceReEnumerate, then sleeps 1.2 seconds. The next connect starts from a phone that has been asked to leave accessory mode and come back. A manual Restart Tether, or spefi-tun --reset, sets resetOnStart and does the same thing once, before the first connect. Two handshake failures in a row also trip the reset. A clean HELLO clears the counter back to zero.
          </p>
          <p>
            Status for the menu bar is /tmp/spefi-status.json. The helper log is /tmp/spefi-tun.log. SIGTERM and SIGINT set the stop flag. SIGPIPE is ignored so a dead USB write does not kill the process before the error path can restore routes.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">The password</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Once, for utun. Not for USB. Not in Keychain.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            The menu-bar app is not root and does not link IOKit. USB works from an unsandboxed ad-hoc binary with no USB entitlement. utun does not. The first Connect asks for the Mac password and uses sudo -S -k to verify it against /usr/bin/true. The password is not stored. It is used once, in that sudo invocation, to run an install script.
          </p>
          <p>
            The script copies the bundled spefi-tun to /Library/PrivilegedHelperTools/dev.spefi.tether.tun, root:wheel, mode 755. It writes a sudoers rule to a temp file, checks it with visudo -cf, and only then moves it to /etc/sudoers.d/spefi. The rule is one line: the current username, ALL=(root) NOPASSWD, and the absolute path of that helper. The username is restricted to letters, digits, dot, underscore, and hyphen. Anything else is refused, so a strange account cannot inject a sudoers line.
          </p>
          <p>
            This session also writes kern.boottime, the seconds field, to /Library/PrivilegedHelperTools/dev.spefi.tether.session. On the next launch, if that file exists and the boot token does not match, the app runs the helper with --uninstall-sudoers and forgets the grant. A reboot ends a session grant. Forever omits the session file, so the NOPASSWD rule survives restarts. Forget runs sudo -n on the helper with --uninstall-sudoers, which deletes the sudoers file, the session file, and the helper binary. Later connects use sudo -n and do not prompt. The helper’s --check flag exits 0, which is how the app tests that the rule is live. The installed binary is compared byte for byte with the one inside the app. A rebuilt Spefi.app does not silently reuse an old helper.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">The debug socket</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">adb is a fallback, and it is off.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            spefi-tun --adb connects to 127.0.0.1 on port 8400 instead of opening USB. The phone side listens on that port only when the debug checkbox is on, and only if USB debugging is also on. You then run adb forward tcp:8400 tcp:8400. The frame codec is the same. The route install is the same. This path exists so a sandboxed Network Extension, which cannot claim a USB interface, still has something to talk to. PacketTunnelProvider is that extension. It is source only. A free Apple ID cannot grant packet-tunnel-provider, and ad-hoc signing that entitlement makes macOS refuse to start the appex. The build you run is the menu-bar app plus the root helper.
          </p>
          <p>
            Wireless adb breaks once the default route moves, because the adb transport was riding Wi-Fi. Use a cable. Leaving Developer Options off is the normal setup. The checkbox in the menu bar ships off.
          </p>
        </div>
      </section>

      <section>
        <p className="stamp">File by file</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">What each piece is responsible for.</h2>
        <div className="mt-6 min-w-0 rounded-card border" style={{ borderColor: "var(--border-subtle)" }}>
          <table role="table" className="block w-full text-left text-sm sm:table">
            <tbody role="rowgroup" className="block sm:table-row-group">
              {FILES.map(([name, body]) => (
                <tr key={name} role="row" className="block border-b align-top last:border-b-0 sm:table-row" style={{ borderColor: "var(--border-subtle)" }}>
                  <th scope="row" role="rowheader" className="block break-words px-4 pb-1 pt-3 sm:table-cell sm:break-all sm:py-3 font-mono text-[11px] font-medium text-ink sm:w-64">{name}</th>
                  <td role="cell" className="block [overflow-wrap:anywhere] px-4 pb-4 leading-relaxed sm:table-cell sm:py-3 text-steel">{body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel">
          build.sh compiles aoa.c with clang and links spefi-tun with -import-objc-header Sources/Tun/aoa.h -framework IOKit -framework CoreFoundation. The menu-bar target does not link IOKit. The icon is drawn by DrawIcon.swift into AppIcon.icns. macOS 14 or later, Apple Silicon only. First launch of an ad-hoc app is right-click, Open. The icon is in the menu bar, not the Dock.
        </p>
      </section>

      <section id="wire">
        <p className="stamp">v3.05</p>
        <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Wire frames, routes, and the scheduler.</h2>
        <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-steel sm:text-base">
          <p>
            Every frame is a big-endian length, then a type byte, a 4-byte connection id, then the payload. Opcodes 1 through 12 are hello, hello ack, TCP open, open ok, open fail, TCP data, TCP close, UDP open, UDP data, UDP close, ping, and pong. v2.8 added 13 DISCONNECT and 14 DISCONNECT_ACK so the Mac can tell the phone to stop before the USB pipe closes. v2.89 added 15 TCP_UPLOAD_CREDIT: the phone returns credit after it writes to the cellular socket, and the Mac’s advertised window follows that credit, capped at 256 KB. v3.0 added 16 DNS_CONFIG so the phone can push carrier resolvers after the link is up.
          </p>
          <p className="break-all font-mono text-xs leading-7 text-sapphire">
            TCP_DATA 00 00 00 15 06 00 00 00 2A … · UDP_DATA 00 00 00 19 09 … · PING 00 00 00 05 0B 00 00 00 00 · CREDIT type 0F · DNS type 10
          </p>
          <p>
            The utun address is 10.66.66.1/32 and fd66:66::1/128. Default coverage is two IPv4 /1 routes and two IPv6 /1 routes, plus an scutil DNS override. The interface MTU is 1400. TCP MSS is clamped to 1348 on IPv4 and 1328 on IPv6. Oversized UDP gets an ICMP packet-too-big so path MTU discovery finishes instead of dropping silently. `--block-quic` answers UDP port 443 with port unreachable so a broken QUIC stack falls back to TCP.
          </p>
          <p>
            Android’s FrameWriter is a priority queue plus deficit round-robin. Control frames, DNS, DRM licenses, and short manifest chunks drain before a 4K burst. Each bulk flow gets a 32 KB quantum and is capped at 516 KB queued, so one stream cannot fill the cable.
          </p>
          <p>
            Carrier names do not come from TelephonyManager. CellularBinder reads ConnectivityManager link properties: search-domain labels first, then a bitwise CIDR match on the phone’s addresses and DNS servers. Recognized ranges cover major networks in the US, UK, India, and Japan. An unknown network keeps the phone’s live DNS when it is available. The Mac accepts the label only if it is short and made of letters, digits, space, and a few punctuation marks, so a bad string cannot land in the menu bar.
          </p>
        </div>
      </section>
    </div>
  );
}
