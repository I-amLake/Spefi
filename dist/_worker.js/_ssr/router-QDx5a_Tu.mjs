import { r as __toESM } from "../_runtime.mjs";
import { r as performance_default } from "../_libs/framer-motion+[...].mjs";
import { K as require_react, _ as createFileRoute, b as require_jsx_runtime, d as Scripts, f as HeadContent, g as lazyRouteComponent, h as Outlet, m as createRouter, v as createRootRoute, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as TriangleAlert } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-QDx5a_Tu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var THEME_KEY = "spefi-theme";
var THEME_BOOT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light")t="dark";var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t;}catch(e){}})();`;
var cached = null;
function readName(style, name, fallback) {
	return style.getPropertyValue(name).trim() || fallback;
}
function themeVars() {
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
		drop: readName(style, "--drop", "#ef4444")
	};
	return cached;
}
function readStoredTheme() {
	try {
		return localStorage.getItem("spefi-theme") === "light" ? "light" : "dark";
	} catch {
		return "dark";
	}
}
function applyTheme(theme) {
	const root = document.documentElement;
	if (root.dataset.theme !== theme) root.dataset.theme = theme;
	root.style.colorScheme = theme;
	cached = null;
	try {
		localStorage.setItem(THEME_KEY, theme);
	} catch {}
	const meta = document.querySelector("meta[name=\"theme-color\"]");
	if (meta) meta.setAttribute("content", theme === "light" ? "#F2EFE9" : "#06080D");
	window.dispatchEvent(new Event("spefi-theme"));
}
var KNOB = 24;
var PAD = 3;
var TRAVEL = 30;
var MOON = [
	[2, 0],
	[3, 0],
	[1, 1],
	[2, 1],
	[3, 1],
	[0, 2],
	[1, 2],
	[2, 2],
	[0, 3],
	[1, 3],
	[2, 3],
	[0, 4],
	[1, 4],
	[2, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[2, 6],
	[3, 6]
];
var SUN = [
	[2, 0],
	[4, 0],
	[3, 1],
	[0, 2],
	[2, 2],
	[3, 2],
	[4, 2],
	[6, 2],
	[1, 3],
	[2, 3],
	[3, 3],
	[4, 3],
	[5, 3],
	[0, 4],
	[2, 4],
	[3, 4],
	[4, 4],
	[6, 4],
	[3, 5],
	[2, 6],
	[4, 6]
];
function buildDots() {
	const pairs = [];
	MOON.forEach((a, i) => {
		SUN.forEach((b, j) => {
			pairs.push({
				i,
				j,
				d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
			});
		});
	});
	pairs.sort((p, q) => p.d - q.d);
	const usedA = /* @__PURE__ */ new Set();
	const usedB = /* @__PURE__ */ new Set();
	const dots = [];
	for (const pair of pairs) {
		if (usedA.has(pair.i) || usedB.has(pair.j)) continue;
		usedA.add(pair.i);
		usedB.add(pair.j);
		const a = MOON[pair.i];
		dots.push({
			a,
			b: SUN[pair.j],
			fade: "stay",
			stagger: (a[0] + a[1]) / 14
		});
	}
	MOON.forEach((a, i) => {
		if (!usedA.has(i)) dots.push({
			a,
			b: a,
			fade: "out",
			stagger: (a[0] + a[1]) / 14
		});
	});
	SUN.forEach((b, j) => {
		if (!usedB.has(j)) dots.push({
			a: b,
			b,
			fade: "in",
			stagger: (b[0] + b[1]) / 14
		});
	});
	return dots;
}
var DOTS = buildDots();
function smooth(value) {
	const t = Math.min(1, Math.max(0, value));
	return t * t * (3 - 2 * t);
}
function mix(from, to, t) {
	return Math.round(from + (to - from) * t);
}
function drawPixels(ctx, progress) {
	ctx.clearRect(0, 0, 24, 24);
	const cell = 2;
	const origin = 2;
	for (const dot of DOTS) {
		const local = smooth((progress - dot.stagger * .22) / .78);
		const x = dot.a[0] + (dot.b[0] - dot.a[0]) * local;
		const y = dot.a[1] + (dot.b[1] - dot.a[1]) * local;
		let alpha = 1;
		if (dot.fade === "out") alpha = 1 - local;
		if (dot.fade === "in") alpha = local;
		if (alpha <= .02) continue;
		ctx.fillStyle = `rgba(${mix(197, 200, local)} ${mix(214, 118, local)} ${mix(228, 10, local)} / ${alpha})`;
		ctx.fillRect(origin + x * 3, origin + y * 3, cell, cell);
	}
}
function ThemeBoot() {
	(0, import_react.useLayoutEffect)(() => {
		applyTheme(readStoredTheme());
	}, []);
	return null;
}
function ThemeToggle() {
	const reduce = (0, import_react.useRef)(false);
	const trackRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const orbitRef = (0, import_react.useRef)(null);
	const tRef = (0, import_react.useRef)(0);
	const drag = (0, import_react.useRef)(false);
	const moved = (0, import_react.useRef)(false);
	const fromPointer = (0, import_react.useRef)(false);
	const hoverShift = (0, import_react.useRef)(0);
	const springRaf = (0, import_react.useRef)(0);
	const [t, setT] = (0, import_react.useState)(0);
	(0, import_react.useLayoutEffect)(() => {
		reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const stored = readStoredTheme();
		applyTheme(stored);
		const next = stored === "light" ? 1 : 0;
		tRef.current = next;
		setT(next);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const context = canvas.getContext("2d");
		if (!context) return;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = 24 * dpr;
		canvas.height = 24 * dpr;
		context.setTransform(dpr, 0, 0, dpr, 0, 0);
		drawPixels(context, t);
	}, [t]);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		const started = performance_default.now();
		const loop = (now) => {
			const drift = reduce.current ? 0 : (now - started) / 8e3 * 360;
			const angle = tRef.current * 280 + drift + hoverShift.current;
			if (orbitRef.current) orbitRef.current.style.transform = `rotate(${angle}deg)`;
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, []);
	function publish(value) {
		const next = Math.min(1.12, Math.max(-.12, value));
		tRef.current = next;
		setT(next);
		const theme = next >= .5 ? "light" : "dark";
		if (document.documentElement.dataset.theme !== theme) applyTheme(theme);
	}
	function stopSpring() {
		if (springRaf.current) cancelAnimationFrame(springRaf.current);
		springRaf.current = 0;
	}
	function springTo(dest) {
		stopSpring();
		if (reduce.current) {
			publish(dest);
			tRef.current = dest;
			setT(dest);
			applyTheme(dest >= .5 ? "light" : "dark");
			return;
		}
		let x = tRef.current;
		let velocity = 0;
		const step = () => {
			velocity += (dest - x) * .2;
			velocity *= .7;
			x += velocity;
			if (Math.abs(dest - x) < .004 && Math.abs(velocity) < .004) {
				tRef.current = dest;
				setT(dest);
				applyTheme(dest >= .5 ? "light" : "dark");
				return;
			}
			publish(x);
			springRaf.current = requestAnimationFrame(step);
		};
		springRaf.current = requestAnimationFrame(step);
	}
	function tFromPointer(event) {
		const rect = trackRef.current?.getBoundingClientRect();
		if (!rect) return tRef.current;
		const travel = rect.width - KNOB - 6;
		const x = event.clientX - rect.left - PAD - KNOB / 2;
		return Math.min(1, Math.max(0, x / Math.max(1, travel)));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		ref: trackRef,
		type: "button",
		role: "switch",
		"aria-checked": t >= .5,
		"aria-label": "Toggle color theme",
		className: "glass-toggle",
		onPointerDown: (event) => {
			stopSpring();
			drag.current = true;
			moved.current = false;
			event.currentTarget.setPointerCapture(event.pointerId);
		},
		onPointerMove: (event) => {
			const rect = trackRef.current?.getBoundingClientRect();
			if (rect) hoverShift.current = ((event.clientX - rect.left) / rect.width - .5) * 36;
			if (!drag.current) return;
			const next = tFromPointer(event);
			if (Math.abs(next - tRef.current) > .02) moved.current = true;
			publish(next);
		},
		onPointerUp: () => {
			if (!drag.current) return;
			drag.current = false;
			fromPointer.current = true;
			springTo(!moved.current ? tRef.current >= .5 ? 0 : 1 : tRef.current >= .5 ? 1 : 0);
		},
		onPointerCancel: () => {
			drag.current = false;
			springTo(tRef.current >= .5 ? 1 : 0);
		},
		onClick: () => {
			if (fromPointer.current) {
				fromPointer.current = false;
				return;
			}
			springTo(tRef.current >= .5 ? 0 : 1);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "glass-knob",
			style: { transform: `translateX(${Math.min(31.5, Math.max(-1, t * TRAVEL))}px)` },
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				ref: orbitRef,
				className: "glass-orbit",
				style: { ["--sheen"]: t >= .5 ? "rgba(232,163,48,0.95)" : "rgba(125,211,252,0.95)" }
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				width: 24,
				height: 24,
				"aria-hidden": "true"
			})]
		})
	});
}
var styles_default = "/assets/styles-BUCZ4chI.css";
var APP_NAME = "Spefi";
var Route$2 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#06080D"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg?v=3"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap"
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/icon-180.png?v=3"
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "512x512",
				href: "/icon-512.png?v=3"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: THEME_BOOT } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeBoot, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter$1 = () => import("./routes-Bo0beNcW.mjs");
var Route$1 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./github-CpXBrZ3V.mjs");
var Route = createFileRoute("/github")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$1.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$2
	}),
	GithubRoute: Route.update({
		id: "/github",
		path: "/github",
		getParentRoute: () => Route$2
	})
};
var routeTree = Route$2._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { ThemeToggle as n, themeVars as r, router_exports as t };
