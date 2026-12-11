import Foundation
import NetworkExtension

/// No-sudo path. This file is not built by `build.sh`.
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
        settings.mtu = NSNumber(value: NatEngine.utunMtu)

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
