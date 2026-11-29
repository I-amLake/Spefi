import SwiftUI

struct MenuContentView: View {
    @StateObject private var model = AppModel()

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Spefi")
                .font(.headline)
            Text(model.deviceLine)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Button(model.busy ? "Working…" : (model.up ? "Disconnect" : "Connect")) {
                if model.up { model.disconnect() } else { model.connect() }
            }
            .disabled(model.busy)
            .keyboardShortcut(.defaultAction)
            Toggle("ADB debug fallback", isOn: $model.adbFallback)
                .disabled(model.up || model.busy)
                .font(.caption)
            Text(model.detail)
                .font(.caption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Text(model.adbFallback
                ? "Debug path uses USB debugging and adb forward. Use a cable. Wireless debugging breaks once the route moves."
                : "Normal connect is a USB accessory. No Developer Options. Wi-Fi can stay off. The password is only for utun. Quit Android File Transfer if the phone is busy.")
                .font(.caption2)
                .foregroundStyle(.tertiary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(16)
        .frame(width: 340)
        .onAppear { model.refreshDevices() }
        .onChange(of: model.adbFallback) { _, _ in
            model.refreshDevices()
        }
    }
}
