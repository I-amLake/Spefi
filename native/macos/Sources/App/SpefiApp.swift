import AppKit
import Combine
import SwiftUI

@main
struct SpefiApp: App {
    @NSApplicationDelegateAdaptor(SpefiAppDelegate.self) private var delegate

    var body: some Scene {
        Settings { EmptyView() }
    }
}

enum SpefiPanelLayout {
    static let width: CGFloat = 320
    static let gap: CGFloat = 6

    static func frame(height: CGFloat, button: NSRect, visibleFrame: NSRect) -> NSRect {
        let height = min(height, max(1, min(button.minY - gap, visibleFrame.maxY) - visibleFrame.minY))
        let x = min(max(button.midX - width / 2, visibleFrame.minX), visibleFrame.maxX - width)
        let top = min(button.minY - gap, visibleFrame.maxY)
        return NSRect(x: x, y: top - ceil(height), width: width, height: ceil(height))
    }
}

private final class TetherPanel: NSPanel {
    var onDismiss: (() -> Void)?
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
    override func animationResizeTime(_ newFrame: NSRect) -> TimeInterval { 0.18 }

    override func cancelOperation(_ sender: Any?) { onDismiss?() }
}

@MainActor
final class SpefiAppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate {
    private let model = AppModel()
    private var statusItem: NSStatusItem!
    private var panel: TetherPanel!
    private var hostingView: NSHostingView<MenuContentView>!
    private var liveSubscription: AnyCancellable?
    private var localMonitor: Any?
    private var globalMonitor: Any?
    private var contentHeight: CGFloat = 350

    func applicationDidFinishLaunching(_ notification: Notification) {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            button.image = MenuMark.image(live: model.up && model.phoneLinked)
            button.toolTip = "Spefi"
            button.target = self
            button.action = #selector(togglePanel)
        }
        liveSubscription = model.$up.combineLatest(model.$phoneLinked).sink { [weak self] up, linked in
            self?.statusItem.button?.image = MenuMark.image(live: up && linked)
        }

        panel = TetherPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel],
                            backing: .buffered, defer: false)
        panel.isReleasedWhenClosed = false
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = true
        panel.level = .popUpMenu
        panel.collectionBehavior = [.transient, .fullScreenAuxiliary]
        panel.hidesOnDeactivate = false
        panel.delegate = self
        panel.onDismiss = { [weak self] in self?.closePanel() }

        hostingView = NSHostingView(rootView: MenuContentView(model: model) { [weak self] height in
            // Defer AppKit layout until SwiftUI has finished publishing its preferences.
            DispatchQueue.main.async { self?.resizePanel(to: height) }
        })
        hostingView.sizingOptions = []
        panel.contentView = hostingView

        NotificationCenter.default.addObserver(self, selector: #selector(repositionPanel),
            name: NSApplication.didChangeScreenParametersNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(closePanel),
            name: NSApplication.didResignActiveNotification, object: nil)
    }

    @objc private func togglePanel() {
        if panel.isVisible {
            closePanel()
            return
        }
        hostingView.layoutSubtreeIfNeeded()
        model.setPanelVisible(true)
        if model.showIntro { Feedback.play(.start) }
        model.playIntroIfNeeded()
        model.refreshDevices()
        model.checkForUpdate()
        positionPanel(animated: false)
        NSApp.activate(ignoringOtherApps: true)
        let fade = !Feedback.reduced
        panel.alphaValue = fade ? 0 : 1
        panel.makeKeyAndOrderFront(nil)
        if fade {
            NSAnimationContext.runAnimationGroup { context in
                context.duration = 0.12
                panel.animator().alphaValue = 1
            }
        }
        installEventMonitors()
    }

    private func resizePanel(to height: CGFloat) {
        guard height.isFinite, height > 0 else { return }
        let height = ceil(height)
        guard height != contentHeight else { return }
        contentHeight = height
        positionPanel(animated: panel.isVisible)
    }

    private func positionPanel(animated: Bool) {
        guard let button = statusItem.button, let window = button.window,
              let screen = window.screen else { return }
        let buttonRect = window.convertToScreen(button.convert(button.bounds, to: nil))
        let frame = SpefiPanelLayout.frame(height: contentHeight, button: buttonRect,
                                           visibleFrame: screen.visibleFrame)
        guard frame != panel.frame else { return }
        panel.setFrame(frame, display: true,
                       animate: animated && !Feedback.reduced)
        panel.invalidateShadow()
    }

    @objc private func repositionPanel() { positionPanel(animated: false) }

    @objc private func closePanel() {
        model.setPanelVisible(false)
        panel.orderOut(nil)
        removeEventMonitors()
    }

    func windowDidResignKey(_ notification: Notification) { closePanel() }

    private func installEventMonitors() {
        removeEventMonitors()
        localMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { [weak self] event in
            guard let self else { return event }
            if event.window !== self.panel && event.window !== self.statusItem.button?.window {
                self.closePanel()
            }
            return event
        }
        globalMonitor = NSEvent.addGlobalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { [weak self] _ in
            self?.closePanel()
        }
    }

    private func removeEventMonitors() {
        if let localMonitor { NSEvent.removeMonitor(localMonitor) }
        if let globalMonitor { NSEvent.removeMonitor(globalMonitor) }
        localMonitor = nil
        globalMonitor = nil
    }

    private var awaitingTermination = false

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard !awaitingTermination else { return .terminateLater }
        awaitingTermination = true
        Task {
            await model.prepareToQuit()
            finishTermination()
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in
            self?.finishTermination()
        }
        return .terminateLater
    }

    private func finishTermination() {
        guard awaitingTermination else { return }
        awaitingTermination = false
        NSApp.reply(toApplicationShouldTerminate: true)
    }

    func applicationWillTerminate(_ notification: Notification) {
        removeEventMonitors()
        NotificationCenter.default.removeObserver(self)
    }
}

enum MenuMark {
    private static let idle = draw(live: false)
    private static let live = draw(live: true)

    static func image(live: Bool) -> NSImage {
        live ? Self.live : Self.idle
    }

    private static func draw(live: Bool) -> NSImage {
        let side: CGFloat = 18
        let image = NSImage(size: NSSize(width: side, height: side), flipped: false) { _ in
            paintMark(size: side, solid: live, background: false)
            return true
        }
        image.isTemplate = true
        return image
    }
}


let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (29.930, 20.903, 31.615, 20.754, 33.554, 20.967, 35.171, 21.473),
    (35.171, 21.473, 36.787, 21.978, 38.236, 22.888, 39.628, 23.934),
    (39.628, 23.934, 41.021, 24.980, 42.245, 26.469, 43.525, 27.749),
    (43.525, 27.749, 44.804, 29.029, 46.036, 30.328, 47.306, 31.612),
    (47.306, 31.612, 48.576, 32.896, 49.892, 34.184, 51.145, 35.451),
    (51.145, 35.451, 52.399, 36.718, 53.605, 37.964, 54.826, 39.213),
    (54.826, 39.213, 56.047, 40.461, 57.930, 41.658, 58.473, 42.941),
    (58.473, 42.941, 59.016, 44.224, 58.772, 45.609, 58.082, 46.909),
    (58.082, 46.909, 57.392, 48.209, 55.604, 49.455, 54.334, 50.738),
    (54.334, 50.738, 53.064, 52.022, 51.753, 53.320, 50.462, 54.611),
    (50.462, 54.611, 49.171, 55.902, 47.872, 57.214, 46.589, 58.484),
    (46.589, 58.484, 45.305, 59.754, 44.032, 60.973, 42.760, 62.232),
    (42.760, 62.232, 41.487, 63.490, 40.234, 64.757, 38.954, 66.037),
    (38.954, 66.037, 37.675, 67.317, 36.372, 68.619, 35.081, 69.910),
    (35.081, 69.910, 33.791, 71.201, 32.500, 72.492, 31.209, 73.782),
    (31.209, 73.782, 29.918, 75.073, 28.627, 76.364, 27.336, 77.655),
    (27.336, 77.655, 26.045, 78.946, 24.754, 80.237, 23.463, 81.528),
    (23.463, 81.528, 22.172, 82.819, 20.559, 84.907, 19.590, 85.401),
    (19.590, 85.401, 18.622, 85.895, 17.974, 85.556, 17.651, 84.492),
    (17.651, 84.492, 17.327, 83.428, 17.651, 80.841, 17.651, 79.015),
    (17.651, 79.015, 17.651, 77.190, 17.651, 75.364, 17.651, 73.538),
    (17.651, 73.538, 17.651, 71.713, 17.651, 69.887, 17.651, 68.061),
    (17.651, 68.061, 17.651, 66.236, 17.651, 64.410, 17.651, 62.585),
    (17.651, 62.585, 17.651, 60.759, 17.651, 58.933, 17.651, 57.108),
    (17.651, 57.108, 17.651, 55.282, 17.651, 53.456, 17.651, 51.631),
    (17.651, 51.631, 17.651, 49.805, 17.651, 47.980, 17.651, 46.154),
    (17.651, 46.154, 17.651, 44.328, 17.651, 42.503, 17.651, 40.677),
    (17.651, 40.677, 17.651, 38.851, 17.515, 36.970, 17.651, 35.200),
    (17.651, 35.200, 17.786, 33.431, 17.908, 31.655, 18.464, 30.060),
    (18.464, 30.060, 19.019, 28.465, 19.885, 26.909, 20.985, 25.627),
    (20.985, 25.627, 22.084, 24.345, 23.568, 23.154, 25.059, 22.367),
    (25.059, 22.367, 26.550, 21.580, 28.244, 21.052, 29.930, 20.903),
]

let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (90.268, 26.433, 90.949, 26.696, 90.336, 30.195, 90.349, 32.097),
    (90.349, 32.097, 90.363, 33.999, 90.349, 35.927, 90.349, 37.842),
    (90.349, 37.842, 90.349, 39.757, 90.349, 41.673, 90.349, 43.588),
    (90.349, 43.588, 90.349, 45.503, 90.349, 47.418, 90.349, 49.333),
    (90.349, 49.333, 90.349, 51.248, 90.349, 53.163, 90.349, 55.078),
    (90.349, 55.078, 90.349, 56.993, 90.349, 58.909, 90.349, 60.824),
    (90.349, 60.824, 90.349, 62.739, 90.349, 64.654, 90.349, 66.569),
    (90.349, 66.569, 90.349, 68.484, 90.349, 70.399, 90.349, 72.314),
    (90.349, 72.314, 90.349, 74.229, 90.838, 77.331, 90.349, 78.060),
    (90.349, 78.060, 89.861, 78.788, 88.626, 77.497, 87.421, 76.687),
    (87.421, 76.687, 86.216, 75.876, 84.608, 74.229, 83.120, 73.199),
    (83.120, 73.199, 81.631, 72.169, 80.084, 71.282, 78.489, 70.508),
    (78.489, 70.508, 76.895, 69.734, 75.265, 69.044, 73.552, 68.556),
    (73.552, 68.556, 71.839, 68.068, 70.040, 67.750, 68.211, 67.580),
    (68.211, 67.580, 66.383, 67.410, 64.413, 67.387, 62.582, 67.536),
    (62.582, 67.536, 60.752, 67.685, 58.961, 68.041, 57.226, 68.475),
    (57.226, 68.475, 55.491, 68.909, 53.809, 69.474, 52.171, 70.141),
    (52.171, 70.141, 50.532, 70.809, 48.946, 71.604, 47.394, 72.479),
    (47.394, 72.479, 45.841, 73.354, 43.608, 75.085, 42.855, 75.391),
    (42.855, 75.391, 42.101, 75.698, 42.242, 75.137, 42.873, 74.316),
    (42.873, 74.316, 43.504, 73.495, 45.393, 71.728, 46.642, 70.466),
    (46.642, 70.466, 47.891, 69.203, 49.107, 68.014, 50.368, 66.740),
    (50.368, 66.740, 51.628, 65.466, 52.899, 64.141, 54.204, 62.822),
    (54.204, 62.822, 55.510, 61.503, 56.857, 60.170, 58.200, 58.827),
    (58.200, 58.827, 59.543, 57.484, 60.908, 56.118, 62.262, 54.764),
    (62.262, 54.764, 63.616, 53.410, 64.986, 52.054, 66.325, 50.702),
    (66.325, 50.702, 67.664, 49.349, 68.957, 48.001, 70.296, 46.649),
    (70.296, 46.649, 71.635, 45.296, 73.020, 43.939, 74.359, 42.586),
    (74.359, 42.586, 75.698, 41.234, 76.991, 39.886, 78.330, 38.534),
    (78.330, 38.534, 79.669, 37.181, 81.071, 35.807, 82.393, 34.471),
    (82.393, 34.471, 83.715, 33.135, 84.950, 31.859, 86.263, 30.519),
    (86.263, 30.519, 87.576, 29.180, 89.587, 26.170, 90.268, 26.433),
]

private func point(_ x: CGFloat, _ y: CGFloat, scale: CGFloat, size: CGFloat) -> NSPoint {
    NSPoint(x: x * scale, y: size - y * scale)
}

private func shape(_ curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)], scale: CGFloat, size: CGFloat) -> NSBezierPath {
    let path = NSBezierPath()
    guard let first = curves.first else { return path }
    path.move(to: point(first.0, first.1, scale: scale, size: size))
    for c in curves {
        path.curve(
            to: point(c.6, c.7, scale: scale, size: size),
            controlPoint1: point(c.2, c.3, scale: scale, size: size),
            controlPoint2: point(c.4, c.5, scale: scale, size: size)
        )
    }
    path.close()
    path.lineJoinStyle = .miter
    path.miterLimit = 3
    return path
}

private func paintMark(size: CGFloat, solid: Bool, background: Bool) {
    let scale = size / 108
    let orange = shape(orangeCurves, scale: scale, size: size)
    let blue = shape(blueCurves, scale: scale, size: size)
    let ink = NSColor.black
    if solid {
        ink.setFill()
        orange.fill()
        blue.fill()
    } else {
        orange.lineWidth = max(1.15, size * 0.07)
        blue.lineWidth = max(1.15, size * 0.07)
        ink.setStroke()
        orange.stroke()
        blue.stroke()
    }
}
