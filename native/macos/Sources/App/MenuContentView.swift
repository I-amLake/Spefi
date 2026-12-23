import AppKit
import SwiftUI

private extension Color {
    init(rgb: Int) {
        self.init(red: Double(rgb >> 16) / 255, green: Double((rgb >> 8) & 255) / 255, blue: Double(rgb & 255) / 255)
    }
}

private struct Palette {
    var dark: Bool
    func pair(_ light: Int, _ night: Int) -> Color { Color(rgb: dark ? night : light) }
    var canvas: Color { pair(0xF5F6F8, 0x111215) }
    var surface: Color { pair(0xffffff, 0x191B20) }
    var subtle: Color { pair(0xF0F2F5, 0x21242B) }
    var line: Color { pair(0xE2E5EA, 0x262932) }
    var ink: Color { pair(0x111317, 0xF4F5F8) }
    var muted: Color { pair(0x646B78, 0x8E95A3) }
    var inverse: Color { pair(0xffffff, 0x111215) }
    let live = Color(rgb: 0x10B981)
    var tint: Color { pair(0xECFDF5, 0x0E2A20) }
    var amber: Color { pair(0xD97706, 0xF59E0B) }
    var drop: Color { pair(0xDC2626, 0xF43F5E) }
    var update: Color { pair(0xFEF3C7, 0x2B2112) }
    var border: Color { pair(0xF59E0B, 0x925814) }
    var gold: Color { pair(0x92400E, 0xFBBF24) }
    let orange = Color(rgb: 0xEE8F10)
    let blue = Color(rgb: 0x3EB4F7)
}

private final class PanelState: ObservableObject {
    var confirmLink = false
    var confirmStop = false
    @Published var details = false
    @Published var hover = false
    @Published var shake = 0.0
    @Published var samples: [Double] = []
    @Published var changed = Date.distantPast
    func record(_ value: Double) {
        if value <= 0 { samples = [] }
        samples = Array((samples + [max(0, value)]).suffix(12))
        changed = Date()
    }
}

private struct Shake: GeometryEffect {
    var animatableData: Double
    func effectValue(size: CGSize) -> ProjectionTransform {
        ProjectionTransform(CGAffineTransform(translationX: 3 * sin(animatableData * .pi * 6), y: 0))
    }
}

struct MenuContentView: View {
    @ObservedObject var model: AppModel
    @StateObject private var ui = PanelState()
    @AppStorage("spefi.sounds") private var sounds = true
    @AppStorage("spefi.reduceMotion") private var minimizeMotion = false
    @AppStorage("spefi.appearance") private var choice = "system"
    @Environment(\.dynamicTypeSize) private var typeSize
    private var large: Bool { typeSize.isAccessibilitySize }
    @Environment(\.colorScheme) private var system
    @Environment(\.accessibilityReduceMotion) private var reduced
    var onHeightChange: (CGFloat) -> Void = { _ in }

    private var dark: Bool { choice == "system" ? system == .dark : choice == "dark" }
    private var c: Palette { Palette(dark: dark) }
    private var motion: Bool { model.panelVisible && !minimizeMotion && !reduced && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion }
    private var spring: Animation? { motion ? .spring(response: 0.3, dampingFraction: 0.82) : nil }
    private var linked: Bool { model.up && model.phoneLinked }
    private var weak: Bool { linked && model.recvPct < 60 }
    private var stalled: Bool { model.up && model.detail.hasPrefix("Helper still stopping") }
    private var stopping: Bool { model.busy && model.detail.hasPrefix("Disconnecting") }
    private var pending: Bool { !linked && !model.needsPasswordPrompt && (model.up || (model.busy && !model.downloading)) }
    private var failed: Bool {
        !model.up && !model.busy && !model.needsPasswordPrompt &&
        !["Start Spefi", "Disconnected", "Update ", "Restarting", "Disconnecting"].contains(where: model.detail.hasPrefix)
    }
    private var stage: String {
        if stalled { return "Error" }
        if model.restarting { return "Restarting…" }
        if stopping { return "Disconnecting…" }
        if pending { return "Connecting…" }
        if failed { return "Error" }
        if weak { return "Weak signal" }
        if model.adbFallback { return "Debug cable mode" }
        if !linked { return "Disconnected" }
        let carrier = model.carrierName
        return "Live · " + (carrier == "—" || carrier.isEmpty ? "5G" : carrier)
    }
    private var tone: Color {
        if failed || stalled || weak { return c.drop }
        if pending { return c.orange }
        if !linked { return c.muted }
        return model.recvPct < 90 ? c.amber : c.live
    }
    private var pipe: String { model.adbFallback ? "127.0.0.1:8400" : "18d1:2d00 · if 0" }
    private var caption: Font { .system(size: large ? 14 : 11.5, weight: .medium) }

    var body: some View {
        ScrollView(.vertical) {
            panel.fixedSize(horizontal: false, vertical: true)
                .background(GeometryReader { proxy in
                    Color.clear.onChange(of: proxy.size.height, initial: true) { _, h in onHeightChange(h) }
                })
        }
        .scrollBounceBehavior(.basedOnSize)
        .scrollIndicators(.hidden)
        .frame(width: SpefiPanelLayout.width)
        .background(c.canvas)
        .blur(radius: model.showIntro ? 10 : 0)
        .overlay { if model.showIntro { splash.allowsHitTesting(false).transition(motion ? .scale(scale: 1.06).combined(with: .opacity) : .identity) } }
        .clipShape(RoundedRectangle(cornerRadius: 20))
        .overlay(RoundedRectangle(cornerRadius: 20).strokeBorder(c.line, lineWidth: 1).allowsHitTesting(false))
        .animation(motion ? .easeInOut(duration: 0.22) : nil, value: dark)
        .onChange(of: model.adbFallback) { model.refreshDevices() }
        .onChange(of: linked, initial: true) {
            if linked && ui.confirmLink {
                if model.panelVisible { Feedback.play(.linked) }
                ui.confirmLink = false
            }
            ui.samples = []
            if linked { ui.record(model.recvMbps) } else { ui.details = false }
        }
        .onChange(of: model.recvMbps) { if linked && model.panelVisible { ui.record(model.recvMbps) } }
        .onChange(of: model.panelVisible) {
            if !model.panelVisible { ui.confirmLink = false; ui.confirmStop = false; Feedback.silence() }
            if model.panelVisible && linked { ui.samples = []; ui.record(model.recvMbps) }
        }
        .onChange(of: model.busy) {
            if !model.busy {
                model.downloading = false
                if ui.confirmStop {
                    if !model.up && model.panelVisible { Feedback.play(.stop) }
                    ui.confirmStop = false
                }
            }
        }
        .onChange(of: model.authError) { if model.authError != nil { shake() } }
        .onChange(of: failed || stalled) { if failed || stalled { shake() } }
        .transaction { if minimizeMotion || reduced { $0.disablesAnimations = true } }
    }

    private func shake() {
        if model.panelVisible && (ui.confirmLink || ui.confirmStop) { Feedback.play(.error) }
        ui.confirmLink = false
        ui.confirmStop = false
        if motion { withAnimation(.linear(duration: 0.26)) { ui.shake += 1 } }
    }

    private var panel: some View {
        VStack(spacing: 0) {
            header.padding(.horizontal, 14).padding(.vertical, 12)
            rule
            VStack(spacing: 10) {
                status
                if !model.updateNotice.isEmpty { Text(model.updateNotice).font(caption) }
                if model.needsPasswordPrompt {
                    password
                } else {
                    if linked {
                        hero.transition(motion ? .opacity.combined(with: .move(edge: .bottom)) : .identity)
                        if weak { Text("Check the cable and mobile signal.").foregroundStyle(c.drop).font(caption) }
                        details
                    } else {
                        idle.modifier(Shake(animatableData: ui.shake))
                    }
                    if model.frequentUsbDrops {
                        Text("USB keeps disconnecting. Try a USB-A to USB-C data cable if available.")
                            .font(caption).foregroundStyle(c.muted).fixedSize(horizontal: false, vertical: true)
                    }
                    action
                }
            }.padding(14)
            rule
            HStack {
                Button { model.debugOpen.toggle(); Feedback.play(model.debugOpen ? .open : .close) } label: {
                    HStack {
                        Image(systemName: "gearshape").rotationEffect(.degrees(model.debugOpen ? 90 : 0))
                        Text("Settings")
                        chevron(model.debugOpen)
                    }
                }
                Spacer()
                Button("Quit") { Feedback.play(.tap); NSApp.terminate(nil) }.keyboardShortcut("q")
            }.foregroundStyle(c.muted).padding(.horizontal, 14).frame(height: 42)
            if model.debugOpen { settings.padding([.horizontal, .bottom], 14) }
        }
        .font(.system(size: large ? 16 : 13, weight: .medium)).monospacedDigit()
        .foregroundStyle(c.ink).buttonStyle(PressStyle(radius: 10))
        .environment(\.colorScheme, dark ? .dark : .light)
        .animation(spring, value: model.debugOpen)
        .animation(spring, value: model.needsPasswordPrompt)
        .animation(spring, value: ui.details)
        .animation(spring, value: linked)
    }
    private var rule: some View { Rectangle().fill(c.line).frame(height: 1) }

    private var header: some View {
        HStack(spacing: 7) {
            Emblem()
            Text("Spefi").font(.system(size: large ? 19 : 16, weight: .semibold)).tracking(-0.32).fixedSize()
            Spacer(minLength: 0)
            if model.updateAvailable || model.downloading {
                Button { Feedback.play(.press); model.installUpdate() } label: {
                    Text(model.downloading ? "Downloading…" : "↑ Update" + (model.updateVersion.isEmpty ? "" : " v" + model.updateVersion))
                        .font(caption).lineLimit(1).minimumScaleFactor(0.72)
                        .padding(.horizontal, 9).frame(height: 26)
                        .foregroundStyle(c.gold).background(c.update, in: Capsule())
                        .overlay(Capsule().strokeBorder(c.border))
                        .overlay { if motion { Highlight().clipShape(Capsule()) } }
                        .overlay { if motion && model.downloading { Sweep().clipShape(Capsule()) } }
                }.help(model.updateNotes).disabled(model.busy)
                    .transition(motion ? .scale(scale: 0.75, anchor: .topTrailing).combined(with: .opacity) : .identity)
            }
            Button {
                Feedback.play(dark ? .light : .dark)
                choice = dark ? "light" : "dark"
            } label: {
                HStack(spacing: 0) {
                    Image(systemName: "sun.max.fill").rotationEffect(.degrees(dark ? 90 : 0)).foregroundStyle(dark ? c.muted : c.orange).frame(width: 24)
                    Image(systemName: "moon.fill").foregroundStyle(dark ? c.ink : c.muted).frame(width: 24)
                }.font(.system(size: 12))
                .background(Circle().fill(c.surface).frame(width: 23, height: 23).shadow(color: .black.opacity(0.12), radius: 2, y: 1)
                    .offset(x: dark ? 12 : -12).animation(motion ? .spring(response: 0.28, dampingFraction: 0.72) : nil, value: dark))
                .frame(width: 54, height: 28).background(c.subtle, in: Capsule()).overlay(Capsule().strokeBorder(c.line))
            }.accessibilityLabel(dark ? "Use light mode" : "Use dark mode")
        }.animation(motion ? .spring(duration: 0.22) : nil, value: model.updateAvailable)
    }

    private var status: some View {
        HStack {
            HStack(spacing: 7) {
                Circle().fill(linked || pending || failed ? tone : .clear).frame(width: 7, height: 7)
                    .overlay(Circle().stroke(tone.opacity(0.75)).padding(-2))
                    .background { if motion && (linked || pending) { StatusRing(color: tone) } }
                Text(stage).lineLimit(1).truncationMode(.tail).id(stage)
                    .transition(motion ? .move(edge: .bottom).combined(with: .opacity) : .identity)
            }.padding(.horizontal, 11).frame(height: 26).background(linked && model.recvPct >= 90 ? c.tint : c.surface, in: Capsule())
                .overlay(Capsule().strokeBorder(tone.opacity(0.28))).help(stage)
                .animation(motion ? .easeOut(duration: 0.18) : nil, value: stage)
            Spacer(minLength: 0)
        }.font(caption)
    }

    private func card<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        content().frame(maxWidth: .infinity).background(c.surface)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(c.line).allowsHitTesting(false))
    }
    private var idle: some View {
        card {
            VStack(spacing: 6) {
                if pending {
                    wave.frame(height: 52)
                } else {
                    ZStack {
                        Image(systemName: "wave.3.left").foregroundStyle(c.orange.gradient).offset(x: -26)
                        Image(systemName: "wave.3.right").foregroundStyle(c.blue.gradient).offset(x: 26)
                        Image(systemName: "iphone").font(.system(size: 43, weight: .light)).foregroundStyle(c.muted)
                        Image(systemName: "cable.connector").font(.system(size: 18)).foregroundStyle(c.muted)
                            .padding(2).background(c.surface).offset(y: 22)
                    }.font(.system(size: 20, weight: .light)).frame(height: 61)
                }
                Text(stalled ? "Still disconnecting" : failed ? "USB connection failed" : (pending ? stage : "Plug in USB-C"))
                    .font(.system(size: large ? 19 : 16, weight: .semibold)).tracking(-0.32)
                Text(stalled ? "Click Disconnect again." : failed ? (model.adbFallback ? "Check USB debugging on your phone." : "Unlock your phone and reconnect the cable.") :
                        (stopping ? "Closing your USB connection." : pending ? "Keep Wi-Fi on until the link is live." : "Direct 5G from your Android phone."))
                    .foregroundStyle(c.muted).multilineTextAlignment(.center)
            }.padding(14)
        }.overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(failed || stalled ? c.drop : .clear))
    }

    private var hero: some View {
        card {
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 1) {
                        let speed = model.recvMbps.formatted(.number.precision(.fractionLength(model.recvMbps > 0 && model.recvMbps < 1 ? 1 : 0)))
                        HStack(alignment: .firstTextBaseline, spacing: 5) {
                            Text(speed).contentTransition(.numericText()).animation(motion ? .snappy(duration: 0.24) : nil, value: speed)
                            Text("Mbps").font(.system(size: 20, weight: .semibold))
                        }.font(.system(size: large ? 34 : 30, weight: .bold)).tracking(-0.6).lineLimit(1).minimumScaleFactor(0.7)
                        Text("Throughput").foregroundStyle(c.muted)
                    }
                    Spacer()
                    Text("\(model.recvPct)%").font(.system(size: 13, weight: .bold)).foregroundStyle(.white)
                        .padding(.horizontal, 9).frame(height: 23).background(tone, in: Capsule())
                }.padding(.horizontal, 14).padding(.top, 13)
                wave.frame(height: 53)
            }
        }.overlay(alignment: .top) {
            if linked {
                LinearGradient(colors: [c.live, c.blue], startPoint: .leading, endPoint: .trailing)
                    .frame(height: 2).padding(.horizontal, 10)
                    .overlay { if motion && model.recvMbps > 0 { Sweep() } }
                    .transition(.scale(scale: 0, anchor: .center))
            }
        }
    }

    private var wave: some View {
        LiveWave(samples: ui.samples, changed: ui.changed, tone: tone,
                 running: motion && (!linked || model.recvMbps > 0), searching: !linked)
            .animation(motion ? .easeOut(duration: 0.24) : nil, value: tone)
            .transition(motion ? .scale(scale: 0.01, anchor: .bottom).combined(with: .opacity) : .identity)
            .accessibilityHidden(true)
    }
    private func row(_ title: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title).foregroundStyle(c.muted).fixedSize()
            Spacer(minLength: 4)
            Text(value).multilineTextAlignment(.trailing)
        }
    }
    private func chevron(_ expanded: Bool) -> some View {
        Image(systemName: "chevron.down").font(.system(size: 10)).rotationEffect(.degrees(expanded ? 180 : 0))
    }
    private var details: some View {
        card {
            VStack(spacing: 9) {
                Button { ui.details.toggle(); Feedback.play(ui.details ? .open : .close) } label: {
                    HStack {
                        VStack(spacing: 2) {
                            HStack(spacing: 2) { Circle().fill(c.blue); Circle().fill(c.orange) }
                            HStack(spacing: 2) { Circle().fill(c.orange); Circle().fill(c.blue) }
                        }.frame(width: 13, height: 13)
                        Text("\(model.flows) streams · " + (model.adbFallback ? "Debug cable" : "USB-C Direct"))
                        Spacer()
                        chevron(ui.details)
                    }.frame(height: 35).contentShape(Rectangle())
                }
                if ui.details {
                    rule
                    row("USB RTT", model.usbRttMs.map { String(format: "%.1f ms", $0) } ?? "—")
                        .help("Round-trip time over USB between your Mac and phone. Internet latency is separate.")
                    row("Carrier", model.carrierName)
                    row("Interface", model.ifaceName)
                    row("Pipe", pipe)
                    Button {
                        ui.confirmLink = true
                        Feedback.play(.press)
                        model.restart()
                    } label: {
                        Label("Restart tether", systemImage: "arrow.clockwise")
                    }
                        .disabled(!model.canRestart).frame(height: 26).foregroundStyle(c.blue).padding(.bottom, 6)
                }
            }.padding(.horizontal, 12)
        }
    }
    private var action: some View {
        let primary = !model.up
        let title = pending && model.busy ? stage : (model.up ? "Disconnect" : (failed ? "Retry USB" : "Start Tethering"))
        return Button {
            Feedback.play(.press)
            ui.confirmStop = model.up
            ui.confirmLink = !model.up
            if model.up { model.disconnect() } else { model.connect() }
        } label: {
            Text(title).font(.system(size: 14, weight: .semibold)).frame(maxWidth: .infinity).frame(height: 40)
                .overlay {
                    if pending && motion {
                        HStack {
                            Spacer()
                            Image(systemName: model.restarting ? "arrow.clockwise" : "circle.dotted")
                                .modifier(Spinning())
                        }.padding(.trailing, 15)
                    } else if primary && !pending {
                        HStack {
                            Circle().fill(c.orange).frame(width: 9, height: 9)
                            Spacer()
                            Image(systemName: "arrow.right").offset(x: ui.hover && motion ? 3 : 0)
                        }.padding(.horizontal, 15)
                    }
                }.foregroundStyle(primary ? c.inverse : c.ink)
                .background(primary ? c.ink : c.surface, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line))
                .overlay { if pending && motion { Sweep(connecting: true).mask(RoundedRectangle(cornerRadius: 12).strokeBorder()) } }
                .onHover { ui.hover = $0 }.animation(spring, value: ui.hover)
        }.disabled(model.busy).keyboardShortcut(.defaultAction)
    }

    private func submit() {
        Feedback.play(.press)
        ui.confirmLink = true
        model.submitPassword()
    }

    private func selection<T>(_ binding: Binding<T>) -> Binding<T> {
        Binding(get: { binding.wrappedValue }, set: {
            binding.wrappedValue = $0
            if let enabled = $0 as? Bool { Feedback.play(enabled ? .on : .off) }
            else { Feedback.play(.tap) }
        })
    }

    private var password: some View {
        card {
            VStack(alignment: .leading, spacing: 9) {
                Text("Mac password needed").font(.system(size: large ? 19 : 16, weight: .semibold))
                Text("Allow Spefi to set up USB sharing.").foregroundStyle(c.muted)
                SecureField("Mac login password", text: $model.passwordInput)
                    .textFieldStyle(.roundedBorder).onSubmit { submit() }
                    .modifier(Shake(animatableData: ui.shake))
                Picker("Remember", selection: selection($model.authPersistence)) {
                    ForEach(AuthPersistence.allCases, id: \.self) { Text($0.label).tag($0) }
                }.pickerStyle(.segmented).labelsHidden()
                Text(model.authPersistence.hint).foregroundStyle(c.muted).font(caption)
                if let error = model.authError { Text(error).foregroundStyle(c.drop).font(caption) }
                HStack {
                    Button("Cancel") { ui.confirmLink = false; Feedback.play(.close); model.cancelPasswordPrompt() }.keyboardShortcut(.cancelAction)
                    Spacer()
                    Button(model.busy ? "Checking…" : "Continue") { submit() }
                        .keyboardShortcut(.defaultAction).padding(.horizontal, 13).frame(height: 30)
                        .foregroundStyle(c.inverse).background(c.ink, in: Capsule())
                }.disabled(model.busy)
            }.padding(14)
        }
    }

    private var settings: some View {
        card {
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    Text("Password · " + (model.savedAuthMode?.label ?? "Ask each time"))
                    Spacer()
                    if model.savedAuthMode != nil {
                        Button("Forget") { Feedback.play(.tap); model.forgetPassword() }.disabled(model.busy).foregroundStyle(c.drop)
                    }
                }
                rule
                Group {
                    Text("DNS").foregroundStyle(c.muted)
                    Picker("DNS", selection: selection($model.dnsMode)) {
                        ForEach(DnsMode.allCases, id: \.self) { Text($0.label).tag($0) }
                    }.labelsHidden().pickerStyle(.segmented)
                    Text(model.dnsMode.hint).font(caption).foregroundStyle(c.muted)
                    Toggle("Force TCP for QUIC", isOn: selection($model.blockQuic))
                    Toggle("Debug cable mode (ADB)", isOn: selection($model.adbFallback))
                }.disabled(model.up || model.busy)
                if model.up { Text("Disconnect to change network settings.").font(caption).foregroundStyle(c.muted) }
                rule
                Text("Feedback").bold()
                Toggle("Sound effects", isOn: Binding(get: { sounds }, set: {
                    sounds = $0
                    if $0 { Feedback.play(.on) } else { Feedback.silence() }
                }))
                Toggle("Reduce motion", isOn: selection($minimizeMotion))
                rule
                Text("Diagnostics").bold()
                row("Interface", model.ifaceName)
                row("Pipe", pipe)
                Text(model.deviceLine + "\n" + model.detail).foregroundStyle(c.muted).textSelection(.enabled)
            }.font(caption).fixedSize(horizontal: false, vertical: true).padding(14)
        }
    }
    private var splash: some View {
        ZStack {
            c.canvas.opacity(0.87)
            LinearGradient(colors: [c.orange.opacity(0.09), .clear, c.blue.opacity(0.12)], startPoint: .leading, endPoint: .trailing)
            VStack(spacing: 10) {
                Emblem(progress: model.introProgress)
                    .overlay { if motion { Highlight().clipShape(RoundedRectangle(cornerRadius: 7)) } }
                    .scaleEffect(2.95 - model.introProgress * 0.3).frame(width: 84, height: 84)
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
                    .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(LinearGradient(colors: [c.orange,.white,c.blue], startPoint: .topLeading, endPoint: .bottomTrailing), lineWidth: 1.5))
                    .overlay { if motion { Sweep().opacity(0.4).mask(RoundedRectangle(cornerRadius: 22).strokeBorder(lineWidth: 3)) } }
                    .shadow(color: c.blue.opacity(0.19), radius: 14, x: 6, y: 5)
                Text("Spefi").font(.system(size: 23, weight: .bold)).foregroundStyle(c.ink)
                Capsule().fill(c.muted.opacity(0.25)).frame(width: 96, height: 2)
                    .overlay(Capsule().fill(.white).frame(width: 24).offset(x: model.introProgress * 72 - 36))
            }
        }
    }
}
private struct Emblem: View {
    var progress: CGFloat = 1
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 7)
                .fill(Color(red: 0.08, green: 0.09, blue: 0.12))
            ZStack {
                MarkShape(curves: orangeCurves)
                    .fill(Color(red: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255)).offset(x: -12 * (1 - progress))
                MarkShape(curves: blueCurves)
                    .fill(Color(red: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255)).offset(x: 12 * (1 - progress))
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

private final class HoverState: ObservableObject {
    @Published var active = false
}

private struct PressFeedback: ViewModifier {
    let pressed: Bool
    let radius: CGFloat
    @StateObject private var hover = HoverState()
    @AppStorage("spefi.reduceMotion") private var minimizeMotion = false
    @Environment(\.isEnabled) private var enabled
    @Environment(\.accessibilityReduceMotion) private var reduce

    func body(content: Content) -> some View {
        let motion = !minimizeMotion && !reduce && !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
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


private struct Spinning: ViewModifier {
    @StateObject private var spin = AnimationFlag()
    func body(content: Content) -> some View {
        content.rotationEffect(.degrees(spin.active ? 360 : 0))
            .onAppear { withAnimation(.linear(duration: 0.95).repeatForever(autoreverses: false)) { spin.active = true } }
    }
}

private struct Sweep: View {
    var connecting = false
    var body: some View {
        TimelineView(.animation(minimumInterval: 1/30)) { now in
            GeometryReader { g in
                let t = now.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.5) / 1.5
                LinearGradient(colors: connecting ? [.clear, .orange, .cyan, .clear] : [.clear, .white.opacity(0.8), .clear], startPoint: .leading, endPoint: .trailing)
                    .frame(width: g.size.width * 0.4).offset(x: g.size.width * (1.4 * t - 0.4))
            }.clipped()
        }.allowsHitTesting(false)
    }
}

private struct LiveWave: View {
    let samples: [Double]
    let changed: Date
    let tone: Color
    let running: Bool
    let searching: Bool

    var body: some View {
        TimelineView(.animation(minimumInterval: 1/60, paused: !running)) { clock in
            Canvas { ctx, size in
                let time = running ? clock.date.timeIntervalSinceReferenceDate : 0
                let progress = running ? min(1, max(0, clock.date.timeIntervalSince(changed) * 2)) : 1
                let w = max(1, size.width - 16), h = size.height
                let peak = max(10, samples.max() ?? 0)
                let values = Array(repeating: 0.0, count: max(0, 12 - samples.count)) + samples
                var curve = Path()
                var point = CGPoint.zero
                for i in 0...80 {
                    let f = Double(i) / 80
                    let pos = 4 + f * 6 + progress
                    let j = min(10, Int(pos))
                    let u = pos - Double(j)
                    let v = (values[j] + (values[j+1] - values[j]) * u*u*(3-2*u)) / peak
                    let ripple = sin(f * 13 - time * 1.4) * 0.125 + sin(f * 5 + time) * 0.05
                    let level = searching ? 0.4 + ripple : 0.22 + v * 0.51 + ripple * min(1, v * 4)
                    point = CGPoint(x: f * w, y: h * (1 - level))
                    if i == 0 { curve.move(to: point) } else { curve.addLine(to: point) }
                }
                var area = curve
                area.addLine(to: CGPoint(x: w, y: h))
                area.addLine(to: CGPoint(x: 0, y: h))
                area.closeSubpath()
                ctx.fill(area, with: .linearGradient(Gradient(colors: [tone.opacity(0.52), tone.opacity(0)]), startPoint: .zero, endPoint: CGPoint(x: 0, y: h)))
                ctx.stroke(curve, with: .color(tone), style: StrokeStyle(lineWidth: 1.9, lineCap: .round, dash: [4,4], dashPhase: -time.truncatingRemainder(dividingBy: 1)*8))
                if !searching {
                    for (r, color) in [(8.0,tone.opacity(0.22)),(5.5,Color.white),(3.8,tone)] {
                        ctx.fill(Path(ellipseIn: CGRect(x: point.x-r, y: point.y-r, width: 2*r, height: 2*r)), with: .color(color))
                    }
                }
            }
        }
    }
}
