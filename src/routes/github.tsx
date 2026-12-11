import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { EngineeringGuide } from "@/components/spefi/engineering-guide";
import { IntroSplash } from "@/components/spefi/intro-splash";
import { Mark } from "@/components/spefi/mark";
import { DownloadMenu } from "@/components/spefi/download-menu";
import { ThemeToggle } from "@/components/spefi/theme-toggle";
import { VersionArchive } from "@/components/spefi/update-log";
import { initSound, isMuted, setMuted, playButtonClick } from "@/lib/soundFx";

export const Route = createFileRoute("/github")({
  component: GithubPage,
});

const REPO = "https://github.com/I-amLake/Spefi";
const spring = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.8 };

const NOTES = [
  {
    title: "Allow accessories to connect",
    body: "On Apple Silicon, macOS can block a newly attached phone until you allow accessories. Unlock the Mac and accept that prompt before the phone reappears as an accessory.",
  },
  {
    title: "Android File Transfer and ptpcamera",
    body: "Google’s Android File Transfer, or the ptpcamera agent, seizes the phone and the USB open fails. Quit that app and unplug once. The unsandboxed helper needs no USB entitlement.",
  },
  {
    title: "Android notification permission",
    body: "The foreground service must keep its notification. On Android 13+ accept notifications. On Xiaomi, Oppo, Vivo, and Samsung also set unrestricted battery and autostart. The wake lock stays until you tap Stop, even if the cable leaves.",
  },
];

function GithubPage() {
  const [track, setTrack] = useState<"adhoc" | "paid">("adhoc");
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    initSound();
    setMutedState(isMuted());
  }, []);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playButtonClick();
  }

  return (
    <div className="min-h-[100svh] bg-void text-ink">
      <IntroSplash />
      <header className="glass fixed inset-x-0 top-0 z-20 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
          <a href="/" className="flex min-h-11 shrink-0 items-center gap-1.5 font-display text-lg tracking-tight text-ink sm:gap-2">
            <Mark />
            Spefi
          </a>
          <span className="hidden text-dim min-[360px]:inline" aria-hidden="true">/</span>
          <span className="min-w-0 truncate text-xs text-steel min-[360px]:text-sm">GitHub</span>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <DownloadMenu />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6">
        <p className="stamp">Repository</p>
        <h1 className="hero-title display mt-4 max-w-4xl break-words text-ink">
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="hover:text-copper">
            I-amLake/Spefi
          </a>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-steel sm:text-lg">
          The Mac app, the Android app, and this website. MIT license. Clone it, read it, or build both sides from the same tree.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playButtonClick()}
          >
            Open on GitHub
          </a>
          <span className="font-mono text-xs text-dim">github.com/I-amLake/Spefi</span>
        </div>

        <section className="mt-16">
          <p className="stamp">Clone</p>
          <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Same tree for both apps.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
            MIT license. The Mac helper, the Android relay, and this site live in one repository. The sections below are the behavior of that tree, not a summary of it.
          </p>
          <CopyBlock text={"git clone https://github.com/I-amLake/Spefi.git"} />
        </section>

        <EngineeringGuide />
        <VersionArchive />

        <section className="mt-16">
          <p className="stamp">Build</p>
          <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Two signatures. One cable.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
            A free Apple ID can ship the menu-bar app tonight. A paid team is only for the sandboxed packet-tunnel extension, which is source-only and not the default build.
          </p>
          <div className="mt-5 flex max-w-full flex-wrap rounded-full border p-1" style={{ borderColor: "var(--border-default)" }}>
            <TrackButton active={track === "adhoc"} onClick={() => setTrack("adhoc")}>Free ad-hoc</TrackButton>
            <TrackButton active={track === "paid"} onClick={() => setTrack("paid")}>Paid team</TrackButton>
          </div>
          {track === "adhoc" ? <Adhoc /> : <Paid />}
        </section>

        <section className="mt-16">
          <p className="stamp">Before the first plug</p>
          <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">Three things that block the cable.</h2>
          <div className="mt-6 grid gap-3 lg:grid-cols-3">
            {NOTES.map((note) => (
              <article key={note.title} className="rounded-card border bg-panel p-5" style={{ borderColor: "var(--border-subtle)" }}>
                <h3 className="text-sm text-ink">{note.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-steel">{note.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="px-4 pb-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t py-6" style={{ borderColor: "var(--border-subtle)" }}>
          <a href="/" className="text-sm text-steel" onClick={() => playButtonClick()}>← Spefi</a>
          <button
            type="button"
            onClick={toggleMute}
            className="text-sm text-dim hover:text-steel"
            aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          >
            {muted ? "Sound off" : "Sound on"}
          </button>
          <p className="text-sm text-dim">
            © 2026{" "}
            <a href="https://github.com/I-amLake" target="_blank" rel="noopener noreferrer" className="text-steel">
              I-amLake
            </a>
            . All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function TrackButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={() => { playButtonClick(); onClick(); }} className={`relative min-h-11 rounded-full px-4 text-sm ${active ? "text-void" : "text-steel"}`}>
      {active && <motion.span layoutId="gh-track" className="absolute inset-0 rounded-full bg-ink" transition={spring} />}
      <span className="relative">{children}</span>
    </button>
  );
}

function Adhoc() {
  return (
    <ol className="mt-6 flex max-w-2xl list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel">
      <li>Open the android folder in Android Studio, install SDK 35, and run the app. Leave Developer Options off.</li>
      <li>Tap Start Tether. The first plug shows the USB accessory prompt. Accept it. Keep the notification visible.</li>
      <li>
        On the Mac, from the macos folder:
        <CopyBlock text={"chmod +x build.sh\n./build.sh"} />
        build.sh compiles aoa.c, links IOKit into spefi-tun, and writes AppIcon.icns.
      </li>
      <li>Right-click Spefi.app and choose Open the first time. The icon lives in the menu bar, not the Dock.</li>
      <li>Press Connect USB Tether. The password is only for utun. Wi-Fi can stay off.</li>
    </ol>
  );
}

function Paid() {
  return (
    <ol className="mt-6 flex max-w-2xl list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel">
      <li>A free Apple ID cannot grant packet-tunnel-provider. Do not ad-hoc sign that entitlement.</li>
      <li>Add an app extension whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.</li>
      <li>Embed the appex with a development profile that includes Network Extensions. The extension still uses the adb socket, because it is sandboxed and is not the default build.</li>
      <li>The menu bar app plus the root helper remains the path that works tonight.</li>
    </ol>
  );
}

function CopyBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="code-scroll mt-4 flex min-w-0 items-start justify-between gap-3 rounded-inner border bg-well px-3 py-3 font-mono text-[12px] leading-relaxed text-ink sm:text-xs" style={{ borderColor: "var(--border-subtle)" }}>
      <pre className="min-w-0 whitespace-pre-wrap break-all">{text}</pre>
      <button
        type="button"
        className="shrink-0 text-sapphire"
        onClick={() => {
          playButtonClick();
          void navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1000);
          });
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
