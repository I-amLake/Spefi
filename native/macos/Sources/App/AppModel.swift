import AppKit
import Darwin
import Foundation
import SwiftUI

enum DnsMode: String, CaseIterable {
    case carrier = "carrier"
    case cloudflare = "cloudflare"
    case google = "google"

    var label: String {
        switch self {
        case .carrier: return "Carrier"
        case .cloudflare: return "1.1.1.1"
        case .google: return "8.8.8.8"
        }
    }

    var hint: String {
        switch self {
        case .carrier: return "Uses the phone’s DNS. Names major carriers in the US, UK, India, and Japan."
        case .cloudflare: return "Uses Cloudflare dual-stack DNS (1.1.1.1 / 2606:4700:4700::1111)."
        case .google: return "Uses Google dual-stack DNS (8.8.8.8 / 2001:4860:4860::8888)."
        }
    }
}

enum AuthPersistence: String, CaseIterable {
    case session = "session"
    case forever = "forever"

    var label: String {
        switch self {
        case .session: return "This session"
        case .forever: return "Forever"
        }
    }

    var hint: String {
        switch self {
        case .session: return "Zero prompts until you shut down or restart your Mac."
        case .forever: return "Zero prompts across restarts. Click Forget anytime in Settings."
        }
    }
}

private enum HelperAuth {
    static let installedHelperPath = "/Library/PrivilegedHelperTools/dev.spefi.tether.tun"
    static let sessionFilePath = "/Library/PrivilegedHelperTools/dev.spefi.tether.session"

    static func currentBootToken() -> String {
        var tv = timeval()
        var size = MemoryLayout<timeval>.size
        if sysctlbyname("kern.boottime", &tv, &size, nil, 0) == 0 {
            return "\(tv.tv_sec)"
        }
        return "0"
    }

    static func bundledHelperURL() -> URL? {
        guard let exe = Bundle.main.executableURL else { return nil }
        let url = exe.deletingLastPathComponent().appendingPathComponent("spefi-tun")
        return FileManager.default.isExecutableFile(atPath: url.path) ? url : nil
    }

    static func installedHelperMatchesBundle() -> Bool {
        guard let bundled = bundledHelperURL(),
              FileManager.default.isExecutableFile(atPath: installedHelperPath),
              let a = try? Data(contentsOf: bundled),
              let b = try? Data(contentsOf: URL(fileURLWithPath: installedHelperPath))
        else { return false }
        return a == b
    }

    static func isSudoReady() -> Bool {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-n", installedHelperPath, "--check"]
        let pipe = Pipe()
        proc.standardOutput = pipe
        proc.standardError = pipe
        do {
            try proc.run()
        } catch {
            return false
        }
        proc.waitUntilExit()
        return proc.terminationStatus == 0
    }

    static func uninstall() {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-n", installedHelperPath, "--uninstall-sudoers"]
        let pipe = Pipe()
        proc.standardOutput = pipe
        proc.standardError = pipe
        try? proc.run()
        proc.waitUntilExit()
    }

    static func currentValidMode() -> AuthPersistence? {
        guard installedHelperMatchesBundle() else { return nil }
        if FileManager.default.fileExists(atPath: sessionFilePath) {
            let savedBoot = (try? String(contentsOfFile: sessionFilePath, encoding: .utf8))?
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            if savedBoot != currentBootToken() {
                uninstall()
                return nil
            }
            return isSudoReady() ? .session : nil
        }
        return isSudoReady() ? .forever : nil
    }

    static func verifyAdminPassword(_ password: String) -> Bool {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-S", "-k", "-p", "", "/usr/bin/true"]
        let inPipe = Pipe()
        let outPipe = Pipe()
        proc.standardInput = inPipe
        proc.standardOutput = outPipe
        proc.standardError = outPipe
        do {
            try proc.run()
        } catch {
            return false
        }
        if let data = (password + "\n").data(using: .utf8) {
            inPipe.fileHandleForWriting.write(data)
        }
        try? inPipe.fileHandleForWriting.close()
        proc.waitUntilExit()
        return proc.terminationStatus == 0
    }

    static func install(password: String, mode: AuthPersistence) -> String? {
        guard let bundled = bundledHelperURL() else {
            return "spefi-tun is missing from the app bundle."
        }
        let user = NSUserName()
        let allowed = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-")
        guard !user.isEmpty, user.unicodeScalars.allSatisfy({ allowed.contains($0) }) else {
            return "Unsupported macOS username for helper setup."
        }
        let stagePath = "/tmp/spefi-tun-stage-\(getpid())"
        let stageURL = URL(fileURLWithPath: stagePath)
        try? FileManager.default.removeItem(at: stageURL)
        do {
            try FileManager.default.copyItem(at: bundled, to: stageURL)
        } catch {
            return "Could not stage helper binary: \(error.localizedDescription)"
        }
        defer { try? FileManager.default.removeItem(at: stageURL) }

        let script = """
        set -e
        USER_NAME="$1"
        SRC_BIN="$2"
        MODE="$3"
        BOOT_TOKEN="$4"
        DEST_DIR="/Library/PrivilegedHelperTools"
        DEST_BIN="$DEST_DIR/dev.spefi.tether.tun"
        SESSION_FILE="$DEST_DIR/dev.spefi.tether.session"
        SUDOERS_TMP="/tmp/spefi-sudoers.$$"
        SUDOERS_DST="/etc/sudoers.d/spefi"
        mkdir -p "$DEST_DIR"
        chown root:wheel "$DEST_DIR"
        chmod 755 "$DEST_DIR"
        cp "$SRC_BIN" "$DEST_BIN.tmp"
        chown root:wheel "$DEST_BIN.tmp"
        chmod 755 "$DEST_BIN.tmp"
        mv -f "$DEST_BIN.tmp" "$DEST_BIN"
        if [ "$MODE" = "session" ]; then
            printf '%s\\n' "$BOOT_TOKEN" > "$SESSION_FILE"
            chown root:wheel "$SESSION_FILE"
            chmod 644 "$SESSION_FILE"
        else
            rm -f "$SESSION_FILE"
        fi
        mkdir -p /etc/sudoers.d
        printf '%s ALL=(root) NOPASSWD: %s\\n' "$USER_NAME" "$DEST_BIN" > "$SUDOERS_TMP"
        chown root:wheel "$SUDOERS_TMP"
        chmod 440 "$SUDOERS_TMP"
        /usr/sbin/visudo -cf "$SUDOERS_TMP" >/dev/null
        mv -f "$SUDOERS_TMP" "$SUDOERS_DST"
        """

        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = [
            "-S", "-k", "-p", "",
            "/bin/sh", "-c", script, "--",
            user, stagePath, mode.rawValue, currentBootToken(),
        ]
        let inPipe = Pipe()
        let outPipe = Pipe()
        proc.standardInput = inPipe
        proc.standardOutput = outPipe
        proc.standardError = outPipe
        do {
            try proc.run()
        } catch {
            return "Could not run sudo: \(error.localizedDescription)"
        }
        if let data = (password + "\n").data(using: .utf8) {
            inPipe.fileHandleForWriting.write(data)
        }
        try? inPipe.fileHandleForWriting.close()
        proc.waitUntilExit()
        if proc.terminationStatus != 0 {
            let errData = outPipe.fileHandleForReading.readDataToEndOfFile()
            let errText = String(data: errData, encoding: .utf8)?
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            return errText.isEmpty ? "Helper setup failed (exit \(proc.terminationStatus))." : errText
        }
        return isSudoReady() ? nil : "Helper installed, but passwordless rule did not activate."
    }
}

@MainActor
final class AppModel: ObservableObject {
    @Published var deviceLine = "USB accessory. No Developer Options."
    @Published var detail = "Start Spefi on the phone, plug in the cable, then connect."
    @Published var busy = false
    @Published var up = false
    @Published var phoneLinked = false
    @Published var adbFallback = false
    @Published var dnsMode: DnsMode = .carrier
    @Published var blockQuic = false
    @Published var updateAvailable = false
    @Published var updateNotes = ""
    @Published var debugOpen = false
    private var updateDownload: URL?
    @Published var flows = 0
    @Published var ifaceName = "—"
    @Published var carrierName = "—"
    @Published var recvPct = 0
    @Published var recvMbps = 0.0

    @Published var showIntro = !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
    @Published var introProgress: CGFloat = 0
    private var introStarted = false

    @Published var needsPasswordPrompt = false
    @Published var passwordInput = ""
    @Published var authPersistence: AuthPersistence = .forever
    @Published var savedAuthMode: AuthPersistence? = nil
    @Published var authError: String? = nil

    var canRestart: Bool {
        up && !busy && phoneLinked
    }

    private var adbURL: URL?
    private var forwardTimer: Timer?
    private var statusTimer: Timer?
    private var helper: Process?
    private var pendingResetAfterAuth = false

    init() {
        Task { [weak self] in
            let mode = await Task.detached { HelperAuth.currentValidMode() }.value
            await MainActor.run {
                guard let self else { return }
                self.savedAuthMode = mode
                if let mode { self.authPersistence = mode }
            }
        }
        NotificationCenter.default.addObserver(
            forName: NSApplication.willTerminateNotification,
            object: nil,
            queue: .main
        ) { _ in
            Self.sendStopSignal()
        }
    }

    func playIntroIfNeeded() {
        guard showIntro, !introStarted else { return }
        introStarted = true
        withAnimation(.easeOut(duration: 0.55)) {
            introProgress = 1
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.65) { [weak self] in
            withAnimation(.easeOut(duration: 0.25)) {
                self?.showIntro = false
            }
        }
    }

    func refreshDevices() {
        if !adbFallback {
            deviceLine = "USB accessory. No Developer Options."
            return
        }
        Task { await self.lookForDevice() }
    }

    func connect() {
        guard !busy else { return }
        pendingResetAfterAuth = false
        Task { await self.authenticateAndStart(reset: false) }
    }

    func restart() {
        guard canRestart else { return }
        busy = true
        pendingResetAfterAuth = true
        detail = "Restarting tether and resetting USB pipe…"
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        let currentHelper = helper
        helper = nil
        Task { [weak self] in
            guard let self else { return }
            await Task.detached {
                Self.sendStopSignal()
                if let proc = currentHelper, proc.isRunning {
                    let deadline = Date().addingTimeInterval(2.0)
                    while proc.isRunning && Date() < deadline {
                        usleep(50_000)
                    }
                    if proc.isRunning { proc.terminate() }
                }
            }.value
            self.up = false
            self.flows = 0
            self.recvPct = 0
            self.recvMbps = 0.0
            await self.authenticateAndStart(reset: true)
        }
    }

    func submitPassword() {
        guard !busy else { return }
        let candidate = passwordInput
        guard !candidate.isEmpty else {
            authError = "Enter your Mac login password."
            return
        }
        busy = true
        authError = nil
        let mode = authPersistence
        let shouldReset = pendingResetAfterAuth
        Task { [weak self] in
            guard let self else { return }
            let ok = await Task.detached { HelperAuth.verifyAdminPassword(candidate) }.value
            guard ok else {
                self.busy = false
                self.authError = "Incorrect Mac password. Try again."
                return
            }
            let installErr = await Task.detached { HelperAuth.install(password: candidate, mode: mode) }.value
            if let installErr {
                self.busy = false
                self.authError = installErr
                return
            }
            self.savedAuthMode = mode
            self.passwordInput = ""
            self.needsPasswordPrompt = false
            await self.startTunnel(reset: shouldReset)
        }
    }

    func cancelPasswordPrompt() {
        needsPasswordPrompt = false
        passwordInput = ""
        authError = nil
        pendingResetAfterAuth = false
    }

    func forgetPassword() {
        savedAuthMode = nil
        authError = nil
        Task.detached {
            HelperAuth.uninstall()
        }
    }

    func disconnect() {
        busy = true
        needsPasswordPrompt = false
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        Self.requestGracefulStop()
        if let adb = adbURL {
            _ = run(adb, ["forward", "--remove", "tcp:8400"])
        }
        up = false
        phoneLinked = false
        flows = 0
        ifaceName = "—"
        carrierName = "—"
        recvPct = 0
        recvMbps = 0.0
        busy = false
        detail = "Disconnected. Routes are removed by the helper."
        refreshDevices()
    }

    func checkForUpdate() {
        let current = Int(Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "0") ?? 0
        Task.detached { [weak self] in
            guard let url = URL(string: "https://spefi.pages.dev/downloads/version.json"),
                  let data = try? Data(contentsOf: url),
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let mac = json["macos"] as? [String: Any],
                  let build = mac["build"] as? Int,
                  build > current,
                  let link = mac["downloadUrl"] as? String,
                  let download = URL(string: link)
            else { return }
            let notes = mac["notes"] as? String ?? ""
            await MainActor.run { [weak self] in
                self?.updateDownload = download
                self?.updateNotes = notes
                self?.updateAvailable = true
            }
        }
    }

    func installUpdate() {
        guard let download = updateDownload else { return }
        busy = true
        detail = "Downloading the Spefi update…"
        Task.detached { [weak self] in
            do {
                let data = try Data(contentsOf: download)
                let dest = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent("Spefi.dmg")
                try data.write(to: dest, options: .atomic)
                await MainActor.run { [weak self] in
                    NSWorkspace.shared.open(dest)
                    self?.busy = false
                    self?.detail = "Update disk opened. Drag Spefi into Applications, then reopen it."
                }
            } catch {
                await MainActor.run { [weak self] in
                    self?.busy = false
                    self?.detail = "Update download failed: \(error.localizedDescription)"
                }
            }
        }
    }

    private func authenticateAndStart(reset: Bool) async {
        busy = true
        authError = nil
        let mode = await Task.detached { HelperAuth.currentValidMode() }.value
        if let mode {
            savedAuthMode = mode
            await startTunnel(reset: reset)
            return
        }
        savedAuthMode = nil
        busy = false
        pendingResetAfterAuth = reset
        needsPasswordPrompt = true
        NSApp.activate(ignoringOtherApps: true)
    }

    private func startTunnel(reset: Bool) async {
        detail = adbFallback
            ? "Preparing adb and the tunnel helper."
            : (reset ? "Resetting USB accessory pipe…" : "Opening the USB accessory.")
        do {
            var args: [String] = []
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
                args.append("--adb")
            } else {
                adbURL = nil
                deviceLine = "USB accessory. No Developer Options."
                if reset { args.append("--reset") }
            }
            args.append(contentsOf: ["--dns-mode", dnsMode.rawValue])
            if blockQuic { args.append("--block-quic") }
            try launchHelper(arguments: args)
            busy = false
            up = true
            detail = reset ? "Reconnecting over USB-C…" : "Helper is up. Waiting for phone link…"
            watch()
        } catch {
            busy = false
            up = false
            phoneLinked = false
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
        self.flows = flows
        self.phoneLinked = (json["phoneLinked"] as? Bool) ?? (state == "up")
        self.recvPct = json["recvPct"] as? Int ?? 0
        self.recvMbps = json["recvMbps"] as? Double ?? 0.0
        if let name = json["ifname"] as? String, !name.isEmpty, state == "up" {
            ifaceName = name
        } else {
            ifaceName = "—"
        }
        let carrier = json["carrier"] as? String ?? ""
        carrierName = state == "up" && !carrier.isEmpty ? carrier : "—"
        if state == "error" {
            up = false
            phoneLinked = false
            detail = text
        } else if state == "up" {
            up = true
            detail = "\(text) · \(flows) flows"
        } else if !text.isEmpty {
            detail = text
        }
    }

    private func launchHelper(arguments: [String]) throws {
        guard FileManager.default.isExecutableFile(atPath: HelperAuth.installedHelperPath) else {
            throw LinkBox(message: "spefi-tun helper is not installed yet")
        }
        Self.sendStopSignal()
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        process.arguments = ["-n", HelperAuth.installedHelperPath] + arguments
        let outPipe = Pipe()
        process.standardOutput = outPipe
        process.standardError = outPipe
        try process.run()
        self.helper = process
        Task.detached { [weak self] in
            process.waitUntilExit()
            let data = outPipe.fileHandleForReading.readDataToEndOfFile()
            let text = String(data: data, encoding: .utf8) ?? ""
            let status = process.terminationStatus
            await MainActor.run { [weak self] in
                guard let self else { return }
                if self.helper === process {
                    self.helper = nil
                    self.up = false
                    self.phoneLinked = false
                    self.busy = false
                    self.ifaceName = "—"
                    self.carrierName = "—"
                    self.recvPct = 0
                    self.recvMbps = 0.0
                    if status != 0 && !text.isEmpty {
                        self.detail = text.trimmingCharacters(in: .whitespacesAndNewlines)
                    }
                }
            }
        }
    }

    nonisolated private static func requestGracefulStop() {
        if HelperAuth.installedHelperMatchesBundle() {
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
            proc.arguments = ["-n", HelperAuth.installedHelperPath, "--stop"]
            let pipe = Pipe()
            proc.standardOutput = pipe
            proc.standardError = pipe
            try? proc.run()
            proc.waitUntilExit()
        }
        sendStopSignal()
    }

    nonisolated private static func sendStopSignal() {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { return }
        var tv = timeval(tv_sec: 0, tv_usec: 300_000)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = UInt16(8755).bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc == 0 {
            let bytes = Array("STOP\n".utf8)
            bytes.withUnsafeBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.write(fd, base, raw.count) }
            }
            var ack = [UInt8](repeating: 0, count: 16)
            ack.withUnsafeMutableBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.read(fd, base, raw.count) }
            }
        }
        close(fd)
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
