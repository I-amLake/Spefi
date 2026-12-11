import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { playPrimaryPress, playButtonClick } from "@/lib/soundFx";

const OPTIONS = [
  { href: "/downloads/Spefi.dmg", file: "Spefi.dmg", label: "macOS" },
  { href: "/downloads/Spefi.apk", file: "Spefi.apk", label: "Android" },
] as const;

const pop = { type: "spring" as const, stiffness: 640, damping: 13, mass: 0.55 };

export function DownloadMenu() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => {
          playPrimaryPress();
          setOpen((value) => !value);
        }}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-3 text-sm font-semibold text-void sm:gap-2 sm:px-4"
      >
        Download
        <span aria-hidden="true" className="font-mono text-[10px]">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 flex w-max max-w-[calc(100vw-2rem)] flex-col items-stretch gap-1.5">
          {OPTIONS.map((item, index) => (
            <motion.a
              key={item.label}
              role="menuitem"
              href={item.href}
              download={item.file}
              onClick={() => {
                playButtonClick();
                setOpen(false);
              }}
              initial={reduce ? false : { opacity: 0, y: -16, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reduce ? { duration: 0 } : { ...pop, delay: index * 0.05 }}
              className="inline-flex min-h-11 items-center justify-between gap-3 rounded-full border border-white/35 bg-ink/75 px-4 text-xs font-semibold text-void backdrop-blur-md"
            >
              {item.label}
              <span className="font-mono text-[10px] font-medium text-void/70">{item.file}</span>
            </motion.a>
          ))}
          <a
            href="/#setup"
            onClick={() => {
              playButtonClick();
              setOpen(false);
            }}
            className="px-3 pt-1 text-[11px] leading-snug text-copper underline-offset-2 hover:underline"
          >
            First time installing? Read the Mac and Android setup.
          </a>
          <p className="max-w-[18rem] px-3 text-[10px] leading-snug text-steel">
            Self-signed open-source APK (not on Google Play). If Play Protect shows a warning, tap More details, then Install anyway.
          </p>
        </div>
      )}
    </div>
  );
}
