
import AppKit
import Foundation

private let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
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

private let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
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
    if background, let ctx = NSGraphicsContext.current?.cgContext {
        let colors = [
            CGColor(srgbRed: 106.0 / 255, green: 104.0 / 255, blue: 108.0 / 255, alpha: 1),
            CGColor(srgbRed: 238.0 / 255, green: 238.0 / 255, blue: 238.0 / 255, alpha: 1),
        ] as CFArray
        let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()
        if let gradient = CGGradient(colorsSpace: space, colors: colors, locations: [0, 1]) {
            ctx.drawLinearGradient(
                gradient,
                start: CGPoint(x: 0, y: size * 0.5),
                end: CGPoint(x: size, y: size * 0.5),
                options: []
            )
        }
    }
    let orange = shape(orangeCurves, scale: scale, size: size)
    let blue = shape(blueCurves, scale: scale, size: size)
    let orangeColor = NSColor(srgbRed: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255, alpha: 1)
    let blueColor = NSColor(srgbRed: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255, alpha: 1)
    if solid {
        orangeColor.setFill()
        orange.fill()
        blueColor.setFill()
        blue.fill()
    } else {
        orange.lineWidth = max(1, size * 0.045)
        blue.lineWidth = max(1, size * 0.045)
        orangeColor.setStroke()
        orange.stroke()
        blueColor.setStroke()
        blue.stroke()
    }
}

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

for (name, size) in names {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { _ in
        paintMark(size: size, solid: true, background: true)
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
