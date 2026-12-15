#!/bin/bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
dmg="${1:-$root/public/downloads/Spefi.dmg}"
manifest="$root/public/downloads/version.json"
mount_dir="$(mktemp -d)"
trap 'rmdir "$mount_dir"' EXIT
for attempt in 1 2 3 4; do
  if result="$(hdiutil verify "$dmg" 2>&1)"; then
    break
  fi
  if [[ "$attempt" == 4 || "$result" != *"Resource temporarily unavailable"* ]]; then
    printf '%s\n' "$result" >&2
    exit 1
  fi
  sleep 2
done
hdiutil attach -readonly -nobrowse -mountpoint "$mount_dir" "$dmg" >/dev/null
trap 'hdiutil detach "$mount_dir" >/dev/null && rmdir "$mount_dir"' EXIT
app="$mount_dir/Spefi.app"
codesign --verify --deep --strict "$app"
actual_version="$(/usr/libexec/PlistBuddy -c 'Print CFBundleShortVersionString' "$app/Contents/Info.plist")"
actual_build="$(/usr/libexec/PlistBuddy -c 'Print CFBundleVersion' "$app/Contents/Info.plist")"
expected_version="$(plutil -extract macos.version raw -o - "$manifest")"
expected_build="$(plutil -extract macos.build raw -o - "$manifest")"
if [[ "$actual_version" != "$expected_version" || "$actual_build" != "$expected_build" ]]; then
  echo "DMG contains $actual_version ($actual_build); manifest expects $expected_version ($expected_build)." >&2
  exit 1
fi
echo "Verified Spefi $actual_version ($actual_build) in $dmg"
