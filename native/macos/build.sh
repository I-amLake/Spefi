#!/bin/bash
# Builds an ad-hoc signed menu bar app for Apple Silicon. No paid developer
# account. The Network Extension target is source-only; see the build guide.
set -euo pipefail
cd "$(dirname "$0")"

SDK="$(xcrun --sdk macosx --show-sdk-path)"
TARGET="arm64-apple-macos14.0"
OUT="build"
APP="$OUT/Spefi.app"

rm -rf "$OUT"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

swiftc -O -sdk "$SDK" -target "$TARGET" -parse-as-library \
  -framework SwiftUI -framework AppKit \
  Sources/App/*.swift \
  -o "$APP/Contents/MacOS/Spefi"

swiftc -O -sdk "$SDK" -target "$TARGET" \
  Sources/Shared/*.swift Sources/Tun/*.swift \
  -o "$APP/Contents/MacOS/spefi-tun"

cp Info.plist "$APP/Contents/Info.plist"
chmod +x "$APP/Contents/MacOS/Spefi" "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP"

echo "Built $APP"
echo "Right-click Spefi.app → Open the first time (ad-hoc signature)."
echo "The cable icon lives in the menu bar, not the Dock."
