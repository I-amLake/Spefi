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
        proc.standardOutput = FileHandle.nullDevice
        proc.standardError = FileHandle.nullDevice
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
        proc.standardOutput = FileHandle.nullDevice
        proc.standardError = FileHandle.nullDevice
        do { try proc.run() } catch { return }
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
        _ = outPipe.fileHandleForReading.readDataToEndOfFile()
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
        let errData = outPipe.fileHandleForReading.readDataToEndOfFile()
        proc.waitUntilExit()
        if proc.terminationStatus != 0 {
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
    @Published var usbRttMs: Double?
    @Published var phoneLinked = false {
        didSet { if !phoneLinked { usbRttMs = nil } }
    }
    @Published var adbFallback = false
    @Published var dnsMode: DnsMode = .carrier
    @Published var blockQuic = false
    @Published var updateAvailable = false
    @Published var updateVersion = ""
    @Published var downloading = false
    @Published var updateNotice = ""
    @Published var updateNotes = ""
    @Published var debugOpen = false
    private var updateDownload: URL?
    @Published var flows = 0
    @Published var ifaceName = "—"
    @Published private(set) var frequentUsbDrops = false
    @Published var carrierName = "—"
    @Published var recvPct = 0
    @Published var recvMbps = 0.0

    @Published var showIntro = !UserDefaults.standard.bool(forKey: "spefi.reduceMotion") && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
    @Published var introProgress: CGFloat = 0
    private var introStarted = false

    @Published var needsPasswordPrompt = false
    @Published var passwordInput = ""
    @Published var authPersistence: AuthPersistence = .forever
    @Published var savedAuthMode: AuthPersistence? = nil
    @Published var authError: String? = nil

    var canRestart: Bool {
        up && !busy && phoneLinked && !restarting
    }

    private var adbURL: URL?
    private var forwardTimer: Timer?
    private var statusTimer: Timer?
    private var helper: Process?
    private var recoveringUSB = false
    private var restartGeneration: Int?
    private var pendingRefresh: UUID?
    private var pendingResetAfterAuth = false

    @Published private(set) var restarting = false
    @Published private(set) var panelVisible = false
    private(set) var activeLaunchId: String?
    private var stopping: Task<Void, Never>?
    private var quitting = false
    private var forwarding = false
    private var checking = false
    private var checkAfter = Date.distantPast
    private var adbDownload: Task<URL, Error>?
    private let commandQueue = DispatchQueue(label: "dev.spefi.commands")
    private let helperCommand: URL
    private let statusURL: URL
    private let restartCommand: @Sendable (String) -> Bool
    private let stopCommand: @Sendable () -> Void
    private let authMode: @Sendable () -> AuthPersistence?

    init(helperCommand: URL = URL(fileURLWithPath: "/usr/bin/sudo"),
         statusURL: URL = URL(fileURLWithPath: "/tmp/spefi-status.json"),
         restart: (@Sendable (String) -> Bool)? = nil,
         stop: (@Sendable () -> Void)? = nil,
         auth: (@Sendable () -> AuthPersistence?)? = nil) {
        self.helperCommand = helperCommand
        self.statusURL = statusURL
        self.restartCommand = restart ?? { AppModel.control("RESTART \($0)") }
        self.stopCommand = stop ?? { AppModel.requestGracefulStop() }
        self.authMode = auth ?? { HelperAuth.currentValidMode() }
        let lookup = authMode
        Task { [weak self] in
            let mode = await Task.detached { lookup() }.value
            await MainActor.run {
                guard let self, self.activeLaunchId == nil, !self.quitting else { return }
                self.savedAuthMode = mode
                if let mode { self.authPersistence = mode }
            }
        }
    }

    func playIntroIfNeeded() {
        guard showIntro, !introStarted else { return }
        introStarted = true
        guard !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion else { showIntro = false; return }
        withAnimation(.easeOut(duration: 0.46)) {
            introProgress = 1
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.46) { [weak self] in
            withAnimation(NSWorkspace.shared.accessibilityDisplayShouldReduceMotion ? nil : .easeOut(duration: 0.17)) {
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
        guard !busy, !up, !quitting, helper == nil, stopping == nil else { return }
        beginLaunch(reset: false)
    }

    private func beginLaunch(reset: Bool) {
        let id = UUID().uuidString
        restartGeneration = nil
        pendingRefresh = nil
        activeLaunchId = id
        busy = true
        pendingResetAfterAuth = reset
        Task { await authenticateAndStart(reset: reset, id: id) }
    }

    func restart() {
        guard canRestart else { return }
        guard let id = activeLaunchId, let generation = restartGeneration, !adbFallback else {
            stop(restart: true)
            return
        }
        let request = UUID()
        pendingRefresh = request
        restarting = true
        detail = "Restarting USB session…"
        Task {
            let send = restartCommand
            let accepted = await Task.detached { send(id) }.value
            let deadline = ProcessInfo.processInfo.systemUptime + 3.5
            while accepted && pendingRefresh == request && activeLaunchId == id &&
                    ProcessInfo.processInfo.systemUptime < deadline {
                readStatus(id: id)
                // Once recovery has begun, leave its reset cooldown intact.
                if recoveringUSB {
                    pendingRefresh = nil
                    return
                }
                if phoneLinked, let current = restartGeneration, current > generation {
                    pendingRefresh = nil
                    restarting = false
                    return
                }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            guard pendingRefresh == request, activeLaunchId == id, !quitting else { return }
            pendingRefresh = nil
            stop(restart: true)
        }
    }

    func submitPassword() {
        guard !busy, !quitting, let id = activeLaunchId else { return }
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
            guard activeLaunchId == id else { return }
            guard ok else {
                self.busy = false
                self.authError = "Incorrect Mac password. Try again."
                return
            }
            let installErr = await Task.detached { HelperAuth.install(password: candidate, mode: mode) }.value
            guard activeLaunchId == id else { return }
            if let installErr {
                self.busy = false
                self.authError = installErr
                return
            }
            self.savedAuthMode = mode
            self.passwordInput = ""
            self.needsPasswordPrompt = false
            await self.startTunnel(reset: shouldReset, id: id)
        }
    }

    func cancelPasswordPrompt() {
        guard !busy else { return }
        activeLaunchId = nil
        restarting = false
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

    private func clearLink() {
        frequentUsbDrops = false
        up = false
        phoneLinked = false
        flows = 0
        ifaceName = "—"
        carrierName = "—"
        recvPct = 0
        recvMbps = 0.0
    }

    func disconnect() { stop(restart: false) }

    func prepareToQuit() async {
        quitting = true
        stop(restart: false)
        await stopping?.value
    }

    private func stop(restart: Bool) {
        guard stopping == nil else { return }
        pendingRefresh = nil
        let retiring = helper
        let adb = adbFallback ? adbURL : nil
        let signal = stopCommand
        restarting = restart
        busy = true
        needsPasswordPrompt = false
        detail = restart ? "Restarting tether…" : "Disconnecting…"
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        activeLaunchId = nil
        clearLink()
        // Invalidate old callbacks before yielding. Keep the launch gate closed
        // until the retired process has actually exited, even after STOP says OK.
        stopping = Task {
            if let retiring {
                await Task.detached {
                    if retiring.isRunning { signal() }
                    let deadline = ProcessInfo.processInfo.systemUptime + 2
                    while retiring.isRunning && ProcessInfo.processInfo.systemUptime < deadline {
                        usleep(25_000)
                    }
                }.value
            }
            if let adb { _ = await command(adb, ["forward", "--remove", "tcp:8400"]) }
            stopping = nil
            if let retiring, retiring.isRunning {
                restarting = false
                busy = false
                up = true
                detail = "Helper still stopping. Retry Disconnect if needed."
                return
            }
            helper = nil
            if restart && !quitting {
                beginLaunch(reset: true)
            } else {
                restarting = false
                busy = false
                detail = "Disconnected."
                if !quitting { refreshDevices() }
            }
        }
    }

    func checkForUpdate() {
        guard !checking, Date() >= checkAfter,
              let url = URL(string: "https://spefi.pages.dev/downloads/version.json") else { return }
        checking = true
        let current = Int(Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "0") ?? 0
        Task {
            defer { checking = false }
            checkAfter = Date().addingTimeInterval(30)
            let request = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10)
            guard let (data, response) = try? await URLSession.shared.data(for: request),
                  (response as? HTTPURLResponse)?.statusCode == 200,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let mac = json["macos"] as? [String: Any],
                  let build = mac["build"] as? Int,
                  let link = mac["downloadUrl"] as? String, let download = URL(string: link)
            else { return }
            checkAfter = Date().addingTimeInterval(300)
            updateAvailable = build > current
            updateDownload = updateAvailable ? download : nil
            updateVersion = mac["version"] as? String ?? ""
            updateNotes = mac["notes"] as? String ?? ""
        }
    }

    func installUpdate() {
        guard !busy, let download = updateDownload else { return }
        let id = activeLaunchId
        busy = true
        downloading = true
        updateNotice = ""
        detail = "Downloading the Spefi update…"
        Task.detached { [weak self] in
            do {
                let data = try Data(contentsOf: download)
                let dest = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent("Spefi.dmg")
                try data.write(to: dest, options: .atomic)
                await MainActor.run { [weak self] in
                    guard self?.activeLaunchId == id, self?.quitting == false, self?.stopping == nil else { return }
                    NSWorkspace.shared.open(dest)
                    self?.busy = false
                    self?.downloading = false
                    self?.updateNotice = "Drag Spefi into Applications, then reopen it."
                    self?.detail = "Update disk opened. Drag Spefi into Applications, then reopen it."
                }
            } catch {
                await MainActor.run { [weak self] in
                    guard self?.activeLaunchId == id, self?.quitting == false, self?.stopping == nil else { return }
                    self?.busy = false
                    self?.downloading = false
                    self?.updateNotice = "Download failed. Try Update again."
                    self?.detail = "Update download failed: \(error.localizedDescription)"
                }
            }
        }
    }

    private func authenticateAndStart(reset: Bool, id: String) async {
        guard activeLaunchId == id else { return }
        let lookup = authMode
        busy = true
        authError = nil
        let mode = await Task.detached { lookup() }.value
        guard activeLaunchId == id else { return }
        if let mode {
            savedAuthMode = mode
            await startTunnel(reset: reset, id: id)
            return
        }
        savedAuthMode = nil
        busy = false
        pendingResetAfterAuth = reset
        restarting = false
        needsPasswordPrompt = true
        NSApp.activate(ignoringOtherApps: true)
    }

    private func startTunnel(reset: Bool, id: String) async {
        defer {
            if activeLaunchId == id && helper == nil {
                activeLaunchId = nil
                restarting = false
            }
        }
        restarting = reset
        detail = adbFallback
            ? "Preparing adb and the tunnel helper."
            : (reset ? "Resetting USB accessory pipe…" : "Opening the USB accessory.")
        do {
            var args: [String] = []
            if adbFallback {
                let adb = try await resolveAdb()
                guard activeLaunchId == id else { return }
                adbURL = adb
                _ = await command(adb, ["start-server"])
                guard activeLaunchId == id else { return }
                let devices = await command(adb, ["devices"])
                guard activeLaunchId == id else { return }
                let line = parseDevice(devices.1)
                deviceLine = line ?? "No phone in adb devices"
                guard line != nil else {
                    busy = false
                    detail = "ADB fallback needs USB debugging and the RSA prompt. Leave the checkbox off for a normal cable."
                    return
                }
                let forwarded = await command(adb, ["forward", "tcp:8400", "tcp:8400"])
                guard activeLaunchId == id else { return }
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
            // Retain the existing orphan cleanup before a new launch.
            if helperCommand.path == "/usr/bin/sudo" {
                await Task.detached { Self.sendStopSignal() }.value
            }
            guard activeLaunchId == id else { return }
            try launchHelper(arguments: args, id: id)
            busy = false
            up = true
            detail = reset ? "Reconnecting over USB-C…" : "Helper is up. Waiting for phone link…"
            watch(id: id)
        } catch {
            guard activeLaunchId == id else { return }
            activeLaunchId = nil
            restarting = false
            busy = false
            up = false
            phoneLinked = false
            detail = "\(error)"
        }
    }

    private func lookForDevice() async {
        let id = activeLaunchId
        guard !busy, !quitting, adbFallback else { return }
        guard let adb = try? await resolveAdb() else {
            if activeLaunchId == id && !busy && adbFallback { deviceLine = "adb will download on first connect" }
            return
        }
        guard activeLaunchId == id, !busy, adbFallback else { return }
        adbURL = adb
        let devices = await command(adb, ["devices"])
        guard activeLaunchId == id, !busy, adbFallback else { return }
        deviceLine = parseDevice(devices.1) ?? "No phone yet"
    }

    private func watch(id: String) {
        forwardTimer?.invalidate()
        if adbFallback {
            forwardTimer = Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in
                Task { @MainActor in
                    guard let self, self.activeLaunchId == id, !self.forwarding,
                          let adb = self.adbURL, self.up else { return }
                    self.forwarding = true
                    _ = await self.command(adb, ["forward", "tcp:8400", "tcp:8400"])
                    self.forwarding = false
                }
            }
        }
        watchStatus(id: id)
    }

    func setPanelVisible(_ visible: Bool) {
        guard visible != panelVisible else { return }
        panelVisible = visible
        if let id = activeLaunchId, helper != nil { watchStatus(id: id) }
    }

    private func watchStatus(id: String) {
        statusTimer?.invalidate()
        readStatus(id: id)
        statusTimer = Timer.scheduledTimer(withTimeInterval: panelVisible ? 0.35 : 1.5, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.readStatus(id: id) }
        }
    }

    func readStatus(id: String) {
        guard activeLaunchId == id else { return }
        guard helper?.isRunning == true,
              let data = try? Data(contentsOf: statusURL),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              json["launchId"] as? String == id else { usbRttMs = nil; return }
        let state = json["state"] as? String ?? ""
        let text = json["detail"] as? String ?? ""
        let flows = json["flows"] as? Int ?? 0
        self.flows = flows
        self.phoneLinked = state == "up" && (json["phoneLinked"] as? Bool ?? true)
        let modified = try? statusURL.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate
        usbRttMs = phoneLinked && (modified?.timeIntervalSinceNow ?? -5) > -5 ? json["usbRttMs"] as? Double : nil
        frequentUsbDrops = json["frequentUsbDrops"] as? Bool ?? false
        recoveringUSB = state == "reconnecting" || state == "connecting"
        restartGeneration = json["fastRestart"] as? Bool == true ? json["sessionGen"] as? Int : nil
        if pendingRefresh == nil && (phoneLinked || state == "error") { restarting = false }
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

    private func launchHelper(arguments: [String], id: String) throws {
        guard helperCommand.path != "/usr/bin/sudo" || FileManager.default.isExecutableFile(atPath: HelperAuth.installedHelperPath) else {
            throw LinkBox(message: "spefi-tun helper is not installed yet")
        }
        let process = Process()
        process.executableURL = helperCommand
        process.arguments = ["-n", HelperAuth.installedHelperPath, "--launch-id", id] + arguments
        let outPipe = Pipe()
        process.standardOutput = outPipe
        process.standardError = outPipe
        try process.run()
        self.helper = process
        Task.detached { [weak self] in
            let data = outPipe.fileHandleForReading.readDataToEndOfFile()
            process.waitUntilExit()
            let text = String(data: data, encoding: .utf8) ?? ""
            let status = process.terminationStatus
            await MainActor.run { [weak self] in
                guard let self else { return }
                if self.helper === process && self.stopping == nil &&
                    (self.activeLaunchId == id || self.activeLaunchId == nil) {
                    self.helper = nil
                    self.activeLaunchId = nil
                    self.forwardTimer?.invalidate()
                    self.statusTimer?.invalidate()
                    self.clearLink()
                    self.restarting = false
                    self.busy = false
                    if status == 0 { self.detail = "Disconnected." }
                    if status != 0 && !text.isEmpty {
                        self.detail = text.trimmingCharacters(in: .whitespacesAndNewlines)
                    }
                }
            }
        }
    }

    nonisolated private static func requestGracefulStop() {
        if control("STOP") { return }
        if HelperAuth.installedHelperMatchesBundle() {
            let proc = Process()
            proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
            proc.arguments = ["-n", HelperAuth.installedHelperPath, "--stop"]
            proc.standardOutput = FileHandle.nullDevice
            proc.standardError = FileHandle.nullDevice
            do {
                try proc.run()
                proc.waitUntilExit()
            } catch {
                // The socket was already tried. The caller checks for a live helper.
            }
        }
    }

    nonisolated private static func sendStopSignal() { _ = control("STOP") }

    nonisolated private static func control(_ command: String) -> Bool {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { return false }
        defer { close(fd) }
        var one: Int32 = 1
        setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))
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
        guard rc == 0 else { return false }
        let bytes = Array((command + "\n").utf8)
        guard bytes.withUnsafeBytes({ Darwin.write(fd, $0.baseAddress!, $0.count) }) == bytes.count else { return false }
        var ack = [UInt8](repeating: 0, count: 3)
        let count = ack.withUnsafeMutableBytes { Darwin.recv(fd, $0.baseAddress!, $0.count, MSG_WAITALL) }
        return count == 3 && ack == Array("OK\n".utf8)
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
        if let adbDownload { return try await adbDownload.value }
        let download = Task { try await downloadAdb() }
        adbDownload = download
        defer { adbDownload = nil }
        return try await download.value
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
        let unzip = await command(URL(fileURLWithPath: "/usr/bin/unzip"), ["-o", zip.path, "-d", dir.path])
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

    // Serialize forward/remove in submission order, including a final removal
    // queued while an earlier forward command is still in progress.
    private func command(_ url: URL, _ args: [String]) async -> (Int32, String) {
        await withCheckedContinuation { continuation in
            commandQueue.async { continuation.resume(returning: Self.run(url, args)) }
        }
    }

    nonisolated private static func run(_ url: URL, _ args: [String]) -> (Int32, String) {
        let process = Process()
        process.executableURL = url
        process.arguments = args
        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = pipe
        do { try process.run() } catch { return (-1, "\(error)") }
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        process.waitUntilExit()
        return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
    }
}

private struct LinkBox: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}
