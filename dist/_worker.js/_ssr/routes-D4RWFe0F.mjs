import { r as __toESM } from "../_runtime.mjs";
import { n as performance_default } from "../_libs/framer-motion+[...].mjs";
import { G as require_react, K as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Mark } from "./mark-D_Q6FQ1G.mjs";
import { t as motion } from "../_libs/motion.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D4RWFe0F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var started = false;
var stop = null;
async function ensureSmooth() {
	if (started) return stop;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
	started = true;
	const [{ default: Lenis }, gsapMod, stMod] = await Promise.all([
		import("../_libs/lenis.mjs").then((n) => n.t),
		import("../_libs/gsap.mjs").then((n) => n.t),
		import("../_libs/gsap.mjs").then((n) => n.n)
	]);
	const gsap = gsapMod.default;
	const { ScrollTrigger } = stMod;
	gsap.registerPlugin(ScrollTrigger);
	const lenis = new Lenis({
		lerp: .1,
		anchors: true,
		autoRaf: false
	});
	lenis.on("scroll", ScrollTrigger.update);
	const tick = (time) => {
		lenis.raf(time * 1e3);
	};
	gsap.ticker.add(tick);
	gsap.ticker.lagSmoothing(0);
	stop = () => {
		gsap.ticker.remove(tick);
		lenis.destroy();
		started = false;
		stop = null;
	};
	return stop;
}
function prefersReducedMotion() {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var BEATS = [
	{
		title: "Wi-Fi off. Still online.",
		body: "macOS opens a utun interface, then installs two IPv4 /1 routes and a global DNS override to 1.1.1.1 and 8.8.8.8. The Wi-Fi service is never configured, so a dead radio cannot drop the path."
	},
	{
		title: "Zero Developer Mode.",
		body: "The Mac sends AOA requests 51, 52, and 53, drops that USB handle, and waits for the phone to return as 18d1:2d00 or 18d1:2d01. Only bulk interface 0 is claimed."
	},
	{
		title: "32 KB bulk. Zero drops.",
		body: "AccessoryReader reads 32 KB at a time and parses frames in memory. A 4-byte read would discard the rest of the USB packet. The phone holds a specialUse foreground service, a partial wake lock, and sockets bound to TRANSPORT_CELLULAR."
	}
];
var METRICS = [
	{
		value: "300+ Mbps",
		note: "Sustained 5G USB-C ceiling. Window scale 7, about an 8 MB local TCP window."
	},
	{
		value: "32 KB",
		note: "Single-shot AOA bulk read buffer, parsed in memory."
	},
	{
		value: "0",
		note: "Wi-Fi networks or Developer Options required."
	},
	{
		value: "18d1:2d00",
		note: "Direct IOKit interface 0 bulk pipe. --adb stays a debug fallback."
	}
];
function ConduitChapter() {
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const [band, setBand] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		if (!canvas || !stage) return;
		let handle = null;
		let dead = false;
		let trigger = null;
		const reduced = prefersReducedMotion();
		(async () => {
			await ensureSmooth();
			const mod = await import("./conduit-engine-Cca2916_.mjs");
			if (dead) return;
			handle = mod.mountConduit(canvas, reduced);
			if (reduced) return;
			const gsapMod = await import("../_libs/gsap.mjs").then((n) => n.t);
			const ScrollTrigger = (await import("../_libs/gsap.mjs").then((n) => n.n)).ScrollTrigger;
			gsapMod.default.registerPlugin(ScrollTrigger);
			trigger = ScrollTrigger.create({
				trigger: stage,
				start: "top top",
				end: "+=280%",
				pin: true,
				scrub: .8,
				invalidateOnRefresh: true,
				onUpdate: (self) => {
					handle?.setProgress(self.progress);
					const next = self.progress < .25 ? 0 : self.progress < .5 ? 1 : self.progress < .75 ? 2 : 3;
					setBand((current) => current === next ? current : next);
				}
			});
			ScrollTrigger.refresh();
		})();
		return () => {
			dead = true;
			trigger?.kill();
			handle?.destroy();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "path",
		className: "scroll-mt-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: stageRef,
			className: "conduit-stage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "absolute inset-0"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute inset-0",
					style: { background: "linear-gradient(90deg, rgba(6,8,13,0.82) 0%, rgba(6,8,13,0.28) 42%, rgba(6,8,13,0) 68%)" }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative flex h-full items-center px-5 sm:px-10 lg:px-16",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative h-[24rem] w-full max-w-xl sm:h-[28rem]",
						children: [BEATS.map((beat, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: `absolute inset-0 ${band === index ? "beat on" : "beat"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Schematic, { on: band === index }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "display mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl",
									children: beat.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 max-w-lg text-sm leading-relaxed text-steel sm:text-base",
									children: beat.body
								})
							]
						}, beat.title)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `absolute inset-0 grid grid-cols-2 content-center gap-3 ${band === 3 ? "beat on" : "beat"}`,
							children: METRICS.map((metric) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "glass pointer-events-auto rounded-card border p-3 sm:p-4",
								style: { borderColor: "rgba(240,244,250,0.12)" },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "tabular font-mono text-lg text-ink sm:text-2xl",
									children: metric.value
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs leading-relaxed text-steel sm:text-sm",
									children: metric.note
								})]
							}, metric.value))
						})]
					})
				})
			]
		})
	});
}
function Schematic({ on }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: on ? "schematic on h-10 w-28" : "schematic h-10 w-28",
		viewBox: "0 0 120 36",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M2 18 H118",
			fill: "none",
			stroke: "#F59E0B",
			strokeWidth: "1.5"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M2 26 H80",
			fill: "none",
			stroke: "#38BDF8",
			strokeWidth: "1.5"
		})]
	});
}
var OPTIONS = [{
	href: "/downloads/Spefi.dmg",
	file: "Spefi.dmg",
	label: "macOS"
}, {
	href: "/downloads/Spefi.apk",
	file: "Spefi.apk",
	label: "Android"
}];
function DownloadMenu() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const rootRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		function onPointer(event) {
			if (!rootRef.current?.contains(event.target)) setOpen(false);
		}
		function onKey(event) {
			if (event.key === "Escape") setOpen(false);
		}
		document.addEventListener("pointerdown", onPointer);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("pointerdown", onPointer);
			document.removeEventListener("keydown", onKey);
		};
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: rootRef,
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			"aria-expanded": open,
			"aria-haspopup": "menu",
			onClick: () => setOpen((value) => !value),
			className: "inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-void",
			children: ["Download", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "font-mono text-[10px]",
				children: open ? "−" : "+"
			})]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "menu",
			className: "absolute right-0 z-30 mt-2 flex w-36 flex-col gap-2",
			children: OPTIONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				role: "menuitem",
				href: item.href,
				download: item.file,
				onClick: () => setOpen(false),
				className: "inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-void",
				children: item.label
			}, item.label))
		})]
	});
}
var STAGES = [
	{
		kicker: "01",
		label: "PLUG IN",
		mbps: 0,
		density: 0
	},
	{
		kicker: "02",
		label: "REQ 51–53",
		mbps: 24,
		density: .22
	},
	{
		kicker: "03",
		label: "18D1:2D00",
		mbps: 96,
		density: .5
	},
	{
		kicker: "04",
		label: "UTUN LIVE",
		mbps: 312,
		density: 1
	}
];
var MBPS_STOPS = STAGES.map((item) => item.mbps);
var DENSITY_STOPS = STAGES.map((item) => item.density);
function lerpStops(progress, stops) {
	const p = Math.min(1, Math.max(0, progress));
	const last = stops.length - 1;
	const x = p * last;
	const index = Math.min(last - 1, Math.floor(x));
	const t = x - index;
	return stops[index] + (stops[index + 1] - stops[index]) * t;
}
/** Scroll 0 sits inside circle 01. Scroll 1 is swallowed by circle 04. */
function poseAt(progress) {
	const p = Math.min(1, Math.max(0, progress));
	const mbps = lerpStops(p, MBPS_STOPS);
	const density = lerpStops(p, DENSITY_STOPS);
	const plugged = p > .02;
	if (p >= .999) return {
		glow: 3,
		lineStart: 1,
		lineEnd: 1,
		showLine: false,
		mbps: 312,
		density: 1,
		plugged: true
	};
	const gaps = 3;
	const local = p * gaps;
	const index = Math.min(2, Math.floor(local));
	const u = local - index;
	const left = index / gaps;
	const right = (index + 1) / gaps;
	const hold = .18;
	const emergeEnd = .58;
	if (u < hold) return {
		glow: index,
		lineStart: left,
		lineEnd: left,
		showLine: false,
		mbps,
		density,
		plugged
	};
	if (u < emergeEnd) {
		const t = (u - hold) / .39999999999999997;
		return {
			glow: null,
			lineStart: left,
			lineEnd: left + (right - left) * t,
			showLine: t > .04,
			mbps,
			density,
			plugged
		};
	}
	const t = (u - emergeEnd) / .42000000000000004;
	return {
		glow: index + 1,
		lineStart: left + (right - left) * t,
		lineEnd: right,
		showLine: t < .96,
		mbps,
		density,
		plugged
	};
}
function UsbMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 54 22",
		className: "mx-2 inline-block h-[0.62em] w-[1.5em] align-[-0.08em]",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "1",
				y: "1",
				width: "52",
				height: "20",
				rx: "10",
				fill: "#141922",
				stroke: "rgba(240,244,250,0.28)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "7",
				width: "16",
				height: "8",
				rx: "4",
				fill: "#F59E0B"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "30",
				y: "7",
				width: "16",
				height: "8",
				rx: "4",
				fill: "#38BDF8"
			})
		]
	});
}
function HeroStage() {
	const [progress, setProgress] = (0, import_react.useState)(0);
	const [plugged, setPlugged] = (0, import_react.useState)(false);
	const [scrub, setScrub] = (0, import_react.useState)(true);
	const busRef = (0, import_react.useRef)(null);
	const sparkRef = (0, import_react.useRef)(null);
	const trackRef = (0, import_react.useRef)(null);
	const stateRef = (0, import_react.useRef)({
		plugged: false,
		mbps: 0,
		density: 0
	});
	const pose = poseAt(progress);
	const target = plugged ? pose.mbps : 0;
	stateRef.current = {
		plugged,
		mbps: target,
		density: plugged ? pose.density : 0
	};
	const shown = useLerp(target);
	(0, import_react.useEffect)(() => {
		const node = busRef.current;
		if (!node) return;
		const context = node.getContext("2d");
		if (!context) return;
		const canvas = node;
		const ctx = context;
		let raf = 0;
		let plug = 0;
		let vel = 0;
		let dragging = false;
		const packets = Array.from({ length: 28 }, (_, i) => ({
			t: i / 28,
			amber: i % 3 === 0
		}));
		function resize() {
			const parent = canvas.parentElement;
			if (!parent) return;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = parent.clientWidth;
			const h = parent.clientHeight;
			canvas.width = Math.max(1, Math.floor(w * dpr));
			canvas.height = Math.max(1, Math.floor(h * dpr));
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		function pointerX(event) {
			const rect = canvas.getBoundingClientRect();
			return event.clientX - rect.left;
		}
		function onDown(event) {
			const rect = canvas.getBoundingClientRect();
			const x = pointerX(event);
			const head = 72 + plug * (rect.width - 144);
			if (Math.abs(x - head) < 36) {
				dragging = true;
				canvas.setPointerCapture(event.pointerId);
			}
		}
		function onMove(event) {
			if (!dragging) return;
			const rect = canvas.getBoundingClientRect();
			const x = pointerX(event);
			plug = Math.min(1, Math.max(0, (x - 72) / Math.max(1, rect.width - 144)));
			vel = 0;
		}
		function onUp() {
			if (!dragging) return;
			dragging = false;
			setPlugged(plug > .62);
		}
		function draw() {
			const parent = canvas.parentElement;
			const w = parent?.clientWidth ?? 320;
			const h = parent?.clientHeight ?? 150;
			const want = stateRef.current.plugged ? 1 : 0;
			if (!dragging) {
				vel += (want - plug) * .16;
				vel *= .74;
				plug += vel;
			}
			ctx.clearRect(0, 0, w, h);
			const y = h * .58;
			const left = 36;
			const right = w - 36;
			ctx.fillStyle = "#10151d";
			round(ctx, 18, y - 34, 28, 68, 8);
			ctx.fill();
			ctx.strokeStyle = "rgba(240,244,250,0.16)";
			ctx.stroke();
			ctx.fillStyle = "#10151d";
			round(ctx, right - 10, y - 40, 26, 80, 6);
			ctx.fill();
			ctx.stroke();
			const head = 52 + plug * (right - left - 42);
			ctx.strokeStyle = "#1c2430";
			ctx.lineWidth = 14;
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.moveTo(44, y);
			ctx.lineTo(head, y);
			ctx.stroke();
			ctx.strokeStyle = "#F59E0B";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(44, y - 3);
			ctx.lineTo(head - 8, y - 3);
			ctx.stroke();
			ctx.strokeStyle = "#38BDF8";
			ctx.beginPath();
			ctx.moveTo(44, y + 3);
			ctx.lineTo(head - 8, y + 3);
			ctx.stroke();
			ctx.fillStyle = "#252c38";
			round(ctx, head - 10, y - 12, 22, 24, 8);
			ctx.fill();
			const density = stateRef.current.density;
			const count = Math.round(4 + density * 24);
			if (plug > .9) for (let i = 0; i < count; i += 1) {
				const packet = packets[i];
				packet.t += .004 + density * .012;
				if (packet.t > 1) packet.t -= 1;
				const x = 48 + packet.t * (head - left - 24);
				ctx.fillStyle = packet.amber ? "#FBBF24" : "#7DD3FC";
				ctx.beginPath();
				ctx.arc(x, y + (packet.amber ? -3 : 3), 2.2, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.fillStyle = "#5b6475";
			ctx.font = "11px JetBrains Mono, ui-monospace, monospace";
			ctx.fillText("ANDROID", 18, y - 46);
			ctx.fillText("MACBOOK", right - 54, y - 52);
			raf = requestAnimationFrame(draw);
		}
		resize();
		canvas.addEventListener("pointerdown", onDown);
		canvas.addEventListener("pointermove", onMove);
		canvas.addEventListener("pointerup", onUp);
		window.addEventListener("resize", resize);
		raf = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(raf);
			canvas.removeEventListener("pointerdown", onDown);
			canvas.removeEventListener("pointermove", onMove);
			canvas.removeEventListener("pointerup", onUp);
			window.removeEventListener("resize", resize);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const node = sparkRef.current;
		if (!node) return;
		const context = node.getContext("2d");
		if (!context) return;
		const canvas = node;
		const ctx = context;
		const samples = Array.from({ length: 48 }, () => target);
		let raf = 0;
		let acc = 0;
		let last = performance_default.now();
		function draw(now) {
			const dt = now - last;
			last = now;
			acc += dt;
			if (acc > 180) {
				acc = 0;
				samples.shift();
				const live = stateRef.current.mbps;
				const wobble = live === 0 ? 0 : Math.sin(now / 280) * 6;
				samples.push(Math.max(0, live + wobble));
			}
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = canvas.clientWidth || 160;
			const h = canvas.clientHeight || 42;
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			ctx.beginPath();
			samples.forEach((value, index) => {
				const x = index / (samples.length - 1) * w;
				const y = h - 4 - value / 360 * (h - 8);
				if (index === 0) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			});
			ctx.strokeStyle = "#38BDF8";
			ctx.lineWidth = 1.5;
			ctx.stroke();
			raf = requestAnimationFrame(draw);
		}
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, [target]);
	(0, import_react.useEffect)(() => {
		const track = trackRef.current;
		if (!track) return;
		if (prefersReducedMotion()) {
			setScrub(false);
			setProgress(1);
			setPlugged(true);
			return;
		}
		let trigger = null;
		let dead = false;
		const sync = (value) => {
			const next = poseAt(value);
			stateRef.current.mbps = next.mbps;
			stateRef.current.density = next.density;
			stateRef.current.plugged = next.plugged;
			setProgress((prev) => Math.abs(prev - value) < .0015 ? prev : value);
			setPlugged((prev) => prev === next.plugged ? prev : next.plugged);
		};
		(async () => {
			await ensureSmooth();
			if (dead) return;
			const gsapMod = await import("../_libs/gsap.mjs").then((n) => n.t);
			const ScrollTrigger = (await import("../_libs/gsap.mjs").then((n) => n.n)).ScrollTrigger;
			gsapMod.default.registerPlugin(ScrollTrigger);
			trigger = ScrollTrigger.create({
				trigger: track,
				start: "top 88px",
				end: "bottom bottom",
				scrub: 1,
				invalidateOnRefresh: true,
				onUpdate: (self) => sync(self.progress)
			});
			ScrollTrigger.refresh();
			sync(trigger.progress);
		})();
		return () => {
			dead = true;
			trigger?.kill();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative px-4 pb-8 pt-24 sm:px-6 sm:pt-28",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mosaic, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto max-w-6xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "stamp",
					children: "Zero Wi-Fi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "reveal display mt-4 max-w-4xl text-5xl text-ink sm:text-7xl",
					children: ["300 Mbps 5G", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-2 block",
						children: [
							"over one ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsbMark, {}),
							" cable."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "reveal mt-6 max-w-xl text-base leading-relaxed text-steel sm:text-lg",
					children: "Direct AOA 2.0 USB-C tethering from Android to MacBook. Zero Wi-Fi needed, zero ADB, zero sleep drops."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: trackRef,
					className: scrub ? "relative mt-14 h-[460vh]" : "relative mt-14",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: scrub ? "sticky top-20" : "",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									role: "tablist",
									"aria-label": "Connection stages",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "pointer-events-none absolute top-[13px] h-px",
										style: {
											left: 5,
											width: "calc(75% + 6px)"
										},
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-0",
											style: { background: "rgba(240,244,250,0.2)" }
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute -top-px h-0.5 bg-copper",
											style: {
												left: `${pose.lineStart * 100}%`,
												width: pose.showLine ? `${Math.max(0, pose.lineEnd - pose.lineStart) * 100}%` : "0%"
											}
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "relative z-10 grid grid-cols-4 gap-2",
										children: STAGES.map((item, index) => {
											const active = pose.glow === index;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												role: "tab",
												"aria-selected": active,
												className: "relative pt-16 text-left",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "absolute left-0 top-2 z-10 size-2.5 rounded-full border transition-colors duration-500",
														style: {
															borderColor: active ? "#F59E0B" : "rgba(240,244,250,0.28)",
															background: active ? "#F59E0B" : "#06080D"
														}
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "stamp block",
														children: item.kicker
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `mt-1 block font-mono text-[11px] transition-colors duration-500 sm:text-xs ${active ? "text-ink" : "text-dim"}`,
														children: item.label
													})
												]
											}, item.label);
										})
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
									className: "glass hairline w-full rounded-card p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "stamp",
											children: "Throughput"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "display tabular mt-2 text-5xl text-ink",
											children: [Math.round(shown), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-2 font-mono text-sm font-normal tracking-normal text-steel",
												children: "Mbps"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-3 h-11",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
												ref: sparkRef,
												className: "spark-canvas h-11 w-full"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-3 flex flex-wrap gap-1.5",
											children: [
												"WI-FI: OFF",
												"ADB: OFF",
												"BUFFER: 32 KB"
											].map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full border px-2 py-1 font-mono text-[10px] text-steel",
												style: { borderColor: "rgba(240,244,250,0.14)" },
												children: chip
											}, chip))
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative mt-6 h-36 sm:h-40",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
									ref: busRef,
									className: "bus-canvas h-full w-full touch-none",
									"aria-label": "Drag the USB-C plug to unplug the simulated cable"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-sm text-xs text-dim",
								children: "Scroll lights the next stage. Drag the plug and the routes drop."
							})
						]
					})
				})
			]
		})]
	});
}
function Mosaic() {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const node = ref.current;
		if (!node) return;
		const context = node.getContext("2d");
		if (!context) return;
		const canvas = node;
		const ctx = context;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let raf = 0;
		let start = performance_default.now();
		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			const w = Math.max(1, canvas.clientWidth);
			const h = Math.max(1, canvas.clientHeight);
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		function paint(pixel) {
			const w = Math.max(1, canvas.clientWidth);
			const h = Math.max(1, canvas.clientHeight);
			if (pixel <= 2) {
				const g = ctx.createLinearGradient(0, 0, w, h);
				g.addColorStop(0, "#070a10");
				g.addColorStop(.55, "#0a1016");
				g.addColorStop(1, "#101820");
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, w, h);
				ctx.fillStyle = "rgba(245,158,11,0.045)";
				ctx.fillRect(w * .12, h * .22, w * .28, 2);
				ctx.fillStyle = "rgba(56,189,248,0.05)";
				ctx.fillRect(w * .48, h * .58, w * .26, 2);
				return;
			}
			const size = pixel;
			for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) {
				const nx = x / w;
				const v = 8 + y / h * 10 + nx * 6;
				ctx.fillStyle = `rgb(${v} ${v + 2} ${v + 8})`;
				ctx.fillRect(x, y, size + .5, size + .5);
			}
		}
		function tick(now) {
			const t = reduced ? 1 : Math.min(1, (now - start) / 900);
			const eased = 1 - Math.pow(1 - t, 3);
			paint(t >= 1 ? 1 : Math.max(16, 64 - eased * 48));
			if (t < 1) raf = requestAnimationFrame(tick);
		}
		resize();
		window.addEventListener("resize", resize);
		raf = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", resize);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "pointer-events-none absolute inset-0 h-full w-full",
		"aria-hidden": "true"
	});
}
function useLerp(target) {
	const [value, setValue] = (0, import_react.useState)(target);
	const ref = (0, import_react.useRef)(target);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			ref.current = target;
			setValue(target);
			return;
		}
		const tick = () => {
			ref.current += (target - ref.current) * .08;
			if (Math.abs(target - ref.current) < .4) {
				ref.current = target;
				setValue(target);
				return;
			}
			setValue(ref.current);
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [target]);
	return value;
}
function round(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
}
var HANDSHAKE = [
	{
		name: "IOKit match",
		ms: 12
	},
	{
		name: "Req 51",
		ms: 18
	},
	{
		name: "Req 52 strings",
		ms: 41
	},
	{
		name: "Req 53 start",
		ms: 9
	},
	{
		name: "Re-enum 18d1:2d00",
		ms: 420
	},
	{
		name: "Bulk I/O active",
		ms: 6
	}
];
var FRAMES = [
	{
		id: "TCP STREAM",
		hex: "00 00 00 15  06  00 00 00 2A  16 03 01 00 10 …",
		note: "bodyLength 21, type TCP_DATA = 6, connId 42, then the byte stream. Same layout in Protocol.swift and Protocol.kt."
	},
	{
		id: "UDP/DNS",
		hex: "00 00 00 19  09  00 00 00 07  …dns payload",
		note: "UDP_DATA = 9. DNS to 1.1.1.1 is an ordinary datagram, not a SOCKS handshake."
	},
	{
		id: "QUIC",
		hex: "00 00 00 3D  09  00 00 00 11  …udp/443",
		note: "QUIC stays on UDP_DATA. The phone splices a real datagram socket onto cellular."
	},
	{
		id: "CTRL",
		hex: "00 00 00 05  0B  00 00 00 00",
		note: "PING = 11. Body length counts type + id only, five bytes. PONG is type 12."
	}
];
var spring$1 = {
	type: "spring",
	stiffness: 360,
	damping: 30,
	mass: .8
};
function Lab() {
	const [wifi, setWifi] = (0, import_react.useState)(false);
	const [awake, setAwake] = (0, import_react.useState)(true);
	const [dev, setDev] = (0, import_react.useState)(false);
	const [aoa, setAoa] = (0, import_react.useState)(true);
	const [tab, setTab] = (0, import_react.useState)("identity");
	const [frame, setFrame] = (0, import_react.useState)(0);
	const [step, setStep] = (0, import_react.useState)(-1);
	const [clock, setClock] = (0, import_react.useState)(0);
	const laneRef = (0, import_react.useRef)(null);
	const sim = (0, import_react.useRef)({
		wifi,
		awake,
		dev,
		aoa
	});
	sim.current = {
		wifi,
		awake,
		dev,
		aoa
	};
	const legacyUp = wifi && awake;
	const spefiUp = aoa || dev;
	const spefiMbps = spefiUp ? 312 : 0;
	(0, import_react.useEffect)(() => {
		const node = laneRef.current;
		if (!node) return;
		const context = node.getContext("2d");
		if (!context) return;
		const canvas = node;
		const ctx = context;
		let raf = 0;
		const dots = {
			legacy: 0,
			spefi: 0
		};
		function draw() {
			const w = canvas.clientWidth || 320;
			const h = canvas.clientHeight || 120;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.floor(w * dpr);
			canvas.height = Math.floor(h * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			const s = sim.current;
			const legacy = s.wifi && s.awake;
			const live = s.aoa || s.dev;
			lane(ctx, 28, w, legacy, dots, "legacy", "#EF4444", "#5B6475");
			lane(ctx, 78, w, live, dots, "spefi", "#38BDF8", "#F59E0B");
			ctx.fillStyle = "#96A0B3";
			ctx.font = "12px JetBrains Mono, ui-monospace, monospace";
			ctx.fillText(legacy ? "LEGACY SOCKS  ·  LINKED" : "LEGACY SOCKS  ·  0 Mbps  ·  DROPPED", 12, 18);
			ctx.fillText(live ? `SPEFI  ·  ${s.aoa ? "AOA" : "ADB"}  ·  312 Mbps` : "SPEFI  ·  ADB BLOCKED", 12, 68);
			raf = requestAnimationFrame(draw);
		}
		function lane(context, y, w, live, store, key, a, b) {
			context.strokeStyle = "rgba(240,244,250,0.12)";
			context.lineWidth = 1.5;
			context.beginPath();
			context.moveTo(12, y);
			context.lineTo(w - 12, y);
			context.stroke();
			if (!live) return;
			store[key] = (store[key] + (key === "spefi" ? 3.2 : 1.4)) % (w + 40);
			for (let i = 0; i < 8; i += 1) {
				const x = (store[key] + i * 48) % (w + 20) - 10;
				context.fillStyle = i % 2 === 0 ? a : b;
				context.fillRect(x, y - 3, 10, 6);
			}
		}
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, []);
	function runHandshake() {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const total = HANDSHAKE.reduce((sum, item) => sum + item.ms, 0);
			setStep(HANDSHAKE.length - 1);
			setClock(total);
			return;
		}
		setStep(0);
		setClock(0);
		let i = 0;
		let elapsed = 0;
		const tick = () => {
			elapsed += HANDSHAKE[i].ms;
			setClock(elapsed);
			setStep(i);
			i += 1;
			if (i < HANDSHAKE.length) window.setTimeout(tick, 280);
		};
		tick();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "sandbox",
		className: "scroll-mt-24 px-4 py-20 sm:px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-8 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "stamp",
					children: "Sandbox"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display mt-3 text-4xl text-ink sm:text-5xl",
					children: "Break the old path. Keep this one."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							label: "MacBook Wi-Fi radio",
							off: "OFF",
							on: "ON",
							checked: wifi,
							onChange: setWifi
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							label: "Android screen",
							off: "LOCKED / DOZE",
							on: "AWAKE",
							checked: awake,
							onChange: setAwake
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							label: "Developer Options",
							off: "OFF",
							on: "ON",
							checked: dev,
							onChange: setDev
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							label: "Transport",
							off: "--adb fallback",
							on: "AOA 2.0 direct",
							checked: aoa,
							onChange: setAoa
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 h-36 rounded-card border bg-well",
					style: { borderColor: "rgba(240,244,250,0.08)" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: laneRef,
						className: "lane-canvas h-full w-full"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-steel",
					children: [
						legacyUp ? "Legacy SOCKS is only up while Wi-Fi and the screen stay awake." : "Legacy SOCKS is dropped. Wi-Fi offline or Doze kills that proxy.",
						" ",
						spefiUp ? `Spefi holds ${spefiMbps} Mbps ${aoa ? "on the accessory pipe" : "through the adb fallback"}.` : "The adb fallback cannot start while Developer Options are off."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.button, {
					type: "button",
					onClick: runHandshake,
					whileTap: { scale: .98 },
					transition: spring$1,
					className: "mt-5 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-void",
					children: "Step through AOA handshake"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-4 flex flex-col gap-2",
					children: HANDSHAKE.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between font-mono text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: index <= step ? "text-ink" : "text-dim",
							children: [
								"0",
								index + 1,
								" ",
								item.name
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular text-steel",
							children: index <= step ? `${item.ms} ms` : "—"
						})]
					}, item.name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "stamp mt-2 tabular",
					children: [
						"elapsed ",
						clock,
						" ms"
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-card border bg-panel p-4 sm:p-5",
				style: { borderColor: "rgba(240,244,250,0.1)" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "stamp",
							children: "Connection manifest"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-[10px] tracking-widest text-dim",
							children: "USB DESCRIPTOR"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex gap-2",
						role: "tablist",
						children: [
							"identity",
							"hex",
							"routes"
						].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTab(item),
							className: "relative min-h-11 px-3 font-mono text-xs uppercase",
							children: [tab === item && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
								layoutId: "manifest-tab",
								className: "absolute inset-0 rounded-inner bg-well",
								transition: spring$1
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `relative ${tab === item ? "text-ink" : "text-dim"}`,
								children: item
							})]
						}, item))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 min-h-64 border-t pt-4",
						style: { borderColor: "rgba(240,244,250,0.08)" },
						children: [
							tab === "identity" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Identity, {}),
							tab === "hex" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: FRAMES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setFrame(index),
										className: `min-h-11 rounded-full border px-3 font-mono text-[11px] ${frame === index ? "border-copper text-ink" : "text-steel"}`,
										style: { borderColor: frame === index ? "#F59E0B" : "rgba(240,244,250,0.14)" },
										children: item.id
									}, item.id))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "tabular mt-4 break-all font-mono text-sm leading-7 text-sapphire",
									children: FRAMES[frame].hex
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm leading-relaxed text-steel",
									children: FRAMES[frame].note
								})
							] }),
							tab === "routes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Routes, {
								aoa,
								dev,
								wifi,
								awake
							})
						]
					})
				]
			})]
		})
	});
}
function Switch({ label, off, on, checked, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-3 rounded-card border bg-well px-3 py-2",
		style: { borderColor: "rgba(240,244,250,0.08)" },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-ink",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-mono text-[11px] text-dim",
			children: checked ? on : off
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			role: "switch",
			"aria-checked": checked,
			"aria-label": label,
			onClick: () => onChange(!checked),
			className: "relative h-8 w-14 shrink-0 overflow-hidden rounded-full border",
			style: {
				borderColor: "rgba(240,244,250,0.16)",
				background: checked ? "#F4F6FA" : "#0C1017"
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
				className: "absolute top-0.5 left-0 size-6 rounded-full",
				animate: {
					x: checked ? 26 : 2,
					backgroundColor: checked ? "#06080D" : "#F59E0B"
				},
				transition: spring$1
			})
		})]
	});
}
function Identity() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
		className: "w-full text-sm",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: [
			["Manufacturer", "Spefi"],
			["Description", "USB tether"],
			["Version", "1.5"],
			["URL", "https://spefi.dev"]
		].map(([key, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
			className: "border-b",
			style: { borderColor: "rgba(240,244,250,0.08)" },
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
				className: "py-2 pr-3 text-left font-normal text-dim",
				children: key
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				className: "tabular py-2 text-right font-mono text-ink",
				children: value
			})]
		}, key)) })
	});
}
function Routes({ aoa, dev, wifi, awake }) {
	if (!aoa && !dev) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-drop",
		children: "adb forward is not installed. Developer Options are off, and that is the normal state."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "font-mono text-xs leading-7 text-steel",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-ink",
				children: aoa ? "pipe  18d1:2d00  interface 0" : "pipe  127.0.0.1:8400  adb forward"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "0.0.0.0/1      → utun" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "128.0.0.0/1    → utun" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "::/1 and 8000::/1 → utun" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "lo0            bypass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "DNS            1.1.1.1 / 8.8.8.8" }),
			wifi && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-dim",
				children: "Wi-Fi is up. Spefi still does not attach a proxy to that service."
			}),
			!awake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-dim",
				children: "Screen is locked. The partial wake lock keeps the phone relay alive."
			})
		]
	});
}
var sourceFiles = [
	{
		path: "README.md",
		platform: "doc",
		body: "# Spefi\n\nOne-click USB-C tether from an Android phone to a Mac, including when Wi-Fi is off.\n\nNormal use does not need Developer Options, USB debugging, or `adb`.\n\n## Transport\n\nNot a SOCKS proxy on the Wi-Fi service. That setting is ignored when the Wi-Fi interface is down.\n\n```\nMac apps\n  → utun (default route via 0/1 + 128/1, plus IPv6 /1s)\n  → userspace NAT (TCP window scale 7, UDP datagrams)\n  → length-prefixed frames on AOA bulk interface 0\n  → Android foreground service\n  → real sockets pinned to the cellular network\n```\n\nThe Mac sends the AOA 2.0 handshake (requests 51, 52, 53), closes that USB handle, and waits until the phone re-enumerates as Google `18d1:2d00` or `18d1:2d01`. Only interface 0 is claimed. Interface 1 on `2d01` is adb and is left alone.\n\nIdentity strings, identical in `aoa.h`, `AoaIdentity.kt`, and `accessory_filter.xml`:\n\n| Field | Value |\n| --- | --- |\n| Manufacturer | Spefi |\n| Model | Tether |\n| Description | USB tether |\n| Version | 1 |\n| URI | https://spefi.dev |\n| Serial | spefi-1 |\n\nFrames are `u32be bodyLength | u8 type | u32be connId | payload`. Both sides read USB in chunks of at least 16 KB (the code uses 32 KB) and parse headers from that buffer. A 4-byte read on the Android accessory stream drops the rest of the USB packet.\n\n`--adb` on `spefi-tun` is the debug fallback: `adb forward tcp:8400 tcp:8400` to `127.0.0.1`. Leave it off unless you are debugging.\n\nLoopback is more specific than the /1 routes, so the debug socket cannot capture itself. The accessory pipe is USB, not an IP route. DNS is `State:/Network/Global/DNS` (1.1.1.1 and 8.8.8.8). Lookups are ordinary UDP/53 inside the tunnel.\n\n## What is intentionally limited\n\n- Ping will not work. Android does not allow raw ICMP without root. TCP and UDP do.\n- One shared frame stream can head-of-line block. That is the throughput ceiling, not USB-C bulk.\n- Wireless adb, if you turned the debug checkbox on, breaks once the default route moves. Use a cable.\n- The packet-tunnel Network Extension needs a paid Apple Developer team. The build you run tonight is the menu bar app plus a root `utun` helper. macOS asks for an admin password on Connect. That password is for utun, not for USB.\n- A free Apple ID can ad-hoc sign the menu bar app. It cannot sign `packet-tunnel-provider`.\n- `spefi-tun` is not sandboxed and links IOKit. This ad-hoc build needs no USB entitlement. Quit Android File Transfer if it has already claimed the phone.\n\n## Android\n\n1. Install Android Studio and open `android/`.\n2. Let it install SDK 35 and create the Gradle wrapper if it asks.\n3. Run `dev.spefi.tether` on the phone. Do not turn on Developer Options.\n4. Tap **Start tethering**. Leave the notification up.\n5. Plug in the cable. Accept Android’s “open Spefi for this accessory?” prompt the first time.\n6. Tap **Allow background running** and, on Xiaomi / Oppo / Vivo / Samsung, set Spefi to Unrestricted plus autostart.\n\nThe service is a `specialUse` foreground service with a partial wake lock. Unplugging the cable tears down the Mac routes immediately. The phone notification stays until you tap Stop, so Doze does not kill the process while you plug the cable back in.\n\nThe **ADB debug fallback** checkbox is off by default. Turn it on only when you also enable USB debugging. It listens on `127.0.0.1:8400`.\n\n## Mac\n\nFrom `macos/`:\n\n```bash\nchmod +x build.sh\n./build.sh\nopen build/Spefi.app\n```\n\n`build.sh` compiles `Sources/Tun/aoa.c` with clang, then links `spefi-tun` with `-import-objc-header Sources/Tun/aoa.h -framework IOKit -framework CoreFoundation`. The menu bar app itself does not link IOKit.\n\nFirst launch: right-click the app, choose Open, confirm the ad-hoc signature.\n\nThe cable icon is in the menu bar. Connect:\n\n1. Runs `spefi-tun` as root. No `adb` download unless **ADB debug fallback** is on.\n2. Performs the AOA handshake and opens bulk interface 0.\n3. Exchanges HELLO, then brings up `utun`, installs routes, and overrides global DNS.\n4. Disconnect, a USB unplug, or a missed keepalive removes the routes and restores DNS.\n\nRequires macOS 14 or later, Apple Silicon (`arm64`).\n\n## Paid-team Network Extension\n\nWhen you have a Developer ID team:\n\n1. Create an app target plus a Packet Tunnel Extension target.\n2. Extension principal class: `PacketTunnelProvider` (`Sources/Extension/PacketTunnelProvider.swift`).\n3. Extension Info.plist: `PacketTunnel.Info.plist`.\n4. Entitlements: `PacketTunnel.entitlements` (`packet-tunnel-provider`).\n5. Embed the appex and use a development provisioning profile that includes Network Extensions.\n6. That extension still uses the adb TCP fallback. AOA stays in the unsandboxed root helper. A sandboxed appex is the wrong place to claim a USB interface.\n\nDo not ad-hoc sign that entitlement. macOS will refuse to start the extension.\n"
	},
	{
		path: "android/settings.gradle.kts",
		platform: "android",
		body: "pluginManagement {\n    repositories {\n        google()\n        mavenCentral()\n        gradlePluginPortal()\n    }\n}\n\ndependencyResolutionManagement {\n    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)\n    repositories {\n        google()\n        mavenCentral()\n    }\n}\n\nrootProject.name = \"Spefi\"\ninclude(\":app\")\n"
	},
	{
		path: "android/build.gradle.kts",
		platform: "android",
		body: "plugins {\n    id(\"com.android.application\") version \"8.7.3\" apply false\n    id(\"org.jetbrains.kotlin.android\") version \"2.1.0\" apply false\n}\n"
	},
	{
		path: "android/gradle.properties",
		platform: "android",
		body: "org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nkotlin.code.style=official\nandroid.nonTransitiveRClass=true\n"
	},
	{
		path: "android/app/build.gradle.kts",
		platform: "android",
		body: "plugins {\n    id(\"com.android.application\")\n    id(\"org.jetbrains.kotlin.android\")\n}\n\nandroid {\n    namespace = \"dev.spefi.tether\"\n    compileSdk = 35\n\n    defaultConfig {\n        applicationId = \"dev.spefi.tether\"\n        minSdk = 26\n        targetSdk = 35\n        versionCode = 1\n        versionName = \"0.1.0\"\n    }\n\n    buildTypes {\n        release {\n            isMinifyEnabled = false\n        }\n    }\n\n    compileOptions {\n        sourceCompatibility = JavaVersion.VERSION_17\n        targetCompatibility = JavaVersion.VERSION_17\n    }\n\n    kotlinOptions {\n        jvmTarget = \"17\"\n    }\n}\n\ndependencies {\n    implementation(\"androidx.core:core-ktx:1.15.0\")\n    implementation(\"androidx.appcompat:appcompat:1.7.0\")\n    implementation(\"com.google.android.material:material:1.12.0\")\n}\n"
	},
	{
		path: "android/app/src/main/AndroidManifest.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\">\n\n    <uses-permission android:name=\"android.permission.INTERNET\" />\n    <uses-permission android:name=\"android.permission.ACCESS_NETWORK_STATE\" />\n    <uses-permission android:name=\"android.permission.CHANGE_NETWORK_STATE\" />\n    <uses-permission android:name=\"android.permission.WAKE_LOCK\" />\n    <uses-permission android:name=\"android.permission.FOREGROUND_SERVICE\" />\n    <uses-permission android:name=\"android.permission.FOREGROUND_SERVICE_SPECIAL_USE\" />\n    <uses-permission android:name=\"android.permission.POST_NOTIFICATIONS\" />\n    <uses-permission android:name=\"android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS\" />\n\n    <uses-feature android:name=\"android.hardware.usb.accessory\" android:required=\"false\" />\n\n    <application\n        android:allowBackup=\"false\"\n        android:icon=\"@mipmap/ic_launcher\"\n        android:roundIcon=\"@mipmap/ic_launcher_round\"\n        android:label=\"@string/app_name\"\n        android:supportsRtl=\"true\"\n        android:theme=\"@style/Theme.Spefi\"\n        android:usesCleartextTraffic=\"false\">\n\n        <activity\n            android:name=\".MainActivity\"\n            android:exported=\"true\"\n            android:launchMode=\"singleTop\">\n            <intent-filter>\n                <action android:name=\"android.intent.action.MAIN\" />\n                <category android:name=\"android.intent.category.LAUNCHER\" />\n            </intent-filter>\n            <intent-filter>\n                <action android:name=\"android.hardware.usb.action.USB_ACCESSORY_ATTACHED\" />\n            </intent-filter>\n            <meta-data\n                android:name=\"android.hardware.usb.action.USB_ACCESSORY_ATTACHED\"\n                android:resource=\"@xml/accessory_filter\" />\n        </activity>\n\n        <service\n            android:name=\".TetherService\"\n            android:exported=\"false\"\n            android:foregroundServiceType=\"specialUse\"\n            android:stopWithTask=\"false\">\n            <property\n                android:name=\"android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE\"\n                android:value=\"usb_cellular_relay_for_macos\" />\n        </service>\n    </application>\n</manifest>\n"
	},
	{
		path: "android/.../Protocol.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport java.io.EOFException\nimport java.io.IOException\nimport java.io.InputStream\nimport java.io.OutputStream\nimport java.net.InetAddress\n\n/**\n * Frame format shared by the AOA bulk pipe and the adb debug socket.\n * u32be bodyLength | u8 type | u32be connId | payload.\n * Body length counts type + id + payload (minimum 5, maximum 256 KB).\n *\n * readFrame() is only for a TCP stream. The accessory InputStream must use\n * AccessoryReader, which never issues a short read.\n */\nobject Protocol {\n    const val VERSION: Int = 1\n    const val PORT: Int = 8400\n    const val MAX_BODY: Int = 256 * 1024\n\n    const val HELLO: Int = 1\n    const val HELLO_ACK: Int = 2\n    const val TCP_OPEN: Int = 3\n    const val TCP_OPEN_OK: Int = 4\n    const val TCP_OPEN_FAIL: Int = 5\n    const val TCP_DATA: Int = 6\n    const val TCP_CLOSE: Int = 7\n    const val UDP_OPEN: Int = 8\n    const val UDP_DATA: Int = 9\n    const val UDP_CLOSE: Int = 10\n    const val PING: Int = 11\n    const val PONG: Int = 12\n\n    data class Frame(val type: Int, val id: Int, val payload: ByteArray)\n\n    fun readFully(input: InputStream, buf: ByteArray) {\n        var off = 0\n        while (off < buf.size) {\n            val n = input.read(buf, off, buf.size - off)\n            if (n < 0) throw EOFException()\n            off += n\n        }\n    }\n\n    fun read32(buf: ByteArray, offset: Int): Int {\n        return ((buf[offset].toInt() and 0xFF) shl 24) or\n            ((buf[offset + 1].toInt() and 0xFF) shl 16) or\n            ((buf[offset + 2].toInt() and 0xFF) shl 8) or\n            (buf[offset + 3].toInt() and 0xFF)\n    }\n\n    fun write32(buf: ByteArray, offset: Int, value: Int) {\n        buf[offset] = (value ushr 24).toByte()\n        buf[offset + 1] = (value ushr 16).toByte()\n        buf[offset + 2] = (value ushr 8).toByte()\n        buf[offset + 3] = value.toByte()\n    }\n\n    fun readFrame(input: InputStream): Frame {\n        val lenBuf = ByteArray(4)\n        readFully(input, lenBuf)\n        val bodyLen = read32(lenBuf, 0)\n        if (bodyLen < 5 || bodyLen > MAX_BODY) {\n            throw IOException(\"bad frame length $bodyLen\")\n        }\n        val body = ByteArray(bodyLen)\n        readFully(input, body)\n        val type = body[0].toInt() and 0xFF\n        val id = read32(body, 1)\n        val payload = if (bodyLen == 5) ByteArray(0) else body.copyOfRange(5, bodyLen)\n        return Frame(type, id, payload)\n    }\n\n    /** af (1) + address (16, IPv4 in the first 4 bytes) + port (2). */\n    fun parseEndpoint(payload: ByteArray): Pair<InetAddress, Int> {\n        if (payload.size < 19) throw IOException(\"short endpoint\")\n        val af = payload[0].toInt() and 0xFF\n        val port = ((payload[17].toInt() and 0xFF) shl 8) or (payload[18].toInt() and 0xFF)\n        val bytes = if (af == 6) payload.copyOfRange(1, 17) else payload.copyOfRange(1, 5)\n        return InetAddress.getByAddress(bytes) to port\n    }\n}\n\nclass FrameWriter(private val out: OutputStream) {\n    private val lock = Any()\n\n    fun send(type: Int, id: Int, payload: ByteArray = ByteArray(0)) {\n        val bodyLen = 1 + 4 + payload.size\n        val frame = ByteArray(4 + bodyLen)\n        Protocol.write32(frame, 0, bodyLen)\n        frame[4] = type.toByte()\n        Protocol.write32(frame, 5, id)\n        if (payload.isNotEmpty()) payload.copyInto(frame, destinationOffset = 9)\n        synchronized(lock) {\n            out.write(frame)\n            out.flush()\n        }\n    }\n}\n"
	},
	{
		path: "android/.../RelayServer.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport android.util.Log\nimport java.io.EOFException\nimport java.io.OutputStream\nimport java.net.DatagramPacket\nimport java.net.DatagramSocket\nimport java.net.InetAddress\nimport java.net.InetSocketAddress\nimport java.net.ServerSocket\nimport java.net.Socket\nimport java.net.SocketTimeoutException\nimport java.util.concurrent.ConcurrentHashMap\nimport java.util.concurrent.LinkedBlockingQueue\nimport java.util.concurrent.TimeUnit\nimport java.util.concurrent.atomic.AtomicBoolean\nimport java.util.concurrent.atomic.AtomicLong\n\nclass RelayServer(\n    private val cellular: CellularBinder,\n    private val onMac: (Boolean) -> Unit,\n    private val onFlows: (Int) -> Unit,\n    private val onBroken: () -> Unit = {},\n) {\n    private val running = AtomicBoolean(false)\n    private var server: ServerSocket? = null\n    private var acceptThread: Thread? = null\n\n    private val cellRxBytes = AtomicLong(0)\n    private val usbTxBytes = AtomicLong(0)\n\n    fun metrics(): Pair<Long, Long> = cellRxBytes.get() to usbTxBytes.get()\n\n    fun start() {\n        if (!running.compareAndSet(false, true)) return\n        val ss = ServerSocket()\n        ss.reuseAddress = true\n        ss.bind(InetSocketAddress(\"127.0.0.1\", Protocol.PORT))\n        server = ss\n        val thread = Thread({ acceptLoop(ss) }, \"spefi-accept\")\n        acceptThread = thread\n        thread.start()\n        Log.i(TAG, \"listening on 127.0.0.1:${Protocol.PORT}\")\n    }\n\n    fun stop() {\n        running.set(false)\n        try {\n            server?.close()\n        } catch (_: Exception) {\n        }\n        acceptThread?.join(1500)\n        server = null\n        onMac(false)\n        onFlows(0)\n    }\n\n    private fun acceptLoop(ss: ServerSocket) {\n        while (running.get()) {\n            val client = try {\n                ss.accept()\n            } catch (_: Exception) {\n                break\n            }\n            client.tcpNoDelay = true\n            client.keepAlive = true\n            try {\n                client.sendBufferSize = 512 * 1024\n                client.receiveBufferSize = 512 * 1024\n            } catch (_: Exception) {\n            }\n            onMac(true)\n            try {\n                serve(\n                    { Protocol.readFrame(client.getInputStream()) },\n                    client.getOutputStream(),\n                ) { running.get() }\n            } catch (e: Exception) {\n                Log.i(TAG, \"mac session ended: ${e.message}\")\n            } finally {\n                try {\n                    client.close()\n                } catch (_: Exception) {\n                }\n                onMac(false)\n                onFlows(0)\n            }\n        }\n    }\n\n    fun serveConnection(nextFrame: () -> Protocol.Frame, output: OutputStream) {\n        onMac(true)\n        try {\n            serve(nextFrame, output) { true }\n        } finally {\n            onMac(false)\n            onFlows(0)\n        }\n    }\n\n    private fun write64(value: Long): ByteArray {\n        val b = ByteArray(8)\n        for (i in 0..7) {\n            b[i] = ((value ushr ((7 - i) * 8)) and 0xFFL).toByte()\n        }\n        return b\n    }\n\n    private fun serve(\n        nextFrame: () -> Protocol.Frame,\n        output: OutputStream,\n        active: () -> Boolean,\n    ) {\n        val writer = FrameWriter(output)\n        val tcp = ConcurrentHashMap<Int, TcpLeg>()\n        val udp = ConcurrentHashMap<Int, UdpLeg>()\n        val alive = AtomicBoolean(true)\n\n        fun flowCount() = tcp.size + udp.size\n\n        fun failLink() {\n            if (alive.compareAndSet(true, false)) {\n                onBroken()\n            }\n        }\n\n        try {\n            while (alive.get() && active()) {\n                val frame = nextFrame()\n                when (frame.type) {\n                    Protocol.HELLO -> try {\n                        tcp.values.forEach { it.close() }\n                        udp.values.forEach { it.close() }\n                        tcp.clear()\n                        udp.clear()\n                        cellRxBytes.set(0)\n                        usbTxBytes.set(0)\n                        onFlows(0)\n                        writer.send(Protocol.HELLO_ACK, 0, byteArrayOf(0, Protocol.VERSION.toByte()))\n                    } catch (_: Exception) {\n                        failLink()\n                    }\n                    Protocol.PING -> try {\n                        writer.send(Protocol.PONG, 0, write64(usbTxBytes.get()))\n                    } catch (_: Exception) {\n                        failLink()\n                    }\n                    Protocol.TCP_OPEN -> openTcp(frame.id, frame.payload, writer, tcp, alive, ::failLink, ::flowCount)\n                    Protocol.TCP_DATA -> {\n                        val leg = tcp[frame.id] ?: continue\n                        if (!leg.enqueue(frame.payload)) {\n                            closeTcp(frame.id, tcp, writer, alive, ::failLink, ::flowCount)\n                        }\n                    }\n                    Protocol.TCP_CLOSE -> {\n                        val leg = tcp.remove(frame.id) ?: continue\n                        leg.finishOutput()\n                        onFlows(flowCount())\n                    }\n                    Protocol.UDP_OPEN -> openUdp(frame.id, frame.payload, writer, udp, alive, ::failLink, ::flowCount)\n                    Protocol.UDP_DATA -> udp[frame.id]?.send(frame.payload)\n                    Protocol.UDP_CLOSE -> {\n                        udp.remove(frame.id)?.close()\n                        onFlows(flowCount())\n                    }\n                }\n            }\n        } catch (_: EOFException) {\n        } catch (_: Exception) {\n        } finally {\n            alive.set(false)\n            tcp.values.forEach { it.close() }\n            udp.values.forEach { it.close() }\n            tcp.clear()\n            udp.clear()\n        }\n    }\n\n    private fun openTcp(\n        id: Int,\n        payload: ByteArray,\n        writer: FrameWriter,\n        tcp: ConcurrentHashMap<Int, TcpLeg>,\n        alive: AtomicBoolean,\n        failLink: () -> Unit,\n        flowCount: () -> Int,\n    ) {\n        val (host, port) = try {\n            Protocol.parseEndpoint(payload)\n        } catch (_: Exception) {\n            try {\n                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(1))\n            } catch (_: Exception) {\n                failLink()\n            }\n            return\n        }\n        Thread({\n            val socket = Socket()\n            var leg: TcpLeg? = null\n            try {\n                socket.tcpNoDelay = true\n                socket.keepAlive = true\n                socket.sendBufferSize = 256 * 1024\n                socket.receiveBufferSize = 256 * 1024\n                cellular.bind(socket)\n                socket.connect(InetSocketAddress(host, port), 12_000)\n                val created = TcpLeg(socket, alive) {\n                    closeTcp(id, tcp, writer, alive, failLink, flowCount)\n                }\n                leg = created\n                tcp[id] = created\n                created.start(id)\n                try {\n                    writer.send(Protocol.TCP_OPEN_OK, id)\n                } catch (_: Exception) {\n                    failLink()\n                    return@Thread\n                }\n                onFlows(flowCount())\n                val buf = ByteArray(12 * 1024)\n                val remote = socket.getInputStream()\n                while (alive.get()) {\n                    val n = remote.read(buf)\n                    if (n < 0) break\n                    if (n == 0) continue\n                    cellRxBytes.addAndGet(n.toLong())\n                    try {\n                        writer.send(Protocol.TCP_DATA, id, buf.copyOf(n))\n                        usbTxBytes.addAndGet(n.toLong())\n                    } catch (_: Exception) {\n                        failLink()\n                        break\n                    }\n                }\n            } catch (_: Exception) {\n                if (tcp[id] == null && alive.get()) {\n                    try {\n                        writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(2))\n                    } catch (_: Exception) {\n                        failLink()\n                    }\n                }\n            } finally {\n                tcp.remove(id)?.close()\n                leg?.close()\n                try {\n                    socket.close()\n                } catch (_: Exception) {\n                }\n                if (alive.get()) {\n                    try {\n                        writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(0))\n                    } catch (_: Exception) {\n                        failLink()\n                    }\n                }\n                onFlows(flowCount())\n            }\n        }, \"spefi-tcp-$id\").start()\n    }\n\n    private fun closeTcp(\n        id: Int,\n        tcp: ConcurrentHashMap<Int, TcpLeg>,\n        writer: FrameWriter,\n        alive: AtomicBoolean,\n        failLink: () -> Unit,\n        flowCount: () -> Int,\n    ) {\n        val leg = tcp.remove(id) ?: return\n        leg.close()\n        if (alive.get()) {\n            try {\n                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(1))\n            } catch (_: Exception) {\n                failLink()\n            }\n        }\n        onFlows(flowCount())\n    }\n\n    private fun openUdp(\n        id: Int,\n        payload: ByteArray,\n        writer: FrameWriter,\n        udp: ConcurrentHashMap<Int, UdpLeg>,\n        alive: AtomicBoolean,\n        failLink: () -> Unit,\n        flowCount: () -> Int,\n    ) {\n        if (udp.containsKey(id)) return\n        val (host, port) = try {\n            Protocol.parseEndpoint(payload)\n        } catch (_: Exception) {\n            return\n        }\n        try {\n            val leg = UdpLeg(host, port, cellular, writer, id, alive, cellRxBytes, usbTxBytes, failLink) {\n                udp.remove(id)\n                onFlows(flowCount())\n            }\n            udp[id] = leg\n            leg.start()\n            onFlows(flowCount())\n        } catch (_: Exception) {\n            if (alive.get()) {\n                try {\n                    writer.send(Protocol.UDP_CLOSE, id)\n                } catch (_: Exception) {\n                    failLink()\n                }\n            }\n        }\n    }\n\n    private class TcpLeg(\n        private val socket: Socket,\n        private val alive: AtomicBoolean,\n        private val onError: () -> Unit,\n    ) {\n        private val queue = LinkedBlockingQueue<ByteArray>(256)\n        @Volatile private var closed = false\n\n        fun start(id: Int) {\n            Thread({\n                try {\n                    val out = socket.getOutputStream()\n                    while (alive.get() && !closed) {\n                        val chunk = queue.poll(500, TimeUnit.MILLISECONDS) ?: continue\n                        if (chunk.isEmpty()) {\n                            try {\n                                socket.shutdownOutput()\n                            } catch (_: Exception) {\n                            }\n                            break\n                        }\n                        out.write(chunk)\n                    }\n                } catch (_: Exception) {\n                    if (!closed) onError()\n                }\n            }, \"spefi-tcp-w-$id\").start()\n        }\n\n        fun enqueue(data: ByteArray): Boolean {\n            if (closed) return false\n            if (data.isEmpty()) return true\n            return try {\n                queue.offer(data, 200, TimeUnit.MILLISECONDS)\n            } catch (_: Exception) {\n                false\n            }\n        }\n\n        fun finishOutput() {\n            if (!closed && !queue.offer(ByteArray(0))) {\n                try {\n                    socket.shutdownOutput()\n                } catch (_: Exception) {\n                }\n            }\n        }\n\n        fun close() {\n            closed = true\n            queue.clear()\n            try {\n                socket.close()\n            } catch (_: Exception) {\n            }\n        }\n    }\n\n    private class UdpLeg(\n        private val host: InetAddress,\n        private val port: Int,\n        cellular: CellularBinder,\n        private val writer: FrameWriter,\n        private val id: Int,\n        private val alive: AtomicBoolean,\n        private val cellRxBytes: AtomicLong,\n        private val usbTxBytes: AtomicLong,\n        private val failLink: () -> Unit,\n        private val onDead: () -> Unit,\n    ) {\n        private val socket = DatagramSocket(null).apply {\n            reuseAddress = true\n            soTimeout = 1500\n            cellular.bind(this)\n            bind(InetSocketAddress(0))\n        }\n        @Volatile private var last = System.nanoTime()\n        private var thread: Thread? = null\n\n        fun start() {\n            val t = Thread({\n                val buf = ByteArray(4096)\n                try {\n                    while (alive.get()) {\n                        if (System.nanoTime() - last > 45_000_000_000L) break\n                        val packet = DatagramPacket(buf, buf.size)\n                        try {\n                            socket.receive(packet)\n                        } catch (_: SocketTimeoutException) {\n                            continue\n                        }\n                        last = System.nanoTime()\n                        cellRxBytes.addAndGet(packet.length.toLong())\n                        try {\n                            writer.send(Protocol.UDP_DATA, id, packet.data.copyOf(packet.length))\n                            usbTxBytes.addAndGet(packet.length.toLong())\n                        } catch (_: Exception) {\n                            failLink()\n                            break\n                        }\n                    }\n                } catch (_: Exception) {\n                } finally {\n                    close()\n                    if (alive.get()) {\n                        try {\n                            writer.send(Protocol.UDP_CLOSE, id)\n                        } catch (_: Exception) {\n                            failLink()\n                        }\n                    }\n                    onDead()\n                }\n            }, \"spefi-udp-$id\")\n            thread = t\n            t.start()\n        }\n\n        fun send(payload: ByteArray) {\n            last = System.nanoTime()\n            try {\n                socket.send(DatagramPacket(payload, payload.size, host, port))\n            } catch (_: Exception) {\n            }\n        }\n\n        fun close() {\n            try {\n                socket.close()\n            } catch (_: Exception) {\n            }\n        }\n    }\n\n    companion object {\n        private const val TAG = \"Spefi\"\n    }\n}\n"
	},
	{
		path: "android/.../CellularBinder.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport android.content.Context\nimport android.net.ConnectivityManager\nimport android.net.Network\nimport android.net.NetworkCapabilities\nimport android.net.NetworkRequest\nimport java.net.DatagramSocket\nimport java.net.Socket\n\n/**\n * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)\n * cannot steal the 5G path. The Mac's packets never enter a VPN on this phone;\n * they leave through ordinary sockets on the mobile network.\n */\nclass CellularBinder(\n    context: Context,\n    private val onChanged: (Boolean) -> Unit,\n) {\n    private val cm = context.getSystemService(ConnectivityManager::class.java)\n    @Volatile var network: Network? = null\n        private set\n\n    private val callback = object : ConnectivityManager.NetworkCallback() {\n        override fun onAvailable(network: Network) {\n            this@CellularBinder.network = network\n            cm.bindProcessToNetwork(network)\n            onChanged(true)\n        }\n\n        override fun onLost(network: Network) {\n            if (this@CellularBinder.network == network) {\n                this@CellularBinder.network = null\n                cm.bindProcessToNetwork(null)\n                onChanged(false)\n            }\n        }\n    }\n\n    fun start() {\n        val request = NetworkRequest.Builder()\n            .addTransportType(NetworkCapabilities.TRANSPORT_CELLULAR)\n            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)\n            .build()\n        cm.requestNetwork(request, callback)\n    }\n\n    fun stop() {\n        try {\n            cm.unregisterNetworkCallback(callback)\n        } catch (_: Exception) {\n        }\n        cm.bindProcessToNetwork(null)\n        network = null\n    }\n\n    fun bind(socket: Socket) {\n        network?.bindSocket(socket)\n    }\n\n    fun bind(socket: DatagramSocket) {\n        network?.bindSocket(socket)\n    }\n}\n"
	},
	{
		path: "android/.../TetherService.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport android.app.Notification\nimport android.app.NotificationChannel\nimport android.app.NotificationManager\nimport android.app.PendingIntent\nimport android.app.Service\nimport android.content.BroadcastReceiver\nimport android.content.Context\nimport android.content.Intent\nimport android.content.IntentFilter\nimport android.content.pm.ServiceInfo\nimport android.hardware.usb.UsbAccessory\nimport android.hardware.usb.UsbManager\nimport android.os.Binder\nimport android.os.Build\nimport android.os.Handler\nimport android.os.IBinder\nimport android.os.Looper\nimport android.os.ParcelFileDescriptor\nimport android.os.PowerManager\nimport android.util.Log\nimport java.io.FileInputStream\nimport java.io.FileOutputStream\n\nclass TetherService : Service() {\n    data class Snapshot(\n        val running: Boolean = false,\n        val macConnected: Boolean = false,\n        val cellular: Boolean = false,\n        val flows: Int = 0,\n        val sentPct: Int = 0,\n        val sentMbps: Double = 0.0,\n        val detail: String = \"Stopped\",\n    )\n\n    inner class LocalBinder : Binder() {\n        fun snapshot(): Snapshot = this@TetherService.snapshot\n        fun isRunning(): Boolean = started\n    }\n\n    @Volatile private var snapshot = Snapshot()\n    @Volatile private var started = false\n    @Volatile private var activeSession: RelayServer? = null\n\n    private var relay: RelayServer? = null\n    private var cellular: CellularBinder? = null\n    private var wakeLock: PowerManager.WakeLock? = null\n    private var accessoryPfd: ParcelFileDescriptor? = null\n    private var accessoryThread: Thread? = null\n    private var detachRegistered = false\n    private val gate = Any()\n    private val usbGate = Any()\n    private val main = Handler(Looper.getMainLooper())\n\n    private var lastCellRx: Long = 0\n    private var lastUsbTx: Long = 0\n    private var lastMeterNs: Long = 0\n\n    private val accessoryWatchdog = object : Runnable {\n        override fun run() {\n            if (!started) return\n            val idle = synchronized(usbGate) {\n                accessoryPfd == null && accessoryThread?.isAlive != true\n            }\n            if (idle) claimAttached()\n            main.postDelayed(this, 1500)\n        }\n    }\n\n    private val metricsTicker = object : Runnable {\n        override fun run() {\n            if (!started) return\n            val now = System.nanoTime()\n            val session = activeSession ?: relay\n            val connected = snapshot.macConnected\n            if (connected && session != null) {\n                val (cellRx, usbTx) = session.metrics()\n                val elapsedSec = if (lastMeterNs > 0) (now - lastMeterNs) / 1_000_000_000.0 else 5.0\n                val deltaCell = (cellRx - lastCellRx).coerceAtLeast(0L)\n                val deltaUsb = (usbTx - lastUsbTx).coerceAtLeast(0L)\n                val mbps = if (elapsedSec > 0.1) (deltaUsb * 8.0) / (elapsedSec * 1_000_000.0) else 0.0\n                val pct = if (deltaCell > 0L) {\n                    ((deltaUsb * 100.0) / deltaCell).toInt().coerceIn(0, 100)\n                } else {\n                    100\n                }\n                lastCellRx = cellRx\n                lastUsbTx = usbTx\n                lastMeterNs = now\n                publish(notify = false) { it.copy(sentPct = pct, sentMbps = mbps) }\n            } else {\n                lastCellRx = 0\n                lastUsbTx = 0\n                lastMeterNs = now\n                if (snapshot.sentPct != 0 || snapshot.sentMbps != 0.0) {\n                    publish(notify = false) { it.copy(sentPct = 0, sentMbps = 0.0) }\n                }\n            }\n            main.postDelayed(this, 5000)\n        }\n    }\n\n    private val detachReceiver = object : BroadcastReceiver() {\n        override fun onReceive(context: Context?, intent: Intent?) {\n            if (intent?.action != UsbManager.ACTION_USB_ACCESSORY_DETACHED) return\n            closeAccessory()\n            publish {\n                it.copy(\n                    macConnected = false,\n                    flows = 0,\n                    sentPct = 0,\n                    sentMbps = 0.0,\n                    detail = \"Cable unplugged. Plug it back in. The relay stays awake.\",\n                )\n            }\n        }\n    }\n\n    override fun onBind(intent: Intent?): IBinder = LocalBinder()\n\n    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {\n        if (intent?.action == ACTION_STOP) {\n            shutdown()\n            stopSelf()\n            return START_NOT_STICKY\n        }\n        ensureCore()\n        if (intent?.getBooleanExtra(EXTRA_ADB, false) == true) startAdbRelay()\n        val accessory = accessoryExtra(intent)\n        if (accessory != null) openAccessory(accessory) else claimAttached()\n        return START_STICKY\n    }\n\n    override fun onDestroy() {\n        shutdown()\n        super.onDestroy()\n    }\n\n    private fun ensureCore() {\n        if (started) return\n        started = true\n        promoteToForeground(\"Starting cellular relay\")\n        val pm = getSystemService(PowerManager::class.java)\n        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, \"spefi:tether\").apply {\n            setReferenceCounted(false)\n            acquire()\n        }\n        val filter = IntentFilter(UsbManager.ACTION_USB_ACCESSORY_DETACHED)\n        if (Build.VERSION.SDK_INT >= 33) {\n            registerReceiver(detachReceiver, filter, RECEIVER_NOT_EXPORTED)\n        } else {\n            @Suppress(\"UnspecifiedRegisterReceiverFlag\")\n            registerReceiver(detachReceiver, filter)\n        }\n        detachRegistered = true\n        val binder = CellularBinder(this) { up ->\n            publish { it.copy(cellular = up) }\n        }\n        cellular = binder\n        binder.start()\n        lastCellRx = 0\n        lastUsbTx = 0\n        lastMeterNs = System.nanoTime()\n        main.removeCallbacks(accessoryWatchdog)\n        main.postDelayed(accessoryWatchdog, 1500)\n        main.removeCallbacks(metricsTicker)\n        main.postDelayed(metricsTicker, 5000)\n        Log.i(\n            TAG,\n            \"AOA ${AoaIdentity.MANUFACTURER} ${AoaIdentity.MODEL} ${AoaIdentity.DESCRIPTION} ${AoaIdentity.VERSION} ${AoaIdentity.URI} ${AoaIdentity.SERIAL}\",\n        )\n        publish { _ ->\n            Snapshot(\n                running = true,\n                macConnected = false,\n                cellular = binder.network != null,\n                flows = 0,\n                sentPct = 0,\n                sentMbps = 0.0,\n                detail = \"Waiting for the USB accessory\",\n            )\n        }\n    }\n\n    private fun startAdbRelay() {\n        if (relay != null) return\n        val binder = cellular ?: return\n        val server = RelayServer(\n            cellular = binder,\n            onMac = { connected ->\n                publish {\n                    it.copy(\n                        macConnected = connected,\n                        flows = if (connected) it.flows else 0,\n                        sentPct = if (connected) 100 else 0,\n                        sentMbps = if (connected) it.sentMbps else 0.0,\n                    )\n                }\n            },\n            onFlows = { n -> publish { it.copy(flows = n) } },\n        )\n        relay = server\n        server.start()\n        publish { it.copy(detail = \"ADB fallback listening on 127.0.0.1:${Protocol.PORT}\") }\n    }\n\n    private fun claimAttached() {\n        val usb = getSystemService(UsbManager::class.java) ?: return\n        val list = usb.accessoryList ?: return\n        for (accessory in list) {\n            if (usb.hasPermission(accessory)) openAccessory(accessory)\n        }\n    }\n\n    private fun openAccessory(accessory: UsbAccessory) {\n        val binder = cellular ?: return\n        synchronized(usbGate) {\n            if (accessoryThread?.isAlive == true) return\n            val usb = getSystemService(UsbManager::class.java)\n            if (!usb.hasPermission(accessory)) {\n                publish { it.copy(detail = \"Accept the USB accessory prompt, then tap start again.\") }\n                return\n            }\n            val pfd = usb.openAccessory(accessory)\n            if (pfd == null) {\n                publish { it.copy(detail = \"Could not open the USB accessory.\") }\n                return\n            }\n            accessoryPfd = pfd\n            val thread = Thread({\n                val session = RelayServer(\n                    cellular = binder,\n                    onMac = { connected ->\n                        if (connected) {\n                            lastCellRx = 0\n                            lastUsbTx = 0\n                            lastMeterNs = System.nanoTime()\n                        }\n                        publish {\n                            it.copy(\n                                macConnected = connected,\n                                flows = if (connected) it.flows else 0,\n                                sentPct = if (connected) 100 else 0,\n                                sentMbps = if (connected) it.sentMbps else 0.0,\n                            )\n                        }\n                    },\n                    onFlows = { n -> publish { it.copy(flows = n) } },\n                    onBroken = { closeAccessory() },\n                )\n                activeSession = session\n                try {\n                    val input = FileInputStream(pfd.fileDescriptor)\n                    val output = FileOutputStream(pfd.fileDescriptor)\n                    val reader = AccessoryReader(input)\n                    publish { it.copy(detail = \"USB accessory open\") }\n                    session.serveConnection({ reader.readFrame() }, output)\n                } catch (e: Exception) {\n                    Log.i(TAG, \"accessory ended: ${e.message}\")\n                } finally {\n                    if (activeSession === session) activeSession = null\n                    closeAccessory()\n                    synchronized(usbGate) {\n                        if (accessoryThread === Thread.currentThread()) {\n                            accessoryThread = null\n                        }\n                    }\n                    publish {\n                        it.copy(\n                            macConnected = false,\n                            flows = 0,\n                            sentPct = 0,\n                            sentMbps = 0.0,\n                            detail = \"\",\n                        )\n                    }\n                }\n            }, \"spefi-aoa\")\n            accessoryThread = thread\n            thread.start()\n        }\n    }\n\n    private fun closeAccessory() {\n        val pfd: ParcelFileDescriptor?\n        synchronized(usbGate) {\n            pfd = accessoryPfd\n            accessoryPfd = null\n        }\n        try {\n            pfd?.close()\n        } catch (_: Exception) {\n        }\n    }\n\n    private fun shutdown() {\n        if (!started && relay == null && accessoryThread == null) return\n        started = false\n        main.removeCallbacks(accessoryWatchdog)\n        main.removeCallbacks(metricsTicker)\n        activeSession = null\n        closeAccessory()\n        accessoryThread?.join(1500)\n        accessoryThread = null\n        relay?.stop()\n        relay = null\n        cellular?.stop()\n        cellular = null\n        if (detachRegistered) {\n            try {\n                unregisterReceiver(detachReceiver)\n            } catch (_: Exception) {\n            }\n            detachRegistered = false\n        }\n        wakeLock?.let { if (it.isHeld) it.release() }\n        wakeLock = null\n        snapshot = Snapshot()\n        stopForeground(STOP_FOREGROUND_REMOVE)\n    }\n\n    private fun detailLine(mac: Boolean, cell: Boolean, flows: Int): String {\n        val cellText = if (cell) \"cellular pinned\" else \"waiting for cellular\"\n        val macText = if (mac) \"Mac connected\" else \"waiting for Mac\"\n        return \"$macText · $cellText · $flows flows\"\n    }\n\n    private fun publish(notify: Boolean = true, transform: (Snapshot) -> Snapshot) {\n        val next: Snapshot\n        val changedDetail: Boolean\n        synchronized(gate) {\n            val prevDetail = snapshot.detail\n            val base = transform(snapshot)\n            next = base.copy(\n                running = started,\n                detail = if (base.detail == snapshot.detail || base.detail.isEmpty()) {\n                    detailLine(base.macConnected, base.cellular, base.flows)\n                } else {\n                    base.detail\n                },\n            )\n            changedDetail = next.detail != prevDetail\n            snapshot = next\n        }\n        if (notify && changedDetail) {\n            main.post {\n                if (started) promoteToForeground(next.detail)\n            }\n        }\n    }\n\n    private fun promoteToForeground(text: String) {\n        val nm = getSystemService(NotificationManager::class.java)\n        if (Build.VERSION.SDK_INT >= 26) {\n            nm.createNotificationChannel(\n                NotificationChannel(CHANNEL, \"USB tether\", NotificationManager.IMPORTANCE_LOW),\n            )\n        }\n        val stop = PendingIntent.getService(\n            this,\n            1,\n            Intent(this, TetherService::class.java).setAction(ACTION_STOP),\n            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,\n        )\n        val open = PendingIntent.getActivity(\n            this,\n            2,\n            Intent(this, MainActivity::class.java),\n            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,\n        )\n        val notification: Notification = Notification.Builder(this, CHANNEL)\n            .setSmallIcon(android.R.drawable.stat_sys_upload)\n            .setContentTitle(\"Spefi USB tether\")\n            .setContentText(text)\n            .setOngoing(true)\n            .setOnlyAlertOnce(true)\n            .setContentIntent(open)\n            .addAction(0, \"Stop\", stop)\n            .build()\n        if (Build.VERSION.SDK_INT >= 34) {\n            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)\n        } else {\n            startForeground(NOTIF_ID, notification)\n        }\n    }\n\n    companion object {\n        const val ACTION_STOP = \"dev.spefi.tether.STOP\"\n        const val EXTRA_ADB = \"dev.spefi.tether.ADB\"\n        private const val CHANNEL = \"spefi\"\n        private const val NOTIF_ID = 7\n        private const val TAG = \"Spefi\"\n\n        fun accessoryExtra(intent: Intent?): UsbAccessory? {\n            if (intent == null) return null\n            return if (Build.VERSION.SDK_INT >= 33) {\n                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY, UsbAccessory::class.java)\n            } else {\n                @Suppress(\"DEPRECATION\")\n                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY)\n            }\n        }\n    }\n}\n"
	},
	{
		path: "android/.../MainActivity.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport android.Manifest\nimport android.animation.ValueAnimator\nimport android.app.ActivityManager\nimport android.content.BroadcastReceiver\nimport android.content.ComponentName\nimport android.content.Context\nimport android.content.Intent\nimport android.content.IntentFilter\nimport android.content.ServiceConnection\nimport android.content.pm.PackageManager\nimport android.content.res.ColorStateList\nimport android.graphics.Color\nimport android.hardware.usb.UsbAccessory\nimport android.hardware.usb.UsbManager\nimport android.net.Uri\nimport android.os.Build\nimport android.os.Bundle\nimport android.os.Handler\nimport android.os.IBinder\nimport android.os.Looper\nimport android.os.PowerManager\nimport android.provider.Settings\nimport android.view.HapticFeedbackConstants\nimport android.view.View\nimport android.view.animation.AccelerateDecelerateInterpolator\nimport android.view.animation.DecelerateInterpolator\nimport android.widget.CheckBox\nimport android.widget.TextView\nimport android.widget.Toast\nimport androidx.appcompat.app.AppCompatActivity\nimport androidx.core.app.ActivityCompat\nimport androidx.core.view.ViewCompat\nimport androidx.core.view.WindowCompat\nimport androidx.core.view.WindowInsetsCompat\nimport com.google.android.material.button.MaterialButton\nimport com.google.android.material.materialswitch.MaterialSwitch\nimport java.util.Locale\n\nclass MainActivity : AppCompatActivity() {\n    private val handler = Handler(Looper.getMainLooper())\n    private val tick = object : Runnable {\n        override fun run() {\n            render()\n            handler.postDelayed(this, 400)\n        }\n    }\n\n    private val connection = object : ServiceConnection {\n        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {\n            boundBinder = binder as? TetherService.LocalBinder\n            render()\n        }\n\n        override fun onServiceDisconnected(name: ComponentName?) {\n            boundBinder = null\n            render()\n        }\n    }\n\n    private var boundBinder: TetherService.LocalBinder? = null\n    private var permissionRegistered = false\n    private var updatingBgSwitch = false\n    private var appliedFace = Face.NONE\n    private var breath: ValueAnimator? = null\n    private val tinters = HashMap<View, ValueAnimator>()\n\n    private val permissionReceiver = object : BroadcastReceiver() {\n        override fun onReceive(context: Context?, intent: Intent?) {\n            if (intent?.action != ACTION_USB_PERMISSION) return\n            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)\n            val accessory = TetherService.accessoryExtra(intent) ?: return\n            if (granted) startTether(accessory)\n        }\n    }\n\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        setContentView(R.layout.activity_main)\n        WindowCompat.setDecorFitsSystemWindows(window, false)\n        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.root)) { view, insets ->\n            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())\n            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)\n            insets\n        }\n        val debugToggle = findViewById<TextView>(R.id.debug_toggle)\n        val debugPanel = findViewById<View>(R.id.debug_panel)\n        debugToggle.setOnClickListener {\n            val opening = debugPanel.visibility != View.VISIBLE\n            debugPanel.visibility = if (opening) View.VISIBLE else View.GONE\n            debugToggle.text = getString(if (opening) R.string.debug_hide else R.string.debug)\n        }\n        if (Build.VERSION.SDK_INT >= 33 &&\n            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED\n        ) {\n            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)\n        }\n        findViewById<MaterialButton>(R.id.toggle).setOnClickListener { toggle() }\n\n        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)\n        bgSwitch.thumbTintList = ColorStateList(\n            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),\n            intArrayOf(Color.parseColor(\"#F3F0E8\"), Color.parseColor(\"#8B93A3\")),\n        )\n        bgSwitch.trackTintList = ColorStateList(\n            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),\n            intArrayOf(Color.parseColor(\"#1E4A36\"), Color.parseColor(\"#1A1F28\")),\n        )\n        bgSwitch.trackDecorationTintList = ColorStateList.valueOf(Color.TRANSPARENT)\n        bgSwitch.setOnCheckedChangeListener { _, wantAllowed ->\n            if (updatingBgSwitch) return@setOnCheckedChangeListener\n            val realAllowed = isBackgroundAllowed()\n            updatingBgSwitch = true\n            bgSwitch.isChecked = realAllowed\n            updatingBgSwitch = false\n            openBackgroundSettings(wantAllowed)\n        }\n        findViewById<View>(R.id.bg_card).setOnClickListener {\n            openBackgroundSettings(!isBackgroundAllowed())\n        }\n        syncBackgroundSwitch()\n        handleUsb(intent)\n    }\n\n    override fun onNewIntent(intent: Intent) {\n        super.onNewIntent(intent)\n        setIntent(intent)\n        handleUsb(intent)\n    }\n\n    override fun onResume() {\n        super.onResume()\n        syncBackgroundSwitch()\n    }\n\n    override fun onWindowFocusChanged(hasFocus: Boolean) {\n        super.onWindowFocusChanged(hasFocus)\n        if (hasFocus) syncBackgroundSwitch()\n    }\n\n    override fun onStart() {\n        super.onStart()\n        val filter = IntentFilter(ACTION_USB_PERMISSION)\n        if (Build.VERSION.SDK_INT >= 33) {\n            registerReceiver(permissionReceiver, filter, RECEIVER_NOT_EXPORTED)\n        } else {\n            @Suppress(\"UnspecifiedRegisterReceiverFlag\")\n            registerReceiver(permissionReceiver, filter)\n        }\n        permissionRegistered = true\n        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)\n        handler.post(tick)\n    }\n\n    override fun onStop() {\n        handler.removeCallbacks(tick)\n        breath?.cancel()\n        breath = null\n        tinters.values.forEach { it.cancel() }\n        tinters.clear()\n        appliedFace = Face.NONE\n        if (permissionRegistered) {\n            try {\n                unregisterReceiver(permissionReceiver)\n            } catch (_: Exception) {\n            }\n            permissionRegistered = false\n        }\n        try {\n            unbindService(connection)\n        } catch (_: Exception) {\n        }\n        super.onStop()\n    }\n\n    private fun handleUsb(intent: Intent?) {\n        val accessory = TetherService.accessoryExtra(intent) ?: return\n        startTether(accessory)\n    }\n\n    private fun toggle() {\n        findViewById<View>(R.id.toggle).performHapticFeedback(\n            if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CONTEXT_CLICK,\n        )\n        val running = boundBinder?.isRunning() == true\n        if (running) {\n            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))\n            return\n        }\n        val usb = getSystemService(UsbManager::class.java)\n        val accessory = usb.accessoryList?.firstOrNull()\n        if (accessory != null && !usb.hasPermission(accessory)) {\n            val flags = PendingIntentFlags()\n            val pending = android.app.PendingIntent.getBroadcast(\n                this,\n                3,\n                Intent(ACTION_USB_PERMISSION).setPackage(packageName),\n                flags,\n            )\n            usb.requestPermission(accessory, pending)\n            return\n        }\n        startTether(accessory)\n    }\n\n    private fun startTether(accessory: UsbAccessory?) {\n        val adb = findViewById<CheckBox>(R.id.adb_fallback).isChecked\n        val intent = Intent(this, TetherService::class.java)\n            .putExtra(TetherService.EXTRA_ADB, adb)\n        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)\n        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)\n    }\n\n    private fun PendingIntentFlags(): Int {\n        return if (Build.VERSION.SDK_INT >= 31) {\n            android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT\n        } else {\n            android.app.PendingIntent.FLAG_UPDATE_CURRENT\n        }\n    }\n\n    private fun isOplusDevice(): Boolean {\n        val brand = \"${Build.MANUFACTURER} ${Build.BRAND}\".lowercase(Locale.US)\n        return brand.contains(\"oppo\") || brand.contains(\"oneplus\") || brand.contains(\"realme\")\n    }\n\n    private fun backgroundState(): Pair<Boolean, Boolean> {\n        val pm = getSystemService(PowerManager::class.java)\n        val am = getSystemService(ActivityManager::class.java)\n        val ignoringDoze = pm.isIgnoringBatteryOptimizations(packageName)\n        val restricted = if (Build.VERSION.SDK_INT >= 28) am.isBackgroundRestricted else false\n        return ignoringDoze to restricted\n    }\n\n    private fun isBackgroundAllowed(): Boolean {\n        val (ignoringDoze, restricted) = backgroundState()\n        return ignoringDoze && !restricted\n    }\n\n    private fun syncBackgroundSwitch() {\n        val (ignoringDoze, restricted) = backgroundState()\n        val allowed = ignoringDoze && !restricted\n        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)\n        val bgSub = findViewById<TextView>(R.id.bg_subtitle)\n        val bgDot = findViewById<View>(R.id.bg_dot)\n        if (bgSwitch.isChecked != allowed) {\n            updatingBgSwitch = true\n            bgSwitch.isChecked = allowed\n            updatingBgSwitch = false\n        }\n        bgDot.backgroundTintList = ColorStateList.valueOf(if (allowed) EMERALD else COPPER)\n        bgSub.text = when {\n            allowed -> \"On · unrestricted in Android battery settings\"\n            restricted -> \"Off · tap to enable Battery usage → Allow background activity\"\n            isOplusDevice() -> \"Off · tap to open Battery usage → Allow background activity\"\n            else -> \"Off · tap to allow unrestricted background running\"\n        }\n    }\n\n    private fun openBackgroundSettings(wantAllowed: Boolean) {\n        val (ignoringDoze, restricted) = backgroundState()\n        val openAppInfo: (String) -> Unit = { hint ->\n            Toast.makeText(this, hint, Toast.LENGTH_LONG).show()\n            val intent = Intent(\n                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,\n                Uri.parse(\"package:$packageName\"),\n            )\n            try {\n                startActivity(intent)\n            } catch (_: Exception) {\n                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))\n            }\n        }\n\n        if (!wantAllowed) {\n            openAppInfo(\"Open Battery usage to turn off Allow background activity\")\n            return\n        }\n\n        if (restricted || isOplusDevice()) {\n            openAppInfo(\"Tap Battery usage → enable Allow background activity\")\n            return\n        }\n\n        if (!ignoringDoze) {\n            val intent = Intent(\n                Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,\n                Uri.parse(\"package:$packageName\"),\n            )\n            try {\n                startActivity(intent)\n            } catch (_: Exception) {\n                openAppInfo(\"Open Battery usage → select Unrestricted\")\n            }\n        } else {\n            openAppInfo(\"Open Battery usage to verify Unrestricted is selected\")\n        }\n    }\n\n    private fun render() {\n        syncBackgroundSwitch()\n        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()\n        val adb = findViewById<CheckBox>(R.id.adb_fallback)\n        val adbHint = findViewById<TextView>(R.id.adb_hint)\n        val face = faceOf(snap, adb.isChecked)\n        val status = findViewById<TextView>(R.id.status)\n        val detail = findViewById<TextView>(R.id.detail)\n        val toggle = findViewById<MaterialButton>(R.id.toggle)\n        val pipe = findViewById<TextView>(R.id.pipe_value)\n        val cell = findViewById<TextView>(R.id.cell_value)\n        val transfer = findViewById<TextView>(R.id.transfer_value)\n        val wake = findViewById<TextView>(R.id.wake_badge)\n        val mbps = findViewById<TextView>(R.id.meter_mbps)\n        val pct = findViewById<TextView>(R.id.meter_pct)\n        val meter = findViewById<DeliveryMeterView>(R.id.meter_view)\n        val kicker = findViewById<TextView>(R.id.bay_kicker)\n        val caption = findViewById<TextView>(R.id.bay_caption)\n        val engineer = findViewById<TextView>(R.id.engineer_detail)\n\n        val label = faceLabel(face)\n        status.text = label\n        kicker.text = label\n        caption.text = faceCaption(face)\n        detail.text = faceDetail(face, snap)\n        engineer.text = snap.detail.ifBlank { \"—\" }\n\n        cell.text = if (snap.cellular) \"Pinned\" else \"Searching\"\n        cell.setTextColor(when {\n            snap.cellular && snap.macConnected -> EMERALD\n            snap.cellular -> COPPER\n            else -> SLATE\n        })\n        pipe.text = when {\n            snap.macConnected && adb.isChecked -> \"Debug\"\n            snap.macConnected -> \"Live\"\n            else -> \"Waiting\"\n        }\n        pipe.setTextColor(when {\n            snap.macConnected && adb.isChecked -> SKY\n            snap.macConnected -> EMERALD\n            else -> SLATE\n        })\n        transfer.text = snap.flows.toString()\n        transfer.setTextColor(if (snap.flows > 0) IVORY else SLATE)\n        wake.text = if (snap.running) \"Active\" else \"Off\"\n        wake.setTextColor(if (snap.running) EMERALD else SLATE)\n\n        val meterColor = when {\n            !snap.macConnected -> RAIL_IDLE\n            snap.sentPct >= 90 -> EMERALD\n            snap.sentPct >= 60 -> WARN\n            else -> DROP\n        }\n        mbps.text = if (snap.macConnected) String.format(Locale.US, \"%.1f\", snap.sentMbps) else \"—\"\n        pct.text = if (snap.macConnected) \"${snap.sentPct}%\" else \"—\"\n        pct.setTextColor(if (snap.macConnected) meterColor else SLATE)\n        meter.setReading(if (snap.macConnected) snap.sentPct else 0, meterColor)\n\n        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)\n        if (face != appliedFace) {\n            appliedFace = face\n            val accent = faceAccent(face)\n            val standby = face == Face.STANDBY\n            tint(findViewById(R.id.bay_rail), accent)\n            tint(findViewById(R.id.status_led), accent)\n            tint(findViewById(R.id.bay_led), accent)\n            tint(toggle, if (standby) IVORY else BUTTON_LIVE)\n            toggle.setTextColor(if (standby) INK else IVORY)\n            toggle.strokeWidth = dp(1)\n            toggle.strokeColor = ColorStateList.valueOf(if (standby) Color.parseColor(\"#D9D2C6\") else Color.parseColor(\"#2A313C\"))\n            status.setTextColor(if (standby) SLATE else accent)\n            kicker.setTextColor(IVORY)\n        }\n        setBreathing(snap.running)\n\n        adb.isEnabled = !snap.running\n        adb.alpha = if (snap.running) 0.4f else 1.0f\n        adbHint.visibility = if (snap.running) View.VISIBLE else View.GONE\n    }\n\n    private fun faceOf(snap: TetherService.Snapshot, adb: Boolean): Face {\n        if (!snap.running) return Face.STANDBY\n        if (snap.macConnected && adb) return Face.DEBUG\n        if (snap.macConnected && snap.sentPct < 60) return Face.WEAK\n        if (snap.macConnected) return Face.LINKED\n        if (snap.cellular) return Face.READY\n        return Face.SEARCHING\n    }\n\n    private fun faceLabel(face: Face): String = when (face) {\n        Face.SEARCHING -> \"Searching\"\n        Face.READY -> \"5G ready\"\n        Face.LINKED -> \"Linked\"\n        Face.WEAK -> \"Weak link\"\n        Face.DEBUG -> \"Debug\"\n        else -> \"Standby\"\n    }\n\n    private fun faceCaption(face: Face): String = when (face) {\n        Face.SEARCHING -> \"Tether is on. Still looking for the mobile network.\"\n        Face.READY -> \"5G is pinned. Waiting for your Mac.\"\n        Face.LINKED -> \"Your Mac is online through this phone.\"\n        Face.WEAK -> \"The Mac is connected, but delivery is low.\"\n        Face.DEBUG -> \"Debug cable. USB debugging is on.\"\n        else -> \"One cable. Wi-Fi on the Mac can stay off.\"\n    }\n\n    private fun faceDetail(face: Face, snap: TetherService.Snapshot): String = when (face) {\n        Face.SEARCHING -> \"The relay is awake and waiting for a cellular network.\"\n        Face.READY -> \"Leave the cable in. Connect from the Mac when you are ready.\"\n        Face.LINKED -> if (snap.sentMbps < 0.05) {\n            \"No traffic in this 5-second window.\"\n        } else {\n            \"Traffic from this phone is reaching the Mac.\"\n        }\n        Face.WEAK -> \"Some of this phone's upload is not arriving at the Mac.\"\n        Face.DEBUG -> \"This path needs USB debugging. The normal cable does not.\"\n        else -> \"Start, plug in the cable, then allow the USB prompt.\"\n    }\n\n    private fun faceAccent(face: Face): Int = when (face) {\n        Face.SEARCHING, Face.READY -> COPPER\n        Face.LINKED -> EMERALD\n        Face.WEAK -> DROP\n        Face.DEBUG -> SKY\n        else -> RAIL_IDLE\n    }\n\n    private fun setBreathing(on: Boolean) {\n        val leds = listOf(findViewById<View>(R.id.status_led), findViewById<View>(R.id.bay_led))\n        if (on) {\n            if (breath?.isRunning == true) return\n            breath = ValueAnimator.ofFloat(0.4f, 1f).apply {\n                duration = 1300\n                repeatMode = ValueAnimator.REVERSE\n                repeatCount = ValueAnimator.INFINITE\n                interpolator = AccelerateDecelerateInterpolator()\n                addUpdateListener { animator ->\n                    val alpha = animator.animatedValue as Float\n                    leds.forEach { it.alpha = alpha }\n                }\n                start()\n            }\n        } else if (breath != null) {\n            breath?.cancel()\n            breath = null\n            leds.forEach { it.alpha = 1f }\n        }\n    }\n\n    private fun tint(view: View, to: Int) {\n        val current = (view.getTag(R.id.tint_anim) as? Int) ?: view.backgroundTintList?.defaultColor\n        if (current == to && view.backgroundTintList?.defaultColor == to) return\n        tinters.remove(view)?.cancel()\n        if (current == null || current == to) {\n            view.backgroundTintList = ColorStateList.valueOf(to)\n            view.setTag(R.id.tint_anim, to)\n            return\n        }\n        val anim = ValueAnimator.ofArgb(current, to).apply {\n            duration = 280\n            interpolator = DecelerateInterpolator()\n            addUpdateListener {\n                val color = it.animatedValue as Int\n                view.setTag(R.id.tint_anim, color)\n                view.backgroundTintList = ColorStateList.valueOf(color)\n            }\n            start()\n        }\n        tinters[view] = anim\n    }\n\n    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()\n\n    private enum class Face { NONE, STANDBY, SEARCHING, READY, LINKED, WEAK, DEBUG }\n\n    companion object {\n        private const val ACTION_USB_PERMISSION = \"dev.spefi.tether.USB_PERMISSION\"\n        private val IVORY = Color.parseColor(\"#F3F0E8\")\n        private val INK = Color.parseColor(\"#14120E\")\n        private val SLATE = Color.parseColor(\"#A8B0BC\")\n        private val COPPER = Color.parseColor(\"#C9843A\")\n        private val EMERALD = Color.parseColor(\"#2FBF7A\")\n        private val SKY = Color.parseColor(\"#6BA7C9\")\n        private val DROP = Color.parseColor(\"#D4534A\")\n        private val WARN = Color.parseColor(\"#E0A15A\")\n        private val RAIL_IDLE = Color.parseColor(\"#3A414C\")\n        private val BUTTON_LIVE = Color.parseColor(\"#171C24\")\n    }\n}\n"
	},
	{
		path: "android/.../activity_main.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<ScrollView xmlns:android=\"http://schemas.android.com/apk/res/android\"\n    xmlns:app=\"http://schemas.android.com/apk/res-auto\"\n    android:id=\"@+id/root\"\n    android:layout_width=\"match_parent\"\n    android:layout_height=\"match_parent\"\n    android:background=\"@color/canvas\"\n    android:clipToPadding=\"false\"\n    android:fillViewport=\"true\"\n    android:overScrollMode=\"ifContentScrolls\">\n\n    <LinearLayout\n        android:layout_width=\"match_parent\"\n        android:layout_height=\"wrap_content\"\n        android:orientation=\"vertical\"\n        android:paddingStart=\"20dp\"\n        android:paddingTop=\"12dp\"\n        android:paddingEnd=\"20dp\"\n        android:paddingBottom=\"28dp\">\n\n        <LinearLayout\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:gravity=\"center_vertical\"\n            android:orientation=\"horizontal\">\n\n            <FrameLayout\n                android:layout_width=\"46dp\"\n                android:layout_height=\"46dp\"\n                android:background=\"@drawable/emblem_bg\">\n\n                <ImageView\n                    android:layout_width=\"34dp\"\n                    android:layout_height=\"34dp\"\n                    android:layout_gravity=\"center\"\n                    android:contentDescription=\"@string/app_name\"\n                    android:src=\"@drawable/ic_mark\" />\n            </FrameLayout>\n\n            <TextView\n                android:layout_width=\"0dp\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginStart=\"12dp\"\n                android:layout_weight=\"1\"\n                android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                android:letterSpacing=\"-0.03\"\n                android:text=\"@string/app_name\"\n                android:textColor=\"@color/ivory\"\n                android:textSize=\"22sp\" />\n\n            <LinearLayout\n                android:layout_width=\"wrap_content\"\n                android:layout_height=\"32dp\"\n                android:background=\"@drawable/status_pill\"\n                android:gravity=\"center_vertical\"\n                android:orientation=\"horizontal\"\n                android:paddingStart=\"10dp\"\n                android:paddingEnd=\"12dp\">\n\n                <View\n                    android:id=\"@+id/status_led\"\n                    android:layout_width=\"7dp\"\n                    android:layout_height=\"7dp\"\n                    android:background=\"@drawable/led_dot\" />\n\n                <TextView\n                    android:id=\"@+id/status\"\n                    android:layout_width=\"wrap_content\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginStart=\"7dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"STANDBY\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/slate\"\n                    android:textSize=\"11sp\" />\n            </LinearLayout>\n        </LinearLayout>\n\n        <TextView\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"14dp\"\n            android:lineSpacingExtra=\"2dp\"\n            android:text=\"@string/subtitle\"\n                android:fontFamily=\"sans-serif-medium\"\n            android:textColor=\"@color/slate\"\n            android:textSize=\"15sp\" />\n\n        <LinearLayout\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"22dp\"\n            android:background=\"@drawable/panel_bg\"\n            android:orientation=\"vertical\"\n            android:paddingStart=\"14dp\"\n            android:paddingTop=\"12dp\"\n            android:paddingEnd=\"14dp\"\n            android:paddingBottom=\"14dp\">\n\n            <View\n                android:id=\"@+id/bay_rail\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"3dp\"\n                android:background=\"@drawable/rail_bar\" />\n\n            <LinearLayout\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginTop=\"16dp\"\n                android:gravity=\"center_vertical\"\n                android:orientation=\"horizontal\">\n\n                <View\n                    android:id=\"@+id/bay_led\"\n                    android:layout_width=\"8dp\"\n                    android:layout_height=\"8dp\"\n                    android:background=\"@drawable/led_dot\" />\n\n                <TextView\n                    android:id=\"@+id/bay_kicker\"\n                    android:layout_width=\"wrap_content\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginStart=\"8dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.14\"\n                    android:text=\"STANDBY\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"13sp\" />\n            </LinearLayout>\n\n            <com.google.android.material.button.MaterialButton\n                android:id=\"@+id/toggle\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"64dp\"\n                android:layout_marginTop=\"14dp\"\n                android:backgroundTint=\"@color/ivory\"\n                android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                android:insetTop=\"0dp\"\n                android:insetBottom=\"0dp\"\n                android:letterSpacing=\"0.01\"\n                android:stateListAnimator=\"@null\"\n                android:text=\"@string/start\"\n                android:textAllCaps=\"false\"\n                android:textColor=\"@color/ink\"\n                android:textSize=\"17sp\"\n                app:cornerRadius=\"14dp\"\n                app:elevation=\"0dp\"\n                app:rippleColor=\"#1A14120E\" />\n\n            <TextView\n                android:id=\"@+id/bay_caption\"\n                android:fontFamily=\"sans-serif-medium\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginTop=\"12dp\"\n                android:lineSpacingExtra=\"2dp\"\n                android:text=\"One cable. Wi-Fi on the Mac can stay off.\"\n                android:textColor=\"@color/slate\"\n                android:textSize=\"13sp\" />\n        </LinearLayout>\n\n        <LinearLayout\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"12dp\"\n            android:background=\"@drawable/panel_bg\"\n            android:orientation=\"vertical\"\n            android:paddingStart=\"16dp\"\n            android:paddingTop=\"16dp\"\n            android:paddingEnd=\"16dp\"\n            android:paddingBottom=\"16dp\">\n\n            <LinearLayout\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:gravity=\"center_vertical\"\n                android:orientation=\"horizontal\">\n\n                <TextView\n                    android:layout_width=\"0dp\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_weight=\"1\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.14\"\n                    android:text=\"Sent to Mac\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"11sp\" />\n\n                <TextView\n                    android:layout_width=\"wrap_content\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"5 seconds\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"11sp\" />\n            </LinearLayout>\n\n            <LinearLayout\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginTop=\"8dp\"\n                android:baselineAligned=\"false\"\n                android:gravity=\"bottom\"\n                android:orientation=\"horizontal\">\n\n                <LinearLayout\n                    android:layout_width=\"0dp\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_weight=\"1\"\n                    android:orientation=\"vertical\">\n\n                    <TextView\n                        android:id=\"@+id/meter_mbps\"\n                        android:layout_width=\"wrap_content\"\n                        android:layout_height=\"wrap_content\"\n                        android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                        android:fontFeatureSettings=\"tnum\"\n                        android:includeFontPadding=\"false\"\n                        android:letterSpacing=\"-0.04\"\n                        android:text=\"—\"\n                        android:textColor=\"@color/ivory\"\n                        android:textSize=\"44sp\" />\n\n                    <TextView\n                        android:layout_width=\"wrap_content\"\n                        android:layout_height=\"wrap_content\"\n                        android:layout_marginTop=\"2dp\"\n                        android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                        android:letterSpacing=\"0.16\"\n                        android:text=\"Mbps\"\n                        android:textAllCaps=\"true\"\n                        android:textColor=\"@color/dim\"\n                        android:textSize=\"11sp\" />\n                </LinearLayout>\n\n                <TextView\n                    android:id=\"@+id/meter_pct\"\n                    android:layout_width=\"wrap_content\"\n                    android:layout_height=\"36dp\"\n                    android:layout_marginBottom=\"6dp\"\n                    android:background=\"@drawable/pct_pill\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:fontFeatureSettings=\"tnum\"\n                    android:gravity=\"center\"\n                    android:minWidth=\"72dp\"\n                    android:paddingStart=\"12dp\"\n                    android:paddingEnd=\"12dp\"\n                    android:text=\"—\"\n                    android:textColor=\"@color/slate\"\n                    android:textSize=\"15sp\" />\n            </LinearLayout>\n\n            <dev.spefi.tether.DeliveryMeterView\n                android:id=\"@+id/meter_view\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"12dp\"\n                android:layout_marginTop=\"14dp\" />\n\n            <TextView\n                android:id=\"@+id/detail\"\n                android:fontFamily=\"sans-serif-medium\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginTop=\"12dp\"\n                android:lineSpacingExtra=\"2dp\"\n                android:text=\"Start, plug in the cable, then allow the USB prompt.\"\n                android:textColor=\"@color/slate\"\n                android:textSize=\"13sp\" />\n        </LinearLayout>\n\n        <LinearLayout\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"12dp\"\n            android:orientation=\"horizontal\">\n\n            <LinearLayout\n                android:layout_width=\"0dp\"\n                android:layout_height=\"match_parent\"\n                android:layout_weight=\"1\"\n                android:background=\"@drawable/well_bg\"\n                android:orientation=\"vertical\"\n                android:padding=\"14dp\">\n\n                <TextView\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"5G direct\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"10sp\" />\n\n                <TextView\n                    android:id=\"@+id/cell_value\"\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginTop=\"8dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:text=\"Searching\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"16sp\" />\n            </LinearLayout>\n\n            <Space\n                android:layout_width=\"8dp\"\n                android:layout_height=\"1dp\" />\n\n            <LinearLayout\n                android:layout_width=\"0dp\"\n                android:layout_height=\"match_parent\"\n                android:layout_weight=\"1\"\n                android:background=\"@drawable/well_bg\"\n                android:orientation=\"vertical\"\n                android:padding=\"14dp\">\n\n                <TextView\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"USB-C link\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"10sp\" />\n\n                <TextView\n                    android:id=\"@+id/pipe_value\"\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginTop=\"8dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:text=\"Waiting\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"16sp\" />\n            </LinearLayout>\n        </LinearLayout>\n\n        <LinearLayout\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"8dp\"\n            android:orientation=\"horizontal\">\n\n            <LinearLayout\n                android:layout_width=\"0dp\"\n                android:layout_height=\"match_parent\"\n                android:layout_weight=\"1\"\n                android:background=\"@drawable/well_bg\"\n                android:orientation=\"vertical\"\n                android:padding=\"14dp\">\n\n                <TextView\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"Active streams\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"10sp\" />\n\n                <TextView\n                    android:id=\"@+id/transfer_value\"\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginTop=\"8dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:fontFeatureSettings=\"tnum\"\n                    android:text=\"0\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"16sp\" />\n            </LinearLayout>\n\n            <Space\n                android:layout_width=\"8dp\"\n                android:layout_height=\"1dp\" />\n\n            <LinearLayout\n                android:layout_width=\"0dp\"\n                android:layout_height=\"match_parent\"\n                android:layout_weight=\"1\"\n                android:background=\"@drawable/well_bg\"\n                android:orientation=\"vertical\"\n                android:padding=\"14dp\">\n\n                <TextView\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:letterSpacing=\"0.12\"\n                    android:text=\"Keep-awake\"\n                    android:textAllCaps=\"true\"\n                    android:textColor=\"@color/dim\"\n                    android:textSize=\"10sp\" />\n\n                <TextView\n                    android:id=\"@+id/wake_badge\"\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginTop=\"8dp\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:text=\"Off\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"16sp\" />\n            </LinearLayout>\n        </LinearLayout>\n\n        <LinearLayout\n            android:id=\"@+id/bg_card\"\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"12dp\"\n            android:background=\"@drawable/panel_bg\"\n            android:gravity=\"center_vertical\"\n            android:minHeight=\"76dp\"\n            android:orientation=\"horizontal\"\n            android:paddingStart=\"16dp\"\n            android:paddingTop=\"14dp\"\n            android:paddingEnd=\"12dp\"\n            android:paddingBottom=\"14dp\">\n\n            <View\n                android:id=\"@+id/bg_dot\"\n                android:layout_width=\"8dp\"\n                android:layout_height=\"8dp\"\n                android:layout_marginEnd=\"12dp\"\n                android:background=\"@drawable/led_dot\" />\n\n            <LinearLayout\n                android:layout_width=\"0dp\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginEnd=\"8dp\"\n                android:layout_weight=\"1\"\n                android:orientation=\"vertical\">\n\n                <TextView\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n                    android:text=\"@string/keep_awake\"\n                    android:textColor=\"@color/ivory\"\n                    android:textSize=\"15sp\" />\n\n                <TextView\n                    android:id=\"@+id/bg_subtitle\"\n                android:fontFamily=\"sans-serif-medium\"\n                    android:layout_width=\"match_parent\"\n                    android:layout_height=\"wrap_content\"\n                    android:layout_marginTop=\"3dp\"\n                    android:lineSpacingExtra=\"1dp\"\n                    android:text=\"Keeps the tether awake when the screen locks\"\n                    android:textColor=\"@color/slate\"\n                    android:textSize=\"12sp\" />\n            </LinearLayout>\n\n            <com.google.android.material.materialswitch.MaterialSwitch\n                android:id=\"@+id/bg_switch\"\n                android:layout_width=\"wrap_content\"\n                android:layout_height=\"wrap_content\"\n                android:minWidth=\"52dp\"\n                android:minHeight=\"48dp\"\n                app:thumbIcon=\"@null\" />\n        </LinearLayout>\n\n        <TextView\n            android:id=\"@+id/debug_toggle\"\n            android:layout_width=\"wrap_content\"\n            android:layout_height=\"44dp\"\n            android:layout_gravity=\"center_horizontal\"\n            android:layout_marginTop=\"18dp\"\n            android:background=\"@drawable/debug_pill\"\n            android:fontFamily=\"sans-serif-medium\"\n                    android:textStyle=\"bold\"\n            android:gravity=\"center\"\n            android:letterSpacing=\"0.08\"\n            android:paddingStart=\"16dp\"\n            android:paddingEnd=\"16dp\"\n            android:text=\"@string/debug\"\n            android:textColor=\"@color/dim\"\n            android:textSize=\"12sp\" />\n\n        <LinearLayout\n            android:id=\"@+id/debug_panel\"\n            android:layout_width=\"match_parent\"\n            android:layout_height=\"wrap_content\"\n            android:layout_marginTop=\"8dp\"\n            android:background=\"@drawable/well_bg\"\n            android:orientation=\"vertical\"\n            android:padding=\"14dp\"\n            android:visibility=\"gone\">\n\n            <CheckBox\n                android:id=\"@+id/adb_fallback\"\n                android:layout_width=\"wrap_content\"\n                android:layout_height=\"wrap_content\"\n                android:buttonTint=\"@color/sky\"\n                android:fontFamily=\"sans-serif-medium\"\n                android:minHeight=\"44dp\"\n                android:text=\"@string/adb_fallback\"\n                android:textColor=\"@color/slate\"\n                android:textSize=\"13sp\" />\n\n            <TextView\n                android:id=\"@+id/adb_hint\"\n                android:fontFamily=\"sans-serif-medium\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginStart=\"36dp\"\n                android:text=\"@string/adb_hint\"\n                android:textColor=\"@color/dim\"\n                android:textSize=\"12sp\"\n                android:visibility=\"gone\" />\n\n            <TextView\n                android:id=\"@+id/engineer_detail\"\n                android:layout_width=\"match_parent\"\n                android:layout_height=\"wrap_content\"\n                android:layout_marginTop=\"8dp\"\n                android:fontFamily=\"monospace\"\n                android:textColor=\"@color/dim\"\n                android:textSize=\"11sp\" />\n        </LinearLayout>\n    </LinearLayout>\n</ScrollView>\n"
	},
	{
		path: "android/.../strings.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<resources>\n    <string name=\"app_name\">Spefi</string>\n    <string name=\"start\">Start tether</string>\n    <string name=\"stop\">Stop tether</string>\n    <string name=\"keep_awake\">Allow background running</string>\n    <string name=\"subtitle\">Share this phone’s 5G with a Mac over one USB-C cable.</string>\n    <string name=\"adb_fallback\">ADB debug fallback (127.0.0.1:8400)</string>\n    <string name=\"debug\">Debug</string>\n    <string name=\"debug_hide\">Hide debug</string>\n    <string name=\"adb_hint\">Stop tether first</string>\n</resources>\n"
	},
	{
		path: "android/.../themes.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<resources>\n    <style name=\"Theme.Spefi\" parent=\"Theme.Material3.DayNight.NoActionBar\">\n        <item name=\"colorPrimary\">@color/ivory</item>\n        <item name=\"colorOnPrimary\">@color/ink</item>\n        <item name=\"colorSurface\">@color/panel</item>\n        <item name=\"colorControlActivated\">@color/sky</item>\n        <item name=\"android:colorControlActivated\">@color/sky</item>\n        <item name=\"android:statusBarColor\">@android:color/transparent</item>\n        <item name=\"android:navigationBarColor\">@android:color/transparent</item>\n        <item name=\"android:windowBackground\">@color/canvas</item>\n        <item name=\"android:windowDrawsSystemBarBackgrounds\">true</item>\n        <item name=\"android:windowLightStatusBar\">false</item>\n        <item name=\"android:windowLightNavigationBar\">false</item>\n    </style>\n</resources>\n"
	},
	{
		path: "android/.../ic_launcher.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<vector xmlns:android=\"http://schemas.android.com/apk/res/android\"\n    xmlns:aapt=\"http://schemas.android.com/aapt\"\n    android:width=\"108dp\"\n    android:height=\"108dp\"\n    android:viewportWidth=\"108\"\n    android:viewportHeight=\"108\">\n    <path android:pathData=\"M0,0h108v108h-108z\">\n        <aapt:attr name=\"android:fillColor\">\n            <gradient\n                android:endX=\"108\"\n                android:endY=\"54\"\n                android:startX=\"0\"\n                android:startY=\"54\"\n                android:type=\"linear\">\n                <item android:color=\"#FF6A686C\" android:offset=\"0\" />\n                <item android:color=\"#FFEEEEEE\" android:offset=\"1\" />\n            </gradient>\n        </aapt:attr>\n    </path>\n    <path android:fillColor=\"#EE8F10\" android:pathData=\"M29.93,20.9 C31.61,20.75 33.55,20.97 35.17,21.47 C36.79,21.98 38.24,22.89 39.63,23.93 C41.02,24.98 42.25,26.47 43.52,27.75 C44.8,29.03 46.04,30.33 47.31,31.61 C48.58,32.9 49.89,34.18 51.15,35.45 C52.4,36.72 53.6,37.96 54.83,39.21 C56.05,40.46 57.93,41.66 58.47,42.94 C59.02,44.22 58.77,45.61 58.08,46.91 C57.39,48.21 55.6,49.45 54.33,50.74 C53.06,52.02 51.75,53.32 50.46,54.61 C49.17,55.9 47.87,57.21 46.59,58.48 C45.31,59.75 44.03,60.97 42.76,62.23 C41.49,63.49 40.23,64.76 38.95,66.04 C37.67,67.32 36.37,68.62 35.08,69.91 C33.79,71.2 32.5,72.49 31.21,73.78 C29.92,75.07 28.63,76.36 27.34,77.66 C26.05,78.95 24.75,80.24 23.46,81.53 C22.17,82.82 20.56,84.91 19.59,85.4 C18.62,85.89 17.97,85.56 17.65,84.49 C17.33,83.43 17.65,80.84 17.65,79.02 C17.65,77.19 17.65,75.36 17.65,73.54 C17.65,71.71 17.65,69.89 17.65,68.06 C17.65,66.24 17.65,64.41 17.65,62.58 C17.65,60.76 17.65,58.93 17.65,57.11 C17.65,55.28 17.65,53.46 17.65,51.63 C17.65,49.81 17.65,47.98 17.65,46.15 C17.65,44.33 17.65,42.5 17.65,40.68 C17.65,38.85 17.52,36.97 17.65,35.2 C17.79,33.43 17.91,31.66 18.46,30.06 C19.02,28.46 19.89,26.91 20.98,25.63 C22.08,24.35 23.57,23.15 25.06,22.37 C26.55,21.58 28.24,21.05 29.93,20.9 Z\" />\n    <path android:fillColor=\"#3EB4F7\" android:pathData=\"M90.27,26.43 C90.95,26.7 90.34,30.2 90.35,32.1 C90.36,34 90.35,35.93 90.35,37.84 C90.35,39.76 90.35,41.67 90.35,43.59 C90.35,45.5 90.35,47.42 90.35,49.33 C90.35,51.25 90.35,53.16 90.35,55.08 C90.35,56.99 90.35,58.91 90.35,60.82 C90.35,62.74 90.35,64.65 90.35,66.57 C90.35,68.48 90.35,70.4 90.35,72.31 C90.35,74.23 90.84,77.33 90.35,78.06 C89.86,78.79 88.63,77.5 87.42,76.69 C86.22,75.88 84.61,74.23 83.12,73.2 C81.63,72.17 80.08,71.28 78.49,70.51 C76.89,69.73 75.27,69.04 73.55,68.56 C71.84,68.07 70.04,67.75 68.21,67.58 C66.38,67.41 64.41,67.39 62.58,67.54 C60.75,67.69 58.96,68.04 57.23,68.47 C55.49,68.91 53.81,69.47 52.17,70.14 C50.53,70.81 48.95,71.6 47.39,72.48 C45.84,73.35 43.61,75.09 42.85,75.39 C42.1,75.7 42.24,75.14 42.87,74.32 C43.5,73.5 45.39,71.73 46.64,70.47 C47.89,69.2 49.11,68.01 50.37,66.74 C51.63,65.47 52.9,64.14 54.2,62.82 C55.51,61.5 56.86,60.17 58.2,58.83 C59.54,57.48 60.91,56.12 62.26,54.76 C63.62,53.41 64.99,52.05 66.32,50.7 C67.66,49.35 68.96,48 70.3,46.65 C71.64,45.3 73.02,43.94 74.36,42.59 C75.7,41.23 76.99,39.89 78.33,38.53 C79.67,37.18 81.07,35.81 82.39,34.47 C83.71,33.14 84.95,31.86 86.26,30.52 C87.58,29.18 89.59,26.17 90.27,26.43 Z\" />\n</vector>\n"
	},
	{
		path: "android/.../accessory_filter.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<resources>\n    <!-- These three strings must match SPEFI_AOA_* in aoa.h and AoaIdentity.kt. -->\n    <usb-accessory manufacturer=\"Spefi\" model=\"Tether\" version=\"1\" />\n</resources>\n"
	},
	{
		path: "android/.../AoaIdentity.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\n/**\n * AOA identity sent by spefi-tun. accessory_filter.xml must use the same\n * manufacturer, model, and version, or Android will not offer this app.\n */\nobject AoaIdentity {\n    const val MANUFACTURER = \"Spefi\"\n    const val MODEL = \"Tether\"\n    const val DESCRIPTION = \"USB tether\"\n    const val VERSION = \"1\"\n    const val URI = \"https://spefi.dev\"\n    const val SERIAL = \"spefi-1\"\n}\n"
	},
	{
		path: "android/.../AccessoryReader.kt",
		platform: "android",
		body: "package dev.spefi.tether\n\nimport java.io.EOFException\nimport java.io.IOException\nimport java.io.InputStream\n\n/**\n * Accessory InputStream rule: one read must ask for at least 16 KB.\n * Android drops the rest of a USB packet when the read is shorter than the\n * packet. Frame headers are parsed from this buffer. Never read 4 bytes\n * directly from the accessory stream.\n */\nclass AccessoryReader(private val input: InputStream) {\n    private val chunk = ByteArray(32 * 1024)\n    private var buf = ByteArray(64 * 1024)\n    private var start = 0\n    private var end = 0\n\n    fun readFrame(): Protocol.Frame {\n        while (true) {\n            val available = end - start\n            if (available >= 4) {\n                val bodyLen = Protocol.read32(buf, start)\n                if (bodyLen < 5 || bodyLen > Protocol.MAX_BODY) {\n                    throw IOException(\"bad frame length $bodyLen\")\n                }\n                val total = 4 + bodyLen\n                if (available >= total) {\n                    val type = buf[start + 4].toInt() and 0xFF\n                    val id = Protocol.read32(buf, start + 5)\n                    val payload = if (bodyLen == 5) {\n                        ByteArray(0)\n                    } else {\n                        buf.copyOfRange(start + 9, start + total)\n                    }\n                    start += total\n                    if (start == end) {\n                        start = 0\n                        end = 0\n                    } else if (start >= chunk.size) {\n                        compact()\n                    }\n                    return Protocol.Frame(type, id, payload)\n                }\n            }\n            val n = readChunk()\n            if (buf.size - end < n) {\n                compact()\n                if (buf.size - end < n) buf = buf.copyOf(end + n)\n            }\n            chunk.copyInto(buf, end, 0, n)\n            end += n\n        }\n    }\n\n    private fun readChunk(): Int {\n        while (true) {\n            val n = input.read(chunk)\n            if (n < 0) throw EOFException()\n            if (n > 0) return n\n        }\n    }\n\n    private fun compact() {\n        if (start == 0) return\n        buf.copyInto(buf, 0, start, end)\n        end -= start\n        start = 0\n    }\n}\n"
	},
	{
		path: "android/.../ic_launcher_foreground.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<vector xmlns:android=\"http://schemas.android.com/apk/res/android\"\n    android:width=\"108dp\"\n    android:height=\"108dp\"\n    android:viewportWidth=\"108\"\n    android:viewportHeight=\"108\">\n    <path\n        android:fillColor=\"#EE8F10\"\n        android:pathData=\"M29.93,20.9 C31.61,20.75 33.55,20.97 35.17,21.47 C36.79,21.98 38.24,22.89 39.63,23.93 C41.02,24.98 42.25,26.47 43.52,27.75 C44.8,29.03 46.04,30.33 47.31,31.61 C48.58,32.9 49.89,34.18 51.15,35.45 C52.4,36.72 53.6,37.96 54.83,39.21 C56.05,40.46 57.93,41.66 58.47,42.94 C59.02,44.22 58.77,45.61 58.08,46.91 C57.39,48.21 55.6,49.45 54.33,50.74 C53.06,52.02 51.75,53.32 50.46,54.61 C49.17,55.9 47.87,57.21 46.59,58.48 C45.31,59.75 44.03,60.97 42.76,62.23 C41.49,63.49 40.23,64.76 38.95,66.04 C37.67,67.32 36.37,68.62 35.08,69.91 C33.79,71.2 32.5,72.49 31.21,73.78 C29.92,75.07 28.63,76.36 27.34,77.66 C26.05,78.95 24.75,80.24 23.46,81.53 C22.17,82.82 20.56,84.91 19.59,85.4 C18.62,85.89 17.97,85.56 17.65,84.49 C17.33,83.43 17.65,80.84 17.65,79.02 C17.65,77.19 17.65,75.36 17.65,73.54 C17.65,71.71 17.65,69.89 17.65,68.06 C17.65,66.24 17.65,64.41 17.65,62.58 C17.65,60.76 17.65,58.93 17.65,57.11 C17.65,55.28 17.65,53.46 17.65,51.63 C17.65,49.81 17.65,47.98 17.65,46.15 C17.65,44.33 17.65,42.5 17.65,40.68 C17.65,38.85 17.52,36.97 17.65,35.2 C17.79,33.43 17.91,31.66 18.46,30.06 C19.02,28.46 19.89,26.91 20.98,25.63 C22.08,24.35 23.57,23.15 25.06,22.37 C26.55,21.58 28.24,21.05 29.93,20.9 Z\" />\n    <path\n        android:fillColor=\"#3EB4F7\"\n        android:pathData=\"M90.27,26.43 C90.95,26.7 90.34,30.2 90.35,32.1 C90.36,34 90.35,35.93 90.35,37.84 C90.35,39.76 90.35,41.67 90.35,43.59 C90.35,45.5 90.35,47.42 90.35,49.33 C90.35,51.25 90.35,53.16 90.35,55.08 C90.35,56.99 90.35,58.91 90.35,60.82 C90.35,62.74 90.35,64.65 90.35,66.57 C90.35,68.48 90.35,70.4 90.35,72.31 C90.35,74.23 90.84,77.33 90.35,78.06 C89.86,78.79 88.63,77.5 87.42,76.69 C86.22,75.88 84.61,74.23 83.12,73.2 C81.63,72.17 80.08,71.28 78.49,70.51 C76.89,69.73 75.27,69.04 73.55,68.56 C71.84,68.07 70.04,67.75 68.21,67.58 C66.38,67.41 64.41,67.39 62.58,67.54 C60.75,67.69 58.96,68.04 57.23,68.47 C55.49,68.91 53.81,69.47 52.17,70.14 C50.53,70.81 48.95,71.6 47.39,72.48 C45.84,73.35 43.61,75.09 42.85,75.39 C42.1,75.7 42.24,75.14 42.87,74.32 C43.5,73.5 45.39,71.73 46.64,70.47 C47.89,69.2 49.11,68.01 50.37,66.74 C51.63,65.47 52.9,64.14 54.2,62.82 C55.51,61.5 56.86,60.17 58.2,58.83 C59.54,57.48 60.91,56.12 62.26,54.76 C63.62,53.41 64.99,52.05 66.32,50.7 C67.66,49.35 68.96,48 70.3,46.65 C71.64,45.3 73.02,43.94 74.36,42.59 C75.7,41.23 76.99,39.89 78.33,38.53 C79.67,37.18 81.07,35.81 82.39,34.47 C83.71,33.14 84.95,31.86 86.26,30.52 C87.58,29.18 89.59,26.17 90.27,26.43 Z\" />\n</vector>\n"
	},
	{
		path: "android/.../ic_launcher_background.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<vector xmlns:android=\"http://schemas.android.com/apk/res/android\"\n    xmlns:aapt=\"http://schemas.android.com/aapt\"\n    android:width=\"108dp\"\n    android:height=\"108dp\"\n    android:viewportWidth=\"108\"\n    android:viewportHeight=\"108\">\n    <path android:pathData=\"M0,0h108v108h-108z\">\n        <aapt:attr name=\"android:fillColor\">\n            <gradient\n                android:endX=\"108\"\n                android:endY=\"54\"\n                android:startX=\"0\"\n                android:startY=\"54\"\n                android:type=\"linear\">\n                <item android:color=\"#FF6A686C\" android:offset=\"0\" />\n                <item android:color=\"#FFEEEEEE\" android:offset=\"1\" />\n            </gradient>\n        </aapt:attr>\n    </path>\n</vector>\n"
	},
	{
		path: "android/.../mipmap/ic_launcher.xml",
		platform: "android",
		body: "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<adaptive-icon xmlns:android=\"http://schemas.android.com/apk/res/android\">\n    <background android:drawable=\"@drawable/ic_launcher_background\" />\n    <foreground android:drawable=\"@drawable/ic_launcher_foreground\" />\n    <monochrome android:drawable=\"@drawable/ic_launcher_monochrome\" />\n</adaptive-icon>\n"
	},
	{
		path: "macos/build.sh",
		platform: "macos",
		body: "#!/bin/bash\n# Ad-hoc menu bar app for Apple Silicon. No paid developer account.\n# spefi-tun links IOKit itself. An unsandboxed ad-hoc binary needs no USB\n# entitlement. The Network Extension target is source-only.\nset -euo pipefail\ncd \"$(dirname \"$0\")\"\n\nSDK=\"$(xcrun --sdk macosx --show-sdk-path)\"\nTARGET=\"arm64-apple-macos14.0\"\nOUT=\"build\"\nAPP=\"$OUT/Spefi.app\"\n\nrm -rf \"$OUT\"\nmkdir -p \"$APP/Contents/MacOS\" \"$APP/Contents/Resources\"\n\nswiftc -O -sdk \"$SDK\" -target \"$TARGET\" -parse-as-library \\\n  -framework SwiftUI -framework AppKit \\\n  Sources/App/*.swift \\\n  -o \"$APP/Contents/MacOS/Spefi\"\n\nclang -O2 -arch arm64 -isysroot \"$SDK\" -mmacosx-version-min=14.0 \\\n  -c Sources/Tun/aoa.c -o \"$OUT/aoa.o\"\n\nswiftc -O -sdk \"$SDK\" -target \"$TARGET\" \\\n  -import-objc-header Sources/Tun/aoa.h \\\n  -framework IOKit -framework CoreFoundation \\\n  Sources/Shared/*.swift Sources/Tun/*.swift \\\n  \"$OUT/aoa.o\" \\\n  -o \"$APP/Contents/MacOS/spefi-tun\"\n\ncp Info.plist \"$APP/Contents/Info.plist\"\n\nICONSET=\"$OUT/AppIcon.iconset\"\nmkdir -p \"$ICONSET\"\nswiftc -O -sdk \"$SDK\" -target \"$TARGET\" \\\n  -framework AppKit -framework CoreGraphics \\\n  icon/DrawIcon.swift -o \"$OUT/draw-icon\"\n\"$OUT/draw-icon\" \"$ICONSET\"\niconutil -c icns \"$ICONSET\" -o \"$APP/Contents/Resources/AppIcon.icns\"\nrm -f \"$OUT/draw-icon\"\n\nchmod +x \"$APP/Contents/MacOS/Spefi\" \"$APP/Contents/MacOS/spefi-tun\"\ncodesign --force --sign - \"$APP/Contents/MacOS/spefi-tun\"\ncodesign --force --sign - \"$APP\"\n\necho \"Built $APP\"\necho \"IOKit is linked into spefi-tun. No USB entitlement is required for this ad-hoc, unsandboxed helper.\"\necho \"Right-click Spefi.app → Open the first time (ad-hoc signature).\"\necho \"The cable icon lives in the menu bar, not the Dock.\"\necho \"Quit Android File Transfer if the phone is already claimed and the accessory handshake fails.\"\n"
	},
	{
		path: "macos/Info.plist",
		platform: "macos",
		body: "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n    <key>CFBundleDevelopmentRegion</key>\n    <string>en</string>\n    <key>CFBundleExecutable</key>\n    <string>Spefi</string>\n    <key>CFBundleIconFile</key>\n    <string>AppIcon</string>\n    <key>CFBundleIdentifier</key>\n    <string>dev.spefi.macos</string>\n    <key>CFBundleInfoDictionaryVersion</key>\n    <string>6.0</string>\n    <key>CFBundleName</key>\n    <string>Spefi</string>\n    <key>CFBundleDisplayName</key>\n    <string>Spefi</string>\n    <key>CFBundlePackageType</key>\n    <string>APPL</string>\n    <key>CFBundleShortVersionString</key>\n    <string>0.1.0</string>\n    <key>CFBundleVersion</key>\n    <string>1</string>\n    <key>LSMinimumSystemVersion</key>\n    <string>14.0</string>\n    <key>LSUIElement</key>\n    <true/>\n    <key>NSHighResolutionCapable</key>\n    <true/>\n</dict>\n</plist>\n"
	},
	{
		path: "macos/PacketTunnel.Info.plist",
		platform: "macos",
		body: "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n    <key>CFBundleDisplayName</key>\n    <string>Spefi Tunnel</string>\n    <key>CFBundleExecutable</key>\n    <string>SpefiTunnel</string>\n    <key>CFBundleIdentifier</key>\n    <string>dev.spefi.macos.tunnel</string>\n    <key>CFBundleName</key>\n    <string>SpefiTunnel</string>\n    <key>CFBundlePackageType</key>\n    <string>XPC!</string>\n    <key>CFBundleShortVersionString</key>\n    <string>0.1.0</string>\n    <key>CFBundleVersion</key>\n    <string>1</string>\n    <key>LSMinimumSystemVersion</key>\n    <string>14.0</string>\n    <key>NSExtension</key>\n    <dict>\n        <key>NSExtensionPointIdentifier</key>\n        <string>com.apple.networkextension.packet-tunnel</string>\n        <key>NSExtensionPrincipalClass</key>\n        <string>PacketTunnelProvider</string>\n    </dict>\n</dict>\n</plist>\n"
	},
	{
		path: "macos/Spefi.entitlements",
		platform: "macos",
		body: "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n    <!-- Not sandboxed. spefi-tun is a separate unsandboxed binary that links\n         IOKit. An ad-hoc build needs no USB entitlement: IOKit user clients\n         work outside the App Sandbox. packet-tunnel-provider is not granted here. -->\n    <key>com.apple.security.app-sandbox</key>\n    <false/>\n    <key>com.apple.security.network.client</key>\n    <true/>\n</dict>\n</plist>\n"
	},
	{
		path: "macos/PacketTunnel.entitlements",
		platform: "macos",
		body: "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n<plist version=\"1.0\">\n<dict>\n    <!-- Requires a paid Apple Developer team and a provisioning profile. -->\n    <key>com.apple.developer.networking.networkextension</key>\n    <array>\n        <string>packet-tunnel-provider</string>\n    </array>\n    <key>com.apple.security.app-sandbox</key>\n    <true/>\n    <key>com.apple.security.network.client</key>\n    <true/>\n    <key>com.apple.security.network.server</key>\n    <true/>\n</dict>\n</plist>\n"
	},
	{
		path: "macos/Sources/Shared/Protocol.swift",
		platform: "macos",
		body: "import Darwin\n\nenum SpefiProto {\n    static let version: UInt16 = 1\n    static let port: UInt16 = 8400\n    static let maxBody = 256 * 1024\n\n    static let hello: UInt8 = 1\n    static let helloAck: UInt8 = 2\n    static let tcpOpen: UInt8 = 3\n    static let tcpOpenOk: UInt8 = 4\n    static let tcpOpenFail: UInt8 = 5\n    static let tcpData: UInt8 = 6\n    static let tcpClose: UInt8 = 7\n    static let udpOpen: UInt8 = 8\n    static let udpData: UInt8 = 9\n    static let udpClose: UInt8 = 10\n    static let ping: UInt8 = 11\n    static let pong: UInt8 = 12\n}\n\nstruct Frame {\n    var type: UInt8\n    var id: UInt32\n    var payload: [UInt8]\n}\n\nenum LinkError: Error, CustomStringConvertible {\n    case message(String)\n    var description: String {\n        switch self {\n        case .message(let text): return text\n        }\n    }\n}\n\nfunc spefiErrno(_ what: String) -> LinkError {\n    LinkError.message(\"\\(what): \\(String(cString: strerror(errno)))\")\n}\n\nfunc encodeFrame(type: UInt8, id: UInt32, payload: [UInt8]) -> [UInt8] {\n    var frame = [UInt8](repeating: 0, count: 9 + payload.count)\n    put32(UInt32(1 + 4 + payload.count), &frame, 0)\n    frame[4] = type\n    put32(id, &frame, 5)\n    if !payload.isEmpty {\n        frame.replaceSubrange(9..<frame.count, with: payload)\n    }\n    return frame\n}\n\n/// Pulls one frame out of an in-memory buffer. Returns nil when the buffer\n/// does not yet hold a whole frame and does not consume bytes in that case.\n/// USB accessory streams must use this. A 4-byte read on that stream drops\n/// the rest of the USB packet.\nfunc takeFrame(from buffer: inout [UInt8]) throws -> Frame? {\n    if buffer.count < 4 { return nil }\n    let bodyLen = Int(read32(buffer, 0))\n    if bodyLen < 5 || bodyLen > SpefiProto.maxBody {\n        throw LinkError.message(\"bad frame length \\(bodyLen)\")\n    }\n    if buffer.count < 4 + bodyLen { return nil }\n    let body = Array(buffer[4..<(4 + bodyLen)])\n    buffer.removeFirst(4 + bodyLen)\n    let payload = bodyLen == 5 ? [UInt8]() : Array(body[5..<bodyLen])\n    return Frame(type: body[0], id: read32(body, 1), payload: payload)\n}\n"
	},
	{
		path: "macos/Sources/Shared/Checksum.swift",
		platform: "macos",
		body: "import Foundation\n\nfunc put16(_ value: UInt16, _ buf: inout [UInt8], _ offset: Int) {\n    buf[offset] = UInt8(value >> 8)\n    buf[offset + 1] = UInt8(value & 0xFF)\n}\n\nfunc put32(_ value: UInt32, _ buf: inout [UInt8], _ offset: Int) {\n    buf[offset] = UInt8((value >> 24) & 0xFF)\n    buf[offset + 1] = UInt8((value >> 16) & 0xFF)\n    buf[offset + 2] = UInt8((value >> 8) & 0xFF)\n    buf[offset + 3] = UInt8(value & 0xFF)\n}\n\nfunc read16(_ buf: [UInt8], _ offset: Int) -> UInt16 {\n    (UInt16(buf[offset]) << 8) | UInt16(buf[offset + 1])\n}\n\nfunc read32(_ buf: [UInt8], _ offset: Int) -> UInt32 {\n    (UInt32(buf[offset]) << 24) | (UInt32(buf[offset + 1]) << 16) |\n        (UInt32(buf[offset + 2]) << 8) | UInt32(buf[offset + 3])\n}\n\n/// One's complement internet checksum. A result of 0 is valid; TCP callers\n/// must substitute 0xFFFF when the computed checksum is 0.\nfunc internetChecksum(_ data: [UInt8]) -> UInt16 {\n    var sum: UInt32 = 0\n    var i = 0\n    while i + 1 < data.count {\n        sum &+= (UInt32(data[i]) << 8) | UInt32(data[i + 1])\n        i += 2\n    }\n    if i < data.count { sum &+= UInt32(data[i]) << 8 }\n    while sum > 0xFFFF {\n        sum = (sum & 0xFFFF) &+ (sum >> 16)\n    }\n    return ~UInt16(truncatingIfNeeded: sum)\n}\n\nfunc tcpChecksum4(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {\n    var buf = [UInt8]()\n    buf.reserveCapacity(12 + tcp.count)\n    buf.append(contentsOf: src)\n    buf.append(contentsOf: dst)\n    buf.append(0)\n    buf.append(6)\n    let len = UInt16(tcp.count)\n    buf.append(UInt8(len >> 8))\n    buf.append(UInt8(len & 0xFF))\n    buf.append(contentsOf: tcp)\n    let c = internetChecksum(buf)\n    return c == 0 ? 0xFFFF : c\n}\n\nfunc udpChecksum6(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {\n    transportChecksum6(src: src, dst: dst, segment: udp, proto: 17)\n}\n\nfunc tcpChecksum6(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {\n    transportChecksum6(src: src, dst: dst, segment: tcp, proto: 6)\n}\n\nprivate func transportChecksum6(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {\n    var buf = [UInt8]()\n    buf.reserveCapacity(40 + segment.count)\n    buf.append(contentsOf: src)\n    buf.append(contentsOf: dst)\n    let len = UInt32(segment.count)\n    buf.append(UInt8((len >> 24) & 0xFF))\n    buf.append(UInt8((len >> 16) & 0xFF))\n    buf.append(UInt8((len >> 8) & 0xFF))\n    buf.append(UInt8(len & 0xFF))\n    buf.append(0)\n    buf.append(0)\n    buf.append(0)\n    buf.append(proto)\n    buf.append(contentsOf: segment)\n    let c = internetChecksum(buf)\n    return c == 0 ? 0xFFFF : c\n}\n"
	},
	{
		path: "macos/Sources/Shared/FrameLink.swift",
		platform: "macos",
		body: "import Darwin\nimport Foundation\n\nprotocol RelayLink: AnyObject {\n    func hello() throws\n    func close()\n    func waitReadable(ms: Int32) -> Bool\n    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws\n    func recv() throws -> Frame\n}\n\n/// TCP connection to 127.0.0.1. Only the `--adb` debug path uses this.\n/// `adb forward` bridges it to the phone. Normal connects use AOA bulk pipes.\nfinal class FrameLink: RelayLink {\n    let fd: Int32\n    private let writeLock = NSLock()\n    private var dead = false\n\n    private init(fd: Int32) { self.fd = fd }\n\n    static func connect(port: UInt16) throws -> FrameLink {\n        let fd = socket(AF_INET, SOCK_STREAM, 0)\n        if fd < 0 { throw spefiErrno(\"socket\") }\n        var one: Int32 = 1\n        setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, socklen_t(MemoryLayout<Int32>.size))\n        setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))\n        var buf: Int32 = 512 * 1024\n        setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &buf, socklen_t(MemoryLayout<Int32>.size))\n        setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &buf, socklen_t(MemoryLayout<Int32>.size))\n\n        var addr = sockaddr_in()\n        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)\n        addr.sin_family = sa_family_t(AF_INET)\n        addr.sin_port = port.bigEndian\n        addr.sin_addr.s_addr = inet_addr(\"127.0.0.1\")\n        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in\n            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in\n                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))\n            }\n        }\n        if rc != 0 {\n            let err = errno\n            Darwin.close(fd)\n            errno = err\n            throw spefiErrno(\"connect 127.0.0.1:\\(port)\")\n        }\n        return FrameLink(fd: fd)\n    }\n\n    func hello() throws {\n        try send(type: SpefiProto.hello, id: 0, payload: [\n            UInt8(SpefiProto.version >> 8),\n            UInt8(SpefiProto.version & 0xFF),\n        ])\n        let reply = try recv()\n        if reply.type != SpefiProto.helloAck {\n            throw LinkError.message(\"phone did not ack hello (type \\(reply.type))\")\n        }\n    }\n\n    func close() {\n        writeLock.lock()\n        dead = true\n        writeLock.unlock()\n        Darwin.close(fd)\n    }\n\n    func waitReadable(ms: Int32) -> Bool {\n        var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0)\n        let rc = poll(&p, 1, ms)\n        return rc > 0\n    }\n\n    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {\n        var frame = [UInt8](repeating: 0, count: 9 + payload.count)\n        put32(UInt32(1 + 4 + payload.count), &frame, 0)\n        frame[4] = type\n        put32(id, &frame, 5)\n        if !payload.isEmpty {\n            frame.replaceSubrange(9..<frame.count, with: payload)\n        }\n        try writeFully(frame)\n    }\n\n    func recv() throws -> Frame {\n        let lenBuf = try readFully(4)\n        let bodyLen = Int(read32(lenBuf, 0))\n        if bodyLen < 5 || bodyLen > SpefiProto.maxBody {\n            throw LinkError.message(\"bad frame length \\(bodyLen)\")\n        }\n        let body = try readFully(bodyLen)\n        let type = body[0]\n        let id = read32(body, 1)\n        let payload = bodyLen == 5 ? [] : Array(body[5..<bodyLen])\n        return Frame(type: type, id: id, payload: payload)\n    }\n\n    private func writeFully(_ bytes: [UInt8]) throws {\n        writeLock.lock()\n        defer { writeLock.unlock() }\n        if dead { throw LinkError.message(\"link closed\") }\n        try bytes.withUnsafeBytes { raw in\n            guard let base = raw.baseAddress else { return }\n            var off = 0\n            while off < raw.count {\n                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)\n                if n < 0 {\n                    if errno == EINTR { continue }\n                    throw spefiErrno(\"write\")\n                }\n                off += n\n            }\n        }\n    }\n\n    private func readFully(_ count: Int) throws -> [UInt8] {\n        var buf = [UInt8](repeating: 0, count: count)\n        var off = 0\n        while off < count {\n            let n = buf.withUnsafeMutableBytes { raw -> Int in\n                guard let base = raw.baseAddress else { return -1 }\n                return Darwin.read(fd, base.advanced(by: off), count - off)\n            }\n            if n == 0 { throw LinkError.message(\"phone closed the relay\") }\n            if n < 0 {\n                if errno == EINTR { continue }\n                throw spefiErrno(\"read\")\n            }\n            off += n\n        }\n        return buf\n    }\n}\n\nfunc endpointPayload(af: UInt8, addr: [UInt8], port: UInt16) -> [UInt8] {\n    var payload = [UInt8](repeating: 0, count: 19)\n    payload[0] = af\n    for i in 0..<min(16, addr.count) { payload[1 + i] = addr[i] }\n    put16(port, &payload, 17)\n    return payload\n}\n"
	},
	{
		path: "macos/Sources/Shared/NatEngine.swift",
		platform: "macos",
		body: "import Foundation\n\nstruct FlowKey: Hashable {\n    var af: UInt8\n    var src: Data\n    var srcPort: UInt16\n    var dst: Data\n    var dstPort: UInt16\n}\n\nprivate struct Effects {\n    var frames: [(UInt8, UInt32, [UInt8])] = []\n    var packets: [(UInt8, [UInt8])] = []\n}\n\nfinal class Flow {\n    let id: UInt32\n    let key: FlowKey\n    let udp: Bool\n    var peerScale: UInt8 = 0\n    var clientNext: UInt32 = 0\n    var ourIsn: UInt32 = 0\n    var sndUna: UInt32 = 0\n    var sndNxt: UInt32 = 0\n    var peerWindow: UInt32 = 65535\n    var sendBuf: [UInt8] = []\n    var clientFin = false\n    var serverFin = false\n    var synAckSent = false\n    var opening = false\n    var lastActive = Date()\n    var stalledSince: Date? = nil\n\n    init(id: UInt32, key: FlowKey, udp: Bool) {\n        self.id = id\n        self.key = key\n        self.udp = udp\n    }\n}\n\n/// Userspace NAT. Apps on the Mac think they are talking to the real server.\n/// Each TCP flow becomes one spliced socket on the phone; UDP datagrams are\n/// framed the same way. Window scale 7 keeps the local window near 8 MB so a\n/// 300 Mbps 5G path is not capped by a 64 KB window.\nfinal class NatEngine {\n    let link: RelayLink\n    var onOutgoingPacket: ((UInt8, [UInt8]) -> Void)?\n    private(set) var linkDead = false\n    private(set) var lastError = \"\"\n    private(set) var lastPong = Date()\n    private(set) var sawPong = false\n\n    private var flows: [FlowKey: Flow] = [:]\n    private var byId: [UInt32: Flow] = [:]\n    private var nextId: UInt32 = 1\n    private var ipIdent: UInt16 = 1\n    private let lock = NSLock()\n    private var stopped = false\n    private var lastPing = Date.distantPast\n    private var usbRxBytes: UInt64 = 0\n    private var phoneTxBytes: UInt64 = 0\n\n    init(link: RelayLink) {\n        self.link = link\n    }\n\n    var flowCount: Int {\n        lock.lock()\n        defer { lock.unlock() }\n        return flows.count\n    }\n\n    func metricsSnapshot() -> (rxBytes: UInt64, phoneTxBytes: UInt64) {\n        lock.lock()\n        defer { lock.unlock() }\n        return (usbRxBytes, phoneTxBytes)\n    }\n\n    func requestStop() {\n        lock.lock()\n        stopped = true\n        lock.unlock()\n        link.close()\n    }\n\n    func ingest(ip: [UInt8]) {\n        let effects = mutate { effects in\n            self.handleIP(ip, effects: &effects)\n        }\n        flush(effects)\n    }\n\n    /// Blocks until the phone link dies or `requestStop` closes it.\n    func pumpPhone() {\n        while !isStopped() {\n            if Date().timeIntervalSince(lastPing) > 2.5 {\n                lastPing = Date()\n                do {\n                    try link.send(type: SpefiProto.ping, id: 0, payload: [])\n                } catch {\n                    lastError = \"ping: \\(error)\"\n                    break\n                }\n                sweepFlows()\n            }\n            if !link.waitReadable(ms: 200) { continue }\n            do {\n                let frame = try link.recv()\n                let effects = mutate { effects in\n                    self.handleFrame(frame, effects: &effects)\n                }\n                flush(effects)\n            } catch {\n                lastError = \"recv: \\(error)\"\n                break\n            }\n        }\n        linkDead = true\n    }\n\n    private func isStopped() -> Bool {\n        lock.lock()\n        defer { lock.unlock() }\n        return stopped\n    }\n\n    private func buffersTooFull() -> Bool {\n        lock.lock()\n        defer { lock.unlock() }\n        for flow in flows.values where flow.sendBuf.count > 1_000_000 { return true }\n        return false\n    }\n\n    private func sweepFlows() {\n        let effects = mutate { effects in\n            let now = Date()\n            let snapshot = Array(self.flows.values)\n            for flow in snapshot {\n                if flow.udp {\n                    if now.timeIntervalSince(flow.lastActive) > 45 {\n                        effects.frames.append((SpefiProto.udpClose, flow.id, []))\n                        self.drop(flow)\n                    }\n                    continue\n                }\n                if flow.opening && now.timeIntervalSince(flow.lastActive) > 20 {\n                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))\n                    effects.packets.append((flow.key.af, self.rstPacket(flow)))\n                    self.drop(flow)\n                } else if let stalled = flow.stalledSince, !flow.sendBuf.isEmpty, now.timeIntervalSince(stalled) > 15 {\n                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))\n                    effects.packets.append((flow.key.af, self.rstPacket(flow)))\n                    self.drop(flow)\n                } else if now.timeIntervalSince(flow.lastActive) > 600 {\n                    effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))\n                    self.drop(flow)\n                }\n            }\n        }\n        flush(effects)\n    }\n\n    private func mutate(_ body: (inout Effects) -> Void) -> Effects {\n        var effects = Effects()\n        lock.lock()\n        body(&effects)\n        lock.unlock()\n        return effects\n    }\n\n    private func flush(_ effects: Effects) {\n        for frame in effects.frames {\n            try? link.send(type: frame.0, id: frame.1, payload: frame.2)\n        }\n        for packet in effects.packets {\n            onOutgoingPacket?(packet.0, packet.1)\n        }\n    }\n\n    private func handleFrame(_ frame: Frame, effects: inout Effects) {\n        switch frame.type {\n        case SpefiProto.pong:\n            lastPong = Date()\n            sawPong = true\n            if frame.payload.count >= 8 {\n                var tx: UInt64 = 0\n                for i in 0..<8 {\n                    tx = (tx << 8) | UInt64(frame.payload[i])\n                }\n                phoneTxBytes = tx\n            }\n        case SpefiProto.tcpOpenOk:\n            guard let flow = byId[frame.id], !flow.udp else { return }\n            sendSynAck(flow, effects: &effects)\n        case SpefiProto.tcpOpenFail:\n            guard let flow = byId[frame.id] else { return }\n            effects.packets.append((flow.key.af, rstPacket(flow)))\n            drop(flow)\n        case SpefiProto.tcpData:\n            usbRxBytes &+= UInt64(frame.payload.count)\n            guard let flow = byId[frame.id], flow.synAckSent else { return }\n            flow.lastActive = Date()\n            flow.sendBuf.append(contentsOf: frame.payload)\n            flushSend(flow, effects: &effects)\n            if flow.sendBuf.count > 2_000_000 {\n                effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))\n                effects.packets.append((flow.key.af, rstPacket(flow)))\n                drop(flow)\n            }\n        case SpefiProto.tcpClose:\n            guard let flow = byId[frame.id] else { return }\n            if !flow.serverFin {\n                flow.serverFin = true\n                if flow.synAckSent { sendFin(flow, effects: &effects) }\n            }\n            if flow.clientFin { drop(flow) }\n        case SpefiProto.udpData:\n            usbRxBytes &+= UInt64(frame.payload.count)\n            guard let flow = byId[frame.id], flow.udp else { return }\n            flow.lastActive = Date()\n            effects.packets.append((flow.key.af, udpPacket(flow, payload: frame.payload)))\n        case SpefiProto.udpClose:\n            if let flow = byId[frame.id] { drop(flow) }\n        default:\n            break\n        }\n    }\n\n    private func handleIP(_ ip: [UInt8], effects: inout Effects) {\n        guard let first = ip.first else { return }\n        if first >> 4 == 4 {\n            handle4(ip, effects: &effects)\n        } else if first >> 4 == 6 {\n            handle6(ip, effects: &effects)\n        }\n    }\n\n    private func handle4(_ ip: [UInt8], effects: inout Effects) {\n        guard ip.count >= 20 else { return }\n        let ihl = Int(ip[0] & 0x0F) * 4\n        guard ihl >= 20, ip.count >= ihl else { return }\n        let frag = (UInt16(ip[6]) << 8) | UInt16(ip[7])\n        if (frag & 0x3FFF) != 0 { return }\n        let total = Int(read16(ip, 2))\n        let end = min(ip.count, max(total, ihl))\n        let src = Array(ip[12..<16])\n        let dst = Array(ip[16..<20])\n        if dst[0] >= 224 || dst == [255, 255, 255, 255] { return }\n        let segment = Array(ip[ihl..<end])\n        switch ip[9] {\n        case 6:\n            handleTcp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)\n        case 17:\n            handleUdp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)\n        default:\n            break\n        }\n    }\n\n    private func handle6(_ ip: [UInt8], effects: inout Effects) {\n        guard ip.count >= 40 else { return }\n        let next = ip[6]\n        guard next == 6 || next == 17 else { return }\n        let payloadLen = Int(read16(ip, 4))\n        let end = min(ip.count, 40 + payloadLen)\n        guard end >= 40 else { return }\n        let src = Array(ip[8..<24])\n        let dst = Array(ip[24..<40])\n        if dst[0] == 0xFF { return }\n        let segment = Array(ip[40..<end])\n        if next == 6 {\n            handleTcp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)\n        } else {\n            handleUdp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)\n        }\n    }\n\n    private func handleTcp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {\n        guard segment.count >= 20 else { return }\n        let srcPort = read16(segment, 0)\n        let dstPort = read16(segment, 2)\n        let seq = read32(segment, 4)\n        let ack = read32(segment, 8)\n        let dataOff = Int(segment[12] >> 4) * 4\n        guard dataOff >= 20, segment.count >= dataOff else { return }\n        let flags = segment[13]\n        let window = read16(segment, 14)\n        let payload = Array(segment[dataOff...])\n        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)\n\n        if flags & 0x02 != 0 && flags & 0x10 == 0 {\n            if let existing = flows[key] {\n                if existing.opening { return }\n                effects.frames.append((SpefiProto.tcpClose, existing.id, [1]))\n                drop(existing)\n            }\n            let flow = Flow(id: nextId, key: key, udp: false)\n            nextId &+= 1\n            flow.opening = true\n            flow.clientNext = seq &+ 1\n            flow.ourIsn = UInt32.random(in: 1...UInt32.max - 2)\n            flow.peerScale = parseScale(segment, dataOff: dataOff)\n            flow.peerWindow = UInt32(window) << UInt32(flow.peerScale)\n            if flow.peerWindow == 0 { flow.peerWindow = 65535 }\n            flows[key] = flow\n            byId[flow.id] = flow\n            effects.frames.append((SpefiProto.tcpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))\n            return\n        }\n\n        guard let flow = flows[key] else { return }\n        flow.lastActive = Date()\n        if flags & 0x04 != 0 {\n            effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))\n            drop(flow)\n            return\n        }\n        if flags & 0x10 != 0, flow.synAckSent {\n            let advance = Int32(bitPattern: ack &- flow.sndUna)\n            let within = Int32(bitPattern: ack &- flow.sndNxt) <= 0\n            if advance > 0 && within { flow.sndUna = ack; flow.stalledSince = nil }\n            let scaled = UInt32(window) << UInt32(flow.peerScale)\n            flow.peerWindow = scaled == 0 ? 0 : scaled\n            flushSend(flow, effects: &effects)\n        }\n        if !flow.synAckSent { return }\n        if !payload.isEmpty {\n            if seq == flow.clientNext {\n                effects.frames.append((SpefiProto.tcpData, flow.id, payload))\n                flow.clientNext &+= UInt32(payload.count)\n                sendAck(flow, effects: &effects)\n            } else if Int32(bitPattern: seq &- flow.clientNext) < 0 {\n                sendAck(flow, effects: &effects)\n            }\n        }\n        if flags & 0x01 != 0 {\n            let finSeq = seq &+ UInt32(payload.count)\n            if finSeq == flow.clientNext && !flow.clientFin {\n                flow.clientFin = true\n                flow.clientNext &+= 1\n                effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))\n                sendFin(flow, effects: &effects)\n                if flow.serverFin { drop(flow) }\n            }\n        }\n    }\n\n    private func handleUdp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {\n        guard segment.count >= 8 else { return }\n        let srcPort = read16(segment, 0)\n        let dstPort = read16(segment, 2)\n        let length = Int(read16(segment, 4))\n        let end = min(segment.count, max(length, 8))\n        guard end >= 8 else { return }\n        let payload = Array(segment[8..<end])\n        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)\n        let flow: Flow\n        if let existing = flows[key] {\n            flow = existing\n        } else {\n            flow = Flow(id: nextId, key: key, udp: true)\n            nextId &+= 1\n            flows[key] = flow\n            byId[flow.id] = flow\n            effects.frames.append((SpefiProto.udpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))\n        }\n        flow.lastActive = Date()\n        effects.frames.append((SpefiProto.udpData, flow.id, payload))\n    }\n\n    private func sendSynAck(_ flow: Flow, effects: inout Effects) {\n        if flow.synAckSent { return }\n        flow.synAckSent = true\n        flow.opening = false\n        flow.sndUna = flow.ourIsn\n        flow.sndNxt = flow.ourIsn &+ 1\n        let options = synOptions()\n        let packet = tcpPacket(\n            flow: flow,\n            seq: flow.ourIsn,\n            ack: flow.clientNext,\n            flags: 0x12,\n            payload: [],\n            options: options\n        )\n        effects.packets.append((flow.key.af, packet))\n    }\n\n    private func sendAck(_ flow: Flow, effects: inout Effects) {\n        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x10, payload: [], options: [])\n        effects.packets.append((flow.key.af, packet))\n    }\n\n    private func sendFin(_ flow: Flow, effects: inout Effects) {\n        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x11, payload: [], options: [])\n        flow.sndNxt &+= 1\n        effects.packets.append((flow.key.af, packet))\n    }\n\n    private func flushSend(_ flow: Flow, effects: inout Effects) {\n        guard flow.synAckSent else { return }\n        while !flow.sendBuf.isEmpty {\n            let room = Int32(bitPattern: (flow.sndUna &+ flow.peerWindow) &- flow.sndNxt)\n            if room <= 0 { break }\n            let n = min(flow.sendBuf.count, Int(room), 1240)\n            let chunk = Array(flow.sendBuf.prefix(n))\n            flow.sendBuf.removeFirst(n)\n            let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x18, payload: chunk, options: [])\n            flow.sndNxt &+= UInt32(n)\n            effects.packets.append((flow.key.af, packet))\n        }\n        if flow.sendBuf.isEmpty {\n            flow.stalledSince = nil\n        } else if flow.stalledSince == nil {\n            flow.stalledSince = Date()\n        }\n    }\n\n    private func drop(_ flow: Flow) {\n        flows.removeValue(forKey: flow.key)\n        byId.removeValue(forKey: flow.id)\n    }\n\n    private func rstPacket(_ flow: Flow) -> [UInt8] {\n        tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x14, payload: [], options: [])\n    }\n\n    private func synOptions() -> [UInt8] {\n        let mss: UInt16 = 1240\n        return [\n            2, 4, UInt8(mss >> 8), UInt8(mss & 0xFF),\n            1,\n            3, 3, 7,\n            1, 1,\n            4, 2,\n        ]\n    }\n\n    private func parseScale(_ tcp: [UInt8], dataOff: Int) -> UInt8 {\n        var i = 20\n        while i < dataOff && i < tcp.count {\n            let kind = tcp[i]\n            if kind == 0 { break }\n            if kind == 1 { i += 1; continue }\n            if i + 1 >= tcp.count { break }\n            let len = Int(tcp[i + 1])\n            if len < 2 || i + len > dataOff { break }\n            if kind == 3 && len == 3 && i + 2 < tcp.count {\n                return tcp[i + 2]\n            }\n            i += len\n        }\n        return 0\n    }\n\n    private func tcpPacket(flow: Flow, seq: UInt32, ack: UInt32, flags: UInt8, payload: [UInt8], options: [UInt8]) -> [UInt8] {\n        let src = Array(flow.key.dst)\n        let dst = Array(flow.key.src)\n        let srcPort = flow.key.dstPort\n        let dstPort = flow.key.srcPort\n        if flow.key.af == 6 {\n            return build6(proto: 6, src: src, dst: dst, segment: tcpSegment(\n                srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,\n                checksum: { tcp in tcpChecksum6(src: src, dst: dst, tcp: tcp) }\n            ))\n        }\n        return build4(proto: 6, src: src, dst: dst, segment: tcpSegment(\n            srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,\n            checksum: { tcp in tcpChecksum4(src: src, dst: dst, tcp: tcp) }\n        ))\n    }\n\n    private func udpPacket(_ flow: Flow, payload: [UInt8]) -> [UInt8] {\n        let src = Array(flow.key.dst)\n        let dst = Array(flow.key.src)\n        var udp = [UInt8](repeating: 0, count: 8 + payload.count)\n        put16(flow.key.dstPort, &udp, 0)\n        put16(flow.key.srcPort, &udp, 2)\n        put16(UInt16(udp.count), &udp, 4)\n        udp.replaceSubrange(8..<udp.count, with: payload)\n        if flow.key.af == 6 {\n            let c = udpChecksum6(src: src, dst: dst, udp: udp)\n            put16(c, &udp, 6)\n            return build6(proto: 17, src: src, dst: dst, segment: udp)\n        }\n        return build4(proto: 17, src: src, dst: dst, segment: udp)\n    }\n\n    private func tcpSegment(\n        srcPort: UInt16, dstPort: UInt16, seq: UInt32, ack: UInt32, flags: UInt8,\n        payload: [UInt8], options: [UInt8], checksum: ([UInt8]) -> UInt16\n    ) -> [UInt8] {\n        let headerLen = 20 + options.count\n        var tcp = [UInt8](repeating: 0, count: headerLen + payload.count)\n        put16(srcPort, &tcp, 0)\n        put16(dstPort, &tcp, 2)\n        put32(seq, &tcp, 4)\n        put32(ack, &tcp, 8)\n        tcp[12] = UInt8(headerLen / 4) << 4\n        tcp[13] = flags\n        put16(65535, &tcp, 14)\n        if !options.isEmpty { tcp.replaceSubrange(20..<20 + options.count, with: options) }\n        if !payload.isEmpty { tcp.replaceSubrange(headerLen..<tcp.count, with: payload) }\n        let c = checksum(tcp)\n        put16(c, &tcp, 16)\n        return tcp\n    }\n\n    private func build4(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {\n        var ip = [UInt8](repeating: 0, count: 20 + segment.count)\n        ip[0] = 0x45\n        put16(UInt16(ip.count), &ip, 2)\n        put16(ipIdent, &ip, 4)\n        ipIdent &+= 1\n        put16(0x4000, &ip, 6)\n        ip[8] = 64\n        ip[9] = proto\n        ip.replaceSubrange(12..<16, with: src.prefix(4))\n        ip.replaceSubrange(16..<20, with: dst.prefix(4))\n        let c = internetChecksum(Array(ip[0..<20]))\n        put16(c, &ip, 10)\n        ip.replaceSubrange(20..<ip.count, with: segment)\n        return ip\n    }\n\n    private func build6(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {\n        var ip = [UInt8](repeating: 0, count: 40 + segment.count)\n        ip[0] = 0x60\n        put16(UInt16(segment.count), &ip, 4)\n        ip[6] = proto\n        ip[7] = 64\n        let src16 = pad16(src)\n        let dst16 = pad16(dst)\n        ip.replaceSubrange(8..<24, with: src16)\n        ip.replaceSubrange(24..<40, with: dst16)\n        ip.replaceSubrange(40..<ip.count, with: segment)\n        return ip\n    }\n\n    private func pad16(_ addr: [UInt8]) -> [UInt8] {\n        if addr.count >= 16 { return Array(addr.prefix(16)) }\n        return addr + [UInt8](repeating: 0, count: 16 - addr.count)\n    }\n}\n"
	},
	{
		path: "macos/Sources/Tun/Utun.swift",
		platform: "macos",
		body: "import Darwin\nimport Foundation\n\nstruct Utun {\n    let fd: Int32\n    let name: String\n\n    static func open() throws -> Utun {\n        let fd = socket(PF_SYSTEM, SOCK_DGRAM, SYSPROTO_CONTROL)\n        if fd < 0 { throw spefiErrno(\"socket\") }\n\n        // ctl_info is u32 id + 96-byte name. CTLIOCGINFO = _IOWR('N', 3, ctl_info).\n        var info = [UInt8](repeating: 0, count: 100)\n        let cName = Array(\"com.apple.net.utun_control\".utf8)\n        for (i, byte) in cName.enumerated() { info[4 + i] = byte }\n        let ioctlRc = info.withUnsafeMutableBytes { raw -> Int32 in\n            guard let p = raw.baseAddress else { return -1 }\n            return ioctl(fd, CUnsignedLong(0xC0644E03), p)\n        }\n        if ioctlRc != 0 {\n            close(fd)\n            throw spefiErrno(\"CTLIOCGINFO\")\n        }\n        let ctlId = info.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 0, as: UInt32.self) }\n\n        var addr = sockaddr_ctl()\n        addr.sc_len = UInt8(MemoryLayout<sockaddr_ctl>.size)\n        addr.sc_family = UInt8(AF_SYSTEM)\n        addr.ss_sysaddr = UInt16(AF_SYS_CONTROL)\n        addr.sc_id = ctlId\n        addr.sc_unit = 0\n        let connectRc = withUnsafePointer(to: &addr) { ptr -> Int32 in\n            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in\n                connect(fd, sap, socklen_t(MemoryLayout<sockaddr_ctl>.size))\n            }\n        }\n        if connectRc != 0 {\n            let err = errno\n            close(fd)\n            errno = err\n            throw spefiErrno(\"connect utun\")\n        }\n\n        var ifname = [CChar](repeating: 0, count: Int(IFNAMSIZ))\n        var iflen = socklen_t(ifname.count)\n        if getsockopt(fd, SYSPROTO_CONTROL, 2, &ifname, &iflen) != 0 {\n            close(fd)\n            throw spefiErrno(\"UTUN_OPT_IFNAME\")\n        }\n        var sockBuf: Int32 = 2 * 1024 * 1024\n        if setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {\n            sockBuf = 512 * 1024\n            setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))\n        }\n        sockBuf = 2 * 1024 * 1024\n        if setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {\n            sockBuf = 512 * 1024\n            setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))\n        }\n        var tv = timeval(tv_sec: 0, tv_usec: 400_000)\n        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))\n        return Utun(fd: fd, name: String(cString: ifname))\n    }\n\n    /// Darwin prefixes utun packets with a 4-byte address family in network order.\n    func readPacket() -> (af: UInt8, ip: [UInt8])? {\n        var buf = [UInt8](repeating: 0, count: 65536)\n        let n = buf.withUnsafeMutableBytes { raw -> Int in\n            guard let p = raw.baseAddress else { return -1 }\n            return Darwin.read(fd, p, raw.count)\n        }\n        if n < 0 {\n            if errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR { return nil }\n            return nil\n        }\n        if n <= 4 { return nil }\n        let ip = Array(buf[4..<n])\n        let af: UInt8 = (ip[0] >> 4) == 6 ? 6 : 4\n        return (af, ip)\n    }\n\n    func writePacket(ip: [UInt8]) throws {\n        guard let first = ip.first else { return }\n        var frame = [UInt8](repeating: 0, count: 4 + ip.count)\n        frame[3] = (first >> 4) == 6 ? 30 : 2\n        frame.replaceSubrange(4..<frame.count, with: ip)\n        try frame.withUnsafeBytes { raw in\n            guard let base = raw.baseAddress else { return }\n            var off = 0\n            var retries = 0\n            while off < raw.count {\n                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)\n                if n < 0 {\n                    if errno == EINTR { continue }\n                    if (errno == ENOBUFS || errno == EAGAIN || errno == EWOULDBLOCK) && retries < 25 {\n                        retries += 1\n                        usleep(1000)\n                        continue\n                    }\n                    throw spefiErrno(\"utun write\")\n                }\n                retries = 0\n                off += n\n            }\n        }\n    }\n\n    func closeFd() { close(fd) }\n}\n"
	},
	{
		path: "macos/Sources/Tun/Routes.swift",
		platform: "macos",
		body: "import Foundation\n\n@discardableResult\nfunc runTool(_ path: String, _ args: [String]) -> (Int32, String) {\n    let process = Process()\n    process.executableURL = URL(fileURLWithPath: path)\n    process.arguments = args\n    let pipe = Pipe()\n    process.standardOutput = pipe\n    process.standardError = pipe\n    do {\n        try process.run()\n    } catch {\n        return (-1, \"\\(error)\")\n    }\n    process.waitUntilExit()\n    let data = pipe.fileHandleForReading.readDataToEndOfFile()\n    return (process.terminationStatus, String(data: data, encoding: .utf8) ?? \"\")\n}\n\n/// Owns the utun addresses, the two /1 default routes, and a global DNS\n/// override. None of this touches the Wi-Fi service, so it still works when\n/// Wi-Fi is powered off.\nfinal class RouteKeeper {\n    let ifname: String\n    private var installed: [([String])] = []\n    private var replacedDNS = false\n    private var hadDNS = false\n\n    init(ifname: String) { self.ifname = ifname }\n\n    func install() throws {\n        let ifconfig = \"/sbin/ifconfig\"\n        let v4 = runTool(ifconfig, [ifname, \"inet\", \"10.66.66.1\", \"10.66.66.1\", \"netmask\", \"255.255.255.255\", \"up\"])\n        if v4.0 != 0 {\n            let alt = runTool(ifconfig, [ifname, \"inet\", \"10.66.66.1/32\", \"10.66.66.1\", \"up\"])\n            if alt.0 != 0 { throw LinkError.message(\"ifconfig failed: \\(v4.1) \\(alt.1)\") }\n        }\n        _ = runTool(ifconfig, [ifname, \"mtu\", \"1280\"])\n        _ = runTool(ifconfig, [ifname, \"inet6\", \"fd66:66::1\", \"prefixlen\", \"128\"])\n\n        try addRoute([\"-net\", \"0.0.0.0\", \"-netmask\", \"128.0.0.0\", \"-interface\", ifname])\n        try addRoute([\"-net\", \"128.0.0.0\", \"-netmask\", \"128.0.0.0\", \"-interface\", ifname])\n        _ = addRouteOptional([\"-inet6\", \"-net\", \"::\", \"-prefixlen\", \"1\", \"-interface\", ifname])\n        _ = addRouteOptional([\"-inet6\", \"-net\", \"8000::\", \"-prefixlen\", \"1\", \"-interface\", ifname])\n        saveAndSetDNS()\n    }\n\n    func restore() {\n        for args in installed.reversed() {\n            _ = runTool(\"/sbin/route\", [\"-n\", \"delete\"] + args)\n        }\n        installed.removeAll()\n        restoreDNS()\n    }\n\n    private func addRoute(_ args: [String]) throws {\n        let result = runTool(\"/sbin/route\", [\"-n\", \"add\"] + args)\n        if result.0 != 0 { throw LinkError.message(\"route \\(args.joined(separator: \" \")): \\(result.1)\") }\n        installed.append(args)\n    }\n\n    private func addRouteOptional(_ args: [String]) -> Bool {\n        let result = runTool(\"/sbin/route\", [\"-n\", \"add\"] + args)\n        if result.0 == 0 { installed.append(args) }\n        return result.0 == 0\n    }\n\n    private func saveAndSetDNS() {\n        let script = \"d.init\\nd.add ServerAddresses * 1.1.1.1 8.8.8.8\\nset State:/Network/Service/Spefi/DNS\\nd.init\\nd.add Addresses * 10.66.66.1\\nd.add DestAddresses * 10.66.66.1\\nd.add InterfaceName \\(ifname)\\nd.add Router 10.66.66.1\\nd.add OverridePrimary # 1\\nset State:/Network/Service/Spefi/IPv4\\nquit\\n\"\n        _ = shellScutil(script)\n        replacedDNS = true\n    }\n\n    private func restoreDNS() {\n        guard replacedDNS else { return }\n        _ = shellScutil(\"remove State:/Network/Service/Spefi/DNS\\nremove State:/Network/Service/Spefi/IPv4\\nquit\\n\")\n        replacedDNS = false\n    }\n\n    private func shellScutil(_ script: String) -> String {\n        let process = Process()\n        process.executableURL = URL(fileURLWithPath: \"/usr/sbin/scutil\")\n        let input = Pipe()\n        let output = Pipe()\n        process.standardInput = input\n        process.standardOutput = output\n        process.standardError = output\n        do { try process.run() } catch { return \"\\(error)\" }\n        input.fileHandleForWriting.write(Data(script.utf8))\n        input.fileHandleForWriting.closeFile()\n        process.waitUntilExit()\n        let data = output.fileHandleForReading.readDataToEndOfFile()\n        return String(data: data, encoding: .utf8) ?? \"\"\n    }\n}\n"
	},
	{
		path: "macos/Sources/Tun/aoa.h",
		platform: "macos",
		body: "#pragma once\n#include <stdint.h>\n\n/* These six strings are the AOA identity. accessory_filter.xml and\n   AoaIdentity.kt must use the same manufacturer, model, and version. */\n#define SPEFI_AOA_MANUFACTURER \"Spefi\"\n#define SPEFI_AOA_MODEL \"Tether\"\n#define SPEFI_AOA_DESCRIPTION \"USB tether\"\n#define SPEFI_AOA_VERSION \"1\"\n#define SPEFI_AOA_URI \"\"\n#define SPEFI_AOA_SERIAL \"spefi-1\"\n\ntypedef struct SpefiAoa SpefiAoa;\n\n/* 0 on success. On failure *out is NULL and err is a short message. */\nint spefi_aoa_connect(SpefiAoa **out, char *err, int err_len);\nvoid spefi_aoa_close(SpefiAoa *dev);\nvoid spefi_aoa_reset(void);\n/* >0 bytes, 0 on timeout, <0 on unplug or I/O error. */\nint spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms);\nint spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms);\n"
	},
	{
		path: "macos/Sources/Tun/aoa.c",
		platform: "macos",
		body: "#include \"aoa.h\"\n\n#include <CoreFoundation/CoreFoundation.h>\n#include <IOKit/IOCFPlugIn.h>\n#include <IOKit/IOKitLib.h>\n#include <IOKit/usb/IOUSBLib.h>\n#include <IOKit/usb/USB.h>\n\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <unistd.h>\n#include <pthread.h>\n\n#define GOOGLE_VID 0x18D1\n#define APPLE_VID 0x05AC\n\nstruct SpefiAoa {\n    IOUSBDeviceInterface500 **dev;\n    IOUSBInterfaceInterface500 **intf;\n    UInt8 in_pipe;\n    UInt8 out_pipe;\n    pthread_mutex_t mu;\n    int refs;\n    int closed;\n};\n\n/* refs starts at 1 for the owner. In-flight read/write take another ref so\n   close can AbortPipe without freeing the interface under IOKit. */\n\nstatic void set_err(char *err, int err_len, const char *msg) {\n    if (err == NULL || err_len <= 0) return;\n    snprintf(err, (size_t)err_len, \"%s\", msg);\n}\n\nstatic int vid_pid(io_service_t service, int *vid, int *pid) {\n    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBVendorID), kCFAllocatorDefault, 0);\n    CFTypeRef p = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBProductID), kCFAllocatorDefault, 0);\n    int ok = 0;\n    if (v && p && CFGetTypeID(v) == CFNumberGetTypeID() && CFGetTypeID(p) == CFNumberGetTypeID()) {\n        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, vid);\n        CFNumberGetValue((CFNumberRef)p, kCFNumberSInt32Type, pid);\n        ok = 1;\n    }\n    if (v) CFRelease(v);\n    if (p) CFRelease(p);\n    return ok;\n}\n\nstatic int is_accessory_pid(int pid) {\n    return pid >= 0x2D00 && pid <= 0x2D05;\n}\n\nstatic int is_hub(io_service_t service) {\n    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBDeviceClass), kCFAllocatorDefault, 0);\n    int cls = -1;\n    if (v && CFGetTypeID(v) == CFNumberGetTypeID()) {\n        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, &cls);\n    }\n    if (v) CFRelease(v);\n    return cls == kUSBHubClass;\n}\n\nstatic IOUSBDeviceInterface500 **open_device(io_service_t service, int seize) {\n    IOCFPlugInInterface **plugin = NULL;\n    SInt32 score = 0;\n    IOUSBDeviceInterface500 **dev = NULL;\n    if (IOCreatePlugInInterfaceForService(service, kIOUSBDeviceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) != kIOReturnSuccess || plugin == NULL) {\n        return NULL;\n    }\n    (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBDeviceInterfaceID500), (LPVOID *)&dev);\n    (*plugin)->Release(plugin);\n    if (dev == NULL) return NULL;\n    IOReturn kr = seize ? (*dev)->USBDeviceOpenSeize(dev) : (*dev)->USBDeviceOpen(dev);\n    if (kr != kIOReturnSuccess) {\n        (*dev)->Release(dev);\n        return NULL;\n    }\n    return dev;\n}\n\nstatic void close_device(IOUSBDeviceInterface500 **dev) {\n    if (dev == NULL) return;\n    (*dev)->USBDeviceClose(dev);\n    (*dev)->Release(dev);\n}\n\nstatic IOReturn control(IOUSBDeviceInterface500 **dev, UInt8 request_type, UInt8 request, UInt16 index, void *data, UInt16 length) {\n    IOUSBDevRequestTO req;\n    memset(&req, 0, sizeof(req));\n    req.bmRequestType = request_type;\n    req.bRequest = request;\n    req.wValue = 0;\n    req.wIndex = index;\n    req.wLength = length;\n    req.pData = data;\n    req.noDataTimeout = 300;\n    req.completionTimeout = 800;\n    return (*dev)->DeviceRequestTO(dev, &req);\n}\n\nstatic int get_protocol(IOUSBDeviceInterface500 **dev, UInt16 *version) {\n    UInt16 value = 0;\n    IOReturn kr = control(\n        dev,\n        USBmakebmRequestType(kUSBIn, kUSBVendor, kUSBDevice),\n        51,\n        0,\n        &value,\n        sizeof(value));\n    if (kr != kIOReturnSuccess) return 0;\n    *version = value;\n    return value >= 1;\n}\n\nstatic int send_identity(IOUSBDeviceInterface500 **dev) {\n    const char *strings[6] = {\n        SPEFI_AOA_MANUFACTURER,\n        SPEFI_AOA_MODEL,\n        SPEFI_AOA_DESCRIPTION,\n        SPEFI_AOA_VERSION,\n        SPEFI_AOA_URI,\n        SPEFI_AOA_SERIAL,\n    };\n    UInt8 out_type = USBmakebmRequestType(kUSBOut, kUSBVendor, kUSBDevice);\n    for (UInt16 i = 0; i < 6; i++) {\n        if (strings[i][0] == '\\0') continue;\n        /* AOA wants the trailing NUL inside wLength. */\n        UInt16 len = (UInt16)(strlen(strings[i]) + 1);\n        if (control(dev, out_type, 52, i, (void *)strings[i], len) != kIOReturnSuccess) return 0;\n    }\n    if (control(dev, out_type, 53, 0, NULL, 0) != kIOReturnSuccess) return 0;\n    return 1;\n}\n\n/* Returns 1 if a phone was switched. The device handle is closed before return\n   so the kernel can drop the old enumeration. */\nstatic int switch_one(io_service_t service) {\n    int vid = 0, pid = 0;\n    if (!vid_pid(service, &vid, &pid)) return 0;\n    if (vid == APPLE_VID || vid == 0) return 0;\n    if (is_hub(service)) return 0;\n    if (is_accessory_pid(pid) && vid == GOOGLE_VID) return 0;\n    /* Open first so a keyboard is not seized. Seize only if a driver already\n       holds the phone (Android File Transfer is the usual one). */\n    IOUSBDeviceInterface500 **dev = open_device(service, 0);\n    if (dev == NULL) dev = open_device(service, 1);\n    if (dev == NULL) return 0;\n    UInt16 version = 0;\n    int switched = 0;\n    if (get_protocol(dev, &version) && version >= 1 && send_identity(dev)) switched = 1;\n    close_device(dev);\n    return switched;\n}\n\nstatic IOUSBInterfaceInterface500 **claim_interface0(IOUSBDeviceInterface500 **dev, UInt8 *in_pipe, UInt8 *out_pipe) {\n    UInt8 config = 0;\n    (*dev)->GetConfiguration(dev, &config);\n    if (config != 1) (*dev)->SetConfiguration(dev, 1);\n\n    IOUSBFindInterfaceRequest find;\n    find.bInterfaceClass = kIOUSBFindInterfaceDontCare;\n    find.bInterfaceSubClass = kIOUSBFindInterfaceDontCare;\n    find.bInterfaceProtocol = kIOUSBFindInterfaceDontCare;\n    find.bAlternateSetting = kIOUSBFindInterfaceDontCare;\n    io_iterator_t iter = 0;\n    if ((*dev)->CreateInterfaceIterator(dev, &find, &iter) != kIOReturnSuccess) return NULL;\n\n    IOUSBInterfaceInterface500 **found = NULL;\n    io_service_t svc;\n    while ((svc = IOIteratorNext(iter))) {\n        IOCFPlugInInterface **plugin = NULL;\n        SInt32 score = 0;\n        IOUSBInterfaceInterface500 **intf = NULL;\n        if (IOCreatePlugInInterfaceForService(svc, kIOUSBInterfaceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) == kIOReturnSuccess && plugin != NULL) {\n            (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBInterfaceInterfaceID500), (LPVOID *)&intf);\n            (*plugin)->Release(plugin);\n        }\n        IOObjectRelease(svc);\n        if (intf == NULL) continue;\n        UInt8 number = 0xFF;\n        (*intf)->GetInterfaceNumber(intf, &number);\n        if (number != 0) {\n            (*intf)->Release(intf);\n            continue;\n        }\n        IOReturn kr = (*intf)->USBInterfaceOpen(intf);\n        if (kr != kIOReturnSuccess) kr = (*intf)->USBInterfaceOpenSeize(intf);\n        if (kr != kIOReturnSuccess) {\n            (*intf)->Release(intf);\n            continue;\n        }\n        UInt8 pipes = 0;\n        (*intf)->GetNumEndpoints(intf, &pipes);\n        UInt8 in_ref = 0, out_ref = 0;\n        for (UInt8 pipe = 1; pipe <= pipes; pipe++) {\n            UInt8 direction = 0, ep = 0, transfer = 0, interval = 0;\n            UInt16 packet = 0;\n            if ((*intf)->GetPipeProperties(intf, pipe, &direction, &ep, &transfer, &packet, &interval) != kIOReturnSuccess) continue;\n            if (transfer != kUSBBulk) continue;\n            if (direction == kUSBIn) in_ref = pipe;\n            else if (direction == kUSBOut) out_ref = pipe;\n        }\n        if (in_ref == 0 || out_ref == 0) {\n            (*intf)->USBInterfaceClose(intf);\n            (*intf)->Release(intf);\n            continue;\n        }\n        *in_pipe = in_ref;\n        *out_pipe = out_ref;\n        found = intf;\n        break;\n    }\n    IOObjectRelease(iter);\n    return found;\n}\n\nstatic IOUSBDeviceInterface500 **find_accessory_device(void) {\n    CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);\n    io_iterator_t iter = 0;\n    if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) return NULL;\n    io_service_t svc;\n    IOUSBDeviceInterface500 **dev = NULL;\n    while ((svc = IOIteratorNext(iter))) {\n        int vid = 0, pid = 0;\n        if (vid_pid(svc, &vid, &pid) && vid == GOOGLE_VID && is_accessory_pid(pid)) {\n            dev = open_device(svc, 1);\n            if (dev == NULL) dev = open_device(svc, 0);\n        }\n        IOObjectRelease(svc);\n        if (dev != NULL) break;\n    }\n    IOObjectRelease(iter);\n    return dev;\n}\n\nvoid spefi_aoa_reset(void) {\n    IOUSBDeviceInterface500 **dev = find_accessory_device();\n    if (dev != NULL) {\n        (*dev)->USBDeviceReEnumerate(dev, 0);\n        close_device(dev);\n        usleep(1200000);\n    }\n}\n\nint spefi_aoa_connect(SpefiAoa **out, char *err, int err_len) {\n    *out = NULL;\n    IOUSBDeviceInterface500 **dev = find_accessory_device();\n    if (dev == NULL) {\n        CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);\n        io_iterator_t iter = 0;\n        if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) {\n            set_err(err, err_len, \"USB scan failed\");\n            return 1;\n        }\n        int switched = 0;\n        io_service_t svc;\n        while ((svc = IOIteratorNext(iter))) {\n            if (!switched && switch_one(svc)) switched = 1;\n            IOObjectRelease(svc);\n        }\n        IOObjectRelease(iter);\n        if (!switched) {\n            set_err(err, err_len, \"No Android phone answered the AOA handshake. Unlock it and accept the USB accessory prompt.\");\n            return 1;\n        }\n        for (int i = 0; i < 40 && dev == NULL; i++) {\n            usleep(200000);\n            dev = find_accessory_device();\n        }\n        if (dev == NULL) {\n            set_err(err, err_len, \"Phone switched to accessory mode but did not reappear as 18d1:2d00.\");\n            return 1;\n        }\n    }\n\n    UInt8 in_pipe = 0, out_pipe = 0;\n    IOUSBInterfaceInterface500 **intf = claim_interface0(dev, &in_pipe, &out_pipe);\n    if (intf == NULL) {\n        close_device(dev);\n        set_err(err, err_len, \"Accessory interface 0 has no bulk in/out pair.\");\n        return 1;\n    }\n    SpefiAoa *aoa = calloc(1, sizeof(*aoa));\n    if (aoa == NULL) {\n        (*intf)->USBInterfaceClose(intf);\n        (*intf)->Release(intf);\n        close_device(dev);\n        set_err(err, err_len, \"out of memory\");\n        return 1;\n    }\n    aoa->dev = dev;\n    aoa->intf = intf;\n    aoa->in_pipe = in_pipe;\n    aoa->out_pipe = out_pipe;\n    pthread_mutex_init(&aoa->mu, NULL);\n    aoa->refs = 1;\n    aoa->closed = 0;\n    *out = aoa;\n    return 0;\n}\n\nstatic void release_aoa(SpefiAoa *dev) {\n    pthread_mutex_lock(&dev->mu);\n    dev->refs--;\n    int done = dev->refs == 0;\n    pthread_mutex_unlock(&dev->mu);\n    if (!done) return;\n    if (dev->intf != NULL) {\n        (*dev->intf)->USBInterfaceClose(dev->intf);\n        (*dev->intf)->Release(dev->intf);\n        dev->intf = NULL;\n    }\n    close_device(dev->dev);\n    dev->dev = NULL;\n    pthread_mutex_destroy(&dev->mu);\n    free(dev);\n}\n\nvoid spefi_aoa_close(SpefiAoa *dev) {\n    if (dev == NULL) return;\n    pthread_mutex_lock(&dev->mu);\n    if (!dev->closed) {\n        dev->closed = 1;\n        if (dev->intf != NULL) {\n            (*dev->intf)->AbortPipe(dev->intf, dev->in_pipe);\n            (*dev->intf)->AbortPipe(dev->intf, dev->out_pipe);\n        }\n    }\n    pthread_mutex_unlock(&dev->mu);\n    release_aoa(dev);\n}\n\nint spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms) {\n    if (dev == NULL || cap <= 0) return -1;\n    pthread_mutex_lock(&dev->mu);\n    if (dev->closed || dev->intf == NULL) {\n        pthread_mutex_unlock(&dev->mu);\n        return -1;\n    }\n    IOUSBInterfaceInterface500 **intf = dev->intf;\n    UInt8 pipe = dev->in_pipe;\n    dev->refs++;\n    pthread_mutex_unlock(&dev->mu);\n\n    UInt32 size = (UInt32)cap;\n    IOReturn kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);\n    if (kr == kIOUSBPipeStalled) {\n        (*intf)->ClearPipeStallBothEnds(intf, pipe);\n        size = (UInt32)cap;\n        kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);\n    }\n    release_aoa(dev);\n    if (kr == kIOReturnSuccess) return (int)size;\n    if (kr == kIOReturnTimeout || kr == kIOUSBTransactionTimeout) return 0;\n    return -1;\n}\n\nint spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms) {\n    if (dev == NULL || len < 0) return -1;\n    pthread_mutex_lock(&dev->mu);\n    if (dev->closed || dev->intf == NULL) {\n        pthread_mutex_unlock(&dev->mu);\n        return -1;\n    }\n    IOUSBInterfaceInterface500 **intf = dev->intf;\n    UInt8 pipe = dev->out_pipe;\n    dev->refs++;\n    pthread_mutex_unlock(&dev->mu);\n\n    const UInt8 *bytes = (const UInt8 *)buf;\n    IOReturn kr = (*intf)->WritePipeTO(\n        intf,\n        pipe,\n        (void *)bytes,\n        (UInt32)len,\n        (UInt32)timeout_ms,\n        (UInt32)timeout_ms);\n    if (kr == kIOUSBPipeStalled) {\n        (*intf)->ClearPipeStallBothEnds(intf, pipe);\n        kr = (*intf)->WritePipeTO(\n            intf,\n            pipe,\n            (void *)bytes,\n            (UInt32)len,\n            (UInt32)timeout_ms,\n            (UInt32)timeout_ms);\n    }\n    release_aoa(dev);\n    if (kr != kIOReturnSuccess) return -1;\n    return len;\n}\n"
	},
	{
		path: "macos/Sources/Tun/AoaLink.swift",
		platform: "macos",
		body: "import Foundation\n\n/// Framed NAT stream over AOA bulk endpoints.\n/// Every USB read is 32 KB. Frame headers are parsed from `inbox`.\n/// A short read is the Android accessory bug: the rest of that USB packet is dropped.\nfinal class AoaLink: RelayLink {\n    private var dev: OpaquePointer?\n    private var inbox = [UInt8]()\n    private var dead = false\n    private let writeLock = NSLock()\n\n    private init(dev: OpaquePointer) { self.dev = dev }\n\n    static func connect() throws -> AoaLink {\n        var raw: OpaquePointer?\n        var err = [CChar](repeating: 0, count: 512)\n        let rc: Int32 = err.withUnsafeMutableBufferPointer { buf in\n            spefi_aoa_connect(&raw, buf.baseAddress, Int32(buf.count))\n        }\n        guard rc == 0, let raw else {\n            let text = String(cString: err)\n            throw LinkError.message(text.isEmpty ? \"AOA connect failed\" : text)\n        }\n        return AoaLink(dev: raw)\n    }\n\n    func hello() throws {\n        let payload: [UInt8] = [\n            UInt8(SpefiProto.version >> 8),\n            UInt8(SpefiProto.version & 0xFF),\n        ]\n        try send(type: SpefiProto.hello, id: 0, payload: payload)\n        var lastHello = Date()\n        let deadline = Date().addingTimeInterval(12)\n        while Date() < deadline {\n            if Date().timeIntervalSince(lastHello) >= 2.0 {\n                try send(type: SpefiProto.hello, id: 0, payload: payload)\n                lastHello = Date()\n            }\n            do {\n                if let reply = try pull(timeoutMs: 400) {\n                    if reply.type == SpefiProto.helloAck {\n                        return\n                    }\n                    continue\n                }\n            } catch {\n                if dead { throw error }\n                inbox.removeAll(keepingCapacity: true)\n                try send(type: SpefiProto.hello, id: 0, payload: payload)\n                lastHello = Date()\n            }\n        }\n        throw LinkError.message(\"phone did not ack hello. Accept the USB accessory prompt on the phone.\")\n    }\n\n    func close() {\n        writeLock.lock()\n        dead = true\n        let current = dev\n        dev = nil\n        writeLock.unlock()\n        if let current {\n            spefi_aoa_close(current)\n        }\n    }\n\n    /// True when `recv()` can return without another USB read, or when the\n    /// cable is already dead so `recv()` can throw. Does not consume a frame.\n    func waitReadable(ms: Int32) -> Bool {\n        if dead || frameReady() { return true }\n        if !readChunk(timeoutMs: ms) { return false }\n        return dead || frameReady()\n    }\n\n    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {\n        let frame = encodeFrame(type: type, id: id, payload: payload)\n        writeLock.lock()\n        defer { writeLock.unlock() }\n        guard let dev, !dead else { throw LinkError.message(\"USB closed\") }\n        let n: Int32 = frame.withUnsafeBytes { raw in\n            guard let base = raw.baseAddress else { return -1 }\n            return spefi_aoa_write(dev, base, Int32(raw.count), 10000)\n        }\n        if n != Int32(frame.count) {\n            dead = true\n            throw LinkError.message(\"USB unplugged\")\n        }\n    }\n\n    func recv() throws -> Frame {\n        if dead { throw LinkError.message(\"USB unplugged\") }\n        if let frame = try takeFrame(from: &inbox) { return frame }\n        throw LinkError.message(\"USB unplugged\")\n    }\n\n    private func pull(timeoutMs: Int32) throws -> Frame? {\n        if let frame = try takeFrame(from: &inbox) { return frame }\n        if !readChunk(timeoutMs: timeoutMs) { return nil }\n        if dead { throw LinkError.message(\"USB unplugged\") }\n        return try takeFrame(from: &inbox)\n    }\n\n    /// Appends one USB transfer. Returns false only on a timeout with no new bytes.\n    private func readChunk(timeoutMs: Int32) -> Bool {\n        if dead || dev == nil {\n            dead = true\n            return true\n        }\n        var chunk = [UInt8](repeating: 0, count: 32 * 1024)\n        let n: Int32 = chunk.withUnsafeMutableBytes { raw in\n            guard let base = raw.baseAddress, let dev else { return -1 }\n            return spefi_aoa_read(dev, base, Int32(raw.count), timeoutMs)\n        }\n        if n < 0 {\n            dead = true\n            return true\n        }\n        if n == 0 { return false }\n        inbox.append(contentsOf: chunk[0..<Int(n)])\n        return true\n    }\n\n    private func frameReady() -> Bool {\n        if inbox.count < 4 { return false }\n        let bodyLen = Int(read32(inbox, 0))\n        if bodyLen < 5 || bodyLen > SpefiProto.maxBody { return true }\n        return inbox.count >= 4 + bodyLen\n    }\n}\n"
	},
	{
		path: "macos/Sources/Tun/main.swift",
		platform: "macos",
		body: "import Darwin\nimport Foundation\n\nvar stopFlag: Int32 = 0\nsignal(SIGPIPE, SIG_IGN)\nsignal(SIGTERM, { _ in stopFlag = 1 })\nsignal(SIGINT, { _ in stopFlag = 1 })\n\nif geteuid() != 0 {\n    fputs(\"spefi-tun must run as root to open a utun interface\\n\", stderr)\n    exit(2)\n}\n\nif CommandLine.arguments.contains(\"--check\") {\n    exit(0)\n}\nif CommandLine.arguments.contains(\"--uninstall-sudoers\") {\n    try? FileManager.default.removeItem(atPath: \"/etc/sudoers.d/spefi\")\n    try? FileManager.default.removeItem(atPath: \"/Library/PrivilegedHelperTools/dev.spefi.tether.session\")\n    try? FileManager.default.removeItem(atPath: \"/Library/PrivilegedHelperTools/dev.spefi.tether.tun\")\n    exit(0)\n}\n\nvar port = SpefiProto.port\nvar useAdb = false\nvar resetOnStart = false\nvar index = 1\nwhile index < CommandLine.arguments.count {\n    let arg = CommandLine.arguments[index]\n    if arg == \"--port\", index + 1 < CommandLine.arguments.count {\n        port = UInt16(CommandLine.arguments[index + 1]) ?? port\n        index += 2\n    } else if arg == \"--adb\" {\n        useAdb = true\n        index += 1\n    } else if arg == \"--reset\" {\n        resetOnStart = true\n        index += 1\n    } else {\n        index += 1\n    }\n}\n\nlet statusPath = \"/tmp/spefi-status.json\"\nlet logPath = \"/tmp/spefi-tun.log\"\n\nfunc logTun(_ msg: String) {\n    let ts = ISO8601DateFormatter().string(from: Date())\n    let line = \"[\\(ts)] \\(msg)\\n\"\n    if let attrs = try? FileManager.default.attributesOfItem(atPath: logPath),\n       let size = attrs[.size] as? UInt64, size > 200_000 {\n        try? Data().write(to: URL(fileURLWithPath: logPath))\n    }\n    if let data = line.data(using: .utf8) {\n        if let fh = FileHandle(forWritingAtPath: logPath) {\n            fh.seekToEndOfFile()\n            fh.write(data)\n            try? fh.close()\n        } else {\n            try? data.write(to: URL(fileURLWithPath: logPath))\n            chmod(logPath, 0o644)\n        }\n    }\n}\nvar state = \"starting\"\nvar detail = \"opening utun\"\nvar ifname = \"\"\nvar phoneLinked = false\nvar recvPct = 0\nvar recvMbps = 0.0\nvar engineBox: NatEngine?\nlet linkLock = NSLock()\nvar activeLink: RelayLink?\n\nfunc writeStatus() {\n    let flows = engineBox?.flowCount ?? 0\n    let pongAgo: Int\n    if let engine = engineBox {\n        pongAgo = Int(Date().timeIntervalSince(engine.lastPong) * 1000)\n    } else {\n        pongAgo = -1\n    }\n    let safe = detail.replacingOccurrences(of: \"\\\\\", with: \"\\\\\\\\\").replacingOccurrences(of: \"\\\"\", with: \"\\\\\\\"\")\n    let mbpsStr = String(format: \"%.1f\", recvMbps)\n    let linkedStr = phoneLinked ? \"true\" : \"false\"\n    let json = \"\"\"\n    {\"pid\":\\(getpid()),\"state\":\"\\(state)\",\"ifname\":\"\\(ifname)\",\"flows\":\\(flows),\"lastPongAgoMs\":\\(pongAgo),\"phoneLinked\":\\(linkedStr),\"recvPct\":\\(recvPct),\"recvMbps\":\\(mbpsStr),\"detail\":\"\\(safe)\"}\n    \"\"\"\n    let url = URL(fileURLWithPath: statusPath)\n    try? json.data(using: .utf8)?.write(to: url, options: .atomic)\n    chmod(statusPath, 0o644)\n}\n\nfunc controlLoop() {\n    let fd = socket(AF_INET, SOCK_STREAM, 0)\n    if fd < 0 { return }\n    var one: Int32 = 1\n    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, socklen_t(MemoryLayout<Int32>.size))\n    var addr = sockaddr_in()\n    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)\n    addr.sin_family = sa_family_t(AF_INET)\n    addr.sin_port = UInt16(8755).bigEndian\n    addr.sin_addr.s_addr = inet_addr(\"127.0.0.1\")\n    let bound = withUnsafePointer(to: &addr) { ptr -> Int32 in\n        ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in\n            bind(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))\n        }\n    }\n    if bound != 0 || listen(fd, 4) != 0 {\n        state = \"error\"\n        detail = \"control port 8755 is already in use\"\n        writeStatus()\n        stopFlag = 1\n        close(fd)\n        return\n    }\n    var tv = timeval(tv_sec: 1, tv_usec: 0)\n    setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))\n    while stopFlag == 0 {\n        var clientAddr = sockaddr_in()\n        var len = socklen_t(MemoryLayout<sockaddr_in>.size)\n        let cfd = withUnsafeMutablePointer(to: &clientAddr) { ptr -> Int32 in\n            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in\n                accept(fd, sap, &len)\n            }\n        }\n        if cfd < 0 { continue }\n        var buf = [UInt8](repeating: 0, count: 64)\n        let n = buf.withUnsafeMutableBytes { raw -> Int in\n            guard let base = raw.baseAddress else { return -1 }\n            return Darwin.read(cfd, base, raw.count)\n        }\n        let text = n > 0 ? String(bytes: buf[0..<n], encoding: .utf8) ?? \"\" : \"\"\n        if text.hasPrefix(\"STOP\") {\n            stopFlag = 1\n            engineBox?.requestStop()\n            linkLock.lock()\n            let cur = activeLink\n            activeLink = nil\n            linkLock.unlock()\n            cur?.close()\n        }\n        let reply = Array(\"OK\\n\".utf8)\n        reply.withUnsafeBytes { raw in\n            if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }\n        }\n        close(cfd)\n    }\n    close(fd)\n}\n\nlet utun: Utun\ndo {\n    utun = try Utun.open()\n    ifname = utun.name\n} catch {\n    state = \"error\"\n    detail = \"\\(error)\"\n    writeStatus()\n    fputs(\"\\(detail)\\n\", stderr)\n    exit(1)\n}\n\nThread(block: controlLoop).start()\nwriteStatus()\n\nvar keeper: RouteKeeper?\nfunc teardownRoutes() {\n    keeper?.restore()\n    keeper = nil\n}\n\nvar reconnectFailures = 0\nlogTun(\"spefi-tun started (useAdb=\\(useAdb), resetOnStart=\\(resetOnStart))\")\n\nwhile stopFlag == 0 {\n    state = \"connecting\"\n    recvPct = 0\n    recvMbps = 0.0\n    detail = useAdb\n        ? \"waiting for adb forward on 127.0.0.1:\\(port)\"\n        : \"USB accessory handshake (Spefi / Tether / 1)\"\n    writeStatus()\n    var link: RelayLink?\n    if useAdb {\n        for _ in 0..<40 {\n            if stopFlag != 0 { break }\n            if let connected = try? FrameLink.connect(port: port) {\n                linkLock.lock()\n                activeLink = connected\n                linkLock.unlock()\n                do {\n                    try connected.hello()\n                    link = connected\n                    break\n                } catch {\n                    connected.close()\n                    detail = \"\\(error)\"\n                }\n            }\n            Thread.sleep(forTimeInterval: 0.5)\n        }\n    } else {\n        if resetOnStart {\n            resetOnStart = false\n            detail = \"resetting USB accessory pipe\"\n            logTun(\"manual USB reset requested\")\n            writeStatus()\n            spefi_aoa_reset()\n        }\n        while stopFlag == 0 && link == nil {\n            if reconnectFailures >= 2 {\n                reconnectFailures = 0\n                detail = \"auto-resetting USB accessory pipe\"\n                logTun(\"auto-resetting USB accessory pipe after handshake failures\")\n                writeStatus()\n                spefi_aoa_reset()\n            }\n            do {\n                let connected = try AoaLink.connect()\n                linkLock.lock()\n                activeLink = connected\n                linkLock.unlock()\n                if stopFlag != 0 {\n                    connected.close()\n                    break\n                }\n                do {\n                    try connected.hello()\n                    link = connected\n                } catch {\n                    connected.close()\n                    reconnectFailures += 1\n                    detail = \"\\(error)\"\n                    logTun(\"hello failed (\\(reconnectFailures)): \\(error)\")\n                    writeStatus()\n                    Thread.sleep(forTimeInterval: 0.6)\n                }\n            } catch {\n                reconnectFailures += 1\n                detail = \"\\(error)\"\n                logTun(\"connect failed (\\(reconnectFailures)): \\(error)\")\n                writeStatus()\n                if stopFlag != 0 { break }\n                Thread.sleep(forTimeInterval: 0.8)\n            }\n        }\n    }\n    guard let link, stopFlag == 0 else { break }\n\n    let routes = RouteKeeper(ifname: utun.name)\n    do {\n        try routes.install()\n        keeper = routes\n    } catch {\n        link.close()\n        state = \"error\"\n        detail = \"\\(error)\"\n        writeStatus()\n        teardownRoutes()\n        break\n    }\n\n    let engine = NatEngine(link: link)\n    let utunWrite = NSLock()\n    engine.onOutgoingPacket = { _, ip in\n        utunWrite.lock()\n        try? utun.writePacket(ip: ip)\n        utunWrite.unlock()\n    }\n    engineBox = engine\n    phoneLinked = true\n    recvPct = 100\n    recvMbps = 0.0\n    reconnectFailures = 0\n    logTun(\"session up on \\(utun.name)\")\n    state = \"up\"\n    detail = useAdb\n        ? \"routing through \\(utun.name) via adb, Wi-Fi service not used\"\n        : \"routing through \\(utun.name) via AOA, Wi-Fi service not used\"\n    writeStatus()\n    let pump = Thread { engine.pumpPhone() }\n    pump.start()\n\n    let upSince = Date()\n    var lastStatusWrite = Date()\n    var lastMeterAt = Date()\n    var lastRxBytes: UInt64 = 0\n    var lastPhoneTxBytes: UInt64 = 0\n\n    while stopFlag == 0 && !engine.linkDead {\n        if let packet = utun.readPacket() {\n            engine.ingest(ip: packet.ip)\n        }\n        let now = Date()\n        let quiet = now.timeIntervalSince(engine.lastPong)\n        let missed = engine.sawPong ? quiet > 30 : now.timeIntervalSince(upSince) > 30\n        if missed {\n            detail = \"keepalive missed, reconnecting\"\n            logTun(\"drop: keepalive missed (sawPong=\\(engine.sawPong), quiet=\\(Int(quiet))s, flows=\\(engine.flowCount))\")\n            engine.requestStop()\n            break\n        }\n        let meterElapsed = now.timeIntervalSince(lastMeterAt)\n        if meterElapsed >= 5.0 {\n            let snap = engine.metricsSnapshot()\n            let deltaRx = snap.rxBytes >= lastRxBytes ? (snap.rxBytes - lastRxBytes) : 0\n            let deltaTx = snap.phoneTxBytes >= lastPhoneTxBytes ? (snap.phoneTxBytes - lastPhoneTxBytes) : 0\n            recvMbps = (Double(deltaRx) * 8.0) / (meterElapsed * 1_000_000.0)\n            if deltaTx > 0 {\n                recvPct = min(100, Int((Double(deltaRx) * 100.0 / Double(deltaTx)).rounded()))\n            } else if deltaRx > 0 {\n                recvPct = 100\n            } else {\n                recvPct = 100\n            }\n            lastRxBytes = snap.rxBytes\n            lastPhoneTxBytes = snap.phoneTxBytes\n            lastMeterAt = now\n            writeStatus()\n            lastStatusWrite = now\n        } else if now.timeIntervalSince(lastStatusWrite) >= 0.5 {\n            writeStatus()\n            lastStatusWrite = now\n        }\n    }\n    engine.requestStop()\n    let joinDeadline = Date().addingTimeInterval(2.0)\n    while !pump.isFinished && Date() < joinDeadline { Thread.sleep(forTimeInterval: 0.01) }\n    teardownRoutes()\n    engineBox = nil\n    linkLock.lock()\n    activeLink = nil\n    linkLock.unlock()\n    if stopFlag != 0 { break }\n    recvPct = 0\n    recvMbps = 0.0\n    if engine.linkDead { logTun(\"drop: linkDead (flows=\\(engine.flowCount), err=\\(engine.lastError))\") }\n    reconnectFailures = 2\n    state = \"reconnecting\"\n    detail = \"relay dropped, routes removed until it returns\"\n    writeStatus()\n    Thread.sleep(forTimeInterval: 0.4)\n}\n\nphoneLinked = false\nrecvPct = 0\nrecvMbps = 0.0\nstate = \"stopping\"\ndetail = stopFlag != 0 ? \"routes restored\" : detail\nwriteStatus()\nteardownRoutes()\nutun.closeFd()\nif stopFlag != 0 {\n    try? FileManager.default.removeItem(atPath: statusPath)\n}\nexit(stopFlag != 0 ? 0 : 1)\n"
	},
	{
		path: "macos/icon/DrawIcon.swift",
		platform: "macos",
		body: "\nimport AppKit\nimport Foundation\n\nprivate let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [\n    (29.930, 20.903, 31.615, 20.754, 33.554, 20.967, 35.171, 21.473),\n    (35.171, 21.473, 36.787, 21.978, 38.236, 22.888, 39.628, 23.934),\n    (39.628, 23.934, 41.021, 24.980, 42.245, 26.469, 43.525, 27.749),\n    (43.525, 27.749, 44.804, 29.029, 46.036, 30.328, 47.306, 31.612),\n    (47.306, 31.612, 48.576, 32.896, 49.892, 34.184, 51.145, 35.451),\n    (51.145, 35.451, 52.399, 36.718, 53.605, 37.964, 54.826, 39.213),\n    (54.826, 39.213, 56.047, 40.461, 57.930, 41.658, 58.473, 42.941),\n    (58.473, 42.941, 59.016, 44.224, 58.772, 45.609, 58.082, 46.909),\n    (58.082, 46.909, 57.392, 48.209, 55.604, 49.455, 54.334, 50.738),\n    (54.334, 50.738, 53.064, 52.022, 51.753, 53.320, 50.462, 54.611),\n    (50.462, 54.611, 49.171, 55.902, 47.872, 57.214, 46.589, 58.484),\n    (46.589, 58.484, 45.305, 59.754, 44.032, 60.973, 42.760, 62.232),\n    (42.760, 62.232, 41.487, 63.490, 40.234, 64.757, 38.954, 66.037),\n    (38.954, 66.037, 37.675, 67.317, 36.372, 68.619, 35.081, 69.910),\n    (35.081, 69.910, 33.791, 71.201, 32.500, 72.492, 31.209, 73.782),\n    (31.209, 73.782, 29.918, 75.073, 28.627, 76.364, 27.336, 77.655),\n    (27.336, 77.655, 26.045, 78.946, 24.754, 80.237, 23.463, 81.528),\n    (23.463, 81.528, 22.172, 82.819, 20.559, 84.907, 19.590, 85.401),\n    (19.590, 85.401, 18.622, 85.895, 17.974, 85.556, 17.651, 84.492),\n    (17.651, 84.492, 17.327, 83.428, 17.651, 80.841, 17.651, 79.015),\n    (17.651, 79.015, 17.651, 77.190, 17.651, 75.364, 17.651, 73.538),\n    (17.651, 73.538, 17.651, 71.713, 17.651, 69.887, 17.651, 68.061),\n    (17.651, 68.061, 17.651, 66.236, 17.651, 64.410, 17.651, 62.585),\n    (17.651, 62.585, 17.651, 60.759, 17.651, 58.933, 17.651, 57.108),\n    (17.651, 57.108, 17.651, 55.282, 17.651, 53.456, 17.651, 51.631),\n    (17.651, 51.631, 17.651, 49.805, 17.651, 47.980, 17.651, 46.154),\n    (17.651, 46.154, 17.651, 44.328, 17.651, 42.503, 17.651, 40.677),\n    (17.651, 40.677, 17.651, 38.851, 17.515, 36.970, 17.651, 35.200),\n    (17.651, 35.200, 17.786, 33.431, 17.908, 31.655, 18.464, 30.060),\n    (18.464, 30.060, 19.019, 28.465, 19.885, 26.909, 20.985, 25.627),\n    (20.985, 25.627, 22.084, 24.345, 23.568, 23.154, 25.059, 22.367),\n    (25.059, 22.367, 26.550, 21.580, 28.244, 21.052, 29.930, 20.903),\n]\n\nprivate let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [\n    (90.268, 26.433, 90.949, 26.696, 90.336, 30.195, 90.349, 32.097),\n    (90.349, 32.097, 90.363, 33.999, 90.349, 35.927, 90.349, 37.842),\n    (90.349, 37.842, 90.349, 39.757, 90.349, 41.673, 90.349, 43.588),\n    (90.349, 43.588, 90.349, 45.503, 90.349, 47.418, 90.349, 49.333),\n    (90.349, 49.333, 90.349, 51.248, 90.349, 53.163, 90.349, 55.078),\n    (90.349, 55.078, 90.349, 56.993, 90.349, 58.909, 90.349, 60.824),\n    (90.349, 60.824, 90.349, 62.739, 90.349, 64.654, 90.349, 66.569),\n    (90.349, 66.569, 90.349, 68.484, 90.349, 70.399, 90.349, 72.314),\n    (90.349, 72.314, 90.349, 74.229, 90.838, 77.331, 90.349, 78.060),\n    (90.349, 78.060, 89.861, 78.788, 88.626, 77.497, 87.421, 76.687),\n    (87.421, 76.687, 86.216, 75.876, 84.608, 74.229, 83.120, 73.199),\n    (83.120, 73.199, 81.631, 72.169, 80.084, 71.282, 78.489, 70.508),\n    (78.489, 70.508, 76.895, 69.734, 75.265, 69.044, 73.552, 68.556),\n    (73.552, 68.556, 71.839, 68.068, 70.040, 67.750, 68.211, 67.580),\n    (68.211, 67.580, 66.383, 67.410, 64.413, 67.387, 62.582, 67.536),\n    (62.582, 67.536, 60.752, 67.685, 58.961, 68.041, 57.226, 68.475),\n    (57.226, 68.475, 55.491, 68.909, 53.809, 69.474, 52.171, 70.141),\n    (52.171, 70.141, 50.532, 70.809, 48.946, 71.604, 47.394, 72.479),\n    (47.394, 72.479, 45.841, 73.354, 43.608, 75.085, 42.855, 75.391),\n    (42.855, 75.391, 42.101, 75.698, 42.242, 75.137, 42.873, 74.316),\n    (42.873, 74.316, 43.504, 73.495, 45.393, 71.728, 46.642, 70.466),\n    (46.642, 70.466, 47.891, 69.203, 49.107, 68.014, 50.368, 66.740),\n    (50.368, 66.740, 51.628, 65.466, 52.899, 64.141, 54.204, 62.822),\n    (54.204, 62.822, 55.510, 61.503, 56.857, 60.170, 58.200, 58.827),\n    (58.200, 58.827, 59.543, 57.484, 60.908, 56.118, 62.262, 54.764),\n    (62.262, 54.764, 63.616, 53.410, 64.986, 52.054, 66.325, 50.702),\n    (66.325, 50.702, 67.664, 49.349, 68.957, 48.001, 70.296, 46.649),\n    (70.296, 46.649, 71.635, 45.296, 73.020, 43.939, 74.359, 42.586),\n    (74.359, 42.586, 75.698, 41.234, 76.991, 39.886, 78.330, 38.534),\n    (78.330, 38.534, 79.669, 37.181, 81.071, 35.807, 82.393, 34.471),\n    (82.393, 34.471, 83.715, 33.135, 84.950, 31.859, 86.263, 30.519),\n    (86.263, 30.519, 87.576, 29.180, 89.587, 26.170, 90.268, 26.433),\n]\n\nprivate func point(_ x: CGFloat, _ y: CGFloat, scale: CGFloat, size: CGFloat) -> NSPoint {\n    NSPoint(x: x * scale, y: size - y * scale)\n}\n\nprivate func shape(_ curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)], scale: CGFloat, size: CGFloat) -> NSBezierPath {\n    let path = NSBezierPath()\n    guard let first = curves.first else { return path }\n    path.move(to: point(first.0, first.1, scale: scale, size: size))\n    for c in curves {\n        path.curve(\n            to: point(c.6, c.7, scale: scale, size: size),\n            controlPoint1: point(c.2, c.3, scale: scale, size: size),\n            controlPoint2: point(c.4, c.5, scale: scale, size: size)\n        )\n    }\n    path.close()\n    path.lineJoinStyle = .miter\n    path.miterLimit = 3\n    return path\n}\n\nprivate func paintMark(size: CGFloat, solid: Bool, background: Bool) {\n    let scale = size / 108\n    if background, let ctx = NSGraphicsContext.current?.cgContext {\n        let colors = [\n            CGColor(srgbRed: 106.0 / 255, green: 104.0 / 255, blue: 108.0 / 255, alpha: 1),\n            CGColor(srgbRed: 238.0 / 255, green: 238.0 / 255, blue: 238.0 / 255, alpha: 1),\n        ] as CFArray\n        let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()\n        if let gradient = CGGradient(colorsSpace: space, colors: colors, locations: [0, 1]) {\n            ctx.drawLinearGradient(\n                gradient,\n                start: CGPoint(x: 0, y: size * 0.5),\n                end: CGPoint(x: size, y: size * 0.5),\n                options: []\n            )\n        }\n    }\n    let orange = shape(orangeCurves, scale: scale, size: size)\n    let blue = shape(blueCurves, scale: scale, size: size)\n    let orangeColor = NSColor(srgbRed: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255, alpha: 1)\n    let blueColor = NSColor(srgbRed: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255, alpha: 1)\n    if solid {\n        orangeColor.setFill()\n        orange.fill()\n        blueColor.setFill()\n        blue.fill()\n    } else {\n        orange.lineWidth = max(1, size * 0.045)\n        blue.lineWidth = max(1, size * 0.045)\n        orangeColor.setStroke()\n        orange.stroke()\n        blueColor.setStroke()\n        blue.stroke()\n    }\n}\n\nlet dir = CommandLine.arguments.dropFirst().first ?? \"AppIcon.iconset\"\ntry FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)\n\nlet names: [(String, CGFloat)] = [\n    (\"icon_16x16.png\", 16),\n    (\"icon_16x16@2x.png\", 32),\n    (\"icon_32x32.png\", 32),\n    (\"icon_32x32@2x.png\", 64),\n    (\"icon_128x128.png\", 128),\n    (\"icon_128x128@2x.png\", 256),\n    (\"icon_256x256.png\", 256),\n    (\"icon_256x256@2x.png\", 512),\n    (\"icon_512x512.png\", 512),\n    (\"icon_512x512@2x.png\", 1024),\n]\n\nfor (name, size) in names {\n    let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { _ in\n        paintMark(size: size, solid: true, background: true)\n        return true\n    }\n    guard let tiff = image.tiffRepresentation,\n          let rep = NSBitmapImageRep(data: tiff),\n          let data = rep.representation(using: .png, properties: [:]) else {\n        fputs(\"failed \\(name)\\n\", stderr)\n        exit(1)\n    }\n    let url = URL(fileURLWithPath: dir).appendingPathComponent(name)\n    try data.write(to: url)\n}\n"
	},
	{
		path: "macos/Sources/App/SpefiApp.swift",
		platform: "macos",
		body: "import AppKit\nimport SwiftUI\n\n@main\nstruct SpefiApp: App {\n    @StateObject private var model = AppModel()\n\n    var body: some Scene {\n        MenuBarExtra {\n            MenuContentView(model: model)\n        } label: {\n            Image(nsImage: MenuMark.image(live: model.up))\n        }\n        .menuBarExtraStyle(.window)\n    }\n}\n\nenum MenuMark {\n    private static let idle = draw(live: false)\n    private static let live = draw(live: true)\n\n    static func image(live: Bool) -> NSImage {\n        live ? Self.live : Self.idle\n    }\n\n    private static func draw(live: Bool) -> NSImage {\n        let side: CGFloat = 18\n        let image = NSImage(size: NSSize(width: side, height: side), flipped: false) { _ in\n            paintMark(size: side, solid: live, background: false)\n            return true\n        }\n        image.isTemplate = false\n        return image\n    }\n}\n\n\nprivate let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [\n    (29.930, 20.903, 31.615, 20.754, 33.554, 20.967, 35.171, 21.473),\n    (35.171, 21.473, 36.787, 21.978, 38.236, 22.888, 39.628, 23.934),\n    (39.628, 23.934, 41.021, 24.980, 42.245, 26.469, 43.525, 27.749),\n    (43.525, 27.749, 44.804, 29.029, 46.036, 30.328, 47.306, 31.612),\n    (47.306, 31.612, 48.576, 32.896, 49.892, 34.184, 51.145, 35.451),\n    (51.145, 35.451, 52.399, 36.718, 53.605, 37.964, 54.826, 39.213),\n    (54.826, 39.213, 56.047, 40.461, 57.930, 41.658, 58.473, 42.941),\n    (58.473, 42.941, 59.016, 44.224, 58.772, 45.609, 58.082, 46.909),\n    (58.082, 46.909, 57.392, 48.209, 55.604, 49.455, 54.334, 50.738),\n    (54.334, 50.738, 53.064, 52.022, 51.753, 53.320, 50.462, 54.611),\n    (50.462, 54.611, 49.171, 55.902, 47.872, 57.214, 46.589, 58.484),\n    (46.589, 58.484, 45.305, 59.754, 44.032, 60.973, 42.760, 62.232),\n    (42.760, 62.232, 41.487, 63.490, 40.234, 64.757, 38.954, 66.037),\n    (38.954, 66.037, 37.675, 67.317, 36.372, 68.619, 35.081, 69.910),\n    (35.081, 69.910, 33.791, 71.201, 32.500, 72.492, 31.209, 73.782),\n    (31.209, 73.782, 29.918, 75.073, 28.627, 76.364, 27.336, 77.655),\n    (27.336, 77.655, 26.045, 78.946, 24.754, 80.237, 23.463, 81.528),\n    (23.463, 81.528, 22.172, 82.819, 20.559, 84.907, 19.590, 85.401),\n    (19.590, 85.401, 18.622, 85.895, 17.974, 85.556, 17.651, 84.492),\n    (17.651, 84.492, 17.327, 83.428, 17.651, 80.841, 17.651, 79.015),\n    (17.651, 79.015, 17.651, 77.190, 17.651, 75.364, 17.651, 73.538),\n    (17.651, 73.538, 17.651, 71.713, 17.651, 69.887, 17.651, 68.061),\n    (17.651, 68.061, 17.651, 66.236, 17.651, 64.410, 17.651, 62.585),\n    (17.651, 62.585, 17.651, 60.759, 17.651, 58.933, 17.651, 57.108),\n    (17.651, 57.108, 17.651, 55.282, 17.651, 53.456, 17.651, 51.631),\n    (17.651, 51.631, 17.651, 49.805, 17.651, 47.980, 17.651, 46.154),\n    (17.651, 46.154, 17.651, 44.328, 17.651, 42.503, 17.651, 40.677),\n    (17.651, 40.677, 17.651, 38.851, 17.515, 36.970, 17.651, 35.200),\n    (17.651, 35.200, 17.786, 33.431, 17.908, 31.655, 18.464, 30.060),\n    (18.464, 30.060, 19.019, 28.465, 19.885, 26.909, 20.985, 25.627),\n    (20.985, 25.627, 22.084, 24.345, 23.568, 23.154, 25.059, 22.367),\n    (25.059, 22.367, 26.550, 21.580, 28.244, 21.052, 29.930, 20.903),\n]\n\nprivate let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [\n    (90.268, 26.433, 90.949, 26.696, 90.336, 30.195, 90.349, 32.097),\n    (90.349, 32.097, 90.363, 33.999, 90.349, 35.927, 90.349, 37.842),\n    (90.349, 37.842, 90.349, 39.757, 90.349, 41.673, 90.349, 43.588),\n    (90.349, 43.588, 90.349, 45.503, 90.349, 47.418, 90.349, 49.333),\n    (90.349, 49.333, 90.349, 51.248, 90.349, 53.163, 90.349, 55.078),\n    (90.349, 55.078, 90.349, 56.993, 90.349, 58.909, 90.349, 60.824),\n    (90.349, 60.824, 90.349, 62.739, 90.349, 64.654, 90.349, 66.569),\n    (90.349, 66.569, 90.349, 68.484, 90.349, 70.399, 90.349, 72.314),\n    (90.349, 72.314, 90.349, 74.229, 90.838, 77.331, 90.349, 78.060),\n    (90.349, 78.060, 89.861, 78.788, 88.626, 77.497, 87.421, 76.687),\n    (87.421, 76.687, 86.216, 75.876, 84.608, 74.229, 83.120, 73.199),\n    (83.120, 73.199, 81.631, 72.169, 80.084, 71.282, 78.489, 70.508),\n    (78.489, 70.508, 76.895, 69.734, 75.265, 69.044, 73.552, 68.556),\n    (73.552, 68.556, 71.839, 68.068, 70.040, 67.750, 68.211, 67.580),\n    (68.211, 67.580, 66.383, 67.410, 64.413, 67.387, 62.582, 67.536),\n    (62.582, 67.536, 60.752, 67.685, 58.961, 68.041, 57.226, 68.475),\n    (57.226, 68.475, 55.491, 68.909, 53.809, 69.474, 52.171, 70.141),\n    (52.171, 70.141, 50.532, 70.809, 48.946, 71.604, 47.394, 72.479),\n    (47.394, 72.479, 45.841, 73.354, 43.608, 75.085, 42.855, 75.391),\n    (42.855, 75.391, 42.101, 75.698, 42.242, 75.137, 42.873, 74.316),\n    (42.873, 74.316, 43.504, 73.495, 45.393, 71.728, 46.642, 70.466),\n    (46.642, 70.466, 47.891, 69.203, 49.107, 68.014, 50.368, 66.740),\n    (50.368, 66.740, 51.628, 65.466, 52.899, 64.141, 54.204, 62.822),\n    (54.204, 62.822, 55.510, 61.503, 56.857, 60.170, 58.200, 58.827),\n    (58.200, 58.827, 59.543, 57.484, 60.908, 56.118, 62.262, 54.764),\n    (62.262, 54.764, 63.616, 53.410, 64.986, 52.054, 66.325, 50.702),\n    (66.325, 50.702, 67.664, 49.349, 68.957, 48.001, 70.296, 46.649),\n    (70.296, 46.649, 71.635, 45.296, 73.020, 43.939, 74.359, 42.586),\n    (74.359, 42.586, 75.698, 41.234, 76.991, 39.886, 78.330, 38.534),\n    (78.330, 38.534, 79.669, 37.181, 81.071, 35.807, 82.393, 34.471),\n    (82.393, 34.471, 83.715, 33.135, 84.950, 31.859, 86.263, 30.519),\n    (86.263, 30.519, 87.576, 29.180, 89.587, 26.170, 90.268, 26.433),\n]\n\nprivate func point(_ x: CGFloat, _ y: CGFloat, scale: CGFloat, size: CGFloat) -> NSPoint {\n    NSPoint(x: x * scale, y: size - y * scale)\n}\n\nprivate func shape(_ curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)], scale: CGFloat, size: CGFloat) -> NSBezierPath {\n    let path = NSBezierPath()\n    guard let first = curves.first else { return path }\n    path.move(to: point(first.0, first.1, scale: scale, size: size))\n    for c in curves {\n        path.curve(\n            to: point(c.6, c.7, scale: scale, size: size),\n            controlPoint1: point(c.2, c.3, scale: scale, size: size),\n            controlPoint2: point(c.4, c.5, scale: scale, size: size)\n        )\n    }\n    path.close()\n    path.lineJoinStyle = .miter\n    path.miterLimit = 3\n    return path\n}\n\nprivate func paintMark(size: CGFloat, solid: Bool, background: Bool) {\n    let scale = size / 108\n    if background, let ctx = NSGraphicsContext.current?.cgContext {\n        let colors = [\n            CGColor(srgbRed: 106.0 / 255, green: 104.0 / 255, blue: 108.0 / 255, alpha: 1),\n            CGColor(srgbRed: 238.0 / 255, green: 238.0 / 255, blue: 238.0 / 255, alpha: 1),\n        ] as CFArray\n        let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()\n        if let gradient = CGGradient(colorsSpace: space, colors: colors, locations: [0, 1]) {\n            ctx.drawLinearGradient(\n                gradient,\n                start: CGPoint(x: 0, y: size * 0.5),\n                end: CGPoint(x: size, y: size * 0.5),\n                options: []\n            )\n        }\n    }\n    let orange = shape(orangeCurves, scale: scale, size: size)\n    let blue = shape(blueCurves, scale: scale, size: size)\n    let orangeColor = NSColor(srgbRed: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255, alpha: 1)\n    let blueColor = NSColor(srgbRed: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255, alpha: 1)\n    if solid {\n        orangeColor.setFill()\n        orange.fill()\n        blueColor.setFill()\n        blue.fill()\n    } else {\n        orange.lineWidth = max(1, size * 0.045)\n        blue.lineWidth = max(1, size * 0.045)\n        orangeColor.setStroke()\n        orange.stroke()\n        blueColor.setStroke()\n        blue.stroke()\n    }\n}\n"
	},
	{
		path: "macos/Sources/App/MenuContentView.swift",
		platform: "macos",
		body: "import AppKit\nimport SwiftUI\n\nstruct MenuContentView: View {\n    @ObservedObject var model: AppModel\n\n    private let void = Color(red: 0.035, green: 0.047, blue: 0.071)\n    private let card = Color(red: 0.067, green: 0.086, blue: 0.129)\n    private let ink = Color(red: 0.957, green: 0.965, blue: 0.980)\n    private let steel = Color(red: 0.588, green: 0.627, blue: 0.702)\n    private let dim = Color(red: 0.357, green: 0.392, blue: 0.459)\n    private let copper = Color(red: 0.961, green: 0.620, blue: 0.043)\n    private let sapphire = Color(red: 0.220, green: 0.741, blue: 0.973)\n    private let live = Color(red: 0.133, green: 0.773, blue: 0.369)\n    private let drop = Color(red: 0.937, green: 0.267, blue: 0.267)\n\n    private var badge: String {\n        if model.adbFallback && (model.up || model.busy) { return \"ADB FALLBACK\" }\n        if model.up && model.phoneLinked { return \"18D1:2D00 LIVE\" }\n        if model.busy || model.up { return \"AOA 51→53\" }\n        return \"IDLE\"\n    }\n\n    private var led: Color {\n        if model.up && model.phoneLinked { return live }\n        if model.busy || model.up { return copper }\n        return dim\n    }\n\n    private var meterColor: Color {\n        if !model.up || !model.phoneLinked { return dim }\n        if model.recvPct >= 90 { return live }\n        if model.recvPct >= 60 { return copper }\n        return drop\n    }\n\n    var body: some View {\n        VStack(alignment: .leading, spacing: 12) {\n            HStack(spacing: 10) {\n                Emblem()\n                VStack(alignment: .leading, spacing: 2) {\n                    Text(\"Spefi\")\n                        .font(.system(size: 16, weight: .semibold))\n                        .foregroundStyle(ink)\n                    Text(model.deviceLine)\n                        .font(.system(size: 11))\n                        .foregroundStyle(steel)\n                        .lineLimit(2)\n                }\n                Spacer(minLength: 8)\n                HStack(spacing: 6) {\n                    Circle().fill(led).frame(width: 6, height: 6)\n                    Text(badge)\n                        .font(.system(size: 10, weight: .medium, design: .monospaced))\n                        .foregroundStyle(steel)\n                }\n                .padding(.horizontal, 8)\n                .padding(.vertical, 5)\n                .background(card)\n                .clipShape(RoundedRectangle(cornerRadius: 8))\n            }\n\n            VStack(alignment: .leading, spacing: 8) {\n                HStack {\n                    Text(\"FLOWS\")\n                        .font(.system(size: 10, weight: .medium, design: .monospaced))\n                        .foregroundStyle(dim)\n                    Spacer()\n                    Text(\"\\(model.flows)\")\n                        .font(.system(size: 13, weight: .medium, design: .monospaced))\n                        .foregroundStyle(ink)\n                }\n                HStack {\n                    Text(\"IFACE\")\n                        .font(.system(size: 10, weight: .medium, design: .monospaced))\n                        .foregroundStyle(dim)\n                    Spacer()\n                    Text(model.ifaceName)\n                        .font(.system(size: 13, weight: .medium, design: .monospaced))\n                        .foregroundStyle(ink)\n                        .lineLimit(1)\n                }\n                HStack {\n                    Text(\"PIPE\")\n                        .font(.system(size: 10, weight: .medium, design: .monospaced))\n                        .foregroundStyle(dim)\n                    Spacer()\n                    Text(model.adbFallback ? \"127.0.0.1:8400\" : \"18d1:2d00 · if 0\")\n                        .font(.system(size: 13, weight: .medium, design: .monospaced))\n                        .foregroundStyle(sapphire)\n                        .lineLimit(1)\n                }\n\n                VStack(alignment: .leading, spacing: 5) {\n                    HStack {\n                        Text(\"RECEIVED (5S)\")\n                            .font(.system(size: 10, weight: .medium, design: .monospaced))\n                            .foregroundStyle(dim)\n                        Spacer()\n                        Text(model.up && model.phoneLinked\n                             ? String(format: \"%d%% · %.1f Mbps\", model.recvPct, model.recvMbps)\n                             : \"—\")\n                            .font(.system(size: 12, weight: .semibold, design: .monospaced))\n                            .foregroundStyle(meterColor)\n                    }\n                    GeometryReader { geo in\n                        ZStack(alignment: .leading) {\n                            RoundedRectangle(cornerRadius: 4)\n                                .fill(Color.white.opacity(0.08))\n                            RoundedRectangle(cornerRadius: 4)\n                                .fill(meterColor)\n                                .frame(width: geo.size.width * CGFloat(model.up && model.phoneLinked ? max(0, min(100, model.recvPct)) : 0) / 100.0)\n                                .animation(.easeOut(duration: 0.35), value: model.recvPct)\n                        }\n                    }\n                    .frame(height: 6)\n                }\n                .padding(.top, 2)\n\n                Text(\"Wi-Fi Off Safe\")\n                    .font(.system(size: 10, weight: .semibold, design: .monospaced))\n                    .foregroundStyle(live)\n                    .padding(.horizontal, 8)\n                    .padding(.vertical, 4)\n                    .overlay(RoundedRectangle(cornerRadius: 6).stroke(live.opacity(0.45), lineWidth: 1))\n            }\n            .padding(12)\n            .background(card)\n            .clipShape(RoundedRectangle(cornerRadius: 10))\n            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.09), lineWidth: 1))\n\n            if model.needsPasswordPrompt {\n                VStack(alignment: .leading, spacing: 10) {\n                    Text(\"Mac password for utun\")\n                        .font(.system(size: 12, weight: .semibold))\n                        .foregroundStyle(ink)\n\n                    SecureField(\"Enter Mac login password\", text: $model.passwordInput)\n                        .textFieldStyle(.roundedBorder)\n                        .onSubmit { model.submitPassword() }\n\n                    HStack(spacing: 6) {\n                        ForEach(AuthPersistence.allCases, id: \\.self) { mode in\n                            let selected = model.authPersistence == mode\n                            Button(mode.label) {\n                                model.authPersistence = mode\n                            }\n                            .buttonStyle(.plain)\n                            .font(.system(size: 11, weight: .medium))\n                            .foregroundStyle(selected ? void : steel)\n                            .frame(maxWidth: .infinity)\n                            .padding(.vertical, 6)\n                            .background(selected ? sapphire : Color.white.opacity(0.06))\n                            .clipShape(RoundedRectangle(cornerRadius: 7))\n                        }\n                    }\n\n                    Text(model.authPersistence.hint)\n                        .font(.system(size: 10))\n                        .foregroundStyle(dim)\n                        .fixedSize(horizontal: false, vertical: true)\n\n                    if let err = model.authError {\n                        Text(err)\n                            .font(.system(size: 11))\n                            .foregroundStyle(drop)\n                            .fixedSize(horizontal: false, vertical: true)\n                    }\n\n                    HStack(spacing: 8) {\n                        Button(\"Cancel\") {\n                            model.cancelPasswordPrompt()\n                        }\n                        .buttonStyle(.plain)\n                        .font(.system(size: 12, weight: .medium))\n                        .foregroundStyle(steel)\n                        .frame(maxWidth: .infinity)\n                        .padding(.vertical, 8)\n                        .background(Color.white.opacity(0.06))\n                        .clipShape(RoundedRectangle(cornerRadius: 8))\n\n                        Button(model.busy ? \"Checking…\" : \"Save & Connect\") {\n                            model.submitPassword()\n                        }\n                        .buttonStyle(.plain)\n                        .font(.system(size: 12, weight: .semibold))\n                        .foregroundStyle(void)\n                        .frame(maxWidth: .infinity)\n                        .padding(.vertical, 8)\n                        .background(ink)\n                        .clipShape(RoundedRectangle(cornerRadius: 8))\n                        .disabled(model.busy)\n                    }\n                }\n                .padding(12)\n                .background(card)\n                .clipShape(RoundedRectangle(cornerRadius: 10))\n                .overlay(RoundedRectangle(cornerRadius: 10).stroke(sapphire.opacity(0.45), lineWidth: 1))\n            } else {\n                Text(model.detail)\n                    .font(.system(size: 11))\n                    .foregroundStyle(steel)\n                    .fixedSize(horizontal: false, vertical: true)\n\n                Button(model.busy ? \"Working…\" : (model.up ? \"Disconnect Tether\" : \"Connect USB Tether\")) {\n                    if model.up { model.disconnect() } else { model.connect() }\n                }\n                .buttonStyle(TetherButtonStyle(up: model.up, ink: ink, void: void, drop: drop))\n                .disabled(model.busy)\n                .keyboardShortcut(.defaultAction)\n\n                Button {\n                    model.restart()\n                } label: {\n                    HStack(spacing: 6) {\n                        Image(systemName: \"arrow.clockwise\")\n                            .font(.system(size: 12, weight: .semibold))\n                        Text(\"Restart Tether\")\n                            .font(.system(size: 13, weight: .semibold))\n                    }\n                    .foregroundStyle(model.canRestart ? sapphire : dim)\n                    .frame(maxWidth: .infinity)\n                    .padding(.vertical, 9)\n                    .background(model.canRestart ? sapphire.opacity(0.14) : Color.white.opacity(0.03))\n                    .clipShape(RoundedRectangle(cornerRadius: 10))\n                    .overlay(\n                        RoundedRectangle(cornerRadius: 10)\n                            .stroke(model.canRestart ? sapphire.opacity(0.65) : Color.white.opacity(0.07), lineWidth: 1)\n                    )\n                }\n                .buttonStyle(.plain)\n                .disabled(!model.canRestart)\n                .animation(.easeOut(duration: 0.2), value: model.canRestart)\n            }\n\n            DisclosureGroup(isExpanded: $model.debugOpen) {\n                VStack(alignment: .leading, spacing: 8) {\n                    if let saved = model.savedAuthMode {\n                        HStack {\n                            Text(\"Password: \\(saved.label)\")\n                                .font(.system(size: 11))\n                                .foregroundStyle(steel)\n                            Spacer()\n                            Button(\"Forget\") {\n                                model.forgetPassword()\n                            }\n                            .buttonStyle(.plain)\n                            .font(.system(size: 11, weight: .medium))\n                            .foregroundStyle(copper)\n                        }\n                    }\n\n                    Toggle(\"ADB debug fallback (--adb)\", isOn: $model.adbFallback)\n                        .disabled(model.up || model.busy)\n                        .font(.system(size: 12))\n                        .tint(copper)\n\n                    Text(model.adbFallback\n                         ? \"USB debugging and adb forward. Wireless debugging breaks once the route moves.\"\n                         : \"Normal connect is the USB accessory. No Developer Options. Password is saved only if you choose.\")\n                        .font(.system(size: 11))\n                        .foregroundStyle(dim)\n                        .fixedSize(horizontal: false, vertical: true)\n\n                    Button(\"Quit\") {\n                        model.disconnect()\n                        NSApplication.shared.terminate(nil)\n                    }\n                    .font(.system(size: 12))\n                    .keyboardShortcut(\"q\")\n                }\n                .padding(.top, 4)\n            } label: {\n                Text(\"Settings & fallback\")\n                    .font(.system(size: 12, weight: .medium))\n                    .foregroundStyle(steel)\n            }\n            .tint(steel)\n        }\n        .padding(16)\n        .frame(width: 332)\n        .background(void)\n        .onAppear { model.refreshDevices() }\n        .onChange(of: model.adbFallback) { _, _ in\n            model.refreshDevices()\n        }\n    }\n}\n\nprivate struct Emblem: View {\n    var body: some View {\n        ZStack {\n            RoundedRectangle(cornerRadius: 7)\n                .fill(Color(red: 0.08, green: 0.09, blue: 0.12))\n            Capsule()\n                .fill(Color(red: 0.15, green: 0.17, blue: 0.22))\n                .frame(width: 18, height: 7)\n            HStack(spacing: 2) {\n                Capsule().fill(Color(red: 0.961, green: 0.620, blue: 0.043)).frame(width: 6, height: 3)\n                Capsule().fill(Color(red: 0.220, green: 0.741, blue: 0.973)).frame(width: 6, height: 3)\n            }\n        }\n        .frame(width: 28, height: 28)\n        .overlay(RoundedRectangle(cornerRadius: 7).stroke(Color.white.opacity(0.12), lineWidth: 1))\n    }\n}\n\nprivate struct TetherButtonStyle: ButtonStyle {\n    var up: Bool\n    var ink: Color\n    var void: Color\n    var drop: Color\n\n    func makeBody(configuration: Configuration) -> some View {\n        configuration.label\n            .font(.system(size: 15, weight: .semibold))\n            .foregroundStyle(up ? ink : void)\n            .frame(maxWidth: .infinity)\n            .padding(.vertical, 12)\n            .background(up ? Color(red: 0.09, green: 0.1, blue: 0.12) : ink)\n            .clipShape(RoundedRectangle(cornerRadius: 12))\n            .overlay(\n                RoundedRectangle(cornerRadius: 12)\n                    .stroke(up ? drop.opacity(0.85) : Color.clear, lineWidth: 1)\n            )\n            .scaleEffect(configuration.isPressed ? 0.98 : 1)\n            .animation(.spring(response: 0.3, dampingFraction: 0.82), value: up)\n            .animation(.spring(response: 0.3, dampingFraction: 0.82), value: configuration.isPressed)\n    }\n}\n"
	},
	{
		path: "macos/Sources/App/AppModel.swift",
		platform: "macos",
		body: "import AppKit\nimport Darwin\nimport Foundation\nimport SwiftUI\n\nenum AuthPersistence: String, CaseIterable {\n    case session = \"session\"\n    case forever = \"forever\"\n\n    var label: String {\n        switch self {\n        case .session: return \"This session\"\n        case .forever: return \"Forever\"\n        }\n    }\n\n    var hint: String {\n        switch self {\n        case .session: return \"Zero prompts until you shut down or restart your Mac.\"\n        case .forever: return \"Zero prompts across restarts. Click Forget anytime in Settings.\"\n        }\n    }\n}\n\nprivate enum HelperAuth {\n    static let installedHelperPath = \"/Library/PrivilegedHelperTools/dev.spefi.tether.tun\"\n    static let sessionFilePath = \"/Library/PrivilegedHelperTools/dev.spefi.tether.session\"\n\n    static func currentBootToken() -> String {\n        var tv = timeval()\n        var size = MemoryLayout<timeval>.size\n        if sysctlbyname(\"kern.boottime\", &tv, &size, nil, 0) == 0 {\n            return \"\\(tv.tv_sec)\"\n        }\n        return \"0\"\n    }\n\n    static func bundledHelperURL() -> URL? {\n        guard let exe = Bundle.main.executableURL else { return nil }\n        let url = exe.deletingLastPathComponent().appendingPathComponent(\"spefi-tun\")\n        return FileManager.default.isExecutableFile(atPath: url.path) ? url : nil\n    }\n\n    static func installedHelperMatchesBundle() -> Bool {\n        guard let bundled = bundledHelperURL(),\n              FileManager.default.isExecutableFile(atPath: installedHelperPath),\n              let a = try? Data(contentsOf: bundled),\n              let b = try? Data(contentsOf: URL(fileURLWithPath: installedHelperPath))\n        else { return false }\n        return a == b\n    }\n\n    static func isSudoReady() -> Bool {\n        let proc = Process()\n        proc.executableURL = URL(fileURLWithPath: \"/usr/bin/sudo\")\n        proc.arguments = [\"-n\", installedHelperPath, \"--check\"]\n        let pipe = Pipe()\n        proc.standardOutput = pipe\n        proc.standardError = pipe\n        do {\n            try proc.run()\n        } catch {\n            return false\n        }\n        proc.waitUntilExit()\n        return proc.terminationStatus == 0\n    }\n\n    static func uninstall() {\n        let proc = Process()\n        proc.executableURL = URL(fileURLWithPath: \"/usr/bin/sudo\")\n        proc.arguments = [\"-n\", installedHelperPath, \"--uninstall-sudoers\"]\n        let pipe = Pipe()\n        proc.standardOutput = pipe\n        proc.standardError = pipe\n        try? proc.run()\n        proc.waitUntilExit()\n    }\n\n    static func currentValidMode() -> AuthPersistence? {\n        guard installedHelperMatchesBundle() else { return nil }\n        if FileManager.default.fileExists(atPath: sessionFilePath) {\n            let savedBoot = (try? String(contentsOfFile: sessionFilePath, encoding: .utf8))?\n                .trimmingCharacters(in: .whitespacesAndNewlines) ?? \"\"\n            if savedBoot != currentBootToken() {\n                uninstall()\n                return nil\n            }\n            return isSudoReady() ? .session : nil\n        }\n        return isSudoReady() ? .forever : nil\n    }\n\n    static func verifyAdminPassword(_ password: String) -> Bool {\n        let proc = Process()\n        proc.executableURL = URL(fileURLWithPath: \"/usr/bin/sudo\")\n        proc.arguments = [\"-S\", \"-k\", \"-p\", \"\", \"/usr/bin/true\"]\n        let inPipe = Pipe()\n        let outPipe = Pipe()\n        proc.standardInput = inPipe\n        proc.standardOutput = outPipe\n        proc.standardError = outPipe\n        do {\n            try proc.run()\n        } catch {\n            return false\n        }\n        if let data = (password + \"\\n\").data(using: .utf8) {\n            inPipe.fileHandleForWriting.write(data)\n        }\n        try? inPipe.fileHandleForWriting.close()\n        proc.waitUntilExit()\n        return proc.terminationStatus == 0\n    }\n\n    static func install(password: String, mode: AuthPersistence) -> String? {\n        guard let bundled = bundledHelperURL() else {\n            return \"spefi-tun is missing from the app bundle.\"\n        }\n        let user = NSUserName()\n        let allowed = CharacterSet(charactersIn: \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-\")\n        guard !user.isEmpty, user.unicodeScalars.allSatisfy({ allowed.contains($0) }) else {\n            return \"Unsupported macOS username for helper setup.\"\n        }\n        let stagePath = \"/tmp/spefi-tun-stage-\\(getpid())\"\n        let stageURL = URL(fileURLWithPath: stagePath)\n        try? FileManager.default.removeItem(at: stageURL)\n        do {\n            try FileManager.default.copyItem(at: bundled, to: stageURL)\n        } catch {\n            return \"Could not stage helper binary: \\(error.localizedDescription)\"\n        }\n        defer { try? FileManager.default.removeItem(at: stageURL) }\n\n        let script = \"\"\"\n        set -e\n        USER_NAME=\"$1\"\n        SRC_BIN=\"$2\"\n        MODE=\"$3\"\n        BOOT_TOKEN=\"$4\"\n        DEST_DIR=\"/Library/PrivilegedHelperTools\"\n        DEST_BIN=\"$DEST_DIR/dev.spefi.tether.tun\"\n        SESSION_FILE=\"$DEST_DIR/dev.spefi.tether.session\"\n        SUDOERS_TMP=\"/tmp/spefi-sudoers.$$\"\n        SUDOERS_DST=\"/etc/sudoers.d/spefi\"\n        mkdir -p \"$DEST_DIR\"\n        chown root:wheel \"$DEST_DIR\"\n        chmod 755 \"$DEST_DIR\"\n        cp \"$SRC_BIN\" \"$DEST_BIN.tmp\"\n        chown root:wheel \"$DEST_BIN.tmp\"\n        chmod 755 \"$DEST_BIN.tmp\"\n        mv -f \"$DEST_BIN.tmp\" \"$DEST_BIN\"\n        if [ \"$MODE\" = \"session\" ]; then\n            printf '%s\\\\n' \"$BOOT_TOKEN\" > \"$SESSION_FILE\"\n            chown root:wheel \"$SESSION_FILE\"\n            chmod 644 \"$SESSION_FILE\"\n        else\n            rm -f \"$SESSION_FILE\"\n        fi\n        mkdir -p /etc/sudoers.d\n        printf '%s ALL=(root) NOPASSWD: %s\\\\n' \"$USER_NAME\" \"$DEST_BIN\" > \"$SUDOERS_TMP\"\n        chown root:wheel \"$SUDOERS_TMP\"\n        chmod 440 \"$SUDOERS_TMP\"\n        /usr/sbin/visudo -cf \"$SUDOERS_TMP\" >/dev/null\n        mv -f \"$SUDOERS_TMP\" \"$SUDOERS_DST\"\n        \"\"\"\n\n        let proc = Process()\n        proc.executableURL = URL(fileURLWithPath: \"/usr/bin/sudo\")\n        proc.arguments = [\n            \"-S\", \"-k\", \"-p\", \"\",\n            \"/bin/sh\", \"-c\", script, \"--\",\n            user, stagePath, mode.rawValue, currentBootToken(),\n        ]\n        let inPipe = Pipe()\n        let outPipe = Pipe()\n        proc.standardInput = inPipe\n        proc.standardOutput = outPipe\n        proc.standardError = outPipe\n        do {\n            try proc.run()\n        } catch {\n            return \"Could not run sudo: \\(error.localizedDescription)\"\n        }\n        if let data = (password + \"\\n\").data(using: .utf8) {\n            inPipe.fileHandleForWriting.write(data)\n        }\n        try? inPipe.fileHandleForWriting.close()\n        proc.waitUntilExit()\n        if proc.terminationStatus != 0 {\n            let errData = outPipe.fileHandleForReading.readDataToEndOfFile()\n            let errText = String(data: errData, encoding: .utf8)?\n                .trimmingCharacters(in: .whitespacesAndNewlines) ?? \"\"\n            return errText.isEmpty ? \"Helper setup failed (exit \\(proc.terminationStatus)).\" : errText\n        }\n        return isSudoReady() ? nil : \"Helper installed, but passwordless rule did not activate.\"\n    }\n}\n\n@MainActor\nfinal class AppModel: ObservableObject {\n    @Published var deviceLine = \"USB accessory. No Developer Options.\"\n    @Published var detail = \"Start Spefi on the phone, plug in the cable, then connect.\"\n    @Published var busy = false\n    @Published var up = false\n    @Published var phoneLinked = false\n    @Published var adbFallback = false\n    @Published var debugOpen = false\n    @Published var flows = 0\n    @Published var ifaceName = \"—\"\n    @Published var recvPct = 0\n    @Published var recvMbps = 0.0\n\n    @Published var needsPasswordPrompt = false\n    @Published var passwordInput = \"\"\n    @Published var authPersistence: AuthPersistence = .forever\n    @Published var savedAuthMode: AuthPersistence? = nil\n    @Published var authError: String? = nil\n\n    var canRestart: Bool {\n        up && !busy && phoneLinked\n    }\n\n    private var adbURL: URL?\n    private var forwardTimer: Timer?\n    private var statusTimer: Timer?\n    private var helper: Process?\n    private var pendingResetAfterAuth = false\n\n    init() {\n        Task { [weak self] in\n            let mode = await Task.detached { HelperAuth.currentValidMode() }.value\n            await MainActor.run {\n                guard let self else { return }\n                self.savedAuthMode = mode\n                if let mode { self.authPersistence = mode }\n            }\n        }\n        NotificationCenter.default.addObserver(\n            forName: NSApplication.willTerminateNotification,\n            object: nil,\n            queue: .main\n        ) { _ in\n            Self.sendStopSignal()\n        }\n    }\n\n    func refreshDevices() {\n        if !adbFallback {\n            deviceLine = \"USB accessory. No Developer Options.\"\n            return\n        }\n        Task { await self.lookForDevice() }\n    }\n\n    func connect() {\n        guard !busy else { return }\n        pendingResetAfterAuth = false\n        Task { await self.authenticateAndStart(reset: false) }\n    }\n\n    func restart() {\n        guard canRestart else { return }\n        busy = true\n        pendingResetAfterAuth = true\n        detail = \"Restarting tether and resetting USB pipe…\"\n        forwardTimer?.invalidate()\n        statusTimer?.invalidate()\n        let currentHelper = helper\n        helper = nil\n        Task { [weak self] in\n            guard let self else { return }\n            await Task.detached {\n                Self.sendStopSignal()\n                if let proc = currentHelper, proc.isRunning {\n                    let deadline = Date().addingTimeInterval(2.0)\n                    while proc.isRunning && Date() < deadline {\n                        usleep(50_000)\n                    }\n                    if proc.isRunning { proc.terminate() }\n                }\n            }.value\n            self.up = false\n            self.flows = 0\n            self.recvPct = 0\n            self.recvMbps = 0.0\n            await self.authenticateAndStart(reset: true)\n        }\n    }\n\n    func submitPassword() {\n        guard !busy else { return }\n        let candidate = passwordInput\n        guard !candidate.isEmpty else {\n            authError = \"Enter your Mac login password.\"\n            return\n        }\n        busy = true\n        authError = nil\n        let mode = authPersistence\n        let shouldReset = pendingResetAfterAuth\n        Task { [weak self] in\n            guard let self else { return }\n            let ok = await Task.detached { HelperAuth.verifyAdminPassword(candidate) }.value\n            guard ok else {\n                self.busy = false\n                self.authError = \"Incorrect Mac password. Try again.\"\n                return\n            }\n            let installErr = await Task.detached { HelperAuth.install(password: candidate, mode: mode) }.value\n            if let installErr {\n                self.busy = false\n                self.authError = installErr\n                return\n            }\n            self.savedAuthMode = mode\n            self.passwordInput = \"\"\n            self.needsPasswordPrompt = false\n            await self.startTunnel(reset: shouldReset)\n        }\n    }\n\n    func cancelPasswordPrompt() {\n        needsPasswordPrompt = false\n        passwordInput = \"\"\n        authError = nil\n        pendingResetAfterAuth = false\n    }\n\n    func forgetPassword() {\n        savedAuthMode = nil\n        authError = nil\n        Task.detached {\n            HelperAuth.uninstall()\n        }\n    }\n\n    func disconnect() {\n        busy = true\n        needsPasswordPrompt = false\n        forwardTimer?.invalidate()\n        statusTimer?.invalidate()\n        Self.sendStopSignal()\n        if let adb = adbURL {\n            _ = run(adb, [\"forward\", \"--remove\", \"tcp:8400\"])\n        }\n        up = false\n        phoneLinked = false\n        flows = 0\n        recvPct = 0\n        recvMbps = 0.0\n        busy = false\n        detail = \"Disconnected. Routes are removed by the helper.\"\n        refreshDevices()\n    }\n\n    private func authenticateAndStart(reset: Bool) async {\n        busy = true\n        authError = nil\n        let mode = await Task.detached { HelperAuth.currentValidMode() }.value\n        if let mode {\n            savedAuthMode = mode\n            await startTunnel(reset: reset)\n            return\n        }\n        savedAuthMode = nil\n        busy = false\n        pendingResetAfterAuth = reset\n        needsPasswordPrompt = true\n        NSApp.activate(ignoringOtherApps: true)\n    }\n\n    private func startTunnel(reset: Bool) async {\n        detail = adbFallback\n            ? \"Preparing adb and the tunnel helper.\"\n            : (reset ? \"Resetting USB accessory pipe…\" : \"Opening the USB accessory.\")\n        do {\n            var args: [String] = []\n            if adbFallback {\n                let adb = try await resolveAdb()\n                adbURL = adb\n                _ = run(adb, [\"start-server\"])\n                let devices = run(adb, [\"devices\"])\n                let line = parseDevice(devices.1)\n                deviceLine = line ?? \"No phone in adb devices\"\n                guard line != nil else {\n                    busy = false\n                    detail = \"ADB fallback needs USB debugging and the RSA prompt. Leave the checkbox off for a normal cable.\"\n                    return\n                }\n                let forwarded = run(adb, [\"forward\", \"tcp:8400\", \"tcp:8400\"])\n                if forwarded.0 != 0 {\n                    busy = false\n                    detail = \"adb forward failed: \\(forwarded.1)\"\n                    return\n                }\n                args.append(\"--adb\")\n            } else {\n                adbURL = nil\n                deviceLine = \"USB accessory. No Developer Options.\"\n                if reset { args.append(\"--reset\") }\n            }\n            try launchHelper(arguments: args)\n            busy = false\n            up = true\n            detail = reset ? \"Reconnecting over USB-C…\" : \"Helper is up. Waiting for phone link…\"\n            watch()\n        } catch {\n            busy = false\n            up = false\n            phoneLinked = false\n            detail = \"\\(error)\"\n        }\n    }\n\n    private func lookForDevice() async {\n        guard let adb = try? await resolveAdb() else {\n            deviceLine = \"adb will download on first connect\"\n            return\n        }\n        adbURL = adb\n        let devices = run(adb, [\"devices\"])\n        deviceLine = parseDevice(devices.1) ?? \"No phone yet\"\n    }\n\n    private func watch() {\n        forwardTimer?.invalidate()\n        statusTimer?.invalidate()\n        forwardTimer = Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in\n            Task { @MainActor in\n                guard let self, self.adbFallback, let adb = self.adbURL, self.up else { return }\n                _ = self.run(adb, [\"forward\", \"tcp:8400\", \"tcp:8400\"])\n            }\n        }\n        statusTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in\n            Task { @MainActor in self?.readStatus() }\n        }\n    }\n\n    private func readStatus() {\n        guard let data = try? Data(contentsOf: URL(fileURLWithPath: \"/tmp/spefi-status.json\")),\n              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]\n        else { return }\n        let state = json[\"state\"] as? String ?? \"\"\n        let text = json[\"detail\"] as? String ?? \"\"\n        let flows = json[\"flows\"] as? Int ?? 0\n        self.flows = flows\n        self.phoneLinked = (json[\"phoneLinked\"] as? Bool) ?? (state == \"up\")\n        self.recvPct = json[\"recvPct\"] as? Int ?? 0\n        self.recvMbps = json[\"recvMbps\"] as? Double ?? 0.0\n        if let name = json[\"ifname\"] as? String, !name.isEmpty {\n            ifaceName = name\n        }\n        if state == \"error\" {\n            up = false\n            phoneLinked = false\n            detail = text\n        } else if state == \"up\" {\n            up = true\n            detail = \"\\(text) · \\(flows) flows\"\n        } else if !text.isEmpty {\n            detail = text\n        }\n    }\n\n    private func launchHelper(arguments: [String]) throws {\n        guard FileManager.default.isExecutableFile(atPath: HelperAuth.installedHelperPath) else {\n            throw LinkBox(message: \"spefi-tun helper is not installed yet\")\n        }\n        Self.sendStopSignal()\n        let process = Process()\n        process.executableURL = URL(fileURLWithPath: \"/usr/bin/sudo\")\n        process.arguments = [\"-n\", HelperAuth.installedHelperPath] + arguments\n        let outPipe = Pipe()\n        process.standardOutput = outPipe\n        process.standardError = outPipe\n        try process.run()\n        self.helper = process\n        Task.detached { [weak self] in\n            process.waitUntilExit()\n            let data = outPipe.fileHandleForReading.readDataToEndOfFile()\n            let text = String(data: data, encoding: .utf8) ?? \"\"\n            let status = process.terminationStatus\n            await MainActor.run { [weak self] in\n                guard let self else { return }\n                if self.helper === process {\n                    self.helper = nil\n                    self.up = false\n                    self.phoneLinked = false\n                    self.busy = false\n                    self.recvPct = 0\n                    self.recvMbps = 0.0\n                    if status != 0 && !text.isEmpty {\n                        self.detail = text.trimmingCharacters(in: .whitespacesAndNewlines)\n                    }\n                }\n            }\n        }\n    }\n\n    nonisolated private static func sendStopSignal() {\n        let fd = socket(AF_INET, SOCK_STREAM, 0)\n        if fd < 0 { return }\n        var tv = timeval(tv_sec: 0, tv_usec: 300_000)\n        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))\n        var addr = sockaddr_in()\n        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)\n        addr.sin_family = sa_family_t(AF_INET)\n        addr.sin_port = UInt16(8755).bigEndian\n        addr.sin_addr.s_addr = inet_addr(\"127.0.0.1\")\n        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in\n            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in\n                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))\n            }\n        }\n        if rc == 0 {\n            let bytes = Array(\"STOP\\n\".utf8)\n            bytes.withUnsafeBytes { raw in\n                if let base = raw.baseAddress { _ = Darwin.write(fd, base, raw.count) }\n            }\n            var ack = [UInt8](repeating: 0, count: 16)\n            ack.withUnsafeMutableBytes { raw in\n                if let base = raw.baseAddress { _ = Darwin.read(fd, base, raw.count) }\n            }\n        }\n        close(fd)\n    }\n\n    private func resolveAdb() async throws -> URL {\n        if let adbURL, FileManager.default.isExecutableFile(atPath: adbURL.path) { return adbURL }\n        let home = FileManager.default.homeDirectoryForCurrentUser\n        let candidates = [\n            home.appendingPathComponent(\"Library/Android/sdk/platform-tools/adb\"),\n            URL(fileURLWithPath: \"/opt/homebrew/bin/adb\"),\n            URL(fileURLWithPath: \"/usr/local/bin/adb\"),\n            supportDir().appendingPathComponent(\"platform-tools/adb\"),\n        ]\n        for url in candidates where FileManager.default.isExecutableFile(atPath: url.path) {\n            return url\n        }\n        return try await downloadAdb()\n    }\n\n    private func downloadAdb() async throws -> URL {\n        let dir = supportDir()\n        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)\n        let zip = dir.appendingPathComponent(\"platform-tools.zip\")\n        let (file, response) = try await URLSession.shared.download(\n            from: URL(string: \"https://dl.google.com/android/repository/platform-tools-latest-darwin.zip\")!\n        )\n        if let http = response as? HTTPURLResponse, http.statusCode != 200 {\n            throw LinkBox(message: \"adb download HTTP \\(http.statusCode)\")\n        }\n        if FileManager.default.fileExists(atPath: zip.path) {\n            try FileManager.default.removeItem(at: zip)\n        }\n        try FileManager.default.moveItem(at: file, to: zip)\n        let unzip = run(URL(fileURLWithPath: \"/usr/bin/unzip\"), [\"-o\", zip.path, \"-d\", dir.path])\n        if unzip.0 != 0 { throw LinkBox(message: \"unzip failed: \\(unzip.1)\") }\n        let adb = dir.appendingPathComponent(\"platform-tools/adb\")\n        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: adb.path)\n        return adb\n    }\n\n    private func supportDir() -> URL {\n        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]\n        return base.appendingPathComponent(\"Spefi\", isDirectory: true)\n    }\n\n    private func parseDevice(_ text: String) -> String? {\n        for line in text.split(separator: \"\\n\") {\n            let parts = line.split(whereSeparator: { $0 == \"\\t\" || $0 == \" \" })\n            if parts.count >= 2 && parts[1] == \"device\" {\n                return String(parts[0])\n            }\n            if parts.count >= 2 && parts[1] == \"unauthorized\" {\n                return nil\n            }\n        }\n        return nil\n    }\n\n    private func run(_ url: URL, _ args: [String]) -> (Int32, String) {\n        let process = Process()\n        process.executableURL = url\n        process.arguments = args\n        let pipe = Pipe()\n        process.standardOutput = pipe\n        process.standardError = pipe\n        do { try process.run() } catch { return (-1, \"\\(error)\") }\n        process.waitUntilExit()\n        let data = pipe.fileHandleForReading.readDataToEndOfFile()\n        return (process.terminationStatus, String(data: data, encoding: .utf8) ?? \"\")\n    }\n}\n\nprivate struct LinkBox: LocalizedError {\n    let message: String\n    var errorDescription: String? { message }\n}\n"
	},
	{
		path: "macos/Sources/Extension/PacketTunnelProvider.swift",
		platform: "macos",
		body: "import Foundation\nimport NetworkExtension\n\n/// No-sudo path. This file is not built by `build.sh`.\n/// It needs a paid Apple Developer team, the packet-tunnel entitlement, and an\n/// embedded .appex. Ad-hoc signing cannot load a packet tunnel provider.\n/// This extension still uses the adb TCP fallback. The default menu-bar path\n/// is AOA inside the unsandboxed root helper, which a sandboxed appex cannot host.\n@objc(PacketTunnelProvider)\nfinal class PacketTunnelProvider: NEPacketTunnelProvider {\n    private var link: FrameLink?\n    private var engine: NatEngine?\n    private var stopped = false\n\n    override func startTunnel(options: [String: NSObject]?, completionHandler: @escaping (Error?) -> Void) {\n        let settings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: \"10.66.66.2\")\n        let v4 = NEIPv4Settings(addresses: [\"10.66.66.1\"], subnetMasks: [\"255.255.255.255\"])\n        v4.includedRoutes = [NEIPv4Route.default()]\n        settings.ipv4Settings = v4\n        let v6 = NEIPv6Settings(addresses: [\"fd66:66::1\"], networkPrefixLengths: [128])\n        v6.includedRoutes = [NEIPv6Route.default()]\n        settings.ipv6Settings = v6\n        let dns = NEDNSSettings(servers: [\"1.1.1.1\", \"8.8.8.8\"])\n        dns.matchDomains = [\"\"]\n        settings.dnsSettings = dns\n        settings.mtu = 1280\n\n        setTunnelNetworkSettings(settings) { error in\n            if let error {\n                completionHandler(error)\n                return\n            }\n            do {\n                let link = try FrameLink.connect(port: SpefiProto.port)\n                try link.hello()\n                self.link = link\n                let engine = NatEngine(link: link)\n                self.engine = engine\n                engine.onOutgoingPacket = { [weak self] _, ip in\n                    let proto: NSNumber = (ip.first ?? 0) >> 4 == 6 ? NSNumber(value: AF_INET6) : NSNumber(value: AF_INET)\n                    self?.packetFlow.writePackets([Data(ip)], withProtocols: [proto])\n                }\n                Thread { engine.pumpPhone() }.start()\n                self.readFromFlow(engine)\n                completionHandler(nil)\n            } catch {\n                completionHandler(error)\n            }\n        }\n    }\n\n    private func readFromFlow(_ engine: NatEngine) {\n        packetFlow.readPackets { [weak self] packets, _ in\n            guard let self, !self.stopped else { return }\n            for packet in packets {\n                engine.ingest(ip: [UInt8](packet))\n            }\n            if !self.stopped { self.readFromFlow(engine) }\n        }\n    }\n\n    override func stopTunnel(with reason: NEProviderStopReason, completionHandler: @escaping () -> Void) {\n        stopped = true\n        engine?.requestStop()\n        link?.close()\n        completionHandler()\n    }\n}\n"
	}
];
var spring = {
	type: "spring",
	stiffness: 360,
	damping: 30,
	mass: .8
};
var GROUPS = [
	{
		id: "tun",
		label: "macOS · spefi-tun",
		blurb: "The quiet helper on the Mac. It holds the cable and the internet path. You only click the menu-bar icon.",
		test: (file) => file.path.includes("/Tun/") || file.path.endsWith("build.sh")
	},
	{
		id: "swift",
		label: "macOS · Swift",
		blurb: "The menu-bar app. This is the part you see, and the spare system extension that a normal build does not use.",
		test: (file) => file.path.endsWith(".swift") && !file.path.includes("/Tun/")
	},
	{
		id: "kt",
		label: "Android · Kotlin",
		blurb: "The phone app. One start button, then it stays awake and shares the mobile connection.",
		test: (file) => file.path.endsWith(".kt")
	},
	{
		id: "xml",
		label: "Android · XML",
		blurb: "The phone’s screen, words, icon, and the note that tells Android this cable belongs to Spefi.",
		test: (file) => file.platform === "android" && !file.path.endsWith(".kt")
	},
	{
		id: "doc",
		label: "Notes",
		blurb: "The short readme, plus the paperwork macOS reads when the app opens.",
		test: (file) => file.platform === "doc" || file.path.endsWith(".plist") || file.path.endsWith(".entitlements")
	}
];
var NOTES = {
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
	"macos/Sources/Extension/PacketTunnelProvider.swift": "An unused alternate path. It needs a paid Apple developer account."
};
function SourceStudio() {
	const [group, setGroup] = (0, import_react.useState)(GROUPS[0].id);
	const spec = GROUPS.find((item) => item.id === group) ?? GROUPS[0];
	const files = (0, import_react.useMemo)(() => sourceFiles.filter(spec.test), [spec]);
	const [selected, setSelected] = (0, import_react.useState)(files[0]?.path ?? "");
	const active = files.find((file) => file.path === selected) ?? files[0];
	(0, import_react.useEffect)(() => {
		if (!files.some((file) => file.path === selected) && files[0]) setSelected(files[0].path);
	}, [files, selected]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "source",
		className: "scroll-mt-24 px-4 py-20 sm:px-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "stamp",
					children: "Source"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display mt-3 text-4xl text-ink sm:text-5xl",
					children: "The instruments, open."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-xl text-sm leading-relaxed text-steel sm:text-base",
					children: "Short notes for each file. The long version, every step of the cable, is on the GitHub page."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 flex flex-wrap gap-2",
					children: GROUPS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setGroup(item.id),
						className: "relative min-h-11 px-3 font-mono text-xs",
						children: [group === item.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
							layoutId: "file-group",
							className: "absolute inset-0 rounded-inner bg-well",
							transition: spring
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `relative ${group === item.id ? "text-ink" : "text-dim"}`,
							children: item.label
						})]
					}, item.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-2xl text-sm leading-relaxed text-steel",
					children: spec.blurb
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "max-h-80 overflow-auto rounded-card border bg-panel lg:max-h-[28rem]",
						style: { borderColor: "rgba(240,244,250,0.08)" },
						children: files.map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelected(file.path),
							className: `w-full px-3 py-2 text-left font-mono text-[11px] ${active?.path === file.path ? "bg-well text-copper" : "text-steel"}`,
							children: file.path.split("/").slice(-2).join("/")
						}) }, file.path))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-card border bg-panel p-5 sm:p-6",
						style: { borderColor: "rgba(240,244,250,0.08)" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-mono text-xs text-ink",
							children: active ? active.path.split("/").slice(-2).join("/") : ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-xl text-base leading-relaxed text-steel",
							children: active ? NOTES[active.path] ?? "One piece of the two apps." : ""
						})]
					})]
				})
			]
		})
	});
}
function Studio() {
	(0, import_react.useEffect)(() => {
		let cancel = null;
		ensureSmooth().then((stop) => {
			cancel = stop;
		});
		return () => cancel?.();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-void text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "glass fixed inset-x-0 top-0 z-20 border-b",
				style: { borderColor: "rgba(240,244,250,0.08)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "#top",
							className: "flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), "Spefi"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "flex flex-wrap items-center gap-1 text-sm text-steel",
							"aria-label": "Sections",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "min-h-11 px-2 leading-[44px]",
									href: "#path",
									children: "Path"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "min-h-11 px-2 leading-[44px]",
									href: "#sandbox",
									children: "Sandbox"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "min-h-11 px-2 leading-[44px]",
									href: "#source",
									children: "Source"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "min-h-11 px-3 text-sm leading-[44px] text-steel",
								href: "/github",
								target: "_blank",
								rel: "noopener noreferrer",
								children: "GitHub"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DownloadMenu, {})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroStage, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConduitChapter, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lab, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SourceStudio, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "overflow-hidden px-4 pb-8 pt-16 sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6",
					style: { borderColor: "rgba(240,244,250,0.08)" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-dim",
						children: "AOA 2.0 · interface 0 · utun · cellular"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-dim",
						children: [
							"© 2026",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "https://github.com/I-amLake",
								target: "_blank",
								rel: "noopener noreferrer",
								className: "text-steel",
								children: "I-amLake"
							}),
							". All rights reserved."
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wordmark text-center",
					children: "Spefi"
				})]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Studio, {});
}
//#endregion
export { Home as component };
