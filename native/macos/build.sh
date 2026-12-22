#!/bin/bash
# Ad-hoc menu bar app for Apple Silicon. No paid developer account.
# spefi-tun links IOKit itself. An unsandboxed ad-hoc binary needs no USB
# entitlement. The Network Extension target is source-only.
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

clang -O2 -arch arm64 -isysroot "$SDK" -mmacosx-version-min=14.0 \
  -c Sources/Tun/aoa.c -o "$OUT/aoa.o"

swiftc -O -sdk "$SDK" -target "$TARGET" \
  -import-objc-header Sources/Tun/aoa.h \
  -framework IOKit -framework CoreFoundation \
  Sources/Shared/*.swift Sources/Tun/*.swift \
  "$OUT/aoa.o" \
  -o "$APP/Contents/MacOS/spefi-tun"

cp Info.plist "$APP/Contents/Info.plist"
cp ../feedback/fx_linked.wav ../feedback/res/raw/fx_*.wav "$APP/Contents/Resources/"

ICONSET="$OUT/AppIcon.iconset"
mkdir -p "$ICONSET"
swiftc -O -sdk "$SDK" -target "$TARGET" \
  -framework AppKit -framework CoreGraphics \
  icon/DrawIcon.swift -o "$OUT/draw-icon"
"$OUT/draw-icon" "$ICONSET"
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
rm -f "$OUT/draw-icon"

chmod +x "$APP/Contents/MacOS/Spefi" "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP"

STAGE="$OUT/dmg"
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp -R "$APP" "$STAGE/Spefi.app"
ln -s /Applications "$STAGE/Applications"
hdiutil create -volname Spefi -srcfolder "$STAGE" -ov -format UDZO "${SPEFI_DMG_OUTPUT:-../../public/downloads/Spefi.dmg}"

echo "Built $APP"
echo "IOKit is linked into spefi-tun. No USB entitlement is required for this ad-hoc, unsandboxed helper."
echo "Right-click Spefi.app → Open the first time (ad-hoc signature)."
echo "The cable icon lives in the menu bar, not the Dock."
echo "Quit Android File Transfer if the phone is already claimed and the accessory handshake fails."
