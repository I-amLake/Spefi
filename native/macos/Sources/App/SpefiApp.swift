import AppKit
import SwiftUI

@main
struct SpefiApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        MenuBarExtra {
            MenuContentView(model: model)
        } label: {
            Image(nsImage: MenuMark.image(live: model.up))
        }
        .menuBarExtraStyle(.window)
    }
}

enum MenuMark {
    private static let idle = draw(live: false)
    private static let live = draw(live: true)

    static func image(live: Bool) -> NSImage {
        live ? Self.live : Self.idle
    }

    private static func draw(live: Bool) -> NSImage {
        let image = NSImage(size: NSSize(width: 18, height: 18), flipped: false) { _ in
            let pill = NSBezierPath(roundedRect: NSRect(x: 1.2, y: 6.2, width: 15.6, height: 5.6), xRadius: 2.8, yRadius: 2.8)
            if live {
                NSColor.black.setFill()
                pill.fill()
                NSColor.white.setFill()
                NSBezierPath(ovalIn: NSRect(x: 7.2, y: 7.1, width: 3.6, height: 3.6)).fill()
            } else {
                NSColor.black.setStroke()
                pill.lineWidth = 1.35
                pill.stroke()
            }
            return true
        }
        image.isTemplate = true
        return image
    }
}
