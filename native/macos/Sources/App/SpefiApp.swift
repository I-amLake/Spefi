import SwiftUI

@main
struct SpefiApp: App {
    var body: some Scene {
        MenuBarExtra {
            MenuContentView()
        } label: {
            Image(systemName: "cable.connector")
        }
        .menuBarExtraStyle(.window)
    }
}
