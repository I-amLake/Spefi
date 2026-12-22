import AppKit
import SwiftUI

@MainActor
enum Feedback {
    enum Cue: String { case tap, press, open, close, on, off, light, dark, start, linked, stop, error }
    private static var cache: [Cue: NSSound] = [:]
    private static var current: NSSound?
    static var reduced: Bool {
        UserDefaults.standard.bool(forKey: "spefi.reduceMotion") || NSWorkspace.shared.accessibilityDisplayShouldReduceMotion
    }

    static func silence() { current?.stop() }

    static func play(_ cue: Cue) {
        guard UserDefaults.standard.object(forKey: "spefi.sounds") as? Bool ?? true else { return }
        if cache[cue] == nil,
           let url = Bundle.main.url(forResource: "fx_" + cue.rawValue, withExtension: "wav") {
            cache[cue] = NSSound(contentsOf: url, byReference: false)
        }
        silence()
        current = cache[cue]
        current?.play()
    }
}

final class AnimationFlag: ObservableObject {
    @Published var active = false
}

struct Highlight: View {
    @StateObject private var sweep = AnimationFlag()
    var body: some View {
        GeometryReader { g in
            LinearGradient(colors: [.clear, .white.opacity(0.48), .clear], startPoint: .leading, endPoint: .trailing)
                .frame(width: g.size.width * 0.42)
                .offset(x: g.size.width * (sweep.active ? 1 : -0.42))
                .onAppear { withAnimation(.easeInOut(duration: 0.44)) { sweep.active = true } }
        }.clipped().allowsHitTesting(false).accessibilityHidden(true)
    }
}
