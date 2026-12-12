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
    let ifname: String
    let dnsMode: String
    private var replacedDNS = false
    private var currentDnsServers: [String] = []
    private let lock = NSLock()

    init(ifname: String, dnsMode: String = "carrier") {
        self.ifname = ifname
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
        let previousServers = restoreDNS()
        sweepInterfaceRoutes()
        bringInterfaceDown()
        handPrimaryBack(previousServers: previousServers)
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

    private func bringInterfaceDown() {
        _ = runTool("/sbin/ifconfig", [ifname, "inet", "10.66.66.1", "delete"])
        _ = runTool("/sbin/ifconfig", [ifname, "inet6", "fd66:66::1", "delete"])
        _ = runTool("/sbin/ifconfig", [ifname, "down"])
    }

    private func sweepInterfaceRoutes() {
        for family in ["inet", "inet6"] {
            let table = runTool("/usr/sbin/netstat", ["-rn", "-f", family]).1
            for row in table.split(separator: "\n") {
                let columns = row.split(whereSeparator: \.isWhitespace)
                guard columns.count >= 4, columns[3] == ifname else { continue }
                let args: [String]
                switch (family, columns[0]) {
                case ("inet", "0/1"), ("inet", "0.0.0.0/1"):
                    args = ["-net", "0.0.0.0", "-netmask", "128.0.0.0"]
                case ("inet", "128/1"), ("inet", "128.0/1"), ("inet", "128.0.0.0/1"):
                    args = ["-net", "128.0.0.0", "-netmask", "128.0.0.0"]
                case ("inet6", "::/1"):
                    args = ["-inet6", "-net", "::", "-prefixlen", "1"]
                case ("inet6", "8000::/1"):
                    args = ["-inet6", "-net", "8000::", "-prefixlen", "1"]
                default:
                    continue
                }
                _ = runTool("/sbin/route", ["-n", "delete"] + args + ["-interface", ifname])
            }
        }
    }

    private func handPrimaryBack(previousServers: [String]) {
        guard let store = SCDynamicStoreCreate(nil, "Spefi route teardown" as CFString, nil, nil) else { return }
        func read(_ key: String) -> NSDictionary? {
            SCDynamicStoreCopyValue(store, key as CFString) as? NSDictionary
        }

        var snapshots: [String: NSDictionary] = [:]
        var replacements: [String: NSDictionary] = [:]
        var removals: [String] = []
        var recoveredServices: [String] = []
        for (entity, family) in [("IPv4", "inet"), ("IPv6", "inet6")] {
            let key = "State:/Network/Global/\(entity)"
            guard let current = read(key),
                  current["PrimaryInterface"] as? String == ifname || current["PrimaryService"] as? String == "Spefi"
            else { continue }
            snapshots[key] = current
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
                recoveredServices.append(candidate.id)
            } else {
                removals.append(key)
            }
        }

        let dnsKey = "State:/Network/Global/DNS"
        if let dns = read(dnsKey),
           dns["InterfaceName"] as? String == ifname ||
           (dns["InterfaceName"] == nil && !previousServers.isEmpty &&
            dns["ServerAddresses"] as? [String] == previousServers) {
            snapshots[dnsKey] = dns
            let currentService = ["IPv4", "IPv6"].compactMap { entity -> String? in
                let key = "State:/Network/Global/\(entity)"
                guard snapshots[key] == nil else { return nil }
                return read(key)?["PrimaryService"] as? String
            }.first
            if let service = currentService ?? recoveredServices.first,
               let replacement = ["Setup", "State"].lazy.compactMap({ read("\($0):/Network/Service/\(service)/DNS") })
                   .first(where: { !($0["ServerAddresses"] as? [String] ?? []).isEmpty }) {
                replacements[dnsKey] = replacement
            } else {
                removals.append(dnsKey)
            }
        }

        // configd may publish the replacement while we inspect the routing table.
        for (key, snapshot) in snapshots where read(key) != snapshot {
            replacements.removeValue(forKey: key)
            removals.removeAll { $0 == key }
        }
        if !replacements.isEmpty || !removals.isEmpty {
            _ = SCDynamicStoreSetMultiple(store, replacements as CFDictionary, removals as CFArray, nil)
        }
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
