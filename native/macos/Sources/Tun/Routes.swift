import Foundation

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
    process.waitUntilExit()
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
}

/// Owns the utun addresses, the IPv4/IPv6 /1 default routes, and a global DNS
/// override. None of this touches the Wi-Fi service, so it still works when
/// Wi-Fi is powered off.
final class RouteKeeper {
    let ifname: String
    let dnsMode: String
    private var installed: [([String])] = []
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
        for args in installed.reversed() {
            let result = runTool("/sbin/route", ["-n", "delete"] + args)
            if result.0 != 0 {
                var trimmed = args
                if let idx = trimmed.firstIndex(of: "-interface"), idx + 1 < trimmed.count {
                    trimmed.removeSubrange(idx...idx + 1)
                }
                if trimmed != args {
                    _ = runTool("/sbin/route", ["-n", "delete"] + trimmed)
                }
            }
        }
        installed.removeAll()
        sweepInterfaceRoutes()
        restoreDNS()
        handPrimaryBack()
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
        installed.append(args)
    }

    private func addRouteOptional(_ args: [String]) -> Bool {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 == 0 { installed.append(args) }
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

    private func restoreDNS() {
        lock.lock()
        let wasReplaced = replacedDNS
        replacedDNS = false
        currentDnsServers = []
        lock.unlock()
        guard wasReplaced else { return }
        _ = shellScutil("""
        remove State:/Network/Service/Spefi/DNS
        remove State:/Network/Service/Spefi/IPv4
        remove State:/Network/Service/Spefi/IPv6
        quit

        """)
    }

    /// /1 routes and OverridePrimary keep Wi-Fi from winning until configd
    /// happens to republish. Delete anything still pointing at this utun, put
    /// the real service back as primary, and drop the resolver cache.
    private func sweepInterfaceRoutes() {
        for family in ["inet", "inet6"] {
            let table = runTool("/usr/sbin/netstat", ["-rn", "-f", family]).1
            for raw in table.split(separator: "\n") {
                let cols = raw.split(whereSeparator: \.isWhitespace).map(String.init)
                guard cols.count >= 4, cols.last == ifname else { continue }
                let dest = cols[0]
                if family == "inet" {
                    if dest == "0/1" {
                        _ = runTool("/sbin/route", ["-n", "delete", "-net", "0.0.0.0", "-netmask", "128.0.0.0"])
                    } else if dest == "128.0.0.0/1" {
                        _ = runTool("/sbin/route", ["-n", "delete", "-net", "128.0.0.0", "-netmask", "128.0.0.0"])
                    } else if dest == "default" {
                        _ = runTool("/sbin/route", ["-n", "delete", "-inet", "default", "-interface", ifname])
                    }
                } else if dest.contains("/") {
                    let parts = dest.split(separator: "/", maxSplits: 1).map(String.init)
                    guard parts.count == 2 else { continue }
                    _ = runTool("/sbin/route", ["-n", "delete", "-inet6", "-net", parts[0], "-prefixlen", parts[1], "-interface", ifname])
                } else if dest == "default" {
                    _ = runTool("/sbin/route", ["-n", "delete", "-inet6", "default", "-interface", ifname])
                }
            }
        }
    }

    private func handPrimaryBack() {
        let global = shellScutil("show State:/Network/Global/IPv4\nquit\n")
        let primaryIf = scutilValue(global, "PrimaryInterface")
        let primarySvc = scutilValue(global, "PrimaryService")
        let globalDNS = shellScutil("show State:/Network/Global/DNS\nquit\n")
        let stale = primaryIf == ifname || primarySvc == "Spefi" || globalDNS.contains(ifname)
        guard stale || primaryIf == ifname else { return }

        let wanted = defaultRouteInterface()
        var fallback: (id: String, iface: String)?
        var active: (id: String, iface: String)?
        var match: (id: String, iface: String)?
        for key in scutilList("State:/Network/Service/.*/IPv4") where !key.contains("/Spefi/") {
            let show = shellScutil("show \(key)\nquit\n")
            let iface = scutilValue(show, "InterfaceName") ?? ""
            let router = scutilValue(show, "Router") ?? ""
            if iface.isEmpty || iface == ifname || iface.hasPrefix("utun") || router.isEmpty { continue }
            let bits = key.split(separator: "/").map(String.init)
            guard bits.count >= 4 else { continue }
            let candidate = (id: bits[3], iface: iface)
            if iface == wanted {
                match = candidate
                break
            }
            if active == nil && interfaceIsActive(iface) { active = candidate }
            if fallback == nil { fallback = candidate }
        }

        if let chosen = match ?? active ?? fallback {
            let dns = shellScutil("show State:/Network/Service/\(chosen.id)/DNS\nquit\n")
            var script = """
            get State:/Network/Global/IPv4
            d.remove PrimaryInterface
            d.add PrimaryInterface \(chosen.iface)
            d.remove PrimaryService
            d.add PrimaryService \(chosen.id)
            set State:/Network/Global/IPv4

            """
            if dns.contains("ServerAddresses") {
                script += """
                get State:/Network/Service/\(chosen.id)/DNS
                set State:/Network/Global/DNS

                """
            }
            script += "quit\n"
            _ = shellScutil(script)
            logTun("primary handed to \(chosen.iface) (\(chosen.id))")
            return
        }

        _ = shellScutil("""
        get State:/Network/Global/IPv4
        d.remove PrimaryInterface
        d.remove PrimaryService
        set State:/Network/Global/IPv4
        remove State:/Network/Global/DNS
        quit

        """)
        logTun("cleared stale primary \(primaryIf ?? ifname); no live Wi-Fi service yet")
    }

    private func flushResolver() {
        _ = runTool("/usr/bin/dscacheutil", ["-flushcache"])
        _ = runTool("/usr/bin/killall", ["-HUP", "mDNSResponder"])
        logTun("resolver flushed for \(ifname)")
    }

    private func interfaceIsActive(_ iface: String) -> Bool {
        runTool("/sbin/ifconfig", [iface]).1.contains("status: active")
    }

    private func defaultRouteInterface() -> String? {
        let out = runTool("/sbin/route", ["-n", "get", "-inet", "default"]).1
        for line in out.split(separator: "\n") {
            let parts = line.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
            if parts.count == 2 && parts[0] == "interface" && parts[1] != ifname { return parts[1] }
        }
        return nil
    }

    private func scutilList(_ pattern: String) -> [String] {
        let out = shellScutil("list \(pattern)\nquit\n")
        return out.split(separator: "\n").compactMap { line in
            guard let eq = line.firstIndex(of: "=") else { return nil }
            let key = line[line.index(after: eq)...].trimmingCharacters(in: .whitespaces)
            return key.isEmpty ? nil : key
        }
    }

    private func scutilValue(_ text: String, _ key: String) -> String? {
        for line in text.split(separator: "\n") {
            let parts = line.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
            if parts.count == 2 && parts[0] == key && !parts[1].isEmpty { return parts[1] }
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
        process.waitUntilExit()
        let data = output.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8) ?? ""
    }
}
