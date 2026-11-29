import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C8Geu_QP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OPTIONS = [{
	href: "/downloads/Spefi.apk",
	download: "Spefi.apk",
	device: "Android phone",
	file: "Spefi.apk",
	note: "Install this on your phone"
}, {
	href: "/downloads/Spefi.dmg",
	download: "Spefi.dmg",
	device: "Mac",
	file: "Spefi.dmg",
	note: "Install this on your Mac"
}];
function DownloadMenu({ prominent = false }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const rootRef = (0, import_react.useRef)(null);
	const menuId = (0, import_react.useId)();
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
		className: `relative ${prominent ? "w-full sm:w-auto" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-expanded": open,
			"aria-haspopup": "menu",
			"aria-controls": menuId,
			onClick: () => setOpen((value) => !value),
			className: prominent ? "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-base font-semibold text-void sm:w-auto" : "inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-void",
			children: "Download"
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			id: menuId,
			role: "menu",
			"aria-label": "Choose a device",
			className: `absolute z-30 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-card border bg-panel shadow-none ${prominent ? "right-0 bottom-full mb-2 sm:left-0 sm:right-auto" : "right-0 mt-2"}`,
			style: { borderColor: "rgba(240,244,250,0.14)" },
			children: OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				role: "menuitem",
				href: option.href,
				download: option.download,
				className: "flex min-h-16 flex-col justify-center border-b px-4 py-3 last:border-b-0",
				style: { borderColor: "rgba(240,244,250,0.08)" },
				onClick: () => setOpen(false),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold text-ink",
						children: option.device
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 font-mono text-xs text-copper",
						children: option.file
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 text-xs text-steel",
						children: option.note
					})
				]
			}, option.download))
		})]
	});
}
function Landing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-void text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "glass fixed inset-x-0 top-0 z-20 border-b",
				style: { borderColor: "rgba(240,244,250,0.08)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "#top",
						className: "flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, {}), "Spefi"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "ml-auto flex items-center gap-2",
						"aria-label": "Site",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center px-2 text-sm text-steel",
							href: "/under-the-hood",
							children: "Under the hood"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DownloadMenu, {})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "top",
				className: "px-4 pb-16 pt-28 sm:px-6 sm:pt-32",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-6xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "stamp",
						children: "Phone and Mac"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] lg:gap-x-12",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "display max-w-xl text-5xl text-ink sm:text-7xl lg:col-start-1",
								children: ["One cable", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 block",
									children: "from your phone to your Mac."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lg:col-start-2 lg:row-span-3 lg:row-start-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CableScene, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-xl text-base leading-relaxed text-steel sm:text-lg lg:col-start-1",
								children: "Download Spefi.apk on your Android phone and Spefi.dmg on your Mac. Open Spefi on your phone, turn on Allow background running so it stays connected when your screen locks, tap Start, plug in your USB-C cable, and click Connect USB Tether from your Mac’s menu bar. On your Mac, enter your password once in Spefi’s built-in password locker — choose This session or Forever, with no repeat prompts — and use Restart Tether anytime you want a fresh one-click connection."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lg:col-start-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DownloadMenu, { prominent: true })
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "overflow-hidden px-4 pb-8 sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6",
					style: { borderColor: "rgba(240,244,250,0.08)" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-dim",
						children: "Spefi for Android and Mac"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/under-the-hood",
						className: "inline-flex min-h-11 items-center text-sm text-steel",
						children: "Under the hood"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wordmark text-center",
					children: "Spefi"
				})]
			})
		]
	});
}
function Mark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 32 32",
		className: "size-6",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "32",
				height: "32",
				rx: "8",
				fill: "#11151D"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "4",
				y: "11",
				width: "24",
				height: "10",
				rx: "5",
				fill: "#252C38"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "14",
				width: "7",
				height: "4",
				rx: "2",
				fill: "#F59E0B"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "17",
				y: "14",
				width: "7",
				height: "4",
				rx: "2",
				fill: "#38BDF8"
			})
		]
	});
}
function CableScene() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-44 sm:h-64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-1/2 left-[6%] h-24 w-14 -translate-y-1/2 rounded-card border bg-panel sm:h-28 sm:w-16",
				style: { borderColor: "rgba(240,244,250,0.28)" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto mt-3 h-1.5 w-6 rounded-full bg-well" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-6 h-8 w-6 rounded-inner border",
					style: { borderColor: "rgba(240,244,250,0.12)" }
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-1/2 right-[4%] h-20 w-36 -translate-y-1/2 rounded-card border bg-panel sm:h-24 sm:w-48",
				style: { borderColor: "rgba(240,244,250,0.28)" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-3 mt-3 h-8 rounded-inner bg-well sm:h-10" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-2 h-1.5 w-10 rounded-full",
					style: { background: "rgba(240,244,250,0.16)" }
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				className: "absolute inset-x-[18%] top-1/2 h-16 w-[58%] -translate-y-1/2 sm:inset-x-[16%]",
				viewBox: "0 0 640 80",
				fill: "none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M8 40 H632",
						stroke: "#1c2430",
						strokeWidth: "10",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						className: "cable-flow",
						d: "M8 36 H632",
						stroke: "#F59E0B",
						strokeWidth: "2",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						className: "cable-flow",
						d: "M8 44 H632",
						stroke: "#38BDF8",
						strokeWidth: "2",
						strokeLinecap: "round",
						style: { animationDelay: "-0.6s" }
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "292",
						y: "24",
						width: "56",
						height: "32",
						rx: "10",
						fill: "#252C38"
					})
				]
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, {});
}
//#endregion
export { Home as component };
