import readme from "../../native/README.md?raw";
import androidSettings from "../../native/android/settings.gradle.kts?raw";
import androidRoot from "../../native/android/build.gradle.kts?raw";
import androidProps from "../../native/android/gradle.properties?raw";
import androidApp from "../../native/android/app/build.gradle.kts?raw";
import manifest from "../../native/android/app/src/main/AndroidManifest.xml?raw";
import protocolKt from "../../native/android/app/src/main/java/dev/spefi/tether/Protocol.kt?raw";
import relayKt from "../../native/android/app/src/main/java/dev/spefi/tether/RelayServer.kt?raw";
import cellKt from "../../native/android/app/src/main/java/dev/spefi/tether/CellularBinder.kt?raw";
import serviceKt from "../../native/android/app/src/main/java/dev/spefi/tether/TetherService.kt?raw";
import activityKt from "../../native/android/app/src/main/java/dev/spefi/tether/MainActivity.kt?raw";
import layoutXml from "../../native/android/app/src/main/res/layout/activity_main.xml?raw";
import stringsXml from "../../native/android/app/src/main/res/values/strings.xml?raw";
import themesXml from "../../native/android/app/src/main/res/values/themes.xml?raw";
import iconXml from "../../native/android/app/src/main/res/drawable/ic_launcher.xml?raw";
import accessoryXml from "../../native/android/app/src/main/res/xml/accessory_filter.xml?raw";
import aoaIdKt from "../../native/android/app/src/main/java/dev/spefi/tether/AoaIdentity.kt?raw";
import accessoryKt from "../../native/android/app/src/main/java/dev/spefi/tether/AccessoryReader.kt?raw";
import iconFg from "../../native/android/app/src/main/res/drawable/ic_launcher_foreground.xml?raw";
import iconBg from "../../native/android/app/src/main/res/drawable/ic_launcher_background.xml?raw";
import adaptiveIcon from "../../native/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml?raw";
import buildSh from "../../native/macos/build.sh?raw";
import infoPlist from "../../native/macos/Info.plist?raw";
import extInfo from "../../native/macos/PacketTunnel.Info.plist?raw";
import appEnt from "../../native/macos/Spefi.entitlements?raw";
import tunEnt from "../../native/macos/PacketTunnel.entitlements?raw";
import protocolSwift from "../../native/macos/Sources/Shared/Protocol.swift?raw";
import checksumSwift from "../../native/macos/Sources/Shared/Checksum.swift?raw";
import frameSwift from "../../native/macos/Sources/Shared/FrameLink.swift?raw";
import natSwift from "../../native/macos/Sources/Shared/NatEngine.swift?raw";
import utunSwift from "../../native/macos/Sources/Tun/Utun.swift?raw";
import routesSwift from "../../native/macos/Sources/Tun/Routes.swift?raw";
import aoaH from "../../native/macos/Sources/Tun/aoa.h?raw";
import aoaC from "../../native/macos/Sources/Tun/aoa.c?raw";
import aoaSwift from "../../native/macos/Sources/Tun/AoaLink.swift?raw";
import mainSwift from "../../native/macos/Sources/Tun/main.swift?raw";
import drawIcon from "../../native/macos/icon/DrawIcon.swift?raw";
import appSwift from "../../native/macos/Sources/App/SpefiApp.swift?raw";
import menuSwift from "../../native/macos/Sources/App/MenuContentView.swift?raw";
import modelSwift from "../../native/macos/Sources/App/AppModel.swift?raw";
import extSwift from "../../native/macos/Sources/Extension/PacketTunnelProvider.swift?raw";

export type SourceFile = {
  path: string;
  platform: "android" | "macos" | "doc";
  body: string;
};

export const sourceFiles: SourceFile[] = [
  { path: "README.md", platform: "doc", body: readme },
  { path: "android/settings.gradle.kts", platform: "android", body: androidSettings },
  { path: "android/build.gradle.kts", platform: "android", body: androidRoot },
  { path: "android/gradle.properties", platform: "android", body: androidProps },
  { path: "android/app/build.gradle.kts", platform: "android", body: androidApp },
  { path: "android/app/src/main/AndroidManifest.xml", platform: "android", body: manifest },
  { path: "android/.../Protocol.kt", platform: "android", body: protocolKt },
  { path: "android/.../RelayServer.kt", platform: "android", body: relayKt },
  { path: "android/.../CellularBinder.kt", platform: "android", body: cellKt },
  { path: "android/.../TetherService.kt", platform: "android", body: serviceKt },
  { path: "android/.../MainActivity.kt", platform: "android", body: activityKt },
  { path: "android/.../activity_main.xml", platform: "android", body: layoutXml },
  { path: "android/.../strings.xml", platform: "android", body: stringsXml },
  { path: "android/.../themes.xml", platform: "android", body: themesXml },
  { path: "android/.../ic_launcher.xml", platform: "android", body: iconXml },
  { path: "android/.../accessory_filter.xml", platform: "android", body: accessoryXml },
  { path: "android/.../AoaIdentity.kt", platform: "android", body: aoaIdKt },
  { path: "android/.../AccessoryReader.kt", platform: "android", body: accessoryKt },
  { path: "android/.../ic_launcher_foreground.xml", platform: "android", body: iconFg },
  { path: "android/.../ic_launcher_background.xml", platform: "android", body: iconBg },
  { path: "android/.../mipmap/ic_launcher.xml", platform: "android", body: adaptiveIcon },
  { path: "macos/build.sh", platform: "macos", body: buildSh },
  { path: "macos/Info.plist", platform: "macos", body: infoPlist },
  { path: "macos/PacketTunnel.Info.plist", platform: "macos", body: extInfo },
  { path: "macos/Spefi.entitlements", platform: "macos", body: appEnt },
  { path: "macos/PacketTunnel.entitlements", platform: "macos", body: tunEnt },
  { path: "macos/Sources/Shared/Protocol.swift", platform: "macos", body: protocolSwift },
  { path: "macos/Sources/Shared/Checksum.swift", platform: "macos", body: checksumSwift },
  { path: "macos/Sources/Shared/FrameLink.swift", platform: "macos", body: frameSwift },
  { path: "macos/Sources/Shared/NatEngine.swift", platform: "macos", body: natSwift },
  { path: "macos/Sources/Tun/Utun.swift", platform: "macos", body: utunSwift },
  { path: "macos/Sources/Tun/Routes.swift", platform: "macos", body: routesSwift },
  { path: "macos/Sources/Tun/aoa.h", platform: "macos", body: aoaH },
  { path: "macos/Sources/Tun/aoa.c", platform: "macos", body: aoaC },
  { path: "macos/Sources/Tun/AoaLink.swift", platform: "macos", body: aoaSwift },
  { path: "macos/Sources/Tun/main.swift", platform: "macos", body: mainSwift },
  { path: "macos/icon/DrawIcon.swift", platform: "macos", body: drawIcon },
  { path: "macos/Sources/App/SpefiApp.swift", platform: "macos", body: appSwift },
  { path: "macos/Sources/App/MenuContentView.swift", platform: "macos", body: menuSwift },
  { path: "macos/Sources/App/AppModel.swift", platform: "macos", body: modelSwift },
  { path: "macos/Sources/Extension/PacketTunnelProvider.swift", platform: "macos", body: extSwift },
];
