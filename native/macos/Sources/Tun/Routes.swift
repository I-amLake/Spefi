import Foundation
import SystemConfiguration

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
        return (-1, "\(error)")
    }
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    process.waitUntilExit()
    return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
}

/// Owns the utun addresses, the IPv4/IPv6 /1 default routes, and a global DNS
/// override. None of this touches the Wi-Fi service, so it still works when
/// Wi-Fi is powered off.
final class RouteKeeper {
    let tunnel: Utun
    private var ifname: String { tunnel.name }
    let dnsMode: String
    private var replacedDNS = false
    private var currentDnsServers: [String] = []
    private let lock = NSLock()

    init(tunnel: Utun, dnsMode: String = "carrier") {
        self.tunnel = tunnel
        self.dnsMode = dnsMode
    }

    func install() throws {
        let ifconfig = "/sbin/ifconfig"
        let v4 = runTool(ifconfig, [ifname, "inet", "10.66.66.1", "10.66.66.1", "netmask", "255.255.255.255", "up"])
        if v4.0 != 0 {
            let alt = runTool(ifconfig, [ifname, "inet", "10.66.66.1/32", "10.66.66.1", "up"])
            if alt.0 != 0 { throw LinkError.message("ifconfig failed: \(v4.1) \(alt.1)") }
        }
        _ = runTool(ifconfig, [ifname, "mtu", "\(NatEngine.utunMtu)"])
        _ = runTool(ifconfig, [ifname, "inet6", "fd66:66::1", "prefixlen", "128"])

        try addRoute(["-net", "0.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        try addRoute(["-net", "128.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "::", "-prefixlen", "1", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "8000::", "-prefixlen", "1", "-interface", ifname])
        lock.lock()
        saveAndSetDNS(servers: defaultDNSServers(for: dnsMode))
        lock.unlock()
        flushResolver()
    }

    func applyCarrierDNS(_ carrierServers: [String], carrier: String = "") {
        guard dnsMode == "carrier" else { return }
        let sanitized = carrierServers.filter { isValidIP($0) }
        let servers = sanitized.isEmpty ? defaultDNSServers(for: dnsMode) : sanitized
        lock.lock()
        defer { lock.unlock() }
        guard replacedDNS, servers != currentDnsServers else { return }
        saveAndSetDNS(servers: servers)
        flushResolver()
        let label = carrier.isEmpty ? "carrier" : carrier
        logTun("applied \(label) DNS: \(servers.joined(separator: ", "))")
    }

    func restore() {
        let store = SCDynamicStoreCreate(nil, "Spefi route teardown" as CFString, nil, nil)
        let hadSpefiPrimary = store.map { !stalePrimaryKeys(in: globalSettings($0)).isEmpty } ?? false
        let previousServers = restoreDNS()

        // Detaching the utun lets the kernel remove routes that still belong
        // to this interface, including defaults added by configd.
        tunnel.closeFd()

        guard !previousServers.isEmpty else { return }
        if let store {
            handPrimaryBack(store, previousServers: previousServers, hadSpefiPrimary: hadSpefiPrimary)
        }
        flushResolver()
    }

    private func defaultDNSServers(for mode: String) -> [String] {
        switch mode {
        case "cloudflare":
            return ["1.1.1.1", "1.0.0.1", "2606:4700:4700::1111", "2606:4700:4700::1001"]
        case "google":
            return ["8.8.8.8", "8.8.4.4", "2001:4860:4860::8888", "2001:4860:4860::8844"]
        default:
            // Initial dual-stack fallback until Android pushes carrier cellular DNS.
            return ["1.1.1.1", "8.8.8.8", "2606:4700:4700::1111", "2001:4860:4860::8888"]
        }
    }

    private func isValidIP(_ value: String) -> Bool {
        guard !value.utf8.contains(0) else { return false }
        var addr4 = in_addr()
        if inet_pton(AF_INET, value, &addr4) == 1 { return true }
        var addr6 = in6_addr()
        if inet_pton(AF_INET6, value, &addr6) == 1 { return true }
        return false
    }

    private func addRoute(_ args: [String]) throws {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 != 0 { throw LinkError.message("route \(args.joined(separator: " ")): \(result.1)") }
    }

    private func addRouteOptional(_ args: [String]) -> Bool {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        return result.0 == 0
    }

    private func saveAndSetDNS(servers: [String]) {
        let list = servers.joined(separator: " ")
        let script = """
        d.init
        d.add ServerAddresses * \(list)
        set State:/Network/Service/Spefi/DNS
        d.init
        d.add Addresses * 10.66.66.1
        d.add DestAddresses * 10.66.66.1
        d.add InterfaceName \(ifname)
        d.add Router 10.66.66.1
        d.add OverridePrimary # 1
        set State:/Network/Service/Spefi/IPv4
        d.init
        d.add Addresses * fd66:66::1
        d.add PrefixLength * 128
        d.add InterfaceName \(ifname)
        d.add OverridePrimary # 1
        set State:/Network/Service/Spefi/IPv6
        quit

        """
        _ = shellScutil(script)
        replacedDNS = true
        currentDnsServers = servers
    }

    private func restoreDNS() -> [String] {
        lock.lock()
        let wasReplaced = replacedDNS
        let previousServers = currentDnsServers
        replacedDNS = false
        currentDnsServers = []
        lock.unlock()
        guard wasReplaced else { return [] }
        _ = shellScutil("""
        remove State:/Network/Service/Spefi/DNS
        remove State:/Network/Service/Spefi/IPv4
        remove State:/Network/Service/Spefi/IPv6
        quit

        """)
        return previousServers
    }

    private static let primaryKeys = ["State:/Network/Global/IPv4", "State:/Network/Global/IPv6"]
    private static let dnsKey = "State:/Network/Global/DNS"

    private func globalSettings(_ store: SCDynamicStore) -> NSDictionary {
        let keys = Self.primaryKeys + [Self.dnsKey]
        return SCDynamicStoreCopyMultiple(store, keys as CFArray, nil) as NSDictionary? ?? [:]
    }

    private func stalePrimaryKeys(in settings: NSDictionary) -> [String] {
        Self.primaryKeys.filter { key in
            guard let primary = settings[key] as? NSDictionary else { return false }
            return primary["PrimaryInterface"] as? String == ifname || primary["PrimaryService"] as? String == "Spefi"
        }
    }

    private func handPrimaryBack(_ store: SCDynamicStore, previousServers: [String], hadSpefiPrimary: Bool) {
        func read(_ key: String) -> NSDictionary? {
            SCDynamicStoreCopyValue(store, key as CFString) as? NSDictionary
        }
        func serviceDNS(_ services: [String]) -> [NSDictionary] {
            services.flatMap { service in
                ["Setup", "State"].compactMap { read("\($0):/Network/Service/\(service)/DNS") }
                    .filter { !Self.resolvers($0).isEmpty }
            }
        }
        func activePrimaries(_ settings: NSDictionary, staleKeys: [String]) -> [NSDictionary] {
            Self.primaryKeys.compactMap { key in
                guard !staleKeys.contains(key) else { return nil }
                return settings[key] as? NSDictionary
            }
        }

        // configd owns Global/*. Give it time to react to service removal and
        // interface detach. Only fall back when Spefi's state actually lingers.
        let previous = Set(previousServers.map(Self.canonicalIP))
        let deadline = DispatchTime.now() + .milliseconds(350)
        var snapshot = globalSettings(store)
        while true {
            let staleKeys = stalePrimaryKeys(in: snapshot)
            let primaries = activePrimaries(snapshot, staleKeys: staleKeys)
            let services = primaries.compactMap { $0["PrimaryService"] as? String }
            let dns = snapshot[Self.dnsKey] as? NSDictionary
            if staleKeys.isEmpty && !Self.isStaleDNS(
                dns, ifname: ifname, previous: previous, active: serviceDNS(services),
                hadSpefiPrimary: hadSpefiPrimary, hasActiveService: !primaries.isEmpty
            ) { return }
            if DispatchTime.now() >= deadline { break }
            usleep(25_000)
            snapshot = globalSettings(store)
        }

        var replacements: [String: NSDictionary] = [:]
        var removals: [String] = []
        let staleKeys = stalePrimaryKeys(in: snapshot)
        for key in staleKeys {
            let entity = key == Self.primaryKeys[0] ? "IPv4" : "IPv6"
            let family = entity == "IPv4" ? "inet" : "inet6"
            let pattern = "State:/Network/Service/[^/]+/\(entity)$"
            let serviceKeys = SCDynamicStoreCopyKeyList(store, pattern as CFString) as? [String] ?? []
            let defaultInterface = defaultRouteInterface(family: family)
            let candidates = serviceKeys.compactMap { serviceKey -> (id: String, router: String)? in
                guard let defaultInterface, let state = read(serviceKey),
                      state["InterfaceName"] as? String == defaultInterface,
                      let router = state["Router"] as? String, !router.isEmpty
                else { return nil }
                return (String(serviceKey.split(separator: "/")[3]), router)
            }
            if let iface = defaultInterface, candidates.count == 1, let candidate = candidates.first {
                replacements[key] = [
                    "PrimaryInterface": iface, "PrimaryService": candidate.id, "Router": candidate.router,
                ] as NSDictionary
            } else {
                removals.append(key)
            }
        }

        let primaries = Self.primaryKeys.compactMap { key -> NSDictionary? in
            if staleKeys.contains(key) { return replacements[key] }
            return snapshot[key] as? NSDictionary
        }
        let activeDNS = serviceDNS(primaries.compactMap { $0["PrimaryService"] as? String })
        if Self.isStaleDNS(
            snapshot[Self.dnsKey] as? NSDictionary, ifname: ifname, previous: previous, active: activeDNS,
            hadSpefiPrimary: hadSpefiPrimary, hasActiveService: !primaries.isEmpty
        ) {
            if let replacement = activeDNS.first {
                replacements[Self.dnsKey] = replacement
            } else {
                removals.append(Self.dnsKey)
            }
        }

        guard !replacements.isEmpty || !removals.isEmpty else { return }
        // Recheck the entire snapshot. DNS decisions depend on both families'
        // primary state, so a change to any key invalidates the whole repair.
        guard globalSettings(store) == snapshot else { return }
        _ = SCDynamicStoreSetMultiple(store, replacements as CFDictionary, removals as CFArray, nil)
    }

    static func canonicalIP(_ value: String) -> String {
        let trimmed = value.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, !trimmed.utf8.contains(0) else { return trimmed.lowercased() }
        var addr4 = in_addr()
        if inet_pton(AF_INET, trimmed, &addr4) == 1 {
            var buf = [CChar](repeating: 0, count: Int(INET_ADDRSTRLEN))
            if inet_ntop(AF_INET, &addr4, &buf, socklen_t(buf.count)) != nil {
                return String(cString: buf)
            }
        }
        var addr6 = in6_addr()
        if inet_pton(AF_INET6, trimmed, &addr6) == 1 {
            var buf = [CChar](repeating: 0, count: Int(INET6_ADDRSTRLEN))
            if inet_ntop(AF_INET6, &addr6, &buf, socklen_t(buf.count)) != nil {
                return String(cString: buf).lowercased()
            }
        }
        return trimmed.lowercased()
    }

    private static func resolvers(_ dns: NSDictionary) -> Set<String> {
        Set((dns["ServerAddresses"] as? [String] ?? []).map(canonicalIP))
    }

    static func isStaleDNS(
        _ dns: NSDictionary?, ifname: String, previous: Set<String>, active: [NSDictionary],
        hadSpefiPrimary: Bool, hasActiveService: Bool
    ) -> Bool {
        guard let dns else { return false }
        if let owner = dns["InterfaceName"] as? String { return owner == ifname }
        guard hadSpefiPrimary else { return false }
        let servers = resolvers(dns)
        guard !servers.isEmpty, servers.isSubset(of: previous) else { return false }
        // Without an explicit owner, keep settings an active service might own.
        if hasActiveService && active.isEmpty { return false }
        return !active.contains { servers.isSubset(of: resolvers($0)) }
    }

    private func flushResolver() {
        _ = runTool("/usr/bin/dscacheutil", ["-flushcache"])
        _ = runTool("/usr/bin/killall", ["-HUP", "mDNSResponder"])
        logTun("resolver flushed for \(ifname)")
    }

    private func defaultRouteInterface(family: String) -> String? {
        let (status, output) = runTool("/sbin/route", ["-n", "get", "-" + family, "default"])
        guard status == 0 else { return nil }
        for line in output.split(separator: "\n") {
            let parts = line.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
            if parts.count == 2, parts[0] == "interface", parts[1] != ifname { return parts[1] }
        }
        return nil
    }

    private func shellScutil(_ script: String) -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/sbin/scutil")
        let input = Pipe()
        let output = Pipe()
        process.standardInput = input
        process.standardOutput = output
        process.standardError = output
        do { try process.run() } catch { return "\(error)" }
        input.fileHandleForWriting.write(Data(script.utf8))
        input.fileHandleForWriting.closeFile()
        let data = output.fileHandleForReading.readDataToEndOfFile()
        process.waitUntilExit()
        return String(data: data, encoding: .utf8) ?? ""
    }
}
