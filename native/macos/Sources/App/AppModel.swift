import Darwin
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
                    detail = "adb forward failed: \(forwarded.1)"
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
            detail = "\(error)"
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
            detail = "\(text) · \(flows) flows"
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
        let script = "do shell script \"\(pieces)\" with administrator privileges"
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
            let bytes = Array("STOP\n".utf8)
            _ = bytes.withUnsafeBytes { raw in
                if let base = raw.baseAddress { Darwin.write(fd, base, raw.count) }
            }
        }
        close(fd)
    }

    private func shellQuote(_ value: String) -> String {
        "'" + value.replacingOccurrences(of: "'", with: "'\\''") + "'"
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
            throw LinkBox(message: "adb download HTTP \(http.statusCode)")
        }
        if FileManager.default.fileExists(atPath: zip.path) {
            try FileManager.default.removeItem(at: zip)
        }
        try FileManager.default.moveItem(at: file, to: zip)
        let unzip = run(URL(fileURLWithPath: "/usr/bin/unzip"), ["-o", zip.path, "-d", dir.path])
        if unzip.0 != 0 { throw LinkBox(message: "unzip failed: \(unzip.1)") }
        let adb = dir.appendingPathComponent("platform-tools/adb")
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: adb.path)
        return adb
    }

    private func supportDir() -> URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("Spefi", isDirectory: true)
    }

    private func parseDevice(_ text: String) -> String? {
        for line in text.split(separator: "\n") {
            let parts = line.split(whereSeparator: { $0 == "\t" || $0 == " " })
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
        do { try process.run() } catch { return (-1, "\(error)") }
        process.waitUntilExit()
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
    }
}

private struct LinkBox: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}
