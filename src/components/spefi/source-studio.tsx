import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { sourceFiles, type SourceFile } from "@/lib/spefi-files";
import { playButtonClick, playSelectItem } from "@/lib/soundFx";

const spring = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.8 };

const GROUPS: { id: string; label: string; blurb: string; test: (file: SourceFile) => boolean }[] = [
  {
    id: "tun",
    label: "macOS · spefi-tun",
    blurb: "The quiet helper on the Mac. It holds the cable and the internet path. You only click the menu-bar icon.",
    test: (file) => file.path.includes("/Tun/") || file.path.endsWith("build.sh"),
  },
  {
    id: "swift",
    label: "macOS · Swift",
    blurb: "The menu-bar app. This is the part you see, and the spare system extension that a normal build does not use.",
    test: (file) => file.path.endsWith(".swift") && !file.path.includes("/Tun/"),
  },
  {
    id: "kt",
    label: "Android · Kotlin",
    blurb: "The phone app. One start button, then it stays awake and shares the mobile connection.",
    test: (file) => file.path.endsWith(".kt"),
  },
  {
    id: "xml",
    label: "Android · XML",
    blurb: "The phone’s screen, words, icon, and the note that tells Android this cable belongs to Spefi.",
    test: (file) => file.platform === "android" && !file.path.endsWith(".kt"),
  },
  {
    id: "doc",
    label: "Notes",
    blurb: "The short readme, plus the paperwork macOS reads when the app opens.",
    test: (file) => file.platform === "doc" || file.path.endsWith(".plist") || file.path.endsWith(".entitlements"),
  },
];

const NOTES: Record<string, string> = {
  "README.md": "A short introduction: what Spefi is, and the order to open the two apps.",
  "android/settings.gradle.kts": "Tells Android Studio which folders belong to the phone project.",
  "android/build.gradle.kts": "Shared build settings for that project.",
  "android/gradle.properties": "A few switches the build reads before it starts.",
  "android/app/build.gradle.kts": "The phone app’s name, and the Android versions it runs on.",
  "android/app/src/main/AndroidManifest.xml": "What the phone app is allowed to do: stay awake, use the network, and open when the cable is plugged in.",
  "android/.../Protocol.kt": "The shared language both sides use, so a message from the Mac still makes sense on the phone.",
  "android/.../RelayServer.kt": "The phone’s switchboard. It takes each request from the Mac and opens a real connection on mobile data.",
  "android/.../CellularBinder.kt": "Keeps that connection on the mobile network, even if the phone’s Wi-Fi is on.",
  "android/.../TetherService.kt": "Stays running in the background with a notification, so the phone does not fall asleep mid-transfer.",
  "android/.../MainActivity.kt": "The screen on the phone, with start and stop.",
  "android/.../activity_main.xml": "How that screen is laid out.",
  "android/.../strings.xml": "The words on the phone screen.",
  "android/.../themes.xml": "The phone screen’s colors and type.",
  "android/.../ic_launcher.xml": "The phone’s app icon.",
  "android/.../accessory_filter.xml": "How the phone recognizes the cable as Spefi and offers to open the app.",
  "android/.../AoaIdentity.kt": "The name the phone expects the Mac to use when it introduces itself.",
  "android/.../AccessoryReader.kt": "Reads the cable in large pieces so no part of a message is dropped.",
  "android/.../ic_launcher_foreground.xml": "The front of the phone icon.",
  "android/.../ic_launcher_background.xml": "The back of the phone icon.",
  "android/.../mipmap/ic_launcher.xml": "The adaptive icon Android shows on the home screen.",
  "macos/build.sh": "Builds the Mac app with one command. No paid developer account.",
  "macos/Info.plist": "The Mac app’s name, and the fact that it lives in the menu bar.",
  "macos/PacketTunnel.Info.plist": "Paperwork for a spare system extension. The normal app does not use it.",
  "macos/Spefi.entitlements": "What the normal Mac app is allowed to do. The cable needs nothing extra.",
  "macos/PacketTunnel.entitlements": "A permission only a paid Apple account can grant. Left unused.",
  "macos/Sources/Shared/Protocol.swift": "The Mac’s copy of the same message language the phone speaks.",
  "macos/Sources/Shared/Checksum.swift": "Checks that each network packet is intact.",
  "macos/Sources/Shared/FrameLink.swift": "A backup cable path, only if you turn the debug option on.",
  "macos/Sources/Shared/NatEngine.swift": "Lets Mac apps think they are online, while the phone makes the real connections.",
  "macos/Sources/Tun/Utun.swift": "Opens a stand-in network port so the Mac’s Wi-Fi can stay off.",
  "macos/Sources/Tun/Routes.swift": "Points the Mac’s internet at that port, and puts the old path back when you unplug.",
  "macos/Sources/Tun/aoa.h": "The introduction the Mac sends down the cable, and the commands that start it.",
  "macos/Sources/Tun/aoa.c": "Speaks USB to the phone and asks it to switch into tether mode.",
  "macos/Sources/Tun/AoaLink.swift": "The Mac’s side of the cable once the phone has switched.",
  "macos/Sources/Tun/main.swift": "Starts the link, watches it, and drops everything the moment the cable leaves.",
  "macos/icon/DrawIcon.swift": "Draws the icon in the menu bar.",
  "macos/Sources/App/SpefiApp.swift": "The Mac app itself.",
  "macos/Sources/App/MenuContentView.swift": "The panel that opens when you click the menu-bar icon.",
  "macos/Sources/App/AppModel.swift": "Remembers if you are connected, and asks for your Mac password only the first time.",
  "macos/Sources/Extension/PacketTunnelProvider.swift": "An unused alternate path. It needs a paid Apple developer account.",
};

export function SourceStudio() {
  const [group, setGroup] = useState(GROUPS[0].id);
  const spec = GROUPS.find((item) => item.id === group) ?? GROUPS[0];
  const files = useMemo(() => sourceFiles.filter(spec.test), [spec]);
  const [selected, setSelected] = useState(files[0]?.path ?? "");
  const active = files.find((file) => file.path === selected) ?? files[0];

  useEffect(() => {
    if (!files.some((file) => file.path === selected) && files[0]) setSelected(files[0].path);
  }, [files, selected]);

  return (
    <section id="source" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="stamp">Source</p>
        <h2 className="display mt-3 text-4xl text-ink sm:text-5xl">Read the code, one file at a time.</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-steel sm:text-base">
          Plain notes for each file. The wire format, routing table, and full version history live on the GitHub page.
        </p>
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playButtonClick();
                setGroup(item.id);
              }}
              className="relative min-h-11 shrink-0 px-3 font-mono text-xs"
            >
              {group === item.id && <motion.span layoutId="file-group" className="absolute inset-0 rounded-inner bg-well" transition={spring} />}
              <span className={`relative ${group === item.id ? "text-ink" : "text-dim"}`}>{item.label}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-steel">{spec.blurb}</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]">
          <ul className="max-h-80 overflow-auto rounded-card border bg-panel lg:max-h-[28rem]" style={{ borderColor: "var(--border-subtle)" }}>
            {files.map((file) => (
              <li key={file.path}>
                <button
                  type="button"
                  onClick={() => {
                    playSelectItem();
                    setSelected(file.path);
                  }}
                  className={`w-full min-w-0 break-all px-3 py-2 text-left font-mono text-[11px] ${active?.path === file.path ? "bg-well text-copper" : "text-steel"}`}
                >
                  {file.path.split("/").slice(-2).join("/")}
                </button>
              </li>
            ))}
          </ul>
          <div className="rounded-card border bg-panel p-5 sm:p-6" style={{ borderColor: "var(--border-subtle)" }}>
            <h3 className="font-mono text-xs text-ink">{active ? active.path.split("/").slice(-2).join("/") : ""}</h3>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-steel">
              {active ? NOTES[active.path] ?? "One piece of the two apps." : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
