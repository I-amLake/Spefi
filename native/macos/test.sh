#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
swiftc -module-cache-path "$out/module-cache" Sources/Shared/*.swift \
  Sources/Tun/{AoaLink,AoaRecovery,Routes,Utun}.swift tests/main.swift -o "$out/tether-tests"
"$out/tether-tests"
swiftc -parse-as-library -module-cache-path "$out/module-cache" Sources/App/AppModel.swift \
  tests/Lifecycle.swift -o "$out/lifecycle-tests"
"$out/lifecycle-tests"
