import { useEffect, useRef, useState } from "react";

const OPTIONS = [
  { href: "/downloads/Spefi.dmg", file: "Spefi.dmg", label: "macOS" },
  { href: "/downloads/Spefi.apk", file: "Spefi.apk", label: "Android" },
] as const;

export function DownloadMenu() {
  const [open, setOpen] = useState(false);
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
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-void"
      >
        Download
        <span aria-hidden="true" className="font-mono text-[10px]">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 flex w-36 flex-col gap-2">
          {OPTIONS.map((item) => (
            <a
              key={item.label}
              role="menuitem"
              href={item.href}
              download={item.file}
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-void"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
