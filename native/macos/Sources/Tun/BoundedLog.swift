import Darwin
import Foundation

enum BoundedLog {
    static func append(_ line: String, path: String, limit: Int) {
        let data = Data((line + "\n").utf8)
        guard geteuid() == 0, data.count <= limit else { return }

        let flags = O_WRONLY | O_APPEND | O_NOFOLLOW | O_CLOEXEC | O_NONBLOCK | O_NOCTTY
        var info = stat()
        let fd: Int32
        if lstat(path, &info) == 0 {
            guard isSafe(info) else { return }
            fd = open(path, flags)
        } else {
            guard errno == ENOENT else { return }
            fd = open(path, flags | O_CREAT | O_EXCL, 0o600)
        }
        guard fd >= 0 else { return }
        defer { close(fd) }
        guard flock(fd, LOCK_EX | LOCK_NB) == 0, fstat(fd, &info) == 0,
              isSafe(info) else { return }
        guard fchmod(fd, 0o644) == 0 else { return }

        var start = info.st_size
        if start > limit - data.count {
            guard ftruncate(fd, 0) == 0 else { return }
            start = 0
        }
        data.withUnsafeBytes { bytes in
            guard let base = bytes.baseAddress else { return }
            var offset = 0
            while offset < bytes.count {
                let written = Darwin.write(fd, base.advanced(by: offset), bytes.count - offset)
                if written < 0 && errno == EINTR { continue }
                guard written > 0 else {
                    _ = ftruncate(fd, start)
                    return
                }
                offset += written
            }
        }
    }

    private static func isSafe(_ info: stat) -> Bool {
        (info.st_mode & S_IFMT) == S_IFREG && info.st_uid == 0 &&
            (info.st_mode & 0o022) == 0 && info.st_nlink == 1
    }
}
