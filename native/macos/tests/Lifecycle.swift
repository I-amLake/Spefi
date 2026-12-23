import Foundation

@main
@MainActor
struct LifecycleTests {
    static func waitFor(_ ready: () -> Bool) async {
        for _ in 0..<300 {
            if ready() { return }
            try? await Task.sleep(nanoseconds: 10_000_000)
        }
        fatalError("Timed out waiting for fake helper")
    }

    static func main() async throws {
        let fm = FileManager.default
        let dir = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try fm.createDirectory(at: dir, withIntermediateDirectories: true)
        defer { try? fm.removeItem(at: dir) }
        let command = dir.appendingPathComponent("test-helper")
        let status = dir.appendingPathComponent("status")
        let stop = dir.appendingPathComponent("stop")
        let started = dir.appendingPathComponent("started")
        try """
        #!/bin/bash
        cd "$(/usr/bin/dirname "$0")" || exit 2
        test "$3" = "--launch-id" || exit 3
        echo "$4" > started
        /bin/dd if=/dev/zero bs=65536 count=4 2>/dev/null
        for i in {1..200}; do
          if test -f stop; then
            /bin/sleep 0.12
            /bin/rm -f stop
            exit 0
          fi
          /bin/sleep 0.02
        done
        exit 4
        """.write(to: command, atomically: true, encoding: .utf8)
        try fm.setAttributes([.posixPermissions: 0o700], ofItemAtPath: command.path)
        let model = AppModel(helperCommand: command, statusURL: status,
                             restart: { _ in true }, stop: { try? Data().write(to: stop) }, auth: { .session })
        func report(_ token: String, _ state: String, generation: Int = 0) throws {
            try JSONSerialization.data(withJSONObject: [
                "launchId": token, "pid": 1234567, "state": state, "phoneLinked": true,
                "fastRestart": generation > 0, "sessionGen": generation,
                "ifname": "test", "carrier": "Fake", "flows": 42
            ]).write(to: status, options: .atomic)
            model.readStatus(id: model.activeLaunchId!)
        }

        model.connect()
        let first = model.activeLaunchId!
        model.connect()
        await waitFor { model.up && fm.fileExists(atPath: started.path) }
        precondition(model.activeLaunchId == first)
        try report("stale", "error")
        precondition(model.up && !model.phoneLinked)
        try report(first, "up", generation: 1)
        model.restart()
        model.restart()
        try report(first, "up", generation: 1)
        precondition(model.restarting && !model.canRestart)
        try report(first, "up", generation: 2)
        await waitFor { !model.restarting }
        precondition(model.activeLaunchId == first && model.canRestart)
        // Legacy status still uses a full helper replacement.
        try report(first, "up")
        precondition(model.canRestart && model.flows == 42)
        model.restart()
        model.restart()
        precondition(model.busy && !model.phoneLinked && model.ifaceName == "—")
        await waitFor { model.up && model.activeLaunchId != first }
        let second = model.activeLaunchId!
        await waitFor { (try? String(contentsOf: started, encoding: .utf8)) == second + "\n" }
        try report(first, "up")
        model.readStatus(id: first)
        precondition(!model.phoneLinked && model.flows == 0)
        try report(second, "up")
        model.disconnect()
        model.connect()
        precondition(model.busy && !model.up)
        await model.prepareToQuit()
        precondition(!model.busy && !model.up && model.activeLaunchId == nil)
        let pending = AppModel(helperCommand: command, statusURL: status, stop: {},
                               auth: { usleep(150000); return .session })
        pending.connect()
        try await Task.sleep(nanoseconds: 20_000_000)
        await pending.prepareToQuit()
        try await Task.sleep(nanoseconds: 200_000_000)
        precondition(!pending.up && pending.activeLaunchId == nil)
        let exited = AppModel(helperCommand: URL(fileURLWithPath: "/usr/bin/false"),
                              statusURL: status, stop: {}, auth: { .session })
        exited.connect()
        await waitFor { exited.activeLaunchId == nil }
        precondition(!exited.busy && !exited.phoneLinked)
        print("Passed stale status, PID mismatch, pipe draining, rapid restart, delayed exit and quit during startup.")
    }
}
