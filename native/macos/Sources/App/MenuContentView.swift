import AppKit
import SwiftUI

private struct PanelContentHeight: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) {
        value = max(value, nextValue())
    }
}

struct MenuContentView: View {
    @ObservedObject var model: AppModel
    @Namespace private var authSelection
    @Namespace private var dnsSelection
    @Environment(\.accessibilityReduceMotion) private var reducedMotion
    private var motion: Bool { !reducedMotion && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion }
    private var spring: Animation? { motion ? .spring(response: 0.3, dampingFraction: 0.84) : nil }
    private var digits: Animation? { motion ? .snappy(duration: 0.25) : nil }
    var onHeightChange: (CGFloat) -> Void = { _ in }

    private let void = Color(red: 0.035, green: 0.047, blue: 0.071)
    private let card = Color(red: 0.067, green: 0.086, blue: 0.129)
    private let ink = Color(red: 0.957, green: 0.965, blue: 0.980)
    private let steel = Color(red: 0.588, green: 0.627, blue: 0.702)
    private let dim = Color(red: 0.357, green: 0.392, blue: 0.459)
    private let copper = Color(red: 0.961, green: 0.620, blue: 0.043)
    private let sapphire = Color(red: 0.220, green: 0.741, blue: 0.973)
    private let live = Color(red: 0.133, green: 0.773, blue: 0.369)
    private let drop = Color(red: 0.937, green: 0.267, blue: 0.267)

    private var badge: String {
        if model.adbFallback && (model.up || model.busy) { return "ADB FALLBACK" }
        if model.up && model.phoneLinked { return "18D1:2D00 LIVE" }
        if model.busy || model.up { return "AOA 51→53" }
        return "IDLE"
    }

    private var led: Color {
        if model.up && model.phoneLinked { return live }
        if model.busy || model.up { return copper }
        return dim
    }

    private var meterColor: Color {
        if !model.up || !model.phoneLinked { return dim }
        if model.recvPct >= 90 { return live }
        if model.recvPct >= 60 { return copper }
        return drop
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            header
                .padding(.horizontal, 16)
                .padding(.top, 14)
                .padding(.bottom, 12)

            Divider().overlay(Color.white.opacity(0.08))

            VStack(alignment: .leading, spacing: 12) {
                telemetry
                if model.needsPasswordPrompt {
                    passwordLocker.transition(motion ? .move(edge: .top).combined(with: .opacity) : .identity)
                } else {
                    actions
                }
                settings
            }
            .animation(spring, value: model.needsPasswordPrompt)
            .animation(spring, value: model.debugOpen)
            .padding(.horizontal, 16)
            .padding(.vertical, 10)

            Divider().overlay(Color.white.opacity(0.08))

            if model.updateAvailable {
                updateButton
                    .padding(.horizontal, 16)
                    .padding(.top, 10)
            }

            quitBar
                .padding(.horizontal, 16)
                .padding(.top, 10)
                .padding(.bottom, 12)
        }
        .frame(width: SpefiPanelLayout.width)
        .fixedSize(horizontal: false, vertical: true)
        .background(
            GeometryReader { proxy in
                Color.clear.preference(key: PanelContentHeight.self, value: proxy.size.height)
            }
        )
        .frame(maxHeight: .infinity, alignment: .top)
        .background(void)
        .overlay {
            if model.showIntro {
                ZStack {
                    void
                    VStack(spacing: 12) {
                        Emblem()
                            .scaleEffect(1.55)
                            .padding(.bottom, 4)
                        Text("Spefi")
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundStyle(ink)
                        Text("DIRECT USB-C 5G")
                            .font(.system(size: 10, weight: .medium, design: .monospaced))
                            .tracking(1.6)
                            .foregroundStyle(dim)
                        ZStack(alignment: .leading) {
                            Capsule()
                                .fill(Color.white.opacity(0.08))
                            Capsule()
                                .fill(LinearGradient(colors: [copper, sapphire], startPoint: .leading, endPoint: .trailing))
                                .frame(width: 112 * model.introProgress)
                        }
                        .frame(width: 112, height: 3)
                        .padding(.top, 4)
                    }
                }
                .transition(motion ? .opacity : .identity)
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(Color.white.opacity(0.10), lineWidth: 1)
        )
        .onAppear {
            model.playIntroIfNeeded()
        }
        .onPreferenceChange(PanelContentHeight.self, perform: onHeightChange)
        .onChange(of: model.adbFallback) { _, _ in
            model.refreshDevices()
        }
    }

    private var header: some View {
        HStack(spacing: 10) {
            Emblem()
            VStack(alignment: .leading, spacing: 2) {
                Text("Spefi")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(ink)
                Text(model.deviceLine)
                    .font(.system(size: 11))
                    .foregroundStyle(steel)
                    .lineLimit(2)
            }
            Spacer(minLength: 8)
            HStack(spacing: 6) {
                Circle().fill(led).frame(width: 6, height: 6)
                    .background {
                        if motion && model.panelVisible && (model.up || model.busy) {
                            StatusRing(color: led)
                        }
                    }
                Text(badge)
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(steel)
            }
            .padding(.horizontal, 8)
            .padding(.vertical, 5)
            .background(card)
            .clipShape(RoundedRectangle(cornerRadius: 8))
        }
    }

    private var telemetry: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("FLOWS")
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(dim)
                Spacer()
                Text("\(model.flows)")
                    .contentTransition(motion ? .numericText() : .identity)
                    .animation(digits, value: model.flows)
                    .font(.system(size: 13, weight: .medium, design: .monospaced))
                    .foregroundStyle(ink)
            }
            HStack {
                Text("IFACE")
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(dim)
                Spacer()
                Text(model.up && model.phoneLinked ? model.ifaceName : "—")
                    .font(.system(size: 13, weight: .medium, design: .monospaced))
                    .foregroundStyle(ink)
                    .lineLimit(1)
            }
            HStack {
                Text("CARRIER")
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(dim)
                Spacer()
                Text(model.up && model.phoneLinked ? model.carrierName : "—")
                    .font(.system(size: 13, weight: .medium, design: .monospaced))
                    .foregroundStyle(ink)
                    .lineLimit(1)
            }
            HStack {
                Text("PIPE")
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(dim)
                Spacer()
                Text(model.adbFallback ? "127.0.0.1:8400" : "18d1:2d00 · if 0")
                    .font(.system(size: 13, weight: .medium, design: .monospaced))
                    .foregroundStyle(sapphire)
                    .lineLimit(1)
            }

            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Text("RECEIVED (5S)")
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(dim)
                    Spacer()
                    Text(model.up && model.phoneLinked
                         ? String(format: "%d%% · %.1f Mbps", model.recvPct, model.recvMbps)
                         : "—")
                        .contentTransition(motion ? .numericText() : .identity)
                        .animation(digits, value: model.recvPct)
                        .animation(digits, value: model.recvMbps)
                        .font(.system(size: 12, weight: .semibold, design: .monospaced))
                        .foregroundStyle(meterColor)
                }
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        RoundedRectangle(cornerRadius: 4)
                            .fill(Color.white.opacity(0.08))
                        RoundedRectangle(cornerRadius: 4)
                            .fill(LinearGradient(colors: [meterColor.opacity(0.72), meterColor], startPoint: .leading, endPoint: .trailing))
                            .frame(width: geo.size.width * CGFloat(model.up && model.phoneLinked ? max(0, min(100, model.recvPct)) : 0) / 100.0)
                            .animation(motion ? .spring(response: 0.35, dampingFraction: 0.82) : nil, value: model.recvPct)
                    }
                }
                .frame(height: 6)
            }
            .padding(.top, 2)

            let linked = model.up && model.phoneLinked
            Text(linked ? "Wi-Fi Off Safe" : "Keep Wi-Fi On")
                .font(.system(size: 10, weight: .semibold, design: .monospaced))
                .foregroundStyle(linked ? live : dim)
                .padding(.horizontal, 8)
                .padding(.vertical, 4)
                .overlay(RoundedRectangle(cornerRadius: 6).stroke((linked ? live : dim).opacity(0.45), lineWidth: 1))
        }
        .padding(12)
        .background(card)
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.09), lineWidth: 1))
    }

    private var actions: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(model.detail)
                .font(.system(size: 11))
                .foregroundStyle(steel)
                .fixedSize(horizontal: false, vertical: true)

            Button(model.busy ? "Working…" : (model.up ? "Disconnect Tether" : "Connect USB Tether")) {
                if model.up { model.disconnect() } else { model.connect() }
            }
            .buttonStyle(TetherButtonStyle(up: model.up, ink: ink, void: void, drop: drop))
            .disabled(model.busy)
            .keyboardShortcut(.defaultAction)

            Button {
                model.restart()
            } label: {
                HStack(spacing: 6) {
                    if model.restarting && motion && model.panelVisible {
                        RestartIcon()
                    } else {
                        Image(systemName: "arrow.clockwise")
                            .font(.system(size: 12, weight: .semibold))
                    }
                    Text(model.restarting ? "Restarting…" : "Restart Tether")
                        .font(.system(size: 13, weight: .semibold))
                }
                .foregroundStyle(model.canRestart ? sapphire : dim)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 9)
                .background(model.canRestart ? sapphire.opacity(0.14) : Color.white.opacity(0.03))
                .clipShape(RoundedRectangle(cornerRadius: 10))
                .overlay(
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(model.canRestart ? sapphire.opacity(0.65) : Color.white.opacity(0.07), lineWidth: 1)
                )
            }
            .buttonStyle(PressStyle(radius: 10))
            .disabled(!model.canRestart)
            .animation(spring, value: model.canRestart)
        }
    }

    private var passwordLocker: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Mac password for utun")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(ink)

            SecureField("Enter Mac login password", text: $model.passwordInput)
                .textFieldStyle(.roundedBorder)
                .onSubmit { model.submitPassword() }

            HStack(spacing: 6) {
                ForEach(AuthPersistence.allCases, id: \.self) { mode in
                    let selected = model.authPersistence == mode
                    Button {
                        withAnimation(spring) { model.authPersistence = mode }
                    } label: {
                        Text(mode.label)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(selected ? void : steel)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 6)
                            .background {
                                RoundedRectangle(cornerRadius: 7).fill(Color.white.opacity(0.06))
                                if selected {
                                    RoundedRectangle(cornerRadius: 7).fill(sapphire)
                                        .matchedGeometryEffect(id: "selection", in: authSelection)
                                }
                            }
                            .accessibilityAddTraits(selected ? .isSelected : [])
                    }
                    .buttonStyle(PressStyle(radius: 7))
                }
            }

            Text(model.authPersistence.hint)
                .font(.system(size: 10))
                .foregroundStyle(dim)
                .fixedSize(horizontal: false, vertical: true)

            if let err = model.authError {
                Text(err)
                    .font(.system(size: 11))
                    .foregroundStyle(drop)
                    .fixedSize(horizontal: false, vertical: true)
            }

            HStack(spacing: 8) {
                Button {
                    model.cancelPasswordPrompt()
                } label: {
                    Text("Cancel")
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(steel)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(Color.white.opacity(0.06))
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                }
                .buttonStyle(PressStyle(radius: 8))
                .disabled(model.busy)

                Button {
                    model.submitPassword()
                } label: {
                    Text(model.busy ? "Checking…" : "Save & Connect")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(void)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(ink)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                }
                .buttonStyle(PressStyle(radius: 8))
                .disabled(model.busy)
            }
        }
        .padding(12)
        .background(card)
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).stroke(sapphire.opacity(0.45), lineWidth: 1))
    }

    private var settings: some View {
        DisclosureGroup(isExpanded: $model.debugOpen) {
            VStack(alignment: .leading, spacing: 8) {
                if let saved = model.savedAuthMode {
                    HStack {
                        Text("Password: \(saved.label)")
                            .font(.system(size: 11))
                            .foregroundStyle(steel)
                        Spacer()
                        Button("Forget") {
                            model.forgetPassword()
                        }
                        .buttonStyle(PressStyle(radius: 5, inset: 4))
                        .disabled(model.busy)
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(copper)
                    }
                }

                VStack(alignment: .leading, spacing: 5) {
                    Text("DNS")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(steel)
                    HStack(spacing: 6) {
                        ForEach(DnsMode.allCases, id: \.self) { mode in
                            let selected = model.dnsMode == mode
                            Button {
                                withAnimation(spring) { model.dnsMode = mode }
                            } label: {
                                Text(mode.label)
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundStyle(selected ? void : steel)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 5)
                                    .background {
                                        RoundedRectangle(cornerRadius: 7).fill(Color.white.opacity(0.06))
                                        if selected {
                                            RoundedRectangle(cornerRadius: 7).fill(sapphire)
                                                .matchedGeometryEffect(id: "selection", in: dnsSelection)
                                        }
                                    }
                                    .accessibilityAddTraits(selected ? .isSelected : [])
                            }
                            .buttonStyle(PressStyle(radius: 7))
                            .disabled(model.up || model.busy)
                        }
                    }
                    Text(model.dnsMode.hint)
                        .font(.system(size: 10))
                        .foregroundStyle(dim)
                        .fixedSize(horizontal: false, vertical: true)
                }

                Toggle("Force TCP fallback for QUIC (UDP/443)", isOn: $model.blockQuic)
                    .disabled(model.up || model.busy)
                    .font(.system(size: 12))
                    .tint(sapphire)

                Toggle("ADB debug fallback (--adb)", isOn: $model.adbFallback)
                    .disabled(model.up || model.busy)
                    .font(.system(size: 12))
                    .tint(copper)

                Text(model.adbFallback
                     ? "USB debugging and adb forward. Wireless debugging breaks once the route moves."
                     : "Normal connect is the USB accessory. No Developer Options. Password is saved only if you choose.")
                    .font(.system(size: 11))
                    .foregroundStyle(dim)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .padding(.top, 4)
        } label: {
            Text("Settings & fallback")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(steel)
        }
        .tint(steel)
    }

    private var updateButton: some View {
        Button {
            model.installUpdate()
        } label: {
            VStack(alignment: .leading, spacing: 2) {
                Text(model.busy ? "Downloading…" : "Update Spefi")
                    .font(.system(size: 13, weight: .semibold))
                Text(model.updateNotes.isEmpty ? "A newer build is on spefi.pages.dev." : model.updateNotes)
                    .font(.system(size: 10))
                    .foregroundStyle(steel)
                    .lineLimit(2)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.vertical, 8)
            .padding(.horizontal, 10)
        }
        .buttonStyle(PressStyle(radius: 10))
        .foregroundStyle(ink)
        .background(copper.opacity(0.18))
        .clipShape(RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).stroke(copper, lineWidth: 1))
        .shadow(color: copper.opacity(0.55), radius: 8)
        .disabled(model.busy)
    }

    private var quitBar: some View {
        Button {
            NSApplication.shared.terminate(nil)
        } label: {
            Text("Quit")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(ink)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
                .background(Color.white.opacity(0.06))
                .clipShape(RoundedRectangle(cornerRadius: 8))
        }
        .buttonStyle(PressStyle(radius: 8))
        .keyboardShortcut("q")
    }
}

private struct Emblem: View {
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 7)
                .fill(Color(red: 0.08, green: 0.09, blue: 0.12))
            ZStack {
                MarkShape(curves: orangeCurves)
                    .fill(Color(red: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255))
                MarkShape(curves: blueCurves)
                    .fill(Color(red: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255))
            }
            .padding(2)
        }
        .frame(width: 28, height: 28)
        .overlay(RoundedRectangle(cornerRadius: 7).stroke(Color.white.opacity(0.12), lineWidth: 1))
    }
}

private struct MarkShape: Shape {
    var curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)]

    func path(in rect: CGRect) -> Path {
        var path = Path()
        guard let first = curves.first else { return path }
        func point(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
            CGPoint(x: rect.minX + x * rect.width / 108, y: rect.minY + y * rect.height / 108)
        }
        path.move(to: point(first.0, first.1))
        for curve in curves {
            path.addCurve(
                to: point(curve.6, curve.7),
                control1: point(curve.2, curve.3),
                control2: point(curve.4, curve.5)
            )
        }
        path.closeSubpath()
        return path
    }
}

private struct TetherButtonStyle: ButtonStyle {
    var up: Bool
    var ink: Color
    var void: Color
    var drop: Color

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 15, weight: .semibold))
            .foregroundStyle(up ? ink : void)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 12)
            .background(up ? Color(red: 0.09, green: 0.1, blue: 0.12) : ink)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(up ? drop.opacity(0.85) : Color.clear, lineWidth: 1)
            )
            .modifier(PressFeedback(pressed: configuration.isPressed, radius: 12))
            .animation(NSWorkspace.shared.accessibilityDisplayShouldReduceMotion ? nil : .easeOut(duration: 0.18), value: up)
    }
}

private final class HoverState: ObservableObject {
    @Published var active = false
}

private struct PressFeedback: ViewModifier {
    let pressed: Bool
    let radius: CGFloat
    @StateObject private var hover = HoverState()
    @Environment(\.isEnabled) private var enabled
    @Environment(\.accessibilityReduceMotion) private var reduce

    func body(content: Content) -> some View {
        let motion = !reduce && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
        let shape = RoundedRectangle(cornerRadius: radius)
        content
            .contentShape(shape)
            .overlay(shape.fill(.white.opacity(enabled && hover.active ? 0.09 : 0)).allowsHitTesting(false))
            .onHover { hover.active = $0 }
            .opacity(enabled ? (pressed ? 0.83 : 1) : 0.64)
            .scaleEffect(pressed && motion ? 0.97 : 1)
            .animation(motion ? .spring(response: 0.20, dampingFraction: 0.72) : nil, value: pressed)
            .animation(motion ? .easeOut(duration: 0.12) : nil, value: hover.active)
            .animation(motion ? .easeOut(duration: 0.16) : nil, value: enabled)
    }
}

private struct PressStyle: ButtonStyle {
    let radius: CGFloat
    var inset: CGFloat = 0
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.padding(inset)
            .modifier(PressFeedback(pressed: configuration.isPressed, radius: radius))
    }
}

private struct StatusRing: View {
    let color: Color
    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { frame in
            let phase = frame.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.55) / 1.55
            Circle().stroke(color, lineWidth: 0.8)
                .scaleEffect(1 + 1.3 * phase)
                .opacity(0.85 * (1 - phase))
        }
        .accessibilityHidden(true)
    }
}

private struct RestartIcon: View {
    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 60)) { frame in
            let phase = frame.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 0.85) / 0.85
            Image(systemName: "arrow.clockwise")
                .font(.system(size: 12, weight: .semibold))
                .rotationEffect(.degrees(360 * phase))
        }
        .accessibilityHidden(true)
    }
}
