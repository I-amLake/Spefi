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
            if alt.0 != 0 { throw LinkError.message("ifconfig failed: \(v4.1) \(alt.1)") }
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
        if result.0 != 0 { throw LinkError.message("route \(args.joined(separator: " ")): \(result.1)") }
        installed.append(args)
    }

    private func addRouteOptional(_ args: [String]) -> Bool {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 == 0 { installed.append(args) }
        return result.0 == 0
    }

    private func saveAndSetDNS() {
        let probe = shellScutil("show State:/Network/Global/DNS\nquit\n")
        hadDNS = probe.contains("ServerAddresses")
        if hadDNS {
            _ = shellScutil("get State:/Network/Global/DNS\nset State:/Network/Spefi/SavedDNS\nquit\n")
        }
        _ = shellScutil("d.init\nd.add ServerAddresses * 1.1.1.1 8.8.8.8\nset State:/Network/Global/DNS\nquit\n")
        replacedDNS = true
    }

    private func restoreDNS() {
        guard replacedDNS else { return }
        if hadDNS {
            _ = shellScutil(
                "get State:/Network/Spefi/SavedDNS\nset State:/Network/Global/DNS\nremove State:/Network/Spefi/SavedDNS\nquit\n"
            )
        } else {
            _ = shellScutil("remove State:/Network/Global/DNS\nquit\n")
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
        do { try process.run() } catch { return "\(error)" }
        input.fileHandleForWriting.write(Data(script.utf8))
        input.fileHandleForWriting.closeFile()
        process.waitUntilExit()
        let data = output.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8) ?? ""
    }
}
