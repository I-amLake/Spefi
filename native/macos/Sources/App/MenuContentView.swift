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
            Text(model.detail)
                .font(.caption)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            Text("Traffic uses a utun route, not the Wi-Fi service. Wi-Fi can stay off. Use a USB cable, not wireless debugging.")
                .font(.caption2)
                .foregroundStyle(.tertiary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(16)
        .frame(width: 320)
        .onAppear { model.refreshDevices() }
    }
}
