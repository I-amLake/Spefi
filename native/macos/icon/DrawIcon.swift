import AppKit
import Foundation

let dir = CommandLine.arguments.dropFirst().first ?? "AppIcon.iconset"
try FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)

let names: [(String, CGFloat)] = [
    ("icon_16x16.png", 16),
    ("icon_16x16@2x.png", 32),
    ("icon_32x32.png", 32),
    ("icon_32x32@2x.png", 64),
    ("icon_128x128.png", 128),
    ("icon_128x128@2x.png", 256),
    ("icon_256x256.png", 256),
    ("icon_256x256@2x.png", 512),
    ("icon_512x512.png", 512),
    ("icon_512x512@2x.png", 1024),
]

func drawIcon(size: CGFloat) {
    let rect = NSRect(x: 0, y: 0, width: size, height: size)
    let bg = NSGradient(colors: [
        NSColor(srgbRed: 0.102, green: 0.129, blue: 0.173, alpha: 1),
        NSColor(srgbRed: 0.031, green: 0.043, blue: 0.063, alpha: 1),
    ])
    bg?.draw(in: rect, angle: -90)

    let hi = NSBezierPath()
    hi.move(to: NSPoint(x: size * 0.18, y: size * 0.9))
    hi.line(to: NSPoint(x: size * 0.82, y: size * 0.9))
    NSColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.18).setStroke()
    hi.lineWidth = max(1, size * 0.008)
    hi.stroke()

    let recess = NSBezierPath(
        roundedRect: NSRect(x: size * 0.16, y: size * 0.34, width: size * 0.68, height: size * 0.32),
        xRadius: size * 0.16,
        yRadius: size * 0.16
    )
    NSColor(srgbRed: 0.02, green: 0.027, blue: 0.043, alpha: 1).setFill()
    recess.fill()

    let housing = NSBezierPath(
        roundedRect: NSRect(x: size * 0.2, y: size * 0.38, width: size * 0.6, height: size * 0.24),
        xRadius: size * 0.12,
        yRadius: size * 0.12
    )
    let metal = NSGradient(colors: [
        NSColor(srgbRed: 0.227, green: 0.267, blue: 0.329, alpha: 1),
        NSColor(srgbRed: 0.078, green: 0.098, blue: 0.133, alpha: 1),
    ])
    metal?.draw(in: housing, angle: -90)

    let core = NSBezierPath(
        roundedRect: NSRect(x: size * 0.3, y: size * 0.445, width: size * 0.4, height: size * 0.11),
        xRadius: size * 0.055,
        yRadius: size * 0.055
    )
    let glow = NSGradient(colors: [
        NSColor(srgbRed: 0.961, green: 0.620, blue: 0.043, alpha: 1),
        NSColor(srgbRed: 0.984, green: 0.749, blue: 0.141, alpha: 1),
        NSColor(srgbRed: 0.220, green: 0.741, blue: 0.973, alpha: 1),
    ])
    glow?.draw(in: core, angle: 0)
}

for (name, size) in names {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { _ in
        drawIcon(size: size)
        return true
    }
    guard let tiff = image.tiffRepresentation,
          let rep = NSBitmapImageRep(data: tiff),
          let data = rep.representation(using: .png, properties: [:]) else {
        fputs("failed \(name)\n", stderr)
        exit(1)
    }
    let url = URL(fileURLWithPath: dir).appendingPathComponent(name)
    try data.write(to: url)
}
