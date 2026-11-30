import { r as __toESM } from "../_runtime.mjs";
import { t as useReducedMotion } from "../_libs/framer-motion+[...].mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as motion } from "../_libs/motion.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/download-menu-B_xCm1DG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Mark({ className = "size-6" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 32 32",
		className,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#EE8F10",
			d: "M 1.71 7.70 C 2.00 6.92 2.28 5.92 2.56 5.36 C 2.84 4.80 3.12 4.61 3.40 4.32 C 3.68 4.03 3.97 3.82 4.25 3.64 C 4.53 3.45 4.81 3.34 5.09 3.22 C 5.37 3.10 5.65 2.99 5.94 2.92 C 6.22 2.86 6.50 2.84 6.78 2.83 C 7.06 2.81 7.34 2.80 7.62 2.83 C 7.90 2.85 8.19 2.91 8.47 2.99 C 8.75 3.07 9.03 3.17 9.31 3.31 C 9.59 3.46 9.96 3.72 10.16 3.87 C 10.35 4.01 10.29 3.97 10.48 4.16 L 18.61 12.29 L 1.71 29.19 L 1.71 7.70 Z"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#3EB4F7",
			d: "M 10.81 25.03 C 11.19 24.79 11.52 24.57 11.97 24.29 C 12.43 24.00 13.01 23.61 13.53 23.31 C 14.05 23.02 14.57 22.76 15.09 22.53 C 15.61 22.31 16.13 22.11 16.65 21.95 C 17.17 21.79 17.69 21.66 18.21 21.56 C 18.73 21.46 19.25 21.40 19.77 21.37 C 20.29 21.33 20.81 21.31 21.32 21.33 C 21.84 21.36 22.36 21.42 22.88 21.53 C 23.40 21.63 23.92 21.77 24.44 21.95 C 24.96 22.13 25.48 22.34 26.00 22.60 C 26.52 22.86 27.04 23.16 27.56 23.51 C 28.08 23.86 28.66 24.32 29.12 24.71 C 29.57 25.10 29.90 25.47 30.29 25.85 L 30.29 5.33 Z"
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
var pop = {
	type: "spring",
	stiffness: 640,
	damping: 13,
	mass: .55
};
function DownloadMenu() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const reduce = useReducedMotion();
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
			className: "absolute right-0 z-30 mt-2 flex flex-col items-end gap-1.5",
			children: OPTIONS.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.a, {
				role: "menuitem",
				href: item.href,
				download: item.file,
				onClick: () => setOpen(false),
				initial: reduce ? false : {
					opacity: 0,
					y: -16,
					scale: .8
				},
				animate: {
					opacity: 1,
					y: 0,
					scale: 1
				},
				transition: reduce ? { duration: 0 } : {
					...pop,
					delay: index * .05
				},
				className: "inline-flex h-8 items-center justify-center rounded-full border border-white/35 bg-ink/75 px-3 text-xs font-semibold text-void backdrop-blur-md",
				children: item.label
			}, item.label))
		})]
	});
}
//#endregion
export { Mark as n, DownloadMenu as t };
