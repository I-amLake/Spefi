export const THEME_KEY = "spefi-theme";

export type ThemeName = "dark" | "light";

export const THEME_BOOT =
  `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light")t="dark";var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t;}catch(e){}})();`;

export type Palette = {
  light: boolean;
  void: string;
  panel: string;
  well: string;
  ink: string;
  steel: string;
  dim: string;
  copper: string;
  copperCore: string;
  sapphire: string;
  sapphireCore: string;
  line: string;
  drop: string;
};

let cached: Palette | null = null;

function readName(style: CSSStyleDeclaration, name: string, fallback: string) {
  return style.getPropertyValue(name).trim() || fallback;
}

export function themeVars(): Palette {
  if (cached) return cached;
  const style = getComputedStyle(document.documentElement);
  cached = {
    light: document.documentElement.dataset.theme === "light",
    void: readName(style, "--bg-void", "#06080d"),
    panel: readName(style, "--bg-surface-1", "#0c1017"),
    well: readName(style, "--bg-surface-2", "#131924"),
    ink: readName(style, "--text-primary", "#f4f6fa"),
    steel: readName(style, "--text-secondary", "#96a0b3"),
    dim: readName(style, "--text-muted", "#5b6475"),
    copper: readName(style, "--copper", "#f59e0b"),
    copperCore: readName(style, "--copper-core", "#fbbf24"),
    sapphire: readName(style, "--sapphire", "#38bdf8"),
    sapphireCore: readName(style, "--sapphire-core", "#7dd3fc"),
    line: readName(style, "--border-default", "rgba(240,244,250,0.14)"),
    drop: readName(style, "--drop", "#ef4444"),
  };
  return cached;
}

export function readStoredTheme(): ThemeName {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  root.style.colorScheme = theme;
  cached = null;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* private mode */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#F2EFE9" : "#06080D");
  window.dispatchEvent(new Event("spefi-theme"));
}
