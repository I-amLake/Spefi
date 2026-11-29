import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { sourceFiles, type SourceFile } from "@/lib/spefi-files";
import { highlight } from "./highlight";

const spring = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.8 };

const GROUPS: { id: string; label: string; test: (file: SourceFile) => boolean }[] = [
  { id: "tun", label: "macOS · spefi-tun", test: (file) => file.path.includes("/Tun/") || file.path.endsWith("build.sh") },
  { id: "swift", label: "macOS · Swift", test: (file) => file.path.endsWith(".swift") && !file.path.includes("/Tun/") },
  { id: "kt", label: "Android · Kotlin", test: (file) => file.path.endsWith(".kt") },
  { id: "xml", label: "Android · XML", test: (file) => file.platform === "android" && !file.path.endsWith(".kt") },
  { id: "doc", label: "Notes", test: (file) => file.platform === "doc" || file.path.endsWith(".plist") || file.path.endsWith(".entitlements") },
];

export function SourceStudio() {
  const [group, setGroup] = useState(GROUPS[0].id);
  const files = useMemo(() => {
    const spec = GROUPS.find((item) => item.id === group) ?? GROUPS[0];
    return sourceFiles.filter(spec.test);
  }, [group]);
  const [selected, setSelected] = useState(files[0]?.path ?? "");
  const active = files.find((file) => file.path === selected) ?? files[0];
  const [copied, setCopied] = useState(false);
  const [track, setTrack] = useState<"adhoc" | "paid">("adhoc");
  const [openGotcha, setOpenGotcha] = useState<string | null>("accessories");

  useEffect(() => {
    if (!files.some((file) => file.path === selected) && files[0]) setSelected(files[0].path);
  }, [files, selected]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "c" || event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const node = document.getElementById("source");
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.75 || rect.bottom < 0) return;
      event.preventDefault();
      void copy();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function copy() {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  const html = useMemo(() => highlight(active?.body ?? ""), [active]);

  return (
    <section id="source" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="stamp">Source</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-4xl text-ink sm:text-5xl">The instruments, open.</h2>
          <a href="/spefi-native.zip" download className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-void">
            Download zip
          </a>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setGroup(item.id)}
              className="relative min-h-11 px-3 font-mono text-xs"
            >
              {group === item.id && <motion.span layoutId="file-group" className="absolute inset-0 rounded-inner bg-well" transition={spring} />}
              <span className={`relative ${group === item.id ? "text-ink" : "text-dim"}`}>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]">
          <ul className="max-h-80 overflow-auto rounded-card border bg-panel lg:max-h-[32rem]" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
            {files.map((file) => (
              <li key={file.path}>
                <button
                  type="button"
                  onClick={() => setSelected(file.path)}
                  className={`w-full px-3 py-2 text-left font-mono text-[11px] ${active?.path === file.path ? "bg-well text-copper" : "text-steel"}`}
                >
                  {file.path.split("/").slice(-2).join("/")}
                </button>
              </li>
            ))}
          </ul>
          <div className="min-w-0 overflow-hidden rounded-card border bg-panel" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
            <div className="flex items-center justify-between gap-3 border-b px-3 py-2" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
              <h3 className="truncate font-mono text-xs text-ink">{active?.path}</h3>
              <button type="button" onClick={() => void copy()} className="inline-flex min-h-11 items-center gap-2 rounded-inner bg-ink px-3 text-sm font-semibold text-void">
                <kbd className="rounded bg-void px-1.5 py-0.5 font-mono text-[10px] text-steel">C</kbd>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre
              className="max-h-[32rem] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-steel"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>

        <div id="build" className="scroll-mt-24 mt-16">
          <p className="stamp">Build guide</p>
          <h2 className="display mt-3 text-4xl text-ink">Two signatures. One cable.</h2>
          <div className="mt-5 inline-flex rounded-full border p-1" style={{ borderColor: "rgba(240,244,250,0.14)" }}>
            <TrackButton active={track === "adhoc"} onClick={() => setTrack("adhoc")}>Free ad-hoc</TrackButton>
            <TrackButton active={track === "paid"} onClick={() => setTrack("paid")}>Paid team</TrackButton>
          </div>
          {track === "adhoc" ? <Adhoc /> : <Paid />}
          <div className="mt-6 flex flex-col gap-2">
            <Gotcha
              id="accessories"
              title="Allow accessories to connect"
              open={openGotcha === "accessories"}
              onToggle={() => setOpenGotcha((value) => (value === "accessories" ? null : "accessories"))}
              body="On Apple Silicon, macOS can block a newly attached phone until you allow accessories. Unlock the Mac and accept that prompt before expecting the AOA re-enumeration."
            />
            <Gotcha
              id="aft"
              title="Android File Transfer and ptpcamera"
              open={openGotcha === "aft"}
              onToggle={() => setOpenGotcha((value) => (value === "aft" ? null : "aft"))}
              body="Google’s Android File Transfer, or the ptpcamera agent, seizes the phone. USBDeviceOpen then fails. Quit that app and unplug once. The unsandboxed helper needs no USB entitlement."
            />
            <Gotcha
              id="notify"
              title="Android notification permission"
              open={openGotcha === "notify"}
              onToggle={() => setOpenGotcha((value) => (value === "notify" ? null : "notify"))}
              body="The specialUse foreground service must keep its notification. On Android 13+ accept notifications. On Xiaomi, Oppo, Vivo, and Samsung also set unrestricted battery and autostart. The wake lock stays until you tap Stop, even if the cable leaves."
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className={`relative min-h-11 rounded-full px-4 text-sm ${active ? "text-void" : "text-steel"}`}>
      {active && <motion.span layoutId="build-track" className="absolute inset-0 rounded-full bg-ink" transition={spring} />}
      <span className="relative">{children}</span>
    </button>
  );
}

function Adhoc() {
  return (
    <ol className="mt-6 flex list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel">
      <li>Open the android folder in Android Studio, install SDK 35, and run the app. Leave Developer Options off.</li>
      <li>Tap Start Tether. The first plug shows the USB accessory prompt. Accept it. Keep the notification visible.</li>
      <li>
        On the Mac, from the macos folder:
        <Block text={"chmod +x build.sh\n./build.sh"} />
        build.sh compiles aoa.c, links IOKit into spefi-tun, and writes AppIcon.icns.
      </li>
      <li>Right-click Spefi.app and choose Open the first time. The icon lives in the menu bar, not the Dock.</li>
      <li>Press Connect USB Tether. The password is only for utun. Wi-Fi can stay off.</li>
    </ol>
  );
}

function Paid() {
  return (
    <ol className="mt-6 flex list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel">
      <li>A free Apple ID cannot grant packet-tunnel-provider. Do not ad-hoc sign that entitlement.</li>
      <li>Add an app extension whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.</li>
      <li>Embed the appex with a development profile that includes Network Extensions. The extension still uses the adb socket, because it is sandboxed and is not the default build.</li>
      <li>The menu bar app plus the root helper remains the path that works tonight.</li>
    </ol>
  );
}

function Block({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-2 flex items-start justify-between gap-3 rounded-inner bg-void px-3 py-2 font-mono text-xs text-ink">
      <pre>{text}</pre>
      <button
        type="button"
        className="shrink-0 text-sapphire"
        onClick={() => {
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

function Gotcha({
  id,
  title,
  body,
  open,
  onToggle,
}: {
  id: string;
  title: string;
  body: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-card border bg-panel" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex min-h-11 w-full items-center justify-between px-4 text-left text-sm text-ink">
        {title}
        <span className="font-mono text-xs text-dim">{open ? "−" : "+"}</span>
      </button>
      <motion.div
        id={id}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={spring}
        className="overflow-hidden"
      >
        <p className="px-4 pb-4 text-sm leading-relaxed text-steel">{body}</p>
      </motion.div>
    </div>
  );
}
