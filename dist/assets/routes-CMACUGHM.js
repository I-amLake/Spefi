import{i as e,n as t,r as n,t as r}from"./index-DUlY-hhV.js";import{n as i,t as a}from"./mark-olMMdIbO.js";var o=e(n(),1),s=!1,c=null;async function l(){if(s)return c;if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return null;s=!0;let[{default:e},t,n]=await Promise.all([r(()=>import(`./lenis-B9mkTIhM.js`),[]),r(()=>import(`./gsap-CDSk5lG8.js`),[]),r(()=>import(`./ScrollTrigger-muPj4UZS.js`),[])]),i=t.default,{ScrollTrigger:a}=n;i.registerPlugin(a);let o=new e({lerp:.1,anchors:!0,autoRaf:!1});o.on(`scroll`,a.update);let l=e=>{o.raf(e*1e3)};return i.ticker.add(l),i.ticker.lagSmoothing(0),c=()=>{i.ticker.remove(l),o.destroy(),s=!1,c=null},c}function u(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var d=t(),f=[{title:`Wi-Fi off. Still online.`,body:`macOS opens a utun interface, then installs two IPv4 /1 routes and a global DNS override to 1.1.1.1 and 8.8.8.8. The Wi-Fi service is never configured, so a dead radio cannot drop the path.`},{title:`Zero Developer Mode.`,body:`The Mac sends AOA requests 51, 52, and 53, drops that USB handle, and waits for the phone to return as 18d1:2d00 or 18d1:2d01. Only bulk interface 0 is claimed.`},{title:`32 KB bulk. Zero drops.`,body:`AccessoryReader reads 32 KB at a time and parses frames in memory. A 4-byte read would discard the rest of the USB packet. The phone holds a specialUse foreground service, a partial wake lock, and sockets bound to TRANSPORT_CELLULAR.`}],p=[{value:`300+ Mbps`,note:`Sustained 5G USB-C ceiling. Window scale 7, about an 8 MB local TCP window.`},{value:`32 KB`,note:`Single-shot AOA bulk read buffer, parsed in memory.`},{value:`0`,note:`Wi-Fi networks or Developer Options required.`},{value:`18d1:2d00`,note:`Direct IOKit interface 0 bulk pipe. --adb stays a debug fallback.`}];function m(){let e=(0,o.useRef)(null),t=(0,o.useRef)(null),[n,i]=(0,o.useState)(0);return(0,o.useEffect)(()=>{let n=t.current,a=e.current;if(!n||!a)return;let o=null,s=!1,c=null,d=u();return(async()=>{await l();let e=await r(()=>import(`./conduit-engine-Bh0RygAB.js`),[]);if(s||(o=e.mountConduit(n,d),d))return;let t=await r(()=>import(`./gsap-CDSk5lG8.js`),[]),u=(await r(()=>import(`./ScrollTrigger-muPj4UZS.js`),[])).ScrollTrigger;t.default.registerPlugin(u),c=u.create({trigger:a,start:`top top`,end:`+=280%`,pin:!0,scrub:.8,invalidateOnRefresh:!0,onUpdate:e=>{o?.setProgress(e.progress);let t=e.progress<.25?0:e.progress<.5?1:e.progress<.75?2:3;i(e=>e===t?e:t)}}),u.refresh()})(),()=>{s=!0,c?.kill(),o?.destroy()}},[]),(0,d.jsx)(`section`,{id:`path`,className:`scroll-mt-24`,children:(0,d.jsxs)(`div`,{ref:e,className:`conduit-stage`,children:[(0,d.jsx)(`canvas`,{ref:t,className:`absolute inset-0`}),(0,d.jsx)(`div`,{className:`pointer-events-none absolute inset-0`,style:{background:`linear-gradient(90deg, rgba(6,8,13,0.82) 0%, rgba(6,8,13,0.28) 42%, rgba(6,8,13,0) 68%)`}}),(0,d.jsx)(`div`,{className:`relative flex h-full items-center px-5 sm:px-10 lg:px-16`,children:(0,d.jsxs)(`div`,{className:`relative h-[24rem] w-full max-w-xl sm:h-[28rem]`,children:[f.map((e,t)=>(0,d.jsxs)(`article`,{className:`absolute inset-0 ${n===t?`beat on`:`beat`}`,children:[(0,d.jsx)(h,{on:n===t}),(0,d.jsx)(`h2`,{className:`display mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl`,children:e.title}),(0,d.jsx)(`p`,{className:`mt-4 max-w-lg text-sm leading-relaxed text-steel sm:text-base`,children:e.body})]},e.title)),(0,d.jsx)(`div`,{className:`absolute inset-0 grid grid-cols-2 content-center gap-3 ${n===3?`beat on`:`beat`}`,children:p.map(e=>(0,d.jsxs)(`article`,{className:`glass pointer-events-auto rounded-card border p-3 sm:p-4`,style:{borderColor:`rgba(240,244,250,0.12)`},children:[(0,d.jsx)(`p`,{className:`tabular font-mono text-lg text-ink sm:text-2xl`,children:e.value}),(0,d.jsx)(`p`,{className:`mt-2 text-xs leading-relaxed text-steel sm:text-sm`,children:e.note})]},e.value))})]})})]})})}function h({on:e}){return(0,d.jsxs)(`svg`,{className:e?`schematic on h-10 w-28`:`schematic h-10 w-28`,viewBox:`0 0 120 36`,"aria-hidden":`true`,children:[(0,d.jsx)(`path`,{d:`M2 18 H118`,fill:`none`,stroke:`#F59E0B`,strokeWidth:`1.5`}),(0,d.jsx)(`path`,{d:`M2 26 H80`,fill:`none`,stroke:`#38BDF8`,strokeWidth:`1.5`})]})}var g=[{href:`/downloads/Spefi.dmg`,file:`Spefi.dmg`,label:`macOS`},{href:`/downloads/Spefi.apk`,file:`Spefi.apk`,label:`Android`}];function _(){let[e,t]=(0,o.useState)(!1),n=(0,o.useRef)(null);return(0,o.useEffect)(()=>{if(!e)return;function r(e){n.current?.contains(e.target)||t(!1)}function i(e){e.key===`Escape`&&t(!1)}return document.addEventListener(`pointerdown`,r),document.addEventListener(`keydown`,i),()=>{document.removeEventListener(`pointerdown`,r),document.removeEventListener(`keydown`,i)}},[e]),(0,d.jsxs)(`div`,{ref:n,className:`relative`,children:[(0,d.jsxs)(`button`,{type:`button`,"aria-expanded":e,"aria-haspopup":`menu`,onClick:()=>t(e=>!e),className:`inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-void`,children:[`Download`,(0,d.jsx)(`span`,{"aria-hidden":`true`,className:`font-mono text-[10px]`,children:e?`−`:`+`})]}),e&&(0,d.jsx)(`div`,{role:`menu`,className:`absolute right-0 z-30 mt-2 flex w-36 flex-col gap-2`,children:g.map(e=>(0,d.jsx)(`a`,{role:`menuitem`,href:e.href,download:e.file,onClick:()=>t(!1),className:`inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-void`,children:e.label},e.label))})]})}var v=[{kicker:`01`,label:`PLUG IN`,mbps:0,density:0},{kicker:`02`,label:`REQ 51–53`,mbps:24,density:.22},{kicker:`03`,label:`18D1:2D00`,mbps:96,density:.5},{kicker:`04`,label:`UTUN LIVE`,mbps:312,density:1}],y=v.map(e=>e.mbps),b=v.map(e=>e.density);function x(e,t){let n=Math.min(1,Math.max(0,e)),r=t.length-1,i=n*r,a=Math.min(r-1,Math.floor(i)),o=i-a;return t[a]+(t[a+1]-t[a])*o}function S(e){let t=Math.min(1,Math.max(0,e)),n=x(t,y),r=x(t,b),i=t>.02;if(t>=.999)return{glow:3,lineStart:1,lineEnd:1,showLine:!1,mbps:312,density:1,plugged:!0};let a=t*3,o=Math.min(2,Math.floor(a)),s=a-o,c=o/3,l=(o+1)/3,u=.18,d=.58;if(s<u)return{glow:o,lineStart:c,lineEnd:c,showLine:!1,mbps:n,density:r,plugged:i};if(s<d){let e=(s-u)/.39999999999999997;return{glow:null,lineStart:c,lineEnd:c+(l-c)*e,showLine:e>.04,mbps:n,density:r,plugged:i}}let f=(s-d)/.42000000000000004;return{glow:o+1,lineStart:c+(l-c)*f,lineEnd:l,showLine:f<.96,mbps:n,density:r,plugged:i}}function C(){return(0,d.jsxs)(`svg`,{viewBox:`0 0 54 22`,className:`mx-2 inline-block h-[0.62em] w-[1.5em] align-[-0.08em]`,"aria-hidden":`true`,children:[(0,d.jsx)(`rect`,{x:`1`,y:`1`,width:`52`,height:`20`,rx:`10`,fill:`#141922`,stroke:`rgba(240,244,250,0.28)`}),(0,d.jsx)(`rect`,{x:`8`,y:`7`,width:`16`,height:`8`,rx:`4`,fill:`#F59E0B`}),(0,d.jsx)(`rect`,{x:`30`,y:`7`,width:`16`,height:`8`,rx:`4`,fill:`#38BDF8`})]})}function w(){let[e,t]=(0,o.useState)(0),[n,i]=(0,o.useState)(!1),[a,s]=(0,o.useState)(!0),c=(0,o.useRef)(null),f=(0,o.useRef)(null),p=(0,o.useRef)(null),m=(0,o.useRef)({plugged:!1,mbps:0,density:0}),h=S(e),g=n?h.mbps:0;m.current={plugged:n,mbps:g,density:n?h.density:0};let _=E(g);return(0,o.useEffect)(()=>{let e=c.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,r=t,a=0,o=0,s=0,l=!1,u=Array.from({length:28},(e,t)=>({t:t/28,amber:t%3==0}));function d(){let e=n.parentElement;if(!e)return;let t=Math.min(window.devicePixelRatio||1,2),i=e.clientWidth,a=e.clientHeight;n.width=Math.max(1,Math.floor(i*t)),n.height=Math.max(1,Math.floor(a*t)),r.setTransform(t,0,0,t,0,0)}function f(e){let t=n.getBoundingClientRect();return e.clientX-t.left}function p(e){let t=n.getBoundingClientRect(),r=f(e),i=72+o*(t.width-144);Math.abs(r-i)<36&&(l=!0,n.setPointerCapture(e.pointerId))}function h(e){if(!l)return;let t=n.getBoundingClientRect(),r=f(e);o=Math.min(1,Math.max(0,(r-72)/Math.max(1,t.width-144))),s=0}function g(){l&&(l=!1,i(o>.62))}function _(){let e=n.parentElement,t=e?.clientWidth??320,i=e?.clientHeight??150,c=+!!m.current.plugged;l||(s+=(c-o)*.16,s*=.74,o+=s),r.clearRect(0,0,t,i);let d=i*.58,f=t-36;r.fillStyle=`#10151d`,D(r,18,d-34,28,68,8),r.fill(),r.strokeStyle=`rgba(240,244,250,0.16)`,r.stroke(),r.fillStyle=`#10151d`,D(r,f-10,d-40,26,80,6),r.fill(),r.stroke();let p=52+o*(f-36-42);r.strokeStyle=`#1c2430`,r.lineWidth=14,r.lineCap=`round`,r.beginPath(),r.moveTo(44,d),r.lineTo(p,d),r.stroke(),r.strokeStyle=`#F59E0B`,r.lineWidth=2,r.beginPath(),r.moveTo(44,d-3),r.lineTo(p-8,d-3),r.stroke(),r.strokeStyle=`#38BDF8`,r.beginPath(),r.moveTo(44,d+3),r.lineTo(p-8,d+3),r.stroke(),r.fillStyle=`#252c38`,D(r,p-10,d-12,22,24,8),r.fill();let h=m.current.density,g=Math.round(4+h*24);if(o>.9)for(let e=0;e<g;e+=1){let t=u[e];t.t+=.004+h*.012,t.t>1&&--t.t;let n=48+t.t*(p-36-24);r.fillStyle=t.amber?`#FBBF24`:`#7DD3FC`,r.beginPath(),r.arc(n,d+(t.amber?-3:3),2.2,0,Math.PI*2),r.fill()}r.fillStyle=`#5b6475`,r.font=`11px JetBrains Mono, ui-monospace, monospace`,r.fillText(`ANDROID`,18,d-46),r.fillText(`MACBOOK`,f-54,d-52),a=requestAnimationFrame(_)}return d(),n.addEventListener(`pointerdown`,p),n.addEventListener(`pointermove`,h),n.addEventListener(`pointerup`,g),window.addEventListener(`resize`,d),a=requestAnimationFrame(_),()=>{cancelAnimationFrame(a),n.removeEventListener(`pointerdown`,p),n.removeEventListener(`pointermove`,h),n.removeEventListener(`pointerup`,g),window.removeEventListener(`resize`,d)}},[]),(0,o.useEffect)(()=>{let e=f.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,r=t,i=Array.from({length:48},()=>g),a=0,o=0,s=performance.now();function c(e){let t=e-s;if(s=e,o+=t,o>180){o=0,i.shift();let t=m.current.mbps,n=t===0?0:Math.sin(e/280)*6;i.push(Math.max(0,t+n))}let l=Math.min(window.devicePixelRatio||1,2),u=n.clientWidth||160,d=n.clientHeight||42;n.width=Math.floor(u*l),n.height=Math.floor(d*l),r.setTransform(l,0,0,l,0,0),r.clearRect(0,0,u,d),r.beginPath(),i.forEach((e,t)=>{let n=t/(i.length-1)*u,a=d-4-e/360*(d-8);t===0?r.moveTo(n,a):r.lineTo(n,a)}),r.strokeStyle=`#38BDF8`,r.lineWidth=1.5,r.stroke(),a=requestAnimationFrame(c)}return a=requestAnimationFrame(c),()=>cancelAnimationFrame(a)},[g]),(0,o.useEffect)(()=>{let e=p.current;if(!e)return;if(u()){s(!1),t(1),i(!0);return}let n=null,a=!1,o=e=>{let n=S(e);m.current.mbps=n.mbps,m.current.density=n.density,m.current.plugged=n.plugged,t(t=>Math.abs(t-e)<.0015?t:e),i(e=>e===n.plugged?e:n.plugged)};return(async()=>{if(await l(),a)return;let t=await r(()=>import(`./gsap-CDSk5lG8.js`),[]),i=(await r(()=>import(`./ScrollTrigger-muPj4UZS.js`),[])).ScrollTrigger;t.default.registerPlugin(i),n=i.create({trigger:e,start:`top 88px`,end:`bottom bottom`,scrub:1,invalidateOnRefresh:!0,onUpdate:e=>o(e.progress)}),i.refresh(),o(n.progress)})(),()=>{a=!0,n?.kill()}},[]),(0,d.jsxs)(`section`,{className:`relative px-4 pb-8 pt-24 sm:px-6 sm:pt-28`,children:[(0,d.jsx)(T,{}),(0,d.jsxs)(`div`,{className:`relative mx-auto max-w-6xl`,children:[(0,d.jsx)(`p`,{className:`stamp`,children:`Zero Wi-Fi`}),(0,d.jsxs)(`h1`,{className:`reveal display mt-4 max-w-4xl text-5xl text-ink sm:text-7xl`,children:[`300 Mbps 5G`,(0,d.jsxs)(`span`,{className:`mt-2 block`,children:[`over one `,(0,d.jsx)(C,{}),` cable.`]})]}),(0,d.jsx)(`p`,{className:`reveal mt-6 max-w-xl text-base leading-relaxed text-steel sm:text-lg`,children:`Direct AOA 2.0 USB-C tethering from Android to MacBook. Zero Wi-Fi needed, zero ADB, zero sleep drops.`}),(0,d.jsx)(`div`,{ref:p,className:a?`relative mt-14 h-[460vh]`:`relative mt-14`,children:(0,d.jsxs)(`div`,{className:a?`sticky top-20`:``,children:[(0,d.jsxs)(`div`,{className:`grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]`,children:[(0,d.jsxs)(`div`,{className:`relative`,role:`tablist`,"aria-label":`Connection stages`,children:[(0,d.jsxs)(`div`,{className:`pointer-events-none absolute top-[13px] h-px`,style:{left:5,width:`calc(75% + 6px)`},"aria-hidden":`true`,children:[(0,d.jsx)(`div`,{className:`absolute inset-0`,style:{background:`rgba(240,244,250,0.2)`}}),(0,d.jsx)(`div`,{className:`absolute -top-px h-0.5 bg-copper`,style:{left:`${h.lineStart*100}%`,width:h.showLine?`${Math.max(0,h.lineEnd-h.lineStart)*100}%`:`0%`}})]}),(0,d.jsx)(`div`,{className:`relative z-10 grid grid-cols-4 gap-2`,children:v.map((e,t)=>{let n=h.glow===t;return(0,d.jsxs)(`div`,{role:`tab`,"aria-selected":n,className:`relative pt-16 text-left`,children:[(0,d.jsx)(`span`,{className:`absolute left-0 top-2 z-10 size-2.5 rounded-full border transition-colors duration-500`,style:{borderColor:n?`#F59E0B`:`rgba(240,244,250,0.28)`,background:n?`#F59E0B`:`#06080D`}}),(0,d.jsx)(`span`,{className:`stamp block`,children:e.kicker}),(0,d.jsx)(`span`,{className:`mt-1 block font-mono text-[11px] transition-colors duration-500 sm:text-xs ${n?`text-ink`:`text-dim`}`,children:e.label})]},e.label)})})]}),(0,d.jsxs)(`aside`,{className:`glass hairline w-full rounded-card p-4`,children:[(0,d.jsx)(`p`,{className:`stamp`,children:`Throughput`}),(0,d.jsxs)(`p`,{className:`display tabular mt-2 text-5xl text-ink`,children:[Math.round(_),(0,d.jsx)(`span`,{className:`ml-2 font-mono text-sm font-normal tracking-normal text-steel`,children:`Mbps`})]}),(0,d.jsx)(`div`,{className:`mt-3 h-11`,children:(0,d.jsx)(`canvas`,{ref:f,className:`spark-canvas h-11 w-full`})}),(0,d.jsx)(`div`,{className:`mt-3 flex flex-wrap gap-1.5`,children:[`WI-FI: OFF`,`ADB: OFF`,`BUFFER: 32 KB`].map(e=>(0,d.jsx)(`span`,{className:`rounded-full border px-2 py-1 font-mono text-[10px] text-steel`,style:{borderColor:`rgba(240,244,250,0.14)`},children:e},e))})]})]}),(0,d.jsx)(`div`,{className:`relative mt-6 h-36 sm:h-40`,children:(0,d.jsx)(`canvas`,{ref:c,className:`bus-canvas h-full w-full touch-none`,"aria-label":`Drag the USB-C plug to unplug the simulated cable`})}),(0,d.jsx)(`p`,{className:`mt-3 max-w-sm text-xs text-dim`,children:`Scroll lights the next stage. Drag the plug and the routes drop.`})]})})]})]})}function T(){let e=(0,o.useRef)(null);return(0,o.useEffect)(()=>{let t=e.current;if(!t)return;let n=t.getContext(`2d`);if(!n)return;let r=t,i=n,a=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,o=0,s=performance.now();function c(){let e=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(1,r.clientWidth),n=Math.max(1,r.clientHeight);r.width=Math.floor(t*e),r.height=Math.floor(n*e),i.setTransform(e,0,0,e,0,0)}function l(e){let t=Math.max(1,r.clientWidth),n=Math.max(1,r.clientHeight);if(e<=2){let e=i.createLinearGradient(0,0,t,n);e.addColorStop(0,`#070a10`),e.addColorStop(.55,`#0a1016`),e.addColorStop(1,`#101820`),i.fillStyle=e,i.fillRect(0,0,t,n),i.fillStyle=`rgba(245,158,11,0.045)`,i.fillRect(t*.12,n*.22,t*.28,2),i.fillStyle=`rgba(56,189,248,0.05)`,i.fillRect(t*.48,n*.58,t*.26,2);return}let a=e;for(let e=0;e<n;e+=a)for(let r=0;r<t;r+=a){let o=r/t,s=8+e/n*10+o*6;i.fillStyle=`rgb(${s} ${s+2} ${s+8})`,i.fillRect(r,e,a+.5,a+.5)}}function u(e){let t=a?1:Math.min(1,(e-s)/900),n=1-(1-t)**3;l(t>=1?1:Math.max(16,64-n*48)),t<1&&(o=requestAnimationFrame(u))}return c(),window.addEventListener(`resize`,c),o=requestAnimationFrame(u),()=>{cancelAnimationFrame(o),window.removeEventListener(`resize`,c)}},[]),(0,d.jsx)(`canvas`,{ref:e,className:`pointer-events-none absolute inset-0 h-full w-full`,"aria-hidden":`true`})}function E(e){let[t,n]=(0,o.useState)(e),r=(0,o.useRef)(e);return(0,o.useEffect)(()=>{let t=0;if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){r.current=e,n(e);return}let i=()=>{r.current+=(e-r.current)*.08,Math.abs(e-r.current)<.4?(r.current=e,n(e)):(n(r.current),t=requestAnimationFrame(i))};return t=requestAnimationFrame(i),()=>cancelAnimationFrame(t)},[e]),t}function D(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}var O=[{name:`IOKit match`,ms:12},{name:`Req 51`,ms:18},{name:`Req 52 strings`,ms:41},{name:`Req 53 start`,ms:9},{name:`Re-enum 18d1:2d00`,ms:420},{name:`Bulk I/O active`,ms:6}],k=[{id:`TCP STREAM`,hex:`00 00 00 15  06  00 00 00 2A  16 03 01 00 10 …`,note:`bodyLength 21, type TCP_DATA = 6, connId 42, then the byte stream. Same layout in Protocol.swift and Protocol.kt.`},{id:`UDP/DNS`,hex:`00 00 00 19  09  00 00 00 07  …dns payload`,note:`UDP_DATA = 9. DNS to 1.1.1.1 is an ordinary datagram, not a SOCKS handshake.`},{id:`QUIC`,hex:`00 00 00 3D  09  00 00 00 11  …udp/443`,note:`QUIC stays on UDP_DATA. The phone splices a real datagram socket onto cellular.`},{id:`CTRL`,hex:`00 00 00 05  0B  00 00 00 00`,note:`PING = 11. Body length counts type + id only, five bytes. PONG is type 12.`}],A={type:`spring`,stiffness:360,damping:30,mass:.8};function j(){let[e,t]=(0,o.useState)(!1),[n,r]=(0,o.useState)(!0),[a,s]=(0,o.useState)(!1),[c,l]=(0,o.useState)(!0),[u,f]=(0,o.useState)(`identity`),[p,m]=(0,o.useState)(0),[h,g]=(0,o.useState)(-1),[_,v]=(0,o.useState)(0),y=(0,o.useRef)(null),b=(0,o.useRef)({wifi:e,awake:n,dev:a,aoa:c});b.current={wifi:e,awake:n,dev:a,aoa:c};let x=e&&n,S=c||a,C=S?312:0;(0,o.useEffect)(()=>{let e=y.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,r=t,i=0,a={legacy:0,spefi:0};function o(){let e=n.clientWidth||320,t=n.clientHeight||120,c=Math.min(window.devicePixelRatio||1,2);n.width=Math.floor(e*c),n.height=Math.floor(t*c),r.setTransform(c,0,0,c,0,0),r.clearRect(0,0,e,t);let l=b.current,u=l.wifi&&l.awake,d=l.aoa||l.dev;s(r,28,e,u,a,`legacy`,`#EF4444`,`#5B6475`),s(r,78,e,d,a,`spefi`,`#38BDF8`,`#F59E0B`),r.fillStyle=`#96A0B3`,r.font=`12px JetBrains Mono, ui-monospace, monospace`,r.fillText(u?`LEGACY SOCKS  ·  LINKED`:`LEGACY SOCKS  ·  0 Mbps  ·  DROPPED`,12,18),r.fillText(d?`SPEFI  ·  ${l.aoa?`AOA`:`ADB`}  ·  312 Mbps`:`SPEFI  ·  ADB BLOCKED`,12,68),i=requestAnimationFrame(o)}function s(e,t,n,r,i,a,o,s){if(e.strokeStyle=`rgba(240,244,250,0.12)`,e.lineWidth=1.5,e.beginPath(),e.moveTo(12,t),e.lineTo(n-12,t),e.stroke(),r){i[a]=(i[a]+(a===`spefi`?3.2:1.4))%(n+40);for(let r=0;r<8;r+=1){let c=(i[a]+r*48)%(n+20)-10;e.fillStyle=r%2==0?o:s,e.fillRect(c,t-3,10,6)}}}return i=requestAnimationFrame(o),()=>cancelAnimationFrame(i)},[]);function w(){if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){let e=O.reduce((e,t)=>e+t.ms,0);g(O.length-1),v(e);return}g(0),v(0);let e=0,t=0,n=()=>{t+=O[e].ms,v(t),g(e),e+=1,e<O.length&&window.setTimeout(n,280)};n()}return(0,d.jsx)(`section`,{id:`sandbox`,className:`scroll-mt-24 px-4 py-20 sm:px-6`,children:(0,d.jsxs)(`div`,{className:`mx-auto grid max-w-6xl gap-8 lg:grid-cols-2`,children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`p`,{className:`stamp`,children:`Sandbox`}),(0,d.jsx)(`h2`,{className:`display mt-3 text-4xl text-ink sm:text-5xl`,children:`Break the old path. Keep this one.`}),(0,d.jsxs)(`div`,{className:`mt-6 flex flex-col gap-3`,children:[(0,d.jsx)(M,{label:`MacBook Wi-Fi radio`,off:`OFF`,on:`ON`,checked:e,onChange:t}),(0,d.jsx)(M,{label:`Android screen`,off:`LOCKED / DOZE`,on:`AWAKE`,checked:n,onChange:r}),(0,d.jsx)(M,{label:`Developer Options`,off:`OFF`,on:`ON`,checked:a,onChange:s}),(0,d.jsx)(M,{label:`Transport`,off:`--adb fallback`,on:`AOA 2.0 direct`,checked:c,onChange:l})]}),(0,d.jsx)(`div`,{className:`mt-5 h-36 rounded-card border bg-well`,style:{borderColor:`rgba(240,244,250,0.08)`},children:(0,d.jsx)(`canvas`,{ref:y,className:`lane-canvas h-full w-full`})}),(0,d.jsxs)(`p`,{className:`mt-3 text-sm text-steel`,children:[x?`Legacy SOCKS is only up while Wi-Fi and the screen stay awake.`:`Legacy SOCKS is dropped. Wi-Fi offline or Doze kills that proxy.`,` `,S?`Spefi holds ${C} Mbps ${c?`on the accessory pipe`:`through the adb fallback`}.`:`The adb fallback cannot start while Developer Options are off.`]}),(0,d.jsx)(i.button,{type:`button`,onClick:w,whileTap:{scale:.98},transition:A,className:`mt-5 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-void`,children:`Step through AOA handshake`}),(0,d.jsx)(`ol`,{className:`mt-4 flex flex-col gap-2`,children:O.map((e,t)=>(0,d.jsxs)(`li`,{className:`flex items-center justify-between font-mono text-xs`,children:[(0,d.jsxs)(`span`,{className:t<=h?`text-ink`:`text-dim`,children:[`0`,t+1,` `,e.name]}),(0,d.jsx)(`span`,{className:`tabular text-steel`,children:t<=h?`${e.ms} ms`:`—`})]},e.name))}),(0,d.jsxs)(`p`,{className:`stamp mt-2 tabular`,children:[`elapsed `,_,` ms`]})]}),(0,d.jsxs)(`div`,{className:`rounded-card border bg-panel p-4 sm:p-5`,style:{borderColor:`rgba(240,244,250,0.1)`},children:[(0,d.jsxs)(`div`,{className:`flex items-center justify-between gap-3`,children:[(0,d.jsx)(`p`,{className:`stamp`,children:`Connection manifest`}),(0,d.jsx)(`span`,{className:`font-mono text-[10px] tracking-widest text-dim`,children:`USB DESCRIPTOR`})]}),(0,d.jsx)(`div`,{className:`mt-4 flex gap-2`,role:`tablist`,children:[`identity`,`hex`,`routes`].map(e=>(0,d.jsxs)(`button`,{type:`button`,onClick:()=>f(e),className:`relative min-h-11 px-3 font-mono text-xs uppercase`,children:[u===e&&(0,d.jsx)(i.span,{layoutId:`manifest-tab`,className:`absolute inset-0 rounded-inner bg-well`,transition:A}),(0,d.jsx)(`span`,{className:`relative ${u===e?`text-ink`:`text-dim`}`,children:e})]},e))}),(0,d.jsxs)(`div`,{className:`mt-4 min-h-64 border-t pt-4`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[u===`identity`&&(0,d.jsx)(N,{}),u===`hex`&&(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:k.map((e,t)=>(0,d.jsx)(`button`,{type:`button`,onClick:()=>m(t),className:`min-h-11 rounded-full border px-3 font-mono text-[11px] ${p===t?`border-copper text-ink`:`text-steel`}`,style:{borderColor:p===t?`#F59E0B`:`rgba(240,244,250,0.14)`},children:e.id},e.id))}),(0,d.jsx)(`p`,{className:`tabular mt-4 break-all font-mono text-sm leading-7 text-sapphire`,children:k[p].hex}),(0,d.jsx)(`p`,{className:`mt-3 text-sm leading-relaxed text-steel`,children:k[p].note})]}),u===`routes`&&(0,d.jsx)(P,{aoa:c,dev:a,wifi:e,awake:n})]})]})]})})}function M({label:e,off:t,on:n,checked:r,onChange:a}){return(0,d.jsxs)(`div`,{className:`flex items-center justify-between gap-3 rounded-card border bg-well px-3 py-2`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,d.jsxs)(`div`,{children:[(0,d.jsx)(`p`,{className:`text-sm text-ink`,children:e}),(0,d.jsx)(`p`,{className:`font-mono text-[11px] text-dim`,children:r?n:t})]}),(0,d.jsx)(`button`,{type:`button`,role:`switch`,"aria-checked":r,"aria-label":e,onClick:()=>a(!r),className:`relative h-8 w-14 shrink-0 overflow-hidden rounded-full border`,style:{borderColor:`rgba(240,244,250,0.16)`,background:r?`#F4F6FA`:`#0C1017`},children:(0,d.jsx)(i.span,{className:`absolute top-0.5 left-0 size-6 rounded-full`,animate:{x:r?26:2,backgroundColor:r?`#06080D`:`#F59E0B`},transition:A})})]})}function N(){return(0,d.jsx)(`table`,{className:`w-full text-sm`,children:(0,d.jsx)(`tbody`,{children:[[`Manufacturer`,`Spefi`],[`Description`,`USB tether`],[`Version`,`1.5`],[`URL`,`https://spefi.dev`]].map(([e,t])=>(0,d.jsxs)(`tr`,{className:`border-b`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,d.jsx)(`th`,{className:`py-2 pr-3 text-left font-normal text-dim`,children:e}),(0,d.jsx)(`td`,{className:`tabular py-2 text-right font-mono text-ink`,children:t})]},e))})})}function P({aoa:e,dev:t,wifi:n,awake:r}){return!e&&!t?(0,d.jsx)(`p`,{className:`text-sm text-drop`,children:`adb forward is not installed. Developer Options are off, and that is the normal state.`}):(0,d.jsxs)(`div`,{className:`font-mono text-xs leading-7 text-steel`,children:[(0,d.jsx)(`p`,{className:`text-ink`,children:e?`pipe  18d1:2d00  interface 0`:`pipe  127.0.0.1:8400  adb forward`}),(0,d.jsx)(`p`,{children:`0.0.0.0/1      → utun`}),(0,d.jsx)(`p`,{children:`128.0.0.0/1    → utun`}),(0,d.jsx)(`p`,{children:`::/1 and 8000::/1 → utun`}),(0,d.jsx)(`p`,{children:`lo0            bypass`}),(0,d.jsx)(`p`,{children:`DNS            1.1.1.1 / 8.8.8.8`}),n&&(0,d.jsx)(`p`,{className:`mt-3 text-dim`,children:`Wi-Fi is up. Spefi still does not attach a proxy to that service.`}),!r&&(0,d.jsx)(`p`,{className:`text-dim`,children:`Screen is locked. The partial wake lock keeps the phone relay alive.`})]})}var F=[{path:`README.md`,platform:`doc`,body:`# Spefi

One-click USB-C tether from an Android phone to a Mac, including when Wi-Fi is off.

Normal use does not need Developer Options, USB debugging, or \`adb\`.

## Transport

Not a SOCKS proxy on the Wi-Fi service. That setting is ignored when the Wi-Fi interface is down.

\`\`\`
Mac apps
  → utun (default route via 0/1 + 128/1, plus IPv6 /1s)
  → userspace NAT (TCP window scale 7, UDP datagrams)
  → length-prefixed frames on AOA bulk interface 0
  → Android foreground service
  → real sockets pinned to the cellular network
\`\`\`

The Mac sends the AOA 2.0 handshake (requests 51, 52, 53), closes that USB handle, and waits until the phone re-enumerates as Google \`18d1:2d00\` or \`18d1:2d01\`. Only interface 0 is claimed. Interface 1 on \`2d01\` is adb and is left alone.

Identity strings, identical in \`aoa.h\`, \`AoaIdentity.kt\`, and \`accessory_filter.xml\`:

| Field | Value |
| --- | --- |
| Manufacturer | Spefi |
| Model | Tether |
| Description | USB tether |
| Version | 1 |
| URI | https://spefi.dev |
| Serial | spefi-1 |

Frames are \`u32be bodyLength | u8 type | u32be connId | payload\`. Both sides read USB in chunks of at least 16 KB (the code uses 32 KB) and parse headers from that buffer. A 4-byte read on the Android accessory stream drops the rest of the USB packet.

\`--adb\` on \`spefi-tun\` is the debug fallback: \`adb forward tcp:8400 tcp:8400\` to \`127.0.0.1\`. Leave it off unless you are debugging.

Loopback is more specific than the /1 routes, so the debug socket cannot capture itself. The accessory pipe is USB, not an IP route. DNS is \`State:/Network/Global/DNS\` (1.1.1.1 and 8.8.8.8). Lookups are ordinary UDP/53 inside the tunnel.

## What is intentionally limited

- Ping will not work. Android does not allow raw ICMP without root. TCP and UDP do.
- One shared frame stream can head-of-line block. That is the throughput ceiling, not USB-C bulk.
- Wireless adb, if you turned the debug checkbox on, breaks once the default route moves. Use a cable.
- The packet-tunnel Network Extension needs a paid Apple Developer team. The build you run tonight is the menu bar app plus a root \`utun\` helper. macOS asks for an admin password on Connect. That password is for utun, not for USB.
- A free Apple ID can ad-hoc sign the menu bar app. It cannot sign \`packet-tunnel-provider\`.
- \`spefi-tun\` is not sandboxed and links IOKit. This ad-hoc build needs no USB entitlement. Quit Android File Transfer if it has already claimed the phone.

## Android

1. Install Android Studio and open \`android/\`.
2. Let it install SDK 35 and create the Gradle wrapper if it asks.
3. Run \`dev.spefi.tether\` on the phone. Do not turn on Developer Options.
4. Tap **Start tethering**. Leave the notification up.
5. Plug in the cable. Accept Android’s “open Spefi for this accessory?” prompt the first time.
6. Tap **Allow background running** and, on Xiaomi / Oppo / Vivo / Samsung, set Spefi to Unrestricted plus autostart.

The service is a \`specialUse\` foreground service with a partial wake lock. Unplugging the cable tears down the Mac routes immediately. The phone notification stays until you tap Stop, so Doze does not kill the process while you plug the cable back in.

The **ADB debug fallback** checkbox is off by default. Turn it on only when you also enable USB debugging. It listens on \`127.0.0.1:8400\`.

## Mac

From \`macos/\`:

\`\`\`bash
chmod +x build.sh
./build.sh
open build/Spefi.app
\`\`\`

\`build.sh\` compiles \`Sources/Tun/aoa.c\` with clang, then links \`spefi-tun\` with \`-import-objc-header Sources/Tun/aoa.h -framework IOKit -framework CoreFoundation\`. The menu bar app itself does not link IOKit.

First launch: right-click the app, choose Open, confirm the ad-hoc signature.

The cable icon is in the menu bar. Connect:

1. Runs \`spefi-tun\` as root. No \`adb\` download unless **ADB debug fallback** is on.
2. Performs the AOA handshake and opens bulk interface 0.
3. Exchanges HELLO, then brings up \`utun\`, installs routes, and overrides global DNS.
4. Disconnect, a USB unplug, or a missed keepalive removes the routes and restores DNS.

Requires macOS 14 or later, Apple Silicon (\`arm64\`).

## Paid-team Network Extension

When you have a Developer ID team:

1. Create an app target plus a Packet Tunnel Extension target.
2. Extension principal class: \`PacketTunnelProvider\` (\`Sources/Extension/PacketTunnelProvider.swift\`).
3. Extension Info.plist: \`PacketTunnel.Info.plist\`.
4. Entitlements: \`PacketTunnel.entitlements\` (\`packet-tunnel-provider\`).
5. Embed the appex and use a development provisioning profile that includes Network Extensions.
6. That extension still uses the adb TCP fallback. AOA stays in the unsandboxed root helper. A sandboxed appex is the wrong place to claim a USB interface.

Do not ad-hoc sign that entitlement. macOS will refuse to start the extension.
`},{path:`android/settings.gradle.kts`,platform:`android`,body:`pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Spefi"
include(":app")
`},{path:`android/build.gradle.kts`,platform:`android`,body:`plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.1.0" apply false
}
`},{path:`android/gradle.properties`,platform:`android`,body:`org.gradle.jvmargs=-Xmx2g -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`},{path:`android/app/build.gradle.kts`,platform:`android`,body:`plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "dev.spefi.tether"
    compileSdk = 35

    defaultConfig {
        applicationId = "dev.spefi.tether"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`},{path:`android/app/src/main/AndroidManifest.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CHANGE_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <uses-feature android:name="android.hardware.usb.accessory" android:required="false" />

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.Spefi"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.hardware.usb.action.USB_ACCESSORY_ATTACHED" />
            </intent-filter>
            <meta-data
                android:name="android.hardware.usb.action.USB_ACCESSORY_ATTACHED"
                android:resource="@xml/accessory_filter" />
        </activity>

        <service
            android:name=".TetherService"
            android:exported="false"
            android:foregroundServiceType="specialUse"
            android:stopWithTask="false">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="usb_cellular_relay_for_macos" />
        </service>
    </application>
</manifest>
`},{path:`android/.../Protocol.kt`,platform:`android`,body:`package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream
import java.io.OutputStream
import java.net.InetAddress

/**
 * Frame format shared by the AOA bulk pipe and the adb debug socket.
 * u32be bodyLength | u8 type | u32be connId | payload.
 * Body length counts type + id + payload (minimum 5, maximum 256 KB).
 *
 * readFrame() is only for a TCP stream. The accessory InputStream must use
 * AccessoryReader, which never issues a short read.
 */
object Protocol {
    const val VERSION: Int = 1
    const val PORT: Int = 8400
    const val MAX_BODY: Int = 256 * 1024

    const val HELLO: Int = 1
    const val HELLO_ACK: Int = 2
    const val TCP_OPEN: Int = 3
    const val TCP_OPEN_OK: Int = 4
    const val TCP_OPEN_FAIL: Int = 5
    const val TCP_DATA: Int = 6
    const val TCP_CLOSE: Int = 7
    const val UDP_OPEN: Int = 8
    const val UDP_DATA: Int = 9
    const val UDP_CLOSE: Int = 10
    const val PING: Int = 11
    const val PONG: Int = 12

    data class Frame(val type: Int, val id: Int, val payload: ByteArray)

    fun readFully(input: InputStream, buf: ByteArray) {
        var off = 0
        while (off < buf.size) {
            val n = input.read(buf, off, buf.size - off)
            if (n < 0) throw EOFException()
            off += n
        }
    }

    fun read32(buf: ByteArray, offset: Int): Int {
        return ((buf[offset].toInt() and 0xFF) shl 24) or
            ((buf[offset + 1].toInt() and 0xFF) shl 16) or
            ((buf[offset + 2].toInt() and 0xFF) shl 8) or
            (buf[offset + 3].toInt() and 0xFF)
    }

    fun write32(buf: ByteArray, offset: Int, value: Int) {
        buf[offset] = (value ushr 24).toByte()
        buf[offset + 1] = (value ushr 16).toByte()
        buf[offset + 2] = (value ushr 8).toByte()
        buf[offset + 3] = value.toByte()
    }

    fun readFrame(input: InputStream): Frame {
        val lenBuf = ByteArray(4)
        readFully(input, lenBuf)
        val bodyLen = read32(lenBuf, 0)
        if (bodyLen < 5 || bodyLen > MAX_BODY) {
            throw IOException("bad frame length $bodyLen")
        }
        val body = ByteArray(bodyLen)
        readFully(input, body)
        val type = body[0].toInt() and 0xFF
        val id = read32(body, 1)
        val payload = if (bodyLen == 5) ByteArray(0) else body.copyOfRange(5, bodyLen)
        return Frame(type, id, payload)
    }

    /** af (1) + address (16, IPv4 in the first 4 bytes) + port (2). */
    fun parseEndpoint(payload: ByteArray): Pair<InetAddress, Int> {
        if (payload.size < 19) throw IOException("short endpoint")
        val af = payload[0].toInt() and 0xFF
        val port = ((payload[17].toInt() and 0xFF) shl 8) or (payload[18].toInt() and 0xFF)
        val bytes = if (af == 6) payload.copyOfRange(1, 17) else payload.copyOfRange(1, 5)
        return InetAddress.getByAddress(bytes) to port
    }
}

class FrameWriter(private val out: OutputStream) {
    private val lock = Any()

    fun send(type: Int, id: Int, payload: ByteArray = ByteArray(0)) {
        val bodyLen = 1 + 4 + payload.size
        val frame = ByteArray(4 + bodyLen)
        Protocol.write32(frame, 0, bodyLen)
        frame[4] = type.toByte()
        Protocol.write32(frame, 5, id)
        if (payload.isNotEmpty()) payload.copyInto(frame, destinationOffset = 9)
        synchronized(lock) {
            out.write(frame)
            out.flush()
        }
    }
}
`},{path:`android/.../RelayServer.kt`,platform:`android`,body:`package dev.spefi.tether

import android.util.Log
import java.io.EOFException
import java.io.OutputStream
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.SocketTimeoutException
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicLong

class RelayServer(
    private val cellular: CellularBinder,
    private val onMac: (Boolean) -> Unit,
    private val onFlows: (Int) -> Unit,
    private val onBroken: () -> Unit = {},
) {
    private val running = AtomicBoolean(false)
    private var server: ServerSocket? = null
    private var acceptThread: Thread? = null

    private val cellRxBytes = AtomicLong(0)
    private val usbTxBytes = AtomicLong(0)

    fun metrics(): Pair<Long, Long> = cellRxBytes.get() to usbTxBytes.get()

    fun start() {
        if (!running.compareAndSet(false, true)) return
        val ss = ServerSocket()
        ss.reuseAddress = true
        ss.bind(InetSocketAddress("127.0.0.1", Protocol.PORT))
        server = ss
        val thread = Thread({ acceptLoop(ss) }, "spefi-accept")
        acceptThread = thread
        thread.start()
        Log.i(TAG, "listening on 127.0.0.1:\${Protocol.PORT}")
    }

    fun stop() {
        running.set(false)
        try {
            server?.close()
        } catch (_: Exception) {
        }
        acceptThread?.join(1500)
        server = null
        onMac(false)
        onFlows(0)
    }

    private fun acceptLoop(ss: ServerSocket) {
        while (running.get()) {
            val client = try {
                ss.accept()
            } catch (_: Exception) {
                break
            }
            client.tcpNoDelay = true
            client.keepAlive = true
            try {
                client.sendBufferSize = 512 * 1024
                client.receiveBufferSize = 512 * 1024
            } catch (_: Exception) {
            }
            onMac(true)
            try {
                serve(
                    { Protocol.readFrame(client.getInputStream()) },
                    client.getOutputStream(),
                ) { running.get() }
            } catch (e: Exception) {
                Log.i(TAG, "mac session ended: \${e.message}")
            } finally {
                try {
                    client.close()
                } catch (_: Exception) {
                }
                onMac(false)
                onFlows(0)
            }
        }
    }

    fun serveConnection(nextFrame: () -> Protocol.Frame, output: OutputStream) {
        onMac(true)
        try {
            serve(nextFrame, output) { true }
        } finally {
            onMac(false)
            onFlows(0)
        }
    }

    private fun write64(value: Long): ByteArray {
        val b = ByteArray(8)
        for (i in 0..7) {
            b[i] = ((value ushr ((7 - i) * 8)) and 0xFFL).toByte()
        }
        return b
    }

    private fun serve(
        nextFrame: () -> Protocol.Frame,
        output: OutputStream,
        active: () -> Boolean,
    ) {
        val writer = FrameWriter(output)
        val tcp = ConcurrentHashMap<Int, TcpLeg>()
        val udp = ConcurrentHashMap<Int, UdpLeg>()
        val alive = AtomicBoolean(true)

        fun flowCount() = tcp.size + udp.size

        fun failLink() {
            if (alive.compareAndSet(true, false)) {
                onBroken()
            }
        }

        try {
            while (alive.get() && active()) {
                val frame = nextFrame()
                when (frame.type) {
                    Protocol.HELLO -> try {
                        tcp.values.forEach { it.close() }
                        udp.values.forEach { it.close() }
                        tcp.clear()
                        udp.clear()
                        cellRxBytes.set(0)
                        usbTxBytes.set(0)
                        onFlows(0)
                        writer.send(Protocol.HELLO_ACK, 0, byteArrayOf(0, Protocol.VERSION.toByte()))
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.PING -> try {
                        writer.send(Protocol.PONG, 0, write64(usbTxBytes.get()))
                    } catch (_: Exception) {
                        failLink()
                    }
                    Protocol.TCP_OPEN -> openTcp(frame.id, frame.payload, writer, tcp, alive, ::failLink, ::flowCount)
                    Protocol.TCP_DATA -> {
                        val leg = tcp[frame.id] ?: continue
                        if (!leg.enqueue(frame.payload)) {
                            closeTcp(frame.id, tcp, writer, alive, ::failLink, ::flowCount)
                        }
                    }
                    Protocol.TCP_CLOSE -> {
                        val leg = tcp.remove(frame.id) ?: continue
                        leg.finishOutput()
                        onFlows(flowCount())
                    }
                    Protocol.UDP_OPEN -> openUdp(frame.id, frame.payload, writer, udp, alive, ::failLink, ::flowCount)
                    Protocol.UDP_DATA -> udp[frame.id]?.send(frame.payload)
                    Protocol.UDP_CLOSE -> {
                        udp.remove(frame.id)?.close()
                        onFlows(flowCount())
                    }
                }
            }
        } catch (_: EOFException) {
        } catch (_: Exception) {
        } finally {
            alive.set(false)
            tcp.values.forEach { it.close() }
            udp.values.forEach { it.close() }
            tcp.clear()
            udp.clear()
        }
    }

    private fun openTcp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        tcp: ConcurrentHashMap<Int, TcpLeg>,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
    ) {
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (_: Exception) {
            try {
                writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(1))
            } catch (_: Exception) {
                failLink()
            }
            return
        }
        Thread({
            val socket = Socket()
            var leg: TcpLeg? = null
            try {
                socket.tcpNoDelay = true
                socket.keepAlive = true
                socket.sendBufferSize = 256 * 1024
                socket.receiveBufferSize = 256 * 1024
                cellular.bind(socket)
                socket.connect(InetSocketAddress(host, port), 12_000)
                val created = TcpLeg(socket, alive) {
                    closeTcp(id, tcp, writer, alive, failLink, flowCount)
                }
                leg = created
                tcp[id] = created
                created.start(id)
                try {
                    writer.send(Protocol.TCP_OPEN_OK, id)
                } catch (_: Exception) {
                    failLink()
                    return@Thread
                }
                onFlows(flowCount())
                val buf = ByteArray(12 * 1024)
                val remote = socket.getInputStream()
                while (alive.get()) {
                    val n = remote.read(buf)
                    if (n < 0) break
                    if (n == 0) continue
                    cellRxBytes.addAndGet(n.toLong())
                    try {
                        writer.send(Protocol.TCP_DATA, id, buf.copyOf(n))
                        usbTxBytes.addAndGet(n.toLong())
                    } catch (_: Exception) {
                        failLink()
                        break
                    }
                }
            } catch (_: Exception) {
                if (tcp[id] == null && alive.get()) {
                    try {
                        writer.send(Protocol.TCP_OPEN_FAIL, id, byteArrayOf(2))
                    } catch (_: Exception) {
                        failLink()
                    }
                }
            } finally {
                tcp.remove(id)?.close()
                leg?.close()
                try {
                    socket.close()
                } catch (_: Exception) {
                }
                if (alive.get()) {
                    try {
                        writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(0))
                    } catch (_: Exception) {
                        failLink()
                    }
                }
                onFlows(flowCount())
            }
        }, "spefi-tcp-$id").start()
    }

    private fun closeTcp(
        id: Int,
        tcp: ConcurrentHashMap<Int, TcpLeg>,
        writer: FrameWriter,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
    ) {
        val leg = tcp.remove(id) ?: return
        leg.close()
        if (alive.get()) {
            try {
                writer.send(Protocol.TCP_CLOSE, id, byteArrayOf(1))
            } catch (_: Exception) {
                failLink()
            }
        }
        onFlows(flowCount())
    }

    private fun openUdp(
        id: Int,
        payload: ByteArray,
        writer: FrameWriter,
        udp: ConcurrentHashMap<Int, UdpLeg>,
        alive: AtomicBoolean,
        failLink: () -> Unit,
        flowCount: () -> Int,
    ) {
        if (udp.containsKey(id)) return
        val (host, port) = try {
            Protocol.parseEndpoint(payload)
        } catch (_: Exception) {
            return
        }
        try {
            val leg = UdpLeg(host, port, cellular, writer, id, alive, cellRxBytes, usbTxBytes, failLink) {
                udp.remove(id)
                onFlows(flowCount())
            }
            udp[id] = leg
            leg.start()
            onFlows(flowCount())
        } catch (_: Exception) {
            if (alive.get()) {
                try {
                    writer.send(Protocol.UDP_CLOSE, id)
                } catch (_: Exception) {
                    failLink()
                }
            }
        }
    }

    private class TcpLeg(
        private val socket: Socket,
        private val alive: AtomicBoolean,
        private val onError: () -> Unit,
    ) {
        private val queue = LinkedBlockingQueue<ByteArray>(256)
        @Volatile private var closed = false

        fun start(id: Int) {
            Thread({
                try {
                    val out = socket.getOutputStream()
                    while (alive.get() && !closed) {
                        val chunk = queue.poll(500, TimeUnit.MILLISECONDS) ?: continue
                        if (chunk.isEmpty()) {
                            try {
                                socket.shutdownOutput()
                            } catch (_: Exception) {
                            }
                            break
                        }
                        out.write(chunk)
                    }
                } catch (_: Exception) {
                    if (!closed) onError()
                }
            }, "spefi-tcp-w-$id").start()
        }

        fun enqueue(data: ByteArray): Boolean {
            if (closed) return false
            if (data.isEmpty()) return true
            return try {
                queue.offer(data, 200, TimeUnit.MILLISECONDS)
            } catch (_: Exception) {
                false
            }
        }

        fun finishOutput() {
            if (!closed && !queue.offer(ByteArray(0))) {
                try {
                    socket.shutdownOutput()
                } catch (_: Exception) {
                }
            }
        }

        fun close() {
            closed = true
            queue.clear()
            try {
                socket.close()
            } catch (_: Exception) {
            }
        }
    }

    private class UdpLeg(
        private val host: InetAddress,
        private val port: Int,
        cellular: CellularBinder,
        private val writer: FrameWriter,
        private val id: Int,
        private val alive: AtomicBoolean,
        private val cellRxBytes: AtomicLong,
        private val usbTxBytes: AtomicLong,
        private val failLink: () -> Unit,
        private val onDead: () -> Unit,
    ) {
        private val socket = DatagramSocket(null).apply {
            reuseAddress = true
            soTimeout = 1500
            cellular.bind(this)
            bind(InetSocketAddress(0))
        }
        @Volatile private var last = System.nanoTime()
        private var thread: Thread? = null

        fun start() {
            val t = Thread({
                val buf = ByteArray(4096)
                try {
                    while (alive.get()) {
                        if (System.nanoTime() - last > 45_000_000_000L) break
                        val packet = DatagramPacket(buf, buf.size)
                        try {
                            socket.receive(packet)
                        } catch (_: SocketTimeoutException) {
                            continue
                        }
                        last = System.nanoTime()
                        cellRxBytes.addAndGet(packet.length.toLong())
                        try {
                            writer.send(Protocol.UDP_DATA, id, packet.data.copyOf(packet.length))
                            usbTxBytes.addAndGet(packet.length.toLong())
                        } catch (_: Exception) {
                            failLink()
                            break
                        }
                    }
                } catch (_: Exception) {
                } finally {
                    close()
                    if (alive.get()) {
                        try {
                            writer.send(Protocol.UDP_CLOSE, id)
                        } catch (_: Exception) {
                            failLink()
                        }
                    }
                    onDead()
                }
            }, "spefi-udp-$id")
            thread = t
            t.start()
        }

        fun send(payload: ByteArray) {
            last = System.nanoTime()
            try {
                socket.send(DatagramPacket(payload, payload.size, host, port))
            } catch (_: Exception) {
            }
        }

        fun close() {
            try {
                socket.close()
            } catch (_: Exception) {
            }
        }
    }

    companion object {
        private const val TAG = "Spefi"
    }
}
`},{path:`android/.../CellularBinder.kt`,platform:`android`,body:`package dev.spefi.tether

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import java.net.DatagramSocket
import java.net.Socket

/**
 * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)
 * cannot steal the 5G path. The Mac's packets never enter a VPN on this phone;
 * they leave through ordinary sockets on the mobile network.
 */
class CellularBinder(
    context: Context,
    private val onChanged: (Boolean) -> Unit,
) {
    private val cm = context.getSystemService(ConnectivityManager::class.java)
    @Volatile var network: Network? = null
        private set

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            this@CellularBinder.network = network
            cm.bindProcessToNetwork(network)
            onChanged(true)
        }

        override fun onLost(network: Network) {
            if (this@CellularBinder.network == network) {
                this@CellularBinder.network = null
                cm.bindProcessToNetwork(null)
                onChanged(false)
            }
        }
    }

    fun start() {
        val request = NetworkRequest.Builder()
            .addTransportType(NetworkCapabilities.TRANSPORT_CELLULAR)
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        cm.requestNetwork(request, callback)
    }

    fun stop() {
        try {
            cm.unregisterNetworkCallback(callback)
        } catch (_: Exception) {
        }
        cm.bindProcessToNetwork(null)
        network = null
    }

    fun bind(socket: Socket) {
        network?.bindSocket(socket)
    }

    fun bind(socket: DatagramSocket) {
        network?.bindSocket(socket)
    }
}
`},{path:`android/.../TetherService.kt`,platform:`android`,body:`package dev.spefi.tether

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.os.Binder
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.PowerManager
import android.util.Log
import java.io.FileInputStream
import java.io.FileOutputStream

class TetherService : Service() {
    data class Snapshot(
        val running: Boolean = false,
        val macConnected: Boolean = false,
        val cellular: Boolean = false,
        val flows: Int = 0,
        val sentPct: Int = 0,
        val sentMbps: Double = 0.0,
        val detail: String = "Stopped",
    )

    inner class LocalBinder : Binder() {
        fun snapshot(): Snapshot = this@TetherService.snapshot
        fun isRunning(): Boolean = started
    }

    @Volatile private var snapshot = Snapshot()
    @Volatile private var started = false
    @Volatile private var activeSession: RelayServer? = null

    private var relay: RelayServer? = null
    private var cellular: CellularBinder? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var accessoryPfd: ParcelFileDescriptor? = null
    private var accessoryThread: Thread? = null
    private var detachRegistered = false
    private val gate = Any()
    private val usbGate = Any()
    private val main = Handler(Looper.getMainLooper())

    private var lastCellRx: Long = 0
    private var lastUsbTx: Long = 0
    private var lastMeterNs: Long = 0

    private val accessoryWatchdog = object : Runnable {
        override fun run() {
            if (!started) return
            val idle = synchronized(usbGate) {
                accessoryPfd == null && accessoryThread?.isAlive != true
            }
            if (idle) claimAttached()
            main.postDelayed(this, 1500)
        }
    }

    private val metricsTicker = object : Runnable {
        override fun run() {
            if (!started) return
            val now = System.nanoTime()
            val session = activeSession ?: relay
            val connected = snapshot.macConnected
            if (connected && session != null) {
                val (cellRx, usbTx) = session.metrics()
                val elapsedSec = if (lastMeterNs > 0) (now - lastMeterNs) / 1_000_000_000.0 else 5.0
                val deltaCell = (cellRx - lastCellRx).coerceAtLeast(0L)
                val deltaUsb = (usbTx - lastUsbTx).coerceAtLeast(0L)
                val mbps = if (elapsedSec > 0.1) (deltaUsb * 8.0) / (elapsedSec * 1_000_000.0) else 0.0
                val pct = if (deltaCell > 0L) {
                    ((deltaUsb * 100.0) / deltaCell).toInt().coerceIn(0, 100)
                } else {
                    100
                }
                lastCellRx = cellRx
                lastUsbTx = usbTx
                lastMeterNs = now
                publish(notify = false) { it.copy(sentPct = pct, sentMbps = mbps) }
            } else {
                lastCellRx = 0
                lastUsbTx = 0
                lastMeterNs = now
                if (snapshot.sentPct != 0 || snapshot.sentMbps != 0.0) {
                    publish(notify = false) { it.copy(sentPct = 0, sentMbps = 0.0) }
                }
            }
            main.postDelayed(this, 5000)
        }
    }

    private val detachReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != UsbManager.ACTION_USB_ACCESSORY_DETACHED) return
            closeAccessory()
            publish {
                it.copy(
                    macConnected = false,
                    flows = 0,
                    sentPct = 0,
                    sentMbps = 0.0,
                    detail = "Cable unplugged. Plug it back in. The relay stays awake.",
                )
            }
        }
    }

    override fun onBind(intent: Intent?): IBinder = LocalBinder()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            shutdown()
            stopSelf()
            return START_NOT_STICKY
        }
        ensureCore()
        if (intent?.getBooleanExtra(EXTRA_ADB, false) == true) startAdbRelay()
        val accessory = accessoryExtra(intent)
        if (accessory != null) openAccessory(accessory) else claimAttached()
        return START_STICKY
    }

    override fun onDestroy() {
        shutdown()
        super.onDestroy()
    }

    private fun ensureCore() {
        if (started) return
        started = true
        promoteToForeground("Starting cellular relay")
        val pm = getSystemService(PowerManager::class.java)
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "spefi:tether").apply {
            setReferenceCounted(false)
            acquire()
        }
        val filter = IntentFilter(UsbManager.ACTION_USB_ACCESSORY_DETACHED)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(detachReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(detachReceiver, filter)
        }
        detachRegistered = true
        val binder = CellularBinder(this) { up ->
            publish { it.copy(cellular = up) }
        }
        cellular = binder
        binder.start()
        lastCellRx = 0
        lastUsbTx = 0
        lastMeterNs = System.nanoTime()
        main.removeCallbacks(accessoryWatchdog)
        main.postDelayed(accessoryWatchdog, 1500)
        main.removeCallbacks(metricsTicker)
        main.postDelayed(metricsTicker, 5000)
        Log.i(
            TAG,
            "AOA \${AoaIdentity.MANUFACTURER} \${AoaIdentity.MODEL} \${AoaIdentity.DESCRIPTION} \${AoaIdentity.VERSION} \${AoaIdentity.URI} \${AoaIdentity.SERIAL}",
        )
        publish { _ ->
            Snapshot(
                running = true,
                macConnected = false,
                cellular = binder.network != null,
                flows = 0,
                sentPct = 0,
                sentMbps = 0.0,
                detail = "Waiting for the USB accessory",
            )
        }
    }

    private fun startAdbRelay() {
        if (relay != null) return
        val binder = cellular ?: return
        val server = RelayServer(
            cellular = binder,
            onMac = { connected ->
                publish {
                    it.copy(
                        macConnected = connected,
                        flows = if (connected) it.flows else 0,
                        sentPct = if (connected) 100 else 0,
                        sentMbps = if (connected) it.sentMbps else 0.0,
                    )
                }
            },
            onFlows = { n -> publish { it.copy(flows = n) } },
        )
        relay = server
        server.start()
        publish { it.copy(detail = "ADB fallback listening on 127.0.0.1:\${Protocol.PORT}") }
    }

    private fun claimAttached() {
        val usb = getSystemService(UsbManager::class.java) ?: return
        val list = usb.accessoryList ?: return
        for (accessory in list) {
            if (usb.hasPermission(accessory)) openAccessory(accessory)
        }
    }

    private fun openAccessory(accessory: UsbAccessory) {
        val binder = cellular ?: return
        synchronized(usbGate) {
            if (accessoryThread?.isAlive == true) return
            val usb = getSystemService(UsbManager::class.java)
            if (!usb.hasPermission(accessory)) {
                publish { it.copy(detail = "Accept the USB accessory prompt, then tap start again.") }
                return
            }
            val pfd = usb.openAccessory(accessory)
            if (pfd == null) {
                publish { it.copy(detail = "Could not open the USB accessory.") }
                return
            }
            accessoryPfd = pfd
            val thread = Thread({
                val session = RelayServer(
                    cellular = binder,
                    onMac = { connected ->
                        if (connected) {
                            lastCellRx = 0
                            lastUsbTx = 0
                            lastMeterNs = System.nanoTime()
                        }
                        publish {
                            it.copy(
                                macConnected = connected,
                                flows = if (connected) it.flows else 0,
                                sentPct = if (connected) 100 else 0,
                                sentMbps = if (connected) it.sentMbps else 0.0,
                            )
                        }
                    },
                    onFlows = { n -> publish { it.copy(flows = n) } },
                    onBroken = { closeAccessory() },
                )
                activeSession = session
                try {
                    val input = FileInputStream(pfd.fileDescriptor)
                    val output = FileOutputStream(pfd.fileDescriptor)
                    val reader = AccessoryReader(input)
                    publish { it.copy(detail = "USB accessory open") }
                    session.serveConnection({ reader.readFrame() }, output)
                } catch (e: Exception) {
                    Log.i(TAG, "accessory ended: \${e.message}")
                } finally {
                    if (activeSession === session) activeSession = null
                    closeAccessory()
                    synchronized(usbGate) {
                        if (accessoryThread === Thread.currentThread()) {
                            accessoryThread = null
                        }
                    }
                    publish {
                        it.copy(
                            macConnected = false,
                            flows = 0,
                            sentPct = 0,
                            sentMbps = 0.0,
                            detail = "",
                        )
                    }
                }
            }, "spefi-aoa")
            accessoryThread = thread
            thread.start()
        }
    }

    private fun closeAccessory() {
        val pfd: ParcelFileDescriptor?
        synchronized(usbGate) {
            pfd = accessoryPfd
            accessoryPfd = null
        }
        try {
            pfd?.close()
        } catch (_: Exception) {
        }
    }

    private fun shutdown() {
        if (!started && relay == null && accessoryThread == null) return
        started = false
        main.removeCallbacks(accessoryWatchdog)
        main.removeCallbacks(metricsTicker)
        activeSession = null
        closeAccessory()
        accessoryThread?.join(1500)
        accessoryThread = null
        relay?.stop()
        relay = null
        cellular?.stop()
        cellular = null
        if (detachRegistered) {
            try {
                unregisterReceiver(detachReceiver)
            } catch (_: Exception) {
            }
            detachRegistered = false
        }
        wakeLock?.let { if (it.isHeld) it.release() }
        wakeLock = null
        snapshot = Snapshot()
        stopForeground(STOP_FOREGROUND_REMOVE)
    }

    private fun detailLine(mac: Boolean, cell: Boolean, flows: Int): String {
        val cellText = if (cell) "cellular pinned" else "waiting for cellular"
        val macText = if (mac) "Mac connected" else "waiting for Mac"
        return "$macText · $cellText · $flows flows"
    }

    private fun publish(notify: Boolean = true, transform: (Snapshot) -> Snapshot) {
        val next: Snapshot
        val changedDetail: Boolean
        synchronized(gate) {
            val prevDetail = snapshot.detail
            val base = transform(snapshot)
            next = base.copy(
                running = started,
                detail = if (base.detail == snapshot.detail || base.detail.isEmpty()) {
                    detailLine(base.macConnected, base.cellular, base.flows)
                } else {
                    base.detail
                },
            )
            changedDetail = next.detail != prevDetail
            snapshot = next
        }
        if (notify && changedDetail) {
            main.post {
                if (started) promoteToForeground(next.detail)
            }
        }
    }

    private fun promoteToForeground(text: String) {
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(
                NotificationChannel(CHANNEL, "USB tether", NotificationManager.IMPORTANCE_LOW),
            )
        }
        val stop = PendingIntent.getService(
            this,
            1,
            Intent(this, TetherService::class.java).setAction(ACTION_STOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val open = PendingIntent.getActivity(
            this,
            2,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val notification: Notification = Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_upload)
            .setContentTitle("Spefi USB tether")
            .setContentText(text)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(open)
            .addAction(0, "Stop", stop)
            .build()
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    companion object {
        const val ACTION_STOP = "dev.spefi.tether.STOP"
        const val EXTRA_ADB = "dev.spefi.tether.ADB"
        private const val CHANNEL = "spefi"
        private const val NOTIF_ID = 7
        private const val TAG = "Spefi"

        fun accessoryExtra(intent: Intent?): UsbAccessory? {
            if (intent == null) return null
            return if (Build.VERSION.SDK_INT >= 33) {
                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY, UsbAccessory::class.java)
            } else {
                @Suppress("DEPRECATION")
                intent.getParcelableExtra(UsbManager.EXTRA_ACCESSORY)
            }
        }
    }
}
`},{path:`android/.../MainActivity.kt`,platform:`android`,body:`package dev.spefi.tether

import android.Manifest
import android.animation.ValueAnimator
import android.app.ActivityManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.graphics.Color
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.animation.AccelerateDecelerateInterpolator
import android.view.animation.DecelerateInterpolator
import android.widget.CheckBox
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.google.android.material.button.MaterialButton
import com.google.android.material.materialswitch.MaterialSwitch
import java.util.Locale

class MainActivity : AppCompatActivity() {
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            boundBinder = binder as? TetherService.LocalBinder
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            boundBinder = null
            render()
        }
    }

    private var boundBinder: TetherService.LocalBinder? = null
    private var permissionRegistered = false
    private var updatingBgSwitch = false
    private var appliedFace = Face.NONE
    private var breath: ValueAnimator? = null
    private val tinters = HashMap<View, ValueAnimator>()

    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != ACTION_USB_PERMISSION) return
            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
            val accessory = TetherService.accessoryExtra(intent) ?: return
            if (granted) startTether(accessory)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.root)) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        val debugToggle = findViewById<TextView>(R.id.debug_toggle)
        val debugPanel = findViewById<View>(R.id.debug_panel)
        debugToggle.setOnClickListener {
            val opening = debugPanel.visibility != View.VISIBLE
            debugPanel.visibility = if (opening) View.VISIBLE else View.GONE
            debugToggle.text = getString(if (opening) R.string.debug_hide else R.string.debug)
        }
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
        findViewById<MaterialButton>(R.id.toggle).setOnClickListener { toggle() }

        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)
        bgSwitch.thumbTintList = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(Color.parseColor("#F3F0E8"), Color.parseColor("#8B93A3")),
        )
        bgSwitch.trackTintList = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(Color.parseColor("#1E4A36"), Color.parseColor("#1A1F28")),
        )
        bgSwitch.trackDecorationTintList = ColorStateList.valueOf(Color.TRANSPARENT)
        bgSwitch.setOnCheckedChangeListener { _, wantAllowed ->
            if (updatingBgSwitch) return@setOnCheckedChangeListener
            val realAllowed = isBackgroundAllowed()
            updatingBgSwitch = true
            bgSwitch.isChecked = realAllowed
            updatingBgSwitch = false
            openBackgroundSettings(wantAllowed)
        }
        findViewById<View>(R.id.bg_card).setOnClickListener {
            openBackgroundSettings(!isBackgroundAllowed())
        }
        syncBackgroundSwitch()
        handleUsb(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleUsb(intent)
    }

    override fun onResume() {
        super.onResume()
        syncBackgroundSwitch()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) syncBackgroundSwitch()
    }

    override fun onStart() {
        super.onStart()
        val filter = IntentFilter(ACTION_USB_PERMISSION)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(permissionReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(permissionReceiver, filter)
        }
        permissionRegistered = true
        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)
        handler.post(tick)
    }

    override fun onStop() {
        handler.removeCallbacks(tick)
        breath?.cancel()
        breath = null
        tinters.values.forEach { it.cancel() }
        tinters.clear()
        appliedFace = Face.NONE
        if (permissionRegistered) {
            try {
                unregisterReceiver(permissionReceiver)
            } catch (_: Exception) {
            }
            permissionRegistered = false
        }
        try {
            unbindService(connection)
        } catch (_: Exception) {
        }
        super.onStop()
    }

    private fun handleUsb(intent: Intent?) {
        val accessory = TetherService.accessoryExtra(intent) ?: return
        startTether(accessory)
    }

    private fun toggle() {
        findViewById<View>(R.id.toggle).performHapticFeedback(
            if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CONTEXT_CLICK,
        )
        val running = boundBinder?.isRunning() == true
        if (running) {
            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
            return
        }
        val usb = getSystemService(UsbManager::class.java)
        val accessory = usb.accessoryList?.firstOrNull()
        if (accessory != null && !usb.hasPermission(accessory)) {
            val flags = PendingIntentFlags()
            val pending = android.app.PendingIntent.getBroadcast(
                this,
                3,
                Intent(ACTION_USB_PERMISSION).setPackage(packageName),
                flags,
            )
            usb.requestPermission(accessory, pending)
            return
        }
        startTether(accessory)
    }

    private fun startTether(accessory: UsbAccessory?) {
        val adb = findViewById<CheckBox>(R.id.adb_fallback).isChecked
        val intent = Intent(this, TetherService::class.java)
            .putExtra(TetherService.EXTRA_ADB, adb)
        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
    }

    private fun PendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= 31) {
            android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            android.app.PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    private fun isOplusDevice(): Boolean {
        val brand = "\${Build.MANUFACTURER} \${Build.BRAND}".lowercase(Locale.US)
        return brand.contains("oppo") || brand.contains("oneplus") || brand.contains("realme")
    }

    private fun backgroundState(): Pair<Boolean, Boolean> {
        val pm = getSystemService(PowerManager::class.java)
        val am = getSystemService(ActivityManager::class.java)
        val ignoringDoze = pm.isIgnoringBatteryOptimizations(packageName)
        val restricted = if (Build.VERSION.SDK_INT >= 28) am.isBackgroundRestricted else false
        return ignoringDoze to restricted
    }

    private fun isBackgroundAllowed(): Boolean {
        val (ignoringDoze, restricted) = backgroundState()
        return ignoringDoze && !restricted
    }

    private fun syncBackgroundSwitch() {
        val (ignoringDoze, restricted) = backgroundState()
        val allowed = ignoringDoze && !restricted
        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)
        val bgSub = findViewById<TextView>(R.id.bg_subtitle)
        val bgDot = findViewById<View>(R.id.bg_dot)
        if (bgSwitch.isChecked != allowed) {
            updatingBgSwitch = true
            bgSwitch.isChecked = allowed
            updatingBgSwitch = false
        }
        bgDot.backgroundTintList = ColorStateList.valueOf(if (allowed) EMERALD else COPPER)
        bgSub.text = when {
            allowed -> "On · unrestricted in Android battery settings"
            restricted -> "Off · tap to enable Battery usage → Allow background activity"
            isOplusDevice() -> "Off · tap to open Battery usage → Allow background activity"
            else -> "Off · tap to allow unrestricted background running"
        }
    }

    private fun openBackgroundSettings(wantAllowed: Boolean) {
        val (ignoringDoze, restricted) = backgroundState()
        val openAppInfo: (String) -> Unit = { hint ->
            Toast.makeText(this, hint, Toast.LENGTH_LONG).show()
            val intent = Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:$packageName"),
            )
            try {
                startActivity(intent)
            } catch (_: Exception) {
                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
            }
        }

        if (!wantAllowed) {
            openAppInfo("Open Battery usage to turn off Allow background activity")
            return
        }

        if (restricted || isOplusDevice()) {
            openAppInfo("Tap Battery usage → enable Allow background activity")
            return
        }

        if (!ignoringDoze) {
            val intent = Intent(
                Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                Uri.parse("package:$packageName"),
            )
            try {
                startActivity(intent)
            } catch (_: Exception) {
                openAppInfo("Open Battery usage → select Unrestricted")
            }
        } else {
            openAppInfo("Open Battery usage to verify Unrestricted is selected")
        }
    }

    private fun render() {
        syncBackgroundSwitch()
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val adb = findViewById<CheckBox>(R.id.adb_fallback)
        val adbHint = findViewById<TextView>(R.id.adb_hint)
        val face = faceOf(snap, adb.isChecked)
        val status = findViewById<TextView>(R.id.status)
        val detail = findViewById<TextView>(R.id.detail)
        val toggle = findViewById<MaterialButton>(R.id.toggle)
        val pipe = findViewById<TextView>(R.id.pipe_value)
        val cell = findViewById<TextView>(R.id.cell_value)
        val transfer = findViewById<TextView>(R.id.transfer_value)
        val wake = findViewById<TextView>(R.id.wake_badge)
        val mbps = findViewById<TextView>(R.id.meter_mbps)
        val pct = findViewById<TextView>(R.id.meter_pct)
        val meter = findViewById<DeliveryMeterView>(R.id.meter_view)
        val kicker = findViewById<TextView>(R.id.bay_kicker)
        val caption = findViewById<TextView>(R.id.bay_caption)
        val engineer = findViewById<TextView>(R.id.engineer_detail)

        val label = faceLabel(face)
        status.text = label
        kicker.text = label
        caption.text = faceCaption(face)
        detail.text = faceDetail(face, snap)
        engineer.text = snap.detail.ifBlank { "—" }

        cell.text = if (snap.cellular) "Pinned" else "Searching"
        cell.setTextColor(when {
            snap.cellular && snap.macConnected -> EMERALD
            snap.cellular -> COPPER
            else -> SLATE
        })
        pipe.text = when {
            snap.macConnected && adb.isChecked -> "Debug"
            snap.macConnected -> "Live"
            else -> "Waiting"
        }
        pipe.setTextColor(when {
            snap.macConnected && adb.isChecked -> SKY
            snap.macConnected -> EMERALD
            else -> SLATE
        })
        transfer.text = snap.flows.toString()
        transfer.setTextColor(if (snap.flows > 0) IVORY else SLATE)
        wake.text = if (snap.running) "Active" else "Off"
        wake.setTextColor(if (snap.running) EMERALD else SLATE)

        val meterColor = when {
            !snap.macConnected -> RAIL_IDLE
            snap.sentPct >= 90 -> EMERALD
            snap.sentPct >= 60 -> WARN
            else -> DROP
        }
        mbps.text = if (snap.macConnected) String.format(Locale.US, "%.1f", snap.sentMbps) else "—"
        pct.text = if (snap.macConnected) "\${snap.sentPct}%" else "—"
        pct.setTextColor(if (snap.macConnected) meterColor else SLATE)
        meter.setReading(if (snap.macConnected) snap.sentPct else 0, meterColor)

        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)
        if (face != appliedFace) {
            appliedFace = face
            val accent = faceAccent(face)
            val standby = face == Face.STANDBY
            tint(findViewById(R.id.bay_rail), accent)
            tint(findViewById(R.id.status_led), accent)
            tint(findViewById(R.id.bay_led), accent)
            tint(toggle, if (standby) IVORY else BUTTON_LIVE)
            toggle.setTextColor(if (standby) INK else IVORY)
            toggle.strokeWidth = dp(1)
            toggle.strokeColor = ColorStateList.valueOf(if (standby) Color.parseColor("#D9D2C6") else Color.parseColor("#2A313C"))
            status.setTextColor(if (standby) SLATE else accent)
            kicker.setTextColor(IVORY)
        }
        setBreathing(snap.running)

        adb.isEnabled = !snap.running
        adb.alpha = if (snap.running) 0.4f else 1.0f
        adbHint.visibility = if (snap.running) View.VISIBLE else View.GONE
    }

    private fun faceOf(snap: TetherService.Snapshot, adb: Boolean): Face {
        if (!snap.running) return Face.STANDBY
        if (snap.macConnected && adb) return Face.DEBUG
        if (snap.macConnected && snap.sentPct < 60) return Face.WEAK
        if (snap.macConnected) return Face.LINKED
        if (snap.cellular) return Face.READY
        return Face.SEARCHING
    }

    private fun faceLabel(face: Face): String = when (face) {
        Face.SEARCHING -> "Searching"
        Face.READY -> "5G ready"
        Face.LINKED -> "Linked"
        Face.WEAK -> "Weak link"
        Face.DEBUG -> "Debug"
        else -> "Standby"
    }

    private fun faceCaption(face: Face): String = when (face) {
        Face.SEARCHING -> "Tether is on. Still looking for the mobile network."
        Face.READY -> "5G is pinned. Waiting for your Mac."
        Face.LINKED -> "Your Mac is online through this phone."
        Face.WEAK -> "The Mac is connected, but delivery is low."
        Face.DEBUG -> "Debug cable. USB debugging is on."
        else -> "One cable. Wi-Fi on the Mac can stay off."
    }

    private fun faceDetail(face: Face, snap: TetherService.Snapshot): String = when (face) {
        Face.SEARCHING -> "The relay is awake and waiting for a cellular network."
        Face.READY -> "Leave the cable in. Connect from the Mac when you are ready."
        Face.LINKED -> if (snap.sentMbps < 0.05) {
            "No traffic in this 5-second window."
        } else {
            "Traffic from this phone is reaching the Mac."
        }
        Face.WEAK -> "Some of this phone's upload is not arriving at the Mac."
        Face.DEBUG -> "This path needs USB debugging. The normal cable does not."
        else -> "Start, plug in the cable, then allow the USB prompt."
    }

    private fun faceAccent(face: Face): Int = when (face) {
        Face.SEARCHING, Face.READY -> COPPER
        Face.LINKED -> EMERALD
        Face.WEAK -> DROP
        Face.DEBUG -> SKY
        else -> RAIL_IDLE
    }

    private fun setBreathing(on: Boolean) {
        val leds = listOf(findViewById<View>(R.id.status_led), findViewById<View>(R.id.bay_led))
        if (on) {
            if (breath?.isRunning == true) return
            breath = ValueAnimator.ofFloat(0.4f, 1f).apply {
                duration = 1300
                repeatMode = ValueAnimator.REVERSE
                repeatCount = ValueAnimator.INFINITE
                interpolator = AccelerateDecelerateInterpolator()
                addUpdateListener { animator ->
                    val alpha = animator.animatedValue as Float
                    leds.forEach { it.alpha = alpha }
                }
                start()
            }
        } else if (breath != null) {
            breath?.cancel()
            breath = null
            leds.forEach { it.alpha = 1f }
        }
    }

    private fun tint(view: View, to: Int) {
        val current = (view.getTag(R.id.tint_anim) as? Int) ?: view.backgroundTintList?.defaultColor
        if (current == to && view.backgroundTintList?.defaultColor == to) return
        tinters.remove(view)?.cancel()
        if (current == null || current == to) {
            view.backgroundTintList = ColorStateList.valueOf(to)
            view.setTag(R.id.tint_anim, to)
            return
        }
        val anim = ValueAnimator.ofArgb(current, to).apply {
            duration = 280
            interpolator = DecelerateInterpolator()
            addUpdateListener {
                val color = it.animatedValue as Int
                view.setTag(R.id.tint_anim, color)
                view.backgroundTintList = ColorStateList.valueOf(color)
            }
            start()
        }
        tinters[view] = anim
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private enum class Face { NONE, STANDBY, SEARCHING, READY, LINKED, WEAK, DEBUG }

    companion object {
        private const val ACTION_USB_PERMISSION = "dev.spefi.tether.USB_PERMISSION"
        private val IVORY = Color.parseColor("#F3F0E8")
        private val INK = Color.parseColor("#14120E")
        private val SLATE = Color.parseColor("#A8B0BC")
        private val COPPER = Color.parseColor("#C9843A")
        private val EMERALD = Color.parseColor("#2FBF7A")
        private val SKY = Color.parseColor("#6BA7C9")
        private val DROP = Color.parseColor("#D4534A")
        private val WARN = Color.parseColor("#E0A15A")
        private val RAIL_IDLE = Color.parseColor("#3A414C")
        private val BUTTON_LIVE = Color.parseColor("#171C24")
    }
}
`},{path:`android/.../activity_main.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/canvas"
    android:clipToPadding="false"
    android:fillViewport="true"
    android:overScrollMode="ifContentScrolls">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:paddingStart="20dp"
        android:paddingTop="12dp"
        android:paddingEnd="20dp"
        android:paddingBottom="28dp">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <FrameLayout
                android:layout_width="46dp"
                android:layout_height="46dp"
                android:background="@drawable/emblem_bg">

                <ImageView
                    android:layout_width="34dp"
                    android:layout_height="34dp"
                    android:layout_gravity="center"
                    android:contentDescription="@string/app_name"
                    android:src="@drawable/ic_mark" />
            </FrameLayout>

            <TextView
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="12dp"
                android:layout_weight="1"
                android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                android:letterSpacing="-0.03"
                android:text="@string/app_name"
                android:textColor="@color/ivory"
                android:textSize="22sp" />

            <LinearLayout
                android:layout_width="wrap_content"
                android:layout_height="32dp"
                android:background="@drawable/status_pill"
                android:gravity="center_vertical"
                android:orientation="horizontal"
                android:paddingStart="10dp"
                android:paddingEnd="12dp">

                <View
                    android:id="@+id/status_led"
                    android:layout_width="7dp"
                    android:layout_height="7dp"
                    android:background="@drawable/led_dot" />

                <TextView
                    android:id="@+id/status"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="7dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="STANDBY"
                    android:textAllCaps="true"
                    android:textColor="@color/slate"
                    android:textSize="11sp" />
            </LinearLayout>
        </LinearLayout>

        <TextView
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:lineSpacingExtra="2dp"
            android:text="@string/subtitle"
                android:fontFamily="sans-serif-medium"
            android:textColor="@color/slate"
            android:textSize="15sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="22dp"
            android:background="@drawable/panel_bg"
            android:orientation="vertical"
            android:paddingStart="14dp"
            android:paddingTop="12dp"
            android:paddingEnd="14dp"
            android:paddingBottom="14dp">

            <View
                android:id="@+id/bay_rail"
                android:layout_width="match_parent"
                android:layout_height="3dp"
                android:background="@drawable/rail_bar" />

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="16dp"
                android:gravity="center_vertical"
                android:orientation="horizontal">

                <View
                    android:id="@+id/bay_led"
                    android:layout_width="8dp"
                    android:layout_height="8dp"
                    android:background="@drawable/led_dot" />

                <TextView
                    android:id="@+id/bay_kicker"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginStart="8dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.14"
                    android:text="STANDBY"
                    android:textAllCaps="true"
                    android:textColor="@color/ivory"
                    android:textSize="13sp" />
            </LinearLayout>

            <com.google.android.material.button.MaterialButton
                android:id="@+id/toggle"
                android:layout_width="match_parent"
                android:layout_height="64dp"
                android:layout_marginTop="14dp"
                android:backgroundTint="@color/ivory"
                android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:letterSpacing="0.01"
                android:stateListAnimator="@null"
                android:text="@string/start"
                android:textAllCaps="false"
                android:textColor="@color/ink"
                android:textSize="17sp"
                app:cornerRadius="14dp"
                app:elevation="0dp"
                app:rippleColor="#1A14120E" />

            <TextView
                android:id="@+id/bay_caption"
                android:fontFamily="sans-serif-medium"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:lineSpacingExtra="2dp"
                android:text="One cable. Wi-Fi on the Mac can stay off."
                android:textColor="@color/slate"
                android:textSize="13sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:background="@drawable/panel_bg"
            android:orientation="vertical"
            android:paddingStart="16dp"
            android:paddingTop="16dp"
            android:paddingEnd="16dp"
            android:paddingBottom="16dp">

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:gravity="center_vertical"
                android:orientation="horizontal">

                <TextView
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.14"
                    android:text="Sent to Mac"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="11sp" />

                <TextView
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="5 seconds"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="11sp" />
            </LinearLayout>

            <LinearLayout
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:baselineAligned="false"
                android:gravity="bottom"
                android:orientation="horizontal">

                <LinearLayout
                    android:layout_width="0dp"
                    android:layout_height="wrap_content"
                    android:layout_weight="1"
                    android:orientation="vertical">

                    <TextView
                        android:id="@+id/meter_mbps"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                        android:fontFeatureSettings="tnum"
                        android:includeFontPadding="false"
                        android:letterSpacing="-0.04"
                        android:text="—"
                        android:textColor="@color/ivory"
                        android:textSize="44sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                        android:letterSpacing="0.16"
                        android:text="Mbps"
                        android:textAllCaps="true"
                        android:textColor="@color/dim"
                        android:textSize="11sp" />
                </LinearLayout>

                <TextView
                    android:id="@+id/meter_pct"
                    android:layout_width="wrap_content"
                    android:layout_height="36dp"
                    android:layout_marginBottom="6dp"
                    android:background="@drawable/pct_pill"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:fontFeatureSettings="tnum"
                    android:gravity="center"
                    android:minWidth="72dp"
                    android:paddingStart="12dp"
                    android:paddingEnd="12dp"
                    android:text="—"
                    android:textColor="@color/slate"
                    android:textSize="15sp" />
            </LinearLayout>

            <dev.spefi.tether.DeliveryMeterView
                android:id="@+id/meter_view"
                android:layout_width="match_parent"
                android:layout_height="12dp"
                android:layout_marginTop="14dp" />

            <TextView
                android:id="@+id/detail"
                android:fontFamily="sans-serif-medium"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="12dp"
                android:lineSpacingExtra="2dp"
                android:text="Start, plug in the cable, then allow the USB prompt."
                android:textColor="@color/slate"
                android:textSize="13sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:orientation="horizontal">

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/well_bg"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="5G direct"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="10sp" />

                <TextView
                    android:id="@+id/cell_value"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:text="Searching"
                    android:textColor="@color/ivory"
                    android:textSize="16sp" />
            </LinearLayout>

            <Space
                android:layout_width="8dp"
                android:layout_height="1dp" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/well_bg"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="USB-C link"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="10sp" />

                <TextView
                    android:id="@+id/pipe_value"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:text="Waiting"
                    android:textColor="@color/ivory"
                    android:textSize="16sp" />
            </LinearLayout>
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/well_bg"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="Active streams"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="10sp" />

                <TextView
                    android:id="@+id/transfer_value"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:fontFeatureSettings="tnum"
                    android:text="0"
                    android:textColor="@color/ivory"
                    android:textSize="16sp" />
            </LinearLayout>

            <Space
                android:layout_width="8dp"
                android:layout_height="1dp" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@drawable/well_bg"
                android:orientation="vertical"
                android:padding="14dp">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:letterSpacing="0.12"
                    android:text="Keep-awake"
                    android:textAllCaps="true"
                    android:textColor="@color/dim"
                    android:textSize="10sp" />

                <TextView
                    android:id="@+id/wake_badge"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="8dp"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:text="Off"
                    android:textColor="@color/ivory"
                    android:textSize="16sp" />
            </LinearLayout>
        </LinearLayout>

        <LinearLayout
            android:id="@+id/bg_card"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:background="@drawable/panel_bg"
            android:gravity="center_vertical"
            android:minHeight="76dp"
            android:orientation="horizontal"
            android:paddingStart="16dp"
            android:paddingTop="14dp"
            android:paddingEnd="12dp"
            android:paddingBottom="14dp">

            <View
                android:id="@+id/bg_dot"
                android:layout_width="8dp"
                android:layout_height="8dp"
                android:layout_marginEnd="12dp"
                android:background="@drawable/led_dot" />

            <LinearLayout
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="8dp"
                android:layout_weight="1"
                android:orientation="vertical">

                <TextView
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
                    android:text="@string/keep_awake"
                    android:textColor="@color/ivory"
                    android:textSize="15sp" />

                <TextView
                    android:id="@+id/bg_subtitle"
                android:fontFamily="sans-serif-medium"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="3dp"
                    android:lineSpacingExtra="1dp"
                    android:text="Keeps the tether awake when the screen locks"
                    android:textColor="@color/slate"
                    android:textSize="12sp" />
            </LinearLayout>

            <com.google.android.material.materialswitch.MaterialSwitch
                android:id="@+id/bg_switch"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:minWidth="52dp"
                android:minHeight="48dp"
                app:thumbIcon="@null" />
        </LinearLayout>

        <TextView
            android:id="@+id/debug_toggle"
            android:layout_width="wrap_content"
            android:layout_height="44dp"
            android:layout_gravity="center_horizontal"
            android:layout_marginTop="18dp"
            android:background="@drawable/debug_pill"
            android:fontFamily="sans-serif-medium"
                    android:textStyle="bold"
            android:gravity="center"
            android:letterSpacing="0.08"
            android:paddingStart="16dp"
            android:paddingEnd="16dp"
            android:text="@string/debug"
            android:textColor="@color/dim"
            android:textSize="12sp" />

        <LinearLayout
            android:id="@+id/debug_panel"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:background="@drawable/well_bg"
            android:orientation="vertical"
            android:padding="14dp"
            android:visibility="gone">

            <CheckBox
                android:id="@+id/adb_fallback"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:buttonTint="@color/sky"
                android:fontFamily="sans-serif-medium"
                android:minHeight="44dp"
                android:text="@string/adb_fallback"
                android:textColor="@color/slate"
                android:textSize="13sp" />

            <TextView
                android:id="@+id/adb_hint"
                android:fontFamily="sans-serif-medium"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginStart="36dp"
                android:text="@string/adb_hint"
                android:textColor="@color/dim"
                android:textSize="12sp"
                android:visibility="gone" />

            <TextView
                android:id="@+id/engineer_detail"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:fontFamily="monospace"
                android:textColor="@color/dim"
                android:textSize="11sp" />
        </LinearLayout>
    </LinearLayout>
</ScrollView>
`},{path:`android/.../strings.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Spefi</string>
    <string name="start">Start tether</string>
    <string name="stop">Stop tether</string>
    <string name="keep_awake">Allow background running</string>
    <string name="subtitle">Share this phone’s 5G with a Mac over one USB-C cable.</string>
    <string name="adb_fallback">ADB debug fallback (127.0.0.1:8400)</string>
    <string name="debug">Debug</string>
    <string name="debug_hide">Hide debug</string>
    <string name="adb_hint">Stop tether first</string>
</resources>
`},{path:`android/.../themes.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Spefi" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">@color/ivory</item>
        <item name="colorOnPrimary">@color/ink</item>
        <item name="colorSurface">@color/panel</item>
        <item name="colorControlActivated">@color/sky</item>
        <item name="android:colorControlActivated">@color/sky</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowBackground">@color/canvas</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
    </style>
</resources>
`},{path:`android/.../ic_launcher.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:endX="108"
                android:endY="54"
                android:startX="0"
                android:startY="54"
                android:type="linear">
                <item android:color="#FF6A686C" android:offset="0" />
                <item android:color="#FFEEEEEE" android:offset="1" />
            </gradient>
        </aapt:attr>
    </path>
    <path android:fillColor="#EE8F10" android:pathData="M29.93,20.9 C31.61,20.75 33.55,20.97 35.17,21.47 C36.79,21.98 38.24,22.89 39.63,23.93 C41.02,24.98 42.25,26.47 43.52,27.75 C44.8,29.03 46.04,30.33 47.31,31.61 C48.58,32.9 49.89,34.18 51.15,35.45 C52.4,36.72 53.6,37.96 54.83,39.21 C56.05,40.46 57.93,41.66 58.47,42.94 C59.02,44.22 58.77,45.61 58.08,46.91 C57.39,48.21 55.6,49.45 54.33,50.74 C53.06,52.02 51.75,53.32 50.46,54.61 C49.17,55.9 47.87,57.21 46.59,58.48 C45.31,59.75 44.03,60.97 42.76,62.23 C41.49,63.49 40.23,64.76 38.95,66.04 C37.67,67.32 36.37,68.62 35.08,69.91 C33.79,71.2 32.5,72.49 31.21,73.78 C29.92,75.07 28.63,76.36 27.34,77.66 C26.05,78.95 24.75,80.24 23.46,81.53 C22.17,82.82 20.56,84.91 19.59,85.4 C18.62,85.89 17.97,85.56 17.65,84.49 C17.33,83.43 17.65,80.84 17.65,79.02 C17.65,77.19 17.65,75.36 17.65,73.54 C17.65,71.71 17.65,69.89 17.65,68.06 C17.65,66.24 17.65,64.41 17.65,62.58 C17.65,60.76 17.65,58.93 17.65,57.11 C17.65,55.28 17.65,53.46 17.65,51.63 C17.65,49.81 17.65,47.98 17.65,46.15 C17.65,44.33 17.65,42.5 17.65,40.68 C17.65,38.85 17.52,36.97 17.65,35.2 C17.79,33.43 17.91,31.66 18.46,30.06 C19.02,28.46 19.89,26.91 20.98,25.63 C22.08,24.35 23.57,23.15 25.06,22.37 C26.55,21.58 28.24,21.05 29.93,20.9 Z" />
    <path android:fillColor="#3EB4F7" android:pathData="M90.27,26.43 C90.95,26.7 90.34,30.2 90.35,32.1 C90.36,34 90.35,35.93 90.35,37.84 C90.35,39.76 90.35,41.67 90.35,43.59 C90.35,45.5 90.35,47.42 90.35,49.33 C90.35,51.25 90.35,53.16 90.35,55.08 C90.35,56.99 90.35,58.91 90.35,60.82 C90.35,62.74 90.35,64.65 90.35,66.57 C90.35,68.48 90.35,70.4 90.35,72.31 C90.35,74.23 90.84,77.33 90.35,78.06 C89.86,78.79 88.63,77.5 87.42,76.69 C86.22,75.88 84.61,74.23 83.12,73.2 C81.63,72.17 80.08,71.28 78.49,70.51 C76.89,69.73 75.27,69.04 73.55,68.56 C71.84,68.07 70.04,67.75 68.21,67.58 C66.38,67.41 64.41,67.39 62.58,67.54 C60.75,67.69 58.96,68.04 57.23,68.47 C55.49,68.91 53.81,69.47 52.17,70.14 C50.53,70.81 48.95,71.6 47.39,72.48 C45.84,73.35 43.61,75.09 42.85,75.39 C42.1,75.7 42.24,75.14 42.87,74.32 C43.5,73.5 45.39,71.73 46.64,70.47 C47.89,69.2 49.11,68.01 50.37,66.74 C51.63,65.47 52.9,64.14 54.2,62.82 C55.51,61.5 56.86,60.17 58.2,58.83 C59.54,57.48 60.91,56.12 62.26,54.76 C63.62,53.41 64.99,52.05 66.32,50.7 C67.66,49.35 68.96,48 70.3,46.65 C71.64,45.3 73.02,43.94 74.36,42.59 C75.7,41.23 76.99,39.89 78.33,38.53 C79.67,37.18 81.07,35.81 82.39,34.47 C83.71,33.14 84.95,31.86 86.26,30.52 C87.58,29.18 89.59,26.17 90.27,26.43 Z" />
</vector>
`},{path:`android/.../accessory_filter.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- These three strings must match SPEFI_AOA_* in aoa.h and AoaIdentity.kt. -->
    <usb-accessory manufacturer="Spefi" model="Tether" version="1" />
</resources>
`},{path:`android/.../AoaIdentity.kt`,platform:`android`,body:`package dev.spefi.tether

/**
 * AOA identity sent by spefi-tun. accessory_filter.xml must use the same
 * manufacturer, model, and version, or Android will not offer this app.
 */
object AoaIdentity {
    const val MANUFACTURER = "Spefi"
    const val MODEL = "Tether"
    const val DESCRIPTION = "USB tether"
    const val VERSION = "1"
    const val URI = "https://spefi.dev"
    const val SERIAL = "spefi-1"
}
`},{path:`android/.../AccessoryReader.kt`,platform:`android`,body:`package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream

/**
 * Accessory InputStream rule: one read must ask for at least 16 KB.
 * Android drops the rest of a USB packet when the read is shorter than the
 * packet. Frame headers are parsed from this buffer. Never read 4 bytes
 * directly from the accessory stream.
 */
class AccessoryReader(private val input: InputStream) {
    private val chunk = ByteArray(32 * 1024)
    private var buf = ByteArray(64 * 1024)
    private var start = 0
    private var end = 0

    fun readFrame(): Protocol.Frame {
        while (true) {
            val available = end - start
            if (available >= 4) {
                val bodyLen = Protocol.read32(buf, start)
                if (bodyLen < 5 || bodyLen > Protocol.MAX_BODY) {
                    throw IOException("bad frame length $bodyLen")
                }
                val total = 4 + bodyLen
                if (available >= total) {
                    val type = buf[start + 4].toInt() and 0xFF
                    val id = Protocol.read32(buf, start + 5)
                    val payload = if (bodyLen == 5) {
                        ByteArray(0)
                    } else {
                        buf.copyOfRange(start + 9, start + total)
                    }
                    start += total
                    if (start == end) {
                        start = 0
                        end = 0
                    } else if (start >= chunk.size) {
                        compact()
                    }
                    return Protocol.Frame(type, id, payload)
                }
            }
            val n = readChunk()
            if (buf.size - end < n) {
                compact()
                if (buf.size - end < n) buf = buf.copyOf(end + n)
            }
            chunk.copyInto(buf, end, 0, n)
            end += n
        }
    }

    private fun readChunk(): Int {
        while (true) {
            val n = input.read(chunk)
            if (n < 0) throw EOFException()
            if (n > 0) return n
        }
    }

    private fun compact() {
        if (start == 0) return
        buf.copyInto(buf, 0, start, end)
        end -= start
        start = 0
    }
}
`},{path:`android/.../ic_launcher_foreground.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#EE8F10"
        android:pathData="M29.93,20.9 C31.61,20.75 33.55,20.97 35.17,21.47 C36.79,21.98 38.24,22.89 39.63,23.93 C41.02,24.98 42.25,26.47 43.52,27.75 C44.8,29.03 46.04,30.33 47.31,31.61 C48.58,32.9 49.89,34.18 51.15,35.45 C52.4,36.72 53.6,37.96 54.83,39.21 C56.05,40.46 57.93,41.66 58.47,42.94 C59.02,44.22 58.77,45.61 58.08,46.91 C57.39,48.21 55.6,49.45 54.33,50.74 C53.06,52.02 51.75,53.32 50.46,54.61 C49.17,55.9 47.87,57.21 46.59,58.48 C45.31,59.75 44.03,60.97 42.76,62.23 C41.49,63.49 40.23,64.76 38.95,66.04 C37.67,67.32 36.37,68.62 35.08,69.91 C33.79,71.2 32.5,72.49 31.21,73.78 C29.92,75.07 28.63,76.36 27.34,77.66 C26.05,78.95 24.75,80.24 23.46,81.53 C22.17,82.82 20.56,84.91 19.59,85.4 C18.62,85.89 17.97,85.56 17.65,84.49 C17.33,83.43 17.65,80.84 17.65,79.02 C17.65,77.19 17.65,75.36 17.65,73.54 C17.65,71.71 17.65,69.89 17.65,68.06 C17.65,66.24 17.65,64.41 17.65,62.58 C17.65,60.76 17.65,58.93 17.65,57.11 C17.65,55.28 17.65,53.46 17.65,51.63 C17.65,49.81 17.65,47.98 17.65,46.15 C17.65,44.33 17.65,42.5 17.65,40.68 C17.65,38.85 17.52,36.97 17.65,35.2 C17.79,33.43 17.91,31.66 18.46,30.06 C19.02,28.46 19.89,26.91 20.98,25.63 C22.08,24.35 23.57,23.15 25.06,22.37 C26.55,21.58 28.24,21.05 29.93,20.9 Z" />
    <path
        android:fillColor="#3EB4F7"
        android:pathData="M90.27,26.43 C90.95,26.7 90.34,30.2 90.35,32.1 C90.36,34 90.35,35.93 90.35,37.84 C90.35,39.76 90.35,41.67 90.35,43.59 C90.35,45.5 90.35,47.42 90.35,49.33 C90.35,51.25 90.35,53.16 90.35,55.08 C90.35,56.99 90.35,58.91 90.35,60.82 C90.35,62.74 90.35,64.65 90.35,66.57 C90.35,68.48 90.35,70.4 90.35,72.31 C90.35,74.23 90.84,77.33 90.35,78.06 C89.86,78.79 88.63,77.5 87.42,76.69 C86.22,75.88 84.61,74.23 83.12,73.2 C81.63,72.17 80.08,71.28 78.49,70.51 C76.89,69.73 75.27,69.04 73.55,68.56 C71.84,68.07 70.04,67.75 68.21,67.58 C66.38,67.41 64.41,67.39 62.58,67.54 C60.75,67.69 58.96,68.04 57.23,68.47 C55.49,68.91 53.81,69.47 52.17,70.14 C50.53,70.81 48.95,71.6 47.39,72.48 C45.84,73.35 43.61,75.09 42.85,75.39 C42.1,75.7 42.24,75.14 42.87,74.32 C43.5,73.5 45.39,71.73 46.64,70.47 C47.89,69.2 49.11,68.01 50.37,66.74 C51.63,65.47 52.9,64.14 54.2,62.82 C55.51,61.5 56.86,60.17 58.2,58.83 C59.54,57.48 60.91,56.12 62.26,54.76 C63.62,53.41 64.99,52.05 66.32,50.7 C67.66,49.35 68.96,48 70.3,46.65 C71.64,45.3 73.02,43.94 74.36,42.59 C75.7,41.23 76.99,39.89 78.33,38.53 C79.67,37.18 81.07,35.81 82.39,34.47 C83.71,33.14 84.95,31.86 86.26,30.52 C87.58,29.18 89.59,26.17 90.27,26.43 Z" />
</vector>
`},{path:`android/.../ic_launcher_background.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:endX="108"
                android:endY="54"
                android:startX="0"
                android:startY="54"
                android:type="linear">
                <item android:color="#FF6A686C" android:offset="0" />
                <item android:color="#FFEEEEEE" android:offset="1" />
            </gradient>
        </aapt:attr>
    </path>
</vector>
`},{path:`android/.../mipmap/ic_launcher.xml`,platform:`android`,body:`<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`},{path:`macos/build.sh`,platform:`macos`,body:`#!/bin/bash
# Ad-hoc menu bar app for Apple Silicon. No paid developer account.
# spefi-tun links IOKit itself. An unsandboxed ad-hoc binary needs no USB
# entitlement. The Network Extension target is source-only.
set -euo pipefail
cd "$(dirname "$0")"

SDK="$(xcrun --sdk macosx --show-sdk-path)"
TARGET="arm64-apple-macos14.0"
OUT="build"
APP="$OUT/Spefi.app"

rm -rf "$OUT"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

swiftc -O -sdk "$SDK" -target "$TARGET" -parse-as-library \\
  -framework SwiftUI -framework AppKit \\
  Sources/App/*.swift \\
  -o "$APP/Contents/MacOS/Spefi"

clang -O2 -arch arm64 -isysroot "$SDK" -mmacosx-version-min=14.0 \\
  -c Sources/Tun/aoa.c -o "$OUT/aoa.o"

swiftc -O -sdk "$SDK" -target "$TARGET" \\
  -import-objc-header Sources/Tun/aoa.h \\
  -framework IOKit -framework CoreFoundation \\
  Sources/Shared/*.swift Sources/Tun/*.swift \\
  "$OUT/aoa.o" \\
  -o "$APP/Contents/MacOS/spefi-tun"

cp Info.plist "$APP/Contents/Info.plist"

ICONSET="$OUT/AppIcon.iconset"
mkdir -p "$ICONSET"
swiftc -O -sdk "$SDK" -target "$TARGET" \\
  -framework AppKit -framework CoreGraphics \\
  icon/DrawIcon.swift -o "$OUT/draw-icon"
"$OUT/draw-icon" "$ICONSET"
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"
rm -f "$OUT/draw-icon"

chmod +x "$APP/Contents/MacOS/Spefi" "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP/Contents/MacOS/spefi-tun"
codesign --force --sign - "$APP"

echo "Built $APP"
echo "IOKit is linked into spefi-tun. No USB entitlement is required for this ad-hoc, unsandboxed helper."
echo "Right-click Spefi.app → Open the first time (ad-hoc signature)."
echo "The cable icon lives in the menu bar, not the Dock."
echo "Quit Android File Transfer if the phone is already claimed and the accessory handshake fails."
`},{path:`macos/Info.plist`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleExecutable</key>
    <string>Spefi</string>
    <key>CFBundleIconFile</key>
    <string>AppIcon</string>
    <key>CFBundleIdentifier</key>
    <string>dev.spefi.macos</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>Spefi</string>
    <key>CFBundleDisplayName</key>
    <string>Spefi</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>0.1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>14.0</string>
    <key>LSUIElement</key>
    <true/>
    <key>NSHighResolutionCapable</key>
    <true/>
</dict>
</plist>
`},{path:`macos/PacketTunnel.Info.plist`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDisplayName</key>
    <string>Spefi Tunnel</string>
    <key>CFBundleExecutable</key>
    <string>SpefiTunnel</string>
    <key>CFBundleIdentifier</key>
    <string>dev.spefi.macos.tunnel</string>
    <key>CFBundleName</key>
    <string>SpefiTunnel</string>
    <key>CFBundlePackageType</key>
    <string>XPC!</string>
    <key>CFBundleShortVersionString</key>
    <string>0.1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>14.0</string>
    <key>NSExtension</key>
    <dict>
        <key>NSExtensionPointIdentifier</key>
        <string>com.apple.networkextension.packet-tunnel</string>
        <key>NSExtensionPrincipalClass</key>
        <string>PacketTunnelProvider</string>
    </dict>
</dict>
</plist>
`},{path:`macos/Spefi.entitlements`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Not sandboxed. spefi-tun is a separate unsandboxed binary that links
         IOKit. An ad-hoc build needs no USB entitlement: IOKit user clients
         work outside the App Sandbox. packet-tunnel-provider is not granted here. -->
    <key>com.apple.security.app-sandbox</key>
    <false/>
    <key>com.apple.security.network.client</key>
    <true/>
</dict>
</plist>
`},{path:`macos/PacketTunnel.entitlements`,platform:`macos`,body:`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <!-- Requires a paid Apple Developer team and a provisioning profile. -->
    <key>com.apple.developer.networking.networkextension</key>
    <array>
        <string>packet-tunnel-provider</string>
    </array>
    <key>com.apple.security.app-sandbox</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.network.server</key>
    <true/>
</dict>
</plist>
`},{path:`macos/Sources/Shared/Protocol.swift`,platform:`macos`,body:`import Darwin

enum SpefiProto {
    static let version: UInt16 = 1
    static let port: UInt16 = 8400
    static let maxBody = 256 * 1024

    static let hello: UInt8 = 1
    static let helloAck: UInt8 = 2
    static let tcpOpen: UInt8 = 3
    static let tcpOpenOk: UInt8 = 4
    static let tcpOpenFail: UInt8 = 5
    static let tcpData: UInt8 = 6
    static let tcpClose: UInt8 = 7
    static let udpOpen: UInt8 = 8
    static let udpData: UInt8 = 9
    static let udpClose: UInt8 = 10
    static let ping: UInt8 = 11
    static let pong: UInt8 = 12
}

struct Frame {
    var type: UInt8
    var id: UInt32
    var payload: [UInt8]
}

enum LinkError: Error, CustomStringConvertible {
    case message(String)
    var description: String {
        switch self {
        case .message(let text): return text
        }
    }
}

func spefiErrno(_ what: String) -> LinkError {
    LinkError.message("\\(what): \\(String(cString: strerror(errno)))")
}

func encodeFrame(type: UInt8, id: UInt32, payload: [UInt8]) -> [UInt8] {
    var frame = [UInt8](repeating: 0, count: 9 + payload.count)
    put32(UInt32(1 + 4 + payload.count), &frame, 0)
    frame[4] = type
    put32(id, &frame, 5)
    if !payload.isEmpty {
        frame.replaceSubrange(9..<frame.count, with: payload)
    }
    return frame
}

/// Pulls one frame out of an in-memory buffer. Returns nil when the buffer
/// does not yet hold a whole frame and does not consume bytes in that case.
/// USB accessory streams must use this. A 4-byte read on that stream drops
/// the rest of the USB packet.
func takeFrame(from buffer: inout [UInt8]) throws -> Frame? {
    if buffer.count < 4 { return nil }
    let bodyLen = Int(read32(buffer, 0))
    if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
        throw LinkError.message("bad frame length \\(bodyLen)")
    }
    if buffer.count < 4 + bodyLen { return nil }
    let body = Array(buffer[4..<(4 + bodyLen)])
    buffer.removeFirst(4 + bodyLen)
    let payload = bodyLen == 5 ? [UInt8]() : Array(body[5..<bodyLen])
    return Frame(type: body[0], id: read32(body, 1), payload: payload)
}
`},{path:`macos/Sources/Shared/Checksum.swift`,platform:`macos`,body:`import Foundation

func put16(_ value: UInt16, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8(value >> 8)
    buf[offset + 1] = UInt8(value & 0xFF)
}

func put32(_ value: UInt32, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8((value >> 24) & 0xFF)
    buf[offset + 1] = UInt8((value >> 16) & 0xFF)
    buf[offset + 2] = UInt8((value >> 8) & 0xFF)
    buf[offset + 3] = UInt8(value & 0xFF)
}

func read16(_ buf: [UInt8], _ offset: Int) -> UInt16 {
    (UInt16(buf[offset]) << 8) | UInt16(buf[offset + 1])
}

func read32(_ buf: [UInt8], _ offset: Int) -> UInt32 {
    (UInt32(buf[offset]) << 24) | (UInt32(buf[offset + 1]) << 16) |
        (UInt32(buf[offset + 2]) << 8) | UInt32(buf[offset + 3])
}

/// One's complement internet checksum. A result of 0 is valid; TCP callers
/// must substitute 0xFFFF when the computed checksum is 0.
func internetChecksum(_ data: [UInt8]) -> UInt16 {
    var sum: UInt32 = 0
    var i = 0
    while i + 1 < data.count {
        sum &+= (UInt32(data[i]) << 8) | UInt32(data[i + 1])
        i += 2
    }
    if i < data.count { sum &+= UInt32(data[i]) << 8 }
    while sum > 0xFFFF {
        sum = (sum & 0xFFFF) &+ (sum >> 16)
    }
    return ~UInt16(truncatingIfNeeded: sum)
}

func tcpChecksum4(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(12 + tcp.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    buf.append(0)
    buf.append(6)
    let len = UInt16(tcp.count)
    buf.append(UInt8(len >> 8))
    buf.append(UInt8(len & 0xFF))
    buf.append(contentsOf: tcp)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}

func udpChecksum6(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: udp, proto: 17)
}

func tcpChecksum6(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: tcp, proto: 6)
}

private func transportChecksum6(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(40 + segment.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    let len = UInt32(segment.count)
    buf.append(UInt8((len >> 24) & 0xFF))
    buf.append(UInt8((len >> 16) & 0xFF))
    buf.append(UInt8((len >> 8) & 0xFF))
    buf.append(UInt8(len & 0xFF))
    buf.append(0)
    buf.append(0)
    buf.append(0)
    buf.append(proto)
    buf.append(contentsOf: segment)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}
`},{path:`macos/Sources/Shared/FrameLink.swift`,platform:`macos`,body:`import Darwin
import Foundation

protocol RelayLink: AnyObject {
    func hello() throws
    func close()
    func waitReadable(ms: Int32) -> Bool
    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws
    func recv() throws -> Frame
}

/// TCP connection to 127.0.0.1. Only the \`--adb\` debug path uses this.
/// \`adb forward\` bridges it to the phone. Normal connects use AOA bulk pipes.
final class FrameLink: RelayLink {
    let fd: Int32
    private let writeLock = NSLock()
    private var dead = false

    private init(fd: Int32) { self.fd = fd }

    static func connect(port: UInt16) throws -> FrameLink {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { throw spefiErrno("socket") }
        var one: Int32 = 1
        setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))
        var buf: Int32 = 512 * 1024
        setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &buf, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &buf, socklen_t(MemoryLayout<Int32>.size))

        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = port.bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc != 0 {
            let err = errno
            Darwin.close(fd)
            errno = err
            throw spefiErrno("connect 127.0.0.1:\\(port)")
        }
        return FrameLink(fd: fd)
    }

    func hello() throws {
        try send(type: SpefiProto.hello, id: 0, payload: [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ])
        let reply = try recv()
        if reply.type != SpefiProto.helloAck {
            throw LinkError.message("phone did not ack hello (type \\(reply.type))")
        }
    }

    func close() {
        writeLock.lock()
        dead = true
        writeLock.unlock()
        Darwin.close(fd)
    }

    func waitReadable(ms: Int32) -> Bool {
        var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0)
        let rc = poll(&p, 1, ms)
        return rc > 0
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        var frame = [UInt8](repeating: 0, count: 9 + payload.count)
        put32(UInt32(1 + 4 + payload.count), &frame, 0)
        frame[4] = type
        put32(id, &frame, 5)
        if !payload.isEmpty {
            frame.replaceSubrange(9..<frame.count, with: payload)
        }
        try writeFully(frame)
    }

    func recv() throws -> Frame {
        let lenBuf = try readFully(4)
        let bodyLen = Int(read32(lenBuf, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
            throw LinkError.message("bad frame length \\(bodyLen)")
        }
        let body = try readFully(bodyLen)
        let type = body[0]
        let id = read32(body, 1)
        let payload = bodyLen == 5 ? [] : Array(body[5..<bodyLen])
        return Frame(type: type, id: id, payload: payload)
    }

    private func writeFully(_ bytes: [UInt8]) throws {
        writeLock.lock()
        defer { writeLock.unlock() }
        if dead { throw LinkError.message("link closed") }
        try bytes.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    throw spefiErrno("write")
                }
                off += n
            }
        }
    }

    private func readFully(_ count: Int) throws -> [UInt8] {
        var buf = [UInt8](repeating: 0, count: count)
        var off = 0
        while off < count {
            let n = buf.withUnsafeMutableBytes { raw -> Int in
                guard let base = raw.baseAddress else { return -1 }
                return Darwin.read(fd, base.advanced(by: off), count - off)
            }
            if n == 0 { throw LinkError.message("phone closed the relay") }
            if n < 0 {
                if errno == EINTR { continue }
                throw spefiErrno("read")
            }
            off += n
        }
        return buf
    }
}

func endpointPayload(af: UInt8, addr: [UInt8], port: UInt16) -> [UInt8] {
    var payload = [UInt8](repeating: 0, count: 19)
    payload[0] = af
    for i in 0..<min(16, addr.count) { payload[1 + i] = addr[i] }
    put16(port, &payload, 17)
    return payload
}
`},{path:`macos/Sources/Shared/NatEngine.swift`,platform:`macos`,body:`import Foundation

struct FlowKey: Hashable {
    var af: UInt8
    var src: Data
    var srcPort: UInt16
    var dst: Data
    var dstPort: UInt16
}

private struct Effects {
    var frames: [(UInt8, UInt32, [UInt8])] = []
    var packets: [(UInt8, [UInt8])] = []
}

final class Flow {
    let id: UInt32
    let key: FlowKey
    let udp: Bool
    var peerScale: UInt8 = 0
    var clientNext: UInt32 = 0
    var ourIsn: UInt32 = 0
    var sndUna: UInt32 = 0
    var sndNxt: UInt32 = 0
    var peerWindow: UInt32 = 65535
    var sendBuf: [UInt8] = []
    var clientFin = false
    var serverFin = false
    var synAckSent = false
    var opening = false
    var lastActive = Date()
    var stalledSince: Date? = nil

    init(id: UInt32, key: FlowKey, udp: Bool) {
        self.id = id
        self.key = key
        self.udp = udp
    }
}

/// Userspace NAT. Apps on the Mac think they are talking to the real server.
/// Each TCP flow becomes one spliced socket on the phone; UDP datagrams are
/// framed the same way. Window scale 7 keeps the local window near 8 MB so a
/// 300 Mbps 5G path is not capped by a 64 KB window.
final class NatEngine {
    let link: RelayLink
    var onOutgoingPacket: ((UInt8, [UInt8]) -> Void)?
    private(set) var linkDead = false
    private(set) var lastError = ""
    private(set) var lastPong = Date()
    private(set) var sawPong = false

    private var flows: [FlowKey: Flow] = [:]
    private var byId: [UInt32: Flow] = [:]
    private var nextId: UInt32 = 1
    private var ipIdent: UInt16 = 1
    private let lock = NSLock()
    private var stopped = false
    private var lastPing = Date.distantPast
    private var usbRxBytes: UInt64 = 0
    private var phoneTxBytes: UInt64 = 0

    init(link: RelayLink) {
        self.link = link
    }

    var flowCount: Int {
        lock.lock()
        defer { lock.unlock() }
        return flows.count
    }

    func metricsSnapshot() -> (rxBytes: UInt64, phoneTxBytes: UInt64) {
        lock.lock()
        defer { lock.unlock() }
        return (usbRxBytes, phoneTxBytes)
    }

    func requestStop() {
        lock.lock()
        stopped = true
        lock.unlock()
        link.close()
    }

    func ingest(ip: [UInt8]) {
        let effects = mutate { effects in
            self.handleIP(ip, effects: &effects)
        }
        flush(effects)
    }

    /// Blocks until the phone link dies or \`requestStop\` closes it.
    func pumpPhone() {
        while !isStopped() {
            if Date().timeIntervalSince(lastPing) > 2.5 {
                lastPing = Date()
                do {
                    try link.send(type: SpefiProto.ping, id: 0, payload: [])
                } catch {
                    lastError = "ping: \\(error)"
                    break
                }
                sweepFlows()
            }
            if !link.waitReadable(ms: 200) { continue }
            do {
                let frame = try link.recv()
                let effects = mutate { effects in
                    self.handleFrame(frame, effects: &effects)
                }
                flush(effects)
            } catch {
                lastError = "recv: \\(error)"
                break
            }
        }
        linkDead = true
    }

    private func isStopped() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return stopped
    }

    private func buffersTooFull() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        for flow in flows.values where flow.sendBuf.count > 1_000_000 { return true }
        return false
    }

    private func sweepFlows() {
        let effects = mutate { effects in
            let now = Date()
            let snapshot = Array(self.flows.values)
            for flow in snapshot {
                if flow.udp {
                    if now.timeIntervalSince(flow.lastActive) > 45 {
                        effects.frames.append((SpefiProto.udpClose, flow.id, []))
                        self.drop(flow)
                    }
                    continue
                }
                if flow.opening && now.timeIntervalSince(flow.lastActive) > 20 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if let stalled = flow.stalledSince, !flow.sendBuf.isEmpty, now.timeIntervalSince(stalled) > 15 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if now.timeIntervalSince(flow.lastActive) > 600 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))
                    self.drop(flow)
                }
            }
        }
        flush(effects)
    }

    private func mutate(_ body: (inout Effects) -> Void) -> Effects {
        var effects = Effects()
        lock.lock()
        body(&effects)
        lock.unlock()
        return effects
    }

    private func flush(_ effects: Effects) {
        for frame in effects.frames {
            try? link.send(type: frame.0, id: frame.1, payload: frame.2)
        }
        for packet in effects.packets {
            onOutgoingPacket?(packet.0, packet.1)
        }
    }

    private func handleFrame(_ frame: Frame, effects: inout Effects) {
        switch frame.type {
        case SpefiProto.pong:
            lastPong = Date()
            sawPong = true
            if frame.payload.count >= 8 {
                var tx: UInt64 = 0
                for i in 0..<8 {
                    tx = (tx << 8) | UInt64(frame.payload[i])
                }
                phoneTxBytes = tx
            }
        case SpefiProto.tcpOpenOk:
            guard let flow = byId[frame.id], !flow.udp else { return }
            sendSynAck(flow, effects: &effects)
        case SpefiProto.tcpOpenFail:
            guard let flow = byId[frame.id] else { return }
            effects.packets.append((flow.key.af, rstPacket(flow)))
            drop(flow)
        case SpefiProto.tcpData:
            usbRxBytes &+= UInt64(frame.payload.count)
            guard let flow = byId[frame.id], flow.synAckSent else { return }
            flow.lastActive = Date()
            flow.sendBuf.append(contentsOf: frame.payload)
            flushSend(flow, effects: &effects)
            if flow.sendBuf.count > 2_000_000 {
                effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
                effects.packets.append((flow.key.af, rstPacket(flow)))
                drop(flow)
            }
        case SpefiProto.tcpClose:
            guard let flow = byId[frame.id] else { return }
            if !flow.serverFin {
                flow.serverFin = true
                if flow.synAckSent { sendFin(flow, effects: &effects) }
            }
            if flow.clientFin { drop(flow) }
        case SpefiProto.udpData:
            usbRxBytes &+= UInt64(frame.payload.count)
            guard let flow = byId[frame.id], flow.udp else { return }
            flow.lastActive = Date()
            effects.packets.append((flow.key.af, udpPacket(flow, payload: frame.payload)))
        case SpefiProto.udpClose:
            if let flow = byId[frame.id] { drop(flow) }
        default:
            break
        }
    }

    private func handleIP(_ ip: [UInt8], effects: inout Effects) {
        guard let first = ip.first else { return }
        if first >> 4 == 4 {
            handle4(ip, effects: &effects)
        } else if first >> 4 == 6 {
            handle6(ip, effects: &effects)
        }
    }

    private func handle4(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 20 else { return }
        let ihl = Int(ip[0] & 0x0F) * 4
        guard ihl >= 20, ip.count >= ihl else { return }
        let frag = (UInt16(ip[6]) << 8) | UInt16(ip[7])
        if (frag & 0x3FFF) != 0 { return }
        let total = Int(read16(ip, 2))
        let end = min(ip.count, max(total, ihl))
        let src = Array(ip[12..<16])
        let dst = Array(ip[16..<20])
        if dst[0] >= 224 || dst == [255, 255, 255, 255] { return }
        let segment = Array(ip[ihl..<end])
        switch ip[9] {
        case 6:
            handleTcp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        case 17:
            handleUdp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        default:
            break
        }
    }

    private func handle6(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 40 else { return }
        let next = ip[6]
        guard next == 6 || next == 17 else { return }
        let payloadLen = Int(read16(ip, 4))
        let end = min(ip.count, 40 + payloadLen)
        guard end >= 40 else { return }
        let src = Array(ip[8..<24])
        let dst = Array(ip[24..<40])
        if dst[0] == 0xFF { return }
        let segment = Array(ip[40..<end])
        if next == 6 {
            handleTcp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        } else {
            handleUdp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        }
    }

    private func handleTcp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 20 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let seq = read32(segment, 4)
        let ack = read32(segment, 8)
        let dataOff = Int(segment[12] >> 4) * 4
        guard dataOff >= 20, segment.count >= dataOff else { return }
        let flags = segment[13]
        let window = read16(segment, 14)
        let payload = Array(segment[dataOff...])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)

        if flags & 0x02 != 0 && flags & 0x10 == 0 {
            if let existing = flows[key] {
                if existing.opening { return }
                effects.frames.append((SpefiProto.tcpClose, existing.id, [1]))
                drop(existing)
            }
            let flow = Flow(id: nextId, key: key, udp: false)
            nextId &+= 1
            flow.opening = true
            flow.clientNext = seq &+ 1
            flow.ourIsn = UInt32.random(in: 1...UInt32.max - 2)
            flow.peerScale = parseScale(segment, dataOff: dataOff)
            flow.peerWindow = UInt32(window) << UInt32(flow.peerScale)
            if flow.peerWindow == 0 { flow.peerWindow = 65535 }
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.tcpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))
            return
        }

        guard let flow = flows[key] else { return }
        flow.lastActive = Date()
        if flags & 0x04 != 0 {
            effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
            drop(flow)
            return
        }
        if flags & 0x10 != 0, flow.synAckSent {
            let advance = Int32(bitPattern: ack &- flow.sndUna)
            let within = Int32(bitPattern: ack &- flow.sndNxt) <= 0
            if advance > 0 && within { flow.sndUna = ack; flow.stalledSince = nil }
            let scaled = UInt32(window) << UInt32(flow.peerScale)
            flow.peerWindow = scaled == 0 ? 0 : scaled
            flushSend(flow, effects: &effects)
        }
        if !flow.synAckSent { return }
        if !payload.isEmpty {
            if seq == flow.clientNext {
                effects.frames.append((SpefiProto.tcpData, flow.id, payload))
                flow.clientNext &+= UInt32(payload.count)
                sendAck(flow, effects: &effects)
            } else if Int32(bitPattern: seq &- flow.clientNext) < 0 {
                sendAck(flow, effects: &effects)
            }
        }
        if flags & 0x01 != 0 {
            let finSeq = seq &+ UInt32(payload.count)
            if finSeq == flow.clientNext && !flow.clientFin {
                flow.clientFin = true
                flow.clientNext &+= 1
                effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))
                sendFin(flow, effects: &effects)
                if flow.serverFin { drop(flow) }
            }
        }
    }

    private func handleUdp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 8 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let length = Int(read16(segment, 4))
        let end = min(segment.count, max(length, 8))
        guard end >= 8 else { return }
        let payload = Array(segment[8..<end])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)
        let flow: Flow
        if let existing = flows[key] {
            flow = existing
        } else {
            flow = Flow(id: nextId, key: key, udp: true)
            nextId &+= 1
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.udpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))
        }
        flow.lastActive = Date()
        effects.frames.append((SpefiProto.udpData, flow.id, payload))
    }

    private func sendSynAck(_ flow: Flow, effects: inout Effects) {
        if flow.synAckSent { return }
        flow.synAckSent = true
        flow.opening = false
        flow.sndUna = flow.ourIsn
        flow.sndNxt = flow.ourIsn &+ 1
        let options = synOptions()
        let packet = tcpPacket(
            flow: flow,
            seq: flow.ourIsn,
            ack: flow.clientNext,
            flags: 0x12,
            payload: [],
            options: options
        )
        effects.packets.append((flow.key.af, packet))
    }

    private func sendAck(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x10, payload: [], options: [])
        effects.packets.append((flow.key.af, packet))
    }

    private func sendFin(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x11, payload: [], options: [])
        flow.sndNxt &+= 1
        effects.packets.append((flow.key.af, packet))
    }

    private func flushSend(_ flow: Flow, effects: inout Effects) {
        guard flow.synAckSent else { return }
        while !flow.sendBuf.isEmpty {
            let room = Int32(bitPattern: (flow.sndUna &+ flow.peerWindow) &- flow.sndNxt)
            if room <= 0 { break }
            let n = min(flow.sendBuf.count, Int(room), 1240)
            let chunk = Array(flow.sendBuf.prefix(n))
            flow.sendBuf.removeFirst(n)
            let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x18, payload: chunk, options: [])
            flow.sndNxt &+= UInt32(n)
            effects.packets.append((flow.key.af, packet))
        }
        if flow.sendBuf.isEmpty {
            flow.stalledSince = nil
        } else if flow.stalledSince == nil {
            flow.stalledSince = Date()
        }
    }

    private func drop(_ flow: Flow) {
        flows.removeValue(forKey: flow.key)
        byId.removeValue(forKey: flow.id)
    }

    private func rstPacket(_ flow: Flow) -> [UInt8] {
        tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x14, payload: [], options: [])
    }

    private func synOptions() -> [UInt8] {
        let mss: UInt16 = 1240
        return [
            2, 4, UInt8(mss >> 8), UInt8(mss & 0xFF),
            1,
            3, 3, 7,
            1, 1,
            4, 2,
        ]
    }

    private func parseScale(_ tcp: [UInt8], dataOff: Int) -> UInt8 {
        var i = 20
        while i < dataOff && i < tcp.count {
            let kind = tcp[i]
            if kind == 0 { break }
            if kind == 1 { i += 1; continue }
            if i + 1 >= tcp.count { break }
            let len = Int(tcp[i + 1])
            if len < 2 || i + len > dataOff { break }
            if kind == 3 && len == 3 && i + 2 < tcp.count {
                return tcp[i + 2]
            }
            i += len
        }
        return 0
    }

    private func tcpPacket(flow: Flow, seq: UInt32, ack: UInt32, flags: UInt8, payload: [UInt8], options: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        let srcPort = flow.key.dstPort
        let dstPort = flow.key.srcPort
        if flow.key.af == 6 {
            return build6(proto: 6, src: src, dst: dst, segment: tcpSegment(
                srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,
                checksum: { tcp in tcpChecksum6(src: src, dst: dst, tcp: tcp) }
            ))
        }
        return build4(proto: 6, src: src, dst: dst, segment: tcpSegment(
            srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, payload: payload, options: options,
            checksum: { tcp in tcpChecksum4(src: src, dst: dst, tcp: tcp) }
        ))
    }

    private func udpPacket(_ flow: Flow, payload: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        var udp = [UInt8](repeating: 0, count: 8 + payload.count)
        put16(flow.key.dstPort, &udp, 0)
        put16(flow.key.srcPort, &udp, 2)
        put16(UInt16(udp.count), &udp, 4)
        udp.replaceSubrange(8..<udp.count, with: payload)
        if flow.key.af == 6 {
            let c = udpChecksum6(src: src, dst: dst, udp: udp)
            put16(c, &udp, 6)
            return build6(proto: 17, src: src, dst: dst, segment: udp)
        }
        return build4(proto: 17, src: src, dst: dst, segment: udp)
    }

    private func tcpSegment(
        srcPort: UInt16, dstPort: UInt16, seq: UInt32, ack: UInt32, flags: UInt8,
        payload: [UInt8], options: [UInt8], checksum: ([UInt8]) -> UInt16
    ) -> [UInt8] {
        let headerLen = 20 + options.count
        var tcp = [UInt8](repeating: 0, count: headerLen + payload.count)
        put16(srcPort, &tcp, 0)
        put16(dstPort, &tcp, 2)
        put32(seq, &tcp, 4)
        put32(ack, &tcp, 8)
        tcp[12] = UInt8(headerLen / 4) << 4
        tcp[13] = flags
        put16(65535, &tcp, 14)
        if !options.isEmpty { tcp.replaceSubrange(20..<20 + options.count, with: options) }
        if !payload.isEmpty { tcp.replaceSubrange(headerLen..<tcp.count, with: payload) }
        let c = checksum(tcp)
        put16(c, &tcp, 16)
        return tcp
    }

    private func build4(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 20 + segment.count)
        ip[0] = 0x45
        put16(UInt16(ip.count), &ip, 2)
        put16(ipIdent, &ip, 4)
        ipIdent &+= 1
        put16(0x4000, &ip, 6)
        ip[8] = 64
        ip[9] = proto
        ip.replaceSubrange(12..<16, with: src.prefix(4))
        ip.replaceSubrange(16..<20, with: dst.prefix(4))
        let c = internetChecksum(Array(ip[0..<20]))
        put16(c, &ip, 10)
        ip.replaceSubrange(20..<ip.count, with: segment)
        return ip
    }

    private func build6(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 40 + segment.count)
        ip[0] = 0x60
        put16(UInt16(segment.count), &ip, 4)
        ip[6] = proto
        ip[7] = 64
        let src16 = pad16(src)
        let dst16 = pad16(dst)
        ip.replaceSubrange(8..<24, with: src16)
        ip.replaceSubrange(24..<40, with: dst16)
        ip.replaceSubrange(40..<ip.count, with: segment)
        return ip
    }

    private func pad16(_ addr: [UInt8]) -> [UInt8] {
        if addr.count >= 16 { return Array(addr.prefix(16)) }
        return addr + [UInt8](repeating: 0, count: 16 - addr.count)
    }
}
`},{path:`macos/Sources/Tun/Utun.swift`,platform:`macos`,body:`import Darwin
import Foundation

struct Utun {
    let fd: Int32
    let name: String

    static func open() throws -> Utun {
        let fd = socket(PF_SYSTEM, SOCK_DGRAM, SYSPROTO_CONTROL)
        if fd < 0 { throw spefiErrno("socket") }

        // ctl_info is u32 id + 96-byte name. CTLIOCGINFO = _IOWR('N', 3, ctl_info).
        var info = [UInt8](repeating: 0, count: 100)
        let cName = Array("com.apple.net.utun_control".utf8)
        for (i, byte) in cName.enumerated() { info[4 + i] = byte }
        let ioctlRc = info.withUnsafeMutableBytes { raw -> Int32 in
            guard let p = raw.baseAddress else { return -1 }
            return ioctl(fd, CUnsignedLong(0xC0644E03), p)
        }
        if ioctlRc != 0 {
            close(fd)
            throw spefiErrno("CTLIOCGINFO")
        }
        let ctlId = info.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 0, as: UInt32.self) }

        var addr = sockaddr_ctl()
        addr.sc_len = UInt8(MemoryLayout<sockaddr_ctl>.size)
        addr.sc_family = UInt8(AF_SYSTEM)
        addr.ss_sysaddr = UInt16(AF_SYS_CONTROL)
        addr.sc_id = ctlId
        addr.sc_unit = 0
        let connectRc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                connect(fd, sap, socklen_t(MemoryLayout<sockaddr_ctl>.size))
            }
        }
        if connectRc != 0 {
            let err = errno
            close(fd)
            errno = err
            throw spefiErrno("connect utun")
        }

        var ifname = [CChar](repeating: 0, count: Int(IFNAMSIZ))
        var iflen = socklen_t(ifname.count)
        if getsockopt(fd, SYSPROTO_CONTROL, 2, &ifname, &iflen) != 0 {
            close(fd)
            throw spefiErrno("UTUN_OPT_IFNAME")
        }
        var sockBuf: Int32 = 2 * 1024 * 1024
        if setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {
            sockBuf = 512 * 1024
            setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))
        }
        sockBuf = 2 * 1024 * 1024
        if setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {
            sockBuf = 512 * 1024
            setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))
        }
        var tv = timeval(tv_sec: 0, tv_usec: 400_000)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        return Utun(fd: fd, name: String(cString: ifname))
    }

    /// Darwin prefixes utun packets with a 4-byte address family in network order.
    func readPacket() -> (af: UInt8, ip: [UInt8])? {
        var buf = [UInt8](repeating: 0, count: 65536)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let p = raw.baseAddress else { return -1 }
            return Darwin.read(fd, p, raw.count)
        }
        if n < 0 {
            if errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR { return nil }
            return nil
        }
        if n <= 4 { return nil }
        let ip = Array(buf[4..<n])
        let af: UInt8 = (ip[0] >> 4) == 6 ? 6 : 4
        return (af, ip)
    }

    func writePacket(ip: [UInt8]) throws {
        guard let first = ip.first else { return }
        var frame = [UInt8](repeating: 0, count: 4 + ip.count)
        frame[3] = (first >> 4) == 6 ? 30 : 2
        frame.replaceSubrange(4..<frame.count, with: ip)
        try frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            var retries = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    if (errno == ENOBUFS || errno == EAGAIN || errno == EWOULDBLOCK) && retries < 25 {
                        retries += 1
                        usleep(1000)
                        continue
                    }
                    throw spefiErrno("utun write")
                }
                retries = 0
                off += n
            }
        }
    }

    func closeFd() { close(fd) }
}
`},{path:`macos/Sources/Tun/Routes.swift`,platform:`macos`,body:`import Foundation

@discardableResult
func runTool(_ path: String, _ args: [String]) -> (Int32, String) {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: path)
    process.arguments = args
    let pipe = Pipe()
    process.standardOutput = pipe
    process.standardError = pipe
    do {
        try process.run()
    } catch {
        return (-1, "\\(error)")
    }
    process.waitUntilExit()
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
}

/// Owns the utun addresses, the two /1 default routes, and a global DNS
/// override. None of this touches the Wi-Fi service, so it still works when
/// Wi-Fi is powered off.
final class RouteKeeper {
    let ifname: String
    private var installed: [([String])] = []
    private var replacedDNS = false
    private var hadDNS = false

    init(ifname: String) { self.ifname = ifname }

    func install() throws {
        let ifconfig = "/sbin/ifconfig"
        let v4 = runTool(ifconfig, [ifname, "inet", "10.66.66.1", "10.66.66.1", "netmask", "255.255.255.255", "up"])
        if v4.0 != 0 {
            let alt = runTool(ifconfig, [ifname, "inet", "10.66.66.1/32", "10.66.66.1", "up"])
            if alt.0 != 0 { throw LinkError.message("ifconfig failed: \\(v4.1) \\(alt.1)") }
        }
        _ = runTool(ifconfig, [ifname, "mtu", "1280"])
        _ = runTool(ifconfig, [ifname, "inet6", "fd66:66::1", "prefixlen", "128"])

        try addRoute(["-net", "0.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        try addRoute(["-net", "128.0.0.0", "-netmask", "128.0.0.0", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "::", "-prefixlen", "1", "-interface", ifname])
        _ = addRouteOptional(["-inet6", "-net", "8000::", "-prefixlen", "1", "-interface", ifname])
        saveAndSetDNS()
    }

    func restore() {
        for args in installed.reversed() {
            _ = runTool("/sbin/route", ["-n", "delete"] + args)
        }
        installed.removeAll()
        restoreDNS()
    }

    private func addRoute(_ args: [String]) throws {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 != 0 { throw LinkError.message("route \\(args.joined(separator: " ")): \\(result.1)") }
        installed.append(args)
    }

    private func addRouteOptional(_ args: [String]) -> Bool {
        let result = runTool("/sbin/route", ["-n", "add"] + args)
        if result.0 == 0 { installed.append(args) }
        return result.0 == 0
    }

    private func saveAndSetDNS() {
        let script = "d.init\\nd.add ServerAddresses * 1.1.1.1 8.8.8.8\\nset State:/Network/Service/Spefi/DNS\\nd.init\\nd.add Addresses * 10.66.66.1\\nd.add DestAddresses * 10.66.66.1\\nd.add InterfaceName \\(ifname)\\nd.add Router 10.66.66.1\\nd.add OverridePrimary # 1\\nset State:/Network/Service/Spefi/IPv4\\nquit\\n"
        _ = shellScutil(script)
        replacedDNS = true
    }

    private func restoreDNS() {
        guard replacedDNS else { return }
        _ = shellScutil("remove State:/Network/Service/Spefi/DNS\\nremove State:/Network/Service/Spefi/IPv4\\nquit\\n")
        replacedDNS = false
    }

    private func shellScutil(_ script: String) -> String {
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/sbin/scutil")
        let input = Pipe()
        let output = Pipe()
        process.standardInput = input
        process.standardOutput = output
        process.standardError = output
        do { try process.run() } catch { return "\\(error)" }
        input.fileHandleForWriting.write(Data(script.utf8))
        input.fileHandleForWriting.closeFile()
        process.waitUntilExit()
        let data = output.fileHandleForReading.readDataToEndOfFile()
        return String(data: data, encoding: .utf8) ?? ""
    }
}
`},{path:`macos/Sources/Tun/aoa.h`,platform:`macos`,body:`#pragma once
#include <stdint.h>

/* These six strings are the AOA identity. accessory_filter.xml and
   AoaIdentity.kt must use the same manufacturer, model, and version. */
#define SPEFI_AOA_MANUFACTURER "Spefi"
#define SPEFI_AOA_MODEL "Tether"
#define SPEFI_AOA_DESCRIPTION "USB tether"
#define SPEFI_AOA_VERSION "1"
#define SPEFI_AOA_URI ""
#define SPEFI_AOA_SERIAL "spefi-1"

typedef struct SpefiAoa SpefiAoa;

/* 0 on success. On failure *out is NULL and err is a short message. */
int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len);
void spefi_aoa_close(SpefiAoa *dev);
void spefi_aoa_reset(void);
/* >0 bytes, 0 on timeout, <0 on unplug or I/O error. */
int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms);
int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms);
`},{path:`macos/Sources/Tun/aoa.c`,platform:`macos`,body:`#include "aoa.h"

#include <CoreFoundation/CoreFoundation.h>
#include <IOKit/IOCFPlugIn.h>
#include <IOKit/IOKitLib.h>
#include <IOKit/usb/IOUSBLib.h>
#include <IOKit/usb/USB.h>

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <pthread.h>

#define GOOGLE_VID 0x18D1
#define APPLE_VID 0x05AC

struct SpefiAoa {
    IOUSBDeviceInterface500 **dev;
    IOUSBInterfaceInterface500 **intf;
    UInt8 in_pipe;
    UInt8 out_pipe;
    pthread_mutex_t mu;
    int refs;
    int closed;
};

/* refs starts at 1 for the owner. In-flight read/write take another ref so
   close can AbortPipe without freeing the interface under IOKit. */

static void set_err(char *err, int err_len, const char *msg) {
    if (err == NULL || err_len <= 0) return;
    snprintf(err, (size_t)err_len, "%s", msg);
}

static int vid_pid(io_service_t service, int *vid, int *pid) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBVendorID), kCFAllocatorDefault, 0);
    CFTypeRef p = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBProductID), kCFAllocatorDefault, 0);
    int ok = 0;
    if (v && p && CFGetTypeID(v) == CFNumberGetTypeID() && CFGetTypeID(p) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, vid);
        CFNumberGetValue((CFNumberRef)p, kCFNumberSInt32Type, pid);
        ok = 1;
    }
    if (v) CFRelease(v);
    if (p) CFRelease(p);
    return ok;
}

static int is_accessory_pid(int pid) {
    return pid >= 0x2D00 && pid <= 0x2D05;
}

static int is_hub(io_service_t service) {
    CFTypeRef v = IORegistryEntryCreateCFProperty(service, CFSTR(kUSBDeviceClass), kCFAllocatorDefault, 0);
    int cls = -1;
    if (v && CFGetTypeID(v) == CFNumberGetTypeID()) {
        CFNumberGetValue((CFNumberRef)v, kCFNumberSInt32Type, &cls);
    }
    if (v) CFRelease(v);
    return cls == kUSBHubClass;
}

static IOUSBDeviceInterface500 **open_device(io_service_t service, int seize) {
    IOCFPlugInInterface **plugin = NULL;
    SInt32 score = 0;
    IOUSBDeviceInterface500 **dev = NULL;
    if (IOCreatePlugInInterfaceForService(service, kIOUSBDeviceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) != kIOReturnSuccess || plugin == NULL) {
        return NULL;
    }
    (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBDeviceInterfaceID500), (LPVOID *)&dev);
    (*plugin)->Release(plugin);
    if (dev == NULL) return NULL;
    IOReturn kr = seize ? (*dev)->USBDeviceOpenSeize(dev) : (*dev)->USBDeviceOpen(dev);
    if (kr != kIOReturnSuccess) {
        (*dev)->Release(dev);
        return NULL;
    }
    return dev;
}

static void close_device(IOUSBDeviceInterface500 **dev) {
    if (dev == NULL) return;
    (*dev)->USBDeviceClose(dev);
    (*dev)->Release(dev);
}

static IOReturn control(IOUSBDeviceInterface500 **dev, UInt8 request_type, UInt8 request, UInt16 index, void *data, UInt16 length) {
    IOUSBDevRequestTO req;
    memset(&req, 0, sizeof(req));
    req.bmRequestType = request_type;
    req.bRequest = request;
    req.wValue = 0;
    req.wIndex = index;
    req.wLength = length;
    req.pData = data;
    req.noDataTimeout = 300;
    req.completionTimeout = 800;
    return (*dev)->DeviceRequestTO(dev, &req);
}

static int get_protocol(IOUSBDeviceInterface500 **dev, UInt16 *version) {
    UInt16 value = 0;
    IOReturn kr = control(
        dev,
        USBmakebmRequestType(kUSBIn, kUSBVendor, kUSBDevice),
        51,
        0,
        &value,
        sizeof(value));
    if (kr != kIOReturnSuccess) return 0;
    *version = value;
    return value >= 1;
}

static int send_identity(IOUSBDeviceInterface500 **dev) {
    const char *strings[6] = {
        SPEFI_AOA_MANUFACTURER,
        SPEFI_AOA_MODEL,
        SPEFI_AOA_DESCRIPTION,
        SPEFI_AOA_VERSION,
        SPEFI_AOA_URI,
        SPEFI_AOA_SERIAL,
    };
    UInt8 out_type = USBmakebmRequestType(kUSBOut, kUSBVendor, kUSBDevice);
    for (UInt16 i = 0; i < 6; i++) {
        if (strings[i][0] == '\\0') continue;
        /* AOA wants the trailing NUL inside wLength. */
        UInt16 len = (UInt16)(strlen(strings[i]) + 1);
        if (control(dev, out_type, 52, i, (void *)strings[i], len) != kIOReturnSuccess) return 0;
    }
    if (control(dev, out_type, 53, 0, NULL, 0) != kIOReturnSuccess) return 0;
    return 1;
}

/* Returns 1 if a phone was switched. The device handle is closed before return
   so the kernel can drop the old enumeration. */
static int switch_one(io_service_t service) {
    int vid = 0, pid = 0;
    if (!vid_pid(service, &vid, &pid)) return 0;
    if (vid == APPLE_VID || vid == 0) return 0;
    if (is_hub(service)) return 0;
    if (is_accessory_pid(pid) && vid == GOOGLE_VID) return 0;
    /* Open first so a keyboard is not seized. Seize only if a driver already
       holds the phone (Android File Transfer is the usual one). */
    IOUSBDeviceInterface500 **dev = open_device(service, 0);
    if (dev == NULL) dev = open_device(service, 1);
    if (dev == NULL) return 0;
    UInt16 version = 0;
    int switched = 0;
    if (get_protocol(dev, &version) && version >= 1 && send_identity(dev)) switched = 1;
    close_device(dev);
    return switched;
}

static IOUSBInterfaceInterface500 **claim_interface0(IOUSBDeviceInterface500 **dev, UInt8 *in_pipe, UInt8 *out_pipe) {
    UInt8 config = 0;
    (*dev)->GetConfiguration(dev, &config);
    if (config != 1) (*dev)->SetConfiguration(dev, 1);

    IOUSBFindInterfaceRequest find;
    find.bInterfaceClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceSubClass = kIOUSBFindInterfaceDontCare;
    find.bInterfaceProtocol = kIOUSBFindInterfaceDontCare;
    find.bAlternateSetting = kIOUSBFindInterfaceDontCare;
    io_iterator_t iter = 0;
    if ((*dev)->CreateInterfaceIterator(dev, &find, &iter) != kIOReturnSuccess) return NULL;

    IOUSBInterfaceInterface500 **found = NULL;
    io_service_t svc;
    while ((svc = IOIteratorNext(iter))) {
        IOCFPlugInInterface **plugin = NULL;
        SInt32 score = 0;
        IOUSBInterfaceInterface500 **intf = NULL;
        if (IOCreatePlugInInterfaceForService(svc, kIOUSBInterfaceUserClientTypeID, kIOCFPlugInInterfaceID, &plugin, &score) == kIOReturnSuccess && plugin != NULL) {
            (*plugin)->QueryInterface(plugin, CFUUIDGetUUIDBytes(kIOUSBInterfaceInterfaceID500), (LPVOID *)&intf);
            (*plugin)->Release(plugin);
        }
        IOObjectRelease(svc);
        if (intf == NULL) continue;
        UInt8 number = 0xFF;
        (*intf)->GetInterfaceNumber(intf, &number);
        if (number != 0) {
            (*intf)->Release(intf);
            continue;
        }
        IOReturn kr = (*intf)->USBInterfaceOpen(intf);
        if (kr != kIOReturnSuccess) kr = (*intf)->USBInterfaceOpenSeize(intf);
        if (kr != kIOReturnSuccess) {
            (*intf)->Release(intf);
            continue;
        }
        UInt8 pipes = 0;
        (*intf)->GetNumEndpoints(intf, &pipes);
        UInt8 in_ref = 0, out_ref = 0;
        for (UInt8 pipe = 1; pipe <= pipes; pipe++) {
            UInt8 direction = 0, ep = 0, transfer = 0, interval = 0;
            UInt16 packet = 0;
            if ((*intf)->GetPipeProperties(intf, pipe, &direction, &ep, &transfer, &packet, &interval) != kIOReturnSuccess) continue;
            if (transfer != kUSBBulk) continue;
            if (direction == kUSBIn) in_ref = pipe;
            else if (direction == kUSBOut) out_ref = pipe;
        }
        if (in_ref == 0 || out_ref == 0) {
            (*intf)->USBInterfaceClose(intf);
            (*intf)->Release(intf);
            continue;
        }
        *in_pipe = in_ref;
        *out_pipe = out_ref;
        found = intf;
        break;
    }
    IOObjectRelease(iter);
    return found;
}

static IOUSBDeviceInterface500 **find_accessory_device(void) {
    CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
    io_iterator_t iter = 0;
    if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) return NULL;
    io_service_t svc;
    IOUSBDeviceInterface500 **dev = NULL;
    while ((svc = IOIteratorNext(iter))) {
        int vid = 0, pid = 0;
        if (vid_pid(svc, &vid, &pid) && vid == GOOGLE_VID && is_accessory_pid(pid)) {
            dev = open_device(svc, 1);
            if (dev == NULL) dev = open_device(svc, 0);
        }
        IOObjectRelease(svc);
        if (dev != NULL) break;
    }
    IOObjectRelease(iter);
    return dev;
}

void spefi_aoa_reset(void) {
    IOUSBDeviceInterface500 **dev = find_accessory_device();
    if (dev != NULL) {
        (*dev)->USBDeviceReEnumerate(dev, 0);
        close_device(dev);
        usleep(1200000);
    }
}

int spefi_aoa_connect(SpefiAoa **out, char *err, int err_len) {
    *out = NULL;
    IOUSBDeviceInterface500 **dev = find_accessory_device();
    if (dev == NULL) {
        CFMutableDictionaryRef matching = IOServiceMatching(kIOUSBDeviceClassName);
        io_iterator_t iter = 0;
        if (IOServiceGetMatchingServices(kIOMainPortDefault, matching, &iter) != kIOReturnSuccess) {
            set_err(err, err_len, "USB scan failed");
            return 1;
        }
        int switched = 0;
        io_service_t svc;
        while ((svc = IOIteratorNext(iter))) {
            if (!switched && switch_one(svc)) switched = 1;
            IOObjectRelease(svc);
        }
        IOObjectRelease(iter);
        if (!switched) {
            set_err(err, err_len, "No Android phone answered the AOA handshake. Unlock it and accept the USB accessory prompt.");
            return 1;
        }
        for (int i = 0; i < 40 && dev == NULL; i++) {
            usleep(200000);
            dev = find_accessory_device();
        }
        if (dev == NULL) {
            set_err(err, err_len, "Phone switched to accessory mode but did not reappear as 18d1:2d00.");
            return 1;
        }
    }

    UInt8 in_pipe = 0, out_pipe = 0;
    IOUSBInterfaceInterface500 **intf = claim_interface0(dev, &in_pipe, &out_pipe);
    if (intf == NULL) {
        close_device(dev);
        set_err(err, err_len, "Accessory interface 0 has no bulk in/out pair.");
        return 1;
    }
    SpefiAoa *aoa = calloc(1, sizeof(*aoa));
    if (aoa == NULL) {
        (*intf)->USBInterfaceClose(intf);
        (*intf)->Release(intf);
        close_device(dev);
        set_err(err, err_len, "out of memory");
        return 1;
    }
    aoa->dev = dev;
    aoa->intf = intf;
    aoa->in_pipe = in_pipe;
    aoa->out_pipe = out_pipe;
    pthread_mutex_init(&aoa->mu, NULL);
    aoa->refs = 1;
    aoa->closed = 0;
    *out = aoa;
    return 0;
}

static void release_aoa(SpefiAoa *dev) {
    pthread_mutex_lock(&dev->mu);
    dev->refs--;
    int done = dev->refs == 0;
    pthread_mutex_unlock(&dev->mu);
    if (!done) return;
    if (dev->intf != NULL) {
        (*dev->intf)->USBInterfaceClose(dev->intf);
        (*dev->intf)->Release(dev->intf);
        dev->intf = NULL;
    }
    close_device(dev->dev);
    dev->dev = NULL;
    pthread_mutex_destroy(&dev->mu);
    free(dev);
}

void spefi_aoa_close(SpefiAoa *dev) {
    if (dev == NULL) return;
    pthread_mutex_lock(&dev->mu);
    if (!dev->closed) {
        dev->closed = 1;
        if (dev->intf != NULL) {
            (*dev->intf)->AbortPipe(dev->intf, dev->in_pipe);
            (*dev->intf)->AbortPipe(dev->intf, dev->out_pipe);
        }
    }
    pthread_mutex_unlock(&dev->mu);
    release_aoa(dev);
}

int spefi_aoa_read(SpefiAoa *dev, void *buf, int cap, int timeout_ms) {
    if (dev == NULL || cap <= 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->in_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    UInt32 size = (UInt32)cap;
    IOReturn kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);
    if (kr == kIOUSBPipeStalled) {
        (*intf)->ClearPipeStallBothEnds(intf, pipe);
        size = (UInt32)cap;
        kr = (*intf)->ReadPipeTO(intf, pipe, buf, &size, (UInt32)timeout_ms, (UInt32)timeout_ms);
    }
    release_aoa(dev);
    if (kr == kIOReturnSuccess) return (int)size;
    if (kr == kIOReturnTimeout || kr == kIOUSBTransactionTimeout) return 0;
    return -1;
}

int spefi_aoa_write(SpefiAoa *dev, const void *buf, int len, int timeout_ms) {
    if (dev == NULL || len < 0) return -1;
    pthread_mutex_lock(&dev->mu);
    if (dev->closed || dev->intf == NULL) {
        pthread_mutex_unlock(&dev->mu);
        return -1;
    }
    IOUSBInterfaceInterface500 **intf = dev->intf;
    UInt8 pipe = dev->out_pipe;
    dev->refs++;
    pthread_mutex_unlock(&dev->mu);

    const UInt8 *bytes = (const UInt8 *)buf;
    IOReturn kr = (*intf)->WritePipeTO(
        intf,
        pipe,
        (void *)bytes,
        (UInt32)len,
        (UInt32)timeout_ms,
        (UInt32)timeout_ms);
    if (kr == kIOUSBPipeStalled) {
        (*intf)->ClearPipeStallBothEnds(intf, pipe);
        kr = (*intf)->WritePipeTO(
            intf,
            pipe,
            (void *)bytes,
            (UInt32)len,
            (UInt32)timeout_ms,
            (UInt32)timeout_ms);
    }
    release_aoa(dev);
    if (kr != kIOReturnSuccess) return -1;
    return len;
}
`},{path:`macos/Sources/Tun/AoaLink.swift`,platform:`macos`,body:`import Foundation

/// Framed NAT stream over AOA bulk endpoints.
/// Every USB read is 32 KB. Frame headers are parsed from \`inbox\`.
/// A short read is the Android accessory bug: the rest of that USB packet is dropped.
final class AoaLink: RelayLink {
    private var dev: OpaquePointer?
    private var inbox = [UInt8]()
    private var dead = false
    private let writeLock = NSLock()

    private init(dev: OpaquePointer) { self.dev = dev }

    static func connect() throws -> AoaLink {
        var raw: OpaquePointer?
        var err = [CChar](repeating: 0, count: 512)
        let rc: Int32 = err.withUnsafeMutableBufferPointer { buf in
            spefi_aoa_connect(&raw, buf.baseAddress, Int32(buf.count))
        }
        guard rc == 0, let raw else {
            let text = String(cString: err)
            throw LinkError.message(text.isEmpty ? "AOA connect failed" : text)
        }
        return AoaLink(dev: raw)
    }

    func hello() throws {
        let payload: [UInt8] = [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ]
        try send(type: SpefiProto.hello, id: 0, payload: payload)
        var lastHello = Date()
        let deadline = Date().addingTimeInterval(12)
        while Date() < deadline {
            if Date().timeIntervalSince(lastHello) >= 2.0 {
                try send(type: SpefiProto.hello, id: 0, payload: payload)
                lastHello = Date()
            }
            do {
                if let reply = try pull(timeoutMs: 400) {
                    if reply.type == SpefiProto.helloAck {
                        return
                    }
                    continue
                }
            } catch {
                if dead { throw error }
                inbox.removeAll(keepingCapacity: true)
                try send(type: SpefiProto.hello, id: 0, payload: payload)
                lastHello = Date()
            }
        }
        throw LinkError.message("phone did not ack hello. Accept the USB accessory prompt on the phone.")
    }

    func close() {
        writeLock.lock()
        dead = true
        let current = dev
        dev = nil
        writeLock.unlock()
        if let current {
            spefi_aoa_close(current)
        }
    }

    /// True when \`recv()\` can return without another USB read, or when the
    /// cable is already dead so \`recv()\` can throw. Does not consume a frame.
    func waitReadable(ms: Int32) -> Bool {
        if dead || frameReady() { return true }
        if !readChunk(timeoutMs: ms) { return false }
        return dead || frameReady()
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        let frame = encodeFrame(type: type, id: id, payload: payload)
        writeLock.lock()
        defer { writeLock.unlock() }
        guard let dev, !dead else { throw LinkError.message("USB closed") }
        let n: Int32 = frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return -1 }
            return spefi_aoa_write(dev, base, Int32(raw.count), 10000)
        }
        if n != Int32(frame.count) {
            dead = true
            throw LinkError.message("USB unplugged")
        }
    }

    func recv() throws -> Frame {
        if dead { throw LinkError.message("USB unplugged") }
        if let frame = try takeFrame(from: &inbox) { return frame }
        throw LinkError.message("USB unplugged")
    }

    private func pull(timeoutMs: Int32) throws -> Frame? {
        if let frame = try takeFrame(from: &inbox) { return frame }
        if !readChunk(timeoutMs: timeoutMs) { return nil }
        if dead { throw LinkError.message("USB unplugged") }
        return try takeFrame(from: &inbox)
    }

    /// Appends one USB transfer. Returns false only on a timeout with no new bytes.
    private func readChunk(timeoutMs: Int32) -> Bool {
        if dead || dev == nil {
            dead = true
            return true
        }
        var chunk = [UInt8](repeating: 0, count: 32 * 1024)
        let n: Int32 = chunk.withUnsafeMutableBytes { raw in
            guard let base = raw.baseAddress, let dev else { return -1 }
            return spefi_aoa_read(dev, base, Int32(raw.count), timeoutMs)
        }
        if n < 0 {
            dead = true
            return true
        }
        if n == 0 { return false }
        inbox.append(contentsOf: chunk[0..<Int(n)])
        return true
    }

    private func frameReady() -> Bool {
        if inbox.count < 4 { return false }
        let bodyLen = Int(read32(inbox, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody { return true }
        return inbox.count >= 4 + bodyLen
    }
}
`},{path:`macos/Sources/Tun/main.swift`,platform:`macos`,body:`import Darwin
import Foundation

var stopFlag: Int32 = 0
signal(SIGPIPE, SIG_IGN)
signal(SIGTERM, { _ in stopFlag = 1 })
signal(SIGINT, { _ in stopFlag = 1 })

if geteuid() != 0 {
    fputs("spefi-tun must run as root to open a utun interface\\n", stderr)
    exit(2)
}

if CommandLine.arguments.contains("--check") {
    exit(0)
}
if CommandLine.arguments.contains("--uninstall-sudoers") {
    try? FileManager.default.removeItem(atPath: "/etc/sudoers.d/spefi")
    try? FileManager.default.removeItem(atPath: "/Library/PrivilegedHelperTools/dev.spefi.tether.session")
    try? FileManager.default.removeItem(atPath: "/Library/PrivilegedHelperTools/dev.spefi.tether.tun")
    exit(0)
}

var port = SpefiProto.port
var useAdb = false
var resetOnStart = false
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--port", index + 1 < CommandLine.arguments.count {
        port = UInt16(CommandLine.arguments[index + 1]) ?? port
        index += 2
    } else if arg == "--adb" {
        useAdb = true
        index += 1
    } else if arg == "--reset" {
        resetOnStart = true
        index += 1
    } else {
        index += 1
    }
}

let statusPath = "/tmp/spefi-status.json"
let logPath = "/tmp/spefi-tun.log"

func logTun(_ msg: String) {
    let ts = ISO8601DateFormatter().string(from: Date())
    let line = "[\\(ts)] \\(msg)\\n"
    if let attrs = try? FileManager.default.attributesOfItem(atPath: logPath),
       let size = attrs[.size] as? UInt64, size > 200_000 {
        try? Data().write(to: URL(fileURLWithPath: logPath))
    }
    if let data = line.data(using: .utf8) {
        if let fh = FileHandle(forWritingAtPath: logPath) {
            fh.seekToEndOfFile()
            fh.write(data)
            try? fh.close()
        } else {
            try? data.write(to: URL(fileURLWithPath: logPath))
            chmod(logPath, 0o644)
        }
    }
}
var state = "starting"
var detail = "opening utun"
var ifname = ""
var phoneLinked = false
var recvPct = 0
var recvMbps = 0.0
var engineBox: NatEngine?
let linkLock = NSLock()
var activeLink: RelayLink?

func writeStatus() {
    let flows = engineBox?.flowCount ?? 0
    let pongAgo: Int
    if let engine = engineBox {
        pongAgo = Int(Date().timeIntervalSince(engine.lastPong) * 1000)
    } else {
        pongAgo = -1
    }
    let safe = detail.replacingOccurrences(of: "\\\\", with: "\\\\\\\\").replacingOccurrences(of: "\\"", with: "\\\\\\"")
    let mbpsStr = String(format: "%.1f", recvMbps)
    let linkedStr = phoneLinked ? "true" : "false"
    let json = """
    {"pid":\\(getpid()),"state":"\\(state)","ifname":"\\(ifname)","flows":\\(flows),"lastPongAgoMs":\\(pongAgo),"phoneLinked":\\(linkedStr),"recvPct":\\(recvPct),"recvMbps":\\(mbpsStr),"detail":"\\(safe)"}
    """
    let url = URL(fileURLWithPath: statusPath)
    try? json.data(using: .utf8)?.write(to: url, options: .atomic)
    chmod(statusPath, 0o644)
}

func controlLoop() {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    if fd < 0 { return }
    var one: Int32 = 1
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, socklen_t(MemoryLayout<Int32>.size))
    var addr = sockaddr_in()
    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = UInt16(8755).bigEndian
    addr.sin_addr.s_addr = inet_addr("127.0.0.1")
    let bound = withUnsafePointer(to: &addr) { ptr -> Int32 in
        ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
            bind(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
        }
    }
    if bound != 0 || listen(fd, 4) != 0 {
        state = "error"
        detail = "control port 8755 is already in use"
        writeStatus()
        stopFlag = 1
        close(fd)
        return
    }
    var tv = timeval(tv_sec: 1, tv_usec: 0)
    setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
    while stopFlag == 0 {
        var clientAddr = sockaddr_in()
        var len = socklen_t(MemoryLayout<sockaddr_in>.size)
        let cfd = withUnsafeMutablePointer(to: &clientAddr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                accept(fd, sap, &len)
            }
        }
        if cfd < 0 { continue }
        var buf = [UInt8](repeating: 0, count: 64)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let base = raw.baseAddress else { return -1 }
            return Darwin.read(cfd, base, raw.count)
        }
        let text = n > 0 ? String(bytes: buf[0..<n], encoding: .utf8) ?? "" : ""
        if text.hasPrefix("STOP") {
            stopFlag = 1
            engineBox?.requestStop()
            linkLock.lock()
            let cur = activeLink
            activeLink = nil
            linkLock.unlock()
            cur?.close()
        }
        let reply = Array("OK\\n".utf8)
        reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
        }
        close(cfd)
    }
    close(fd)
}

let utun: Utun
do {
    utun = try Utun.open()
    ifname = utun.name
} catch {
    state = "error"
    detail = "\\(error)"
    writeStatus()
    fputs("\\(detail)\\n", stderr)
    exit(1)
}

Thread(block: controlLoop).start()
writeStatus()

var keeper: RouteKeeper?
func teardownRoutes() {
    keeper?.restore()
    keeper = nil
}

var reconnectFailures = 0
logTun("spefi-tun started (useAdb=\\(useAdb), resetOnStart=\\(resetOnStart))")

while stopFlag == 0 {
    state = "connecting"
    recvPct = 0
    recvMbps = 0.0
    detail = useAdb
        ? "waiting for adb forward on 127.0.0.1:\\(port)"
        : "USB accessory handshake (Spefi / Tether / 1)"
    writeStatus()
    var link: RelayLink?
    if useAdb {
        for _ in 0..<40 {
            if stopFlag != 0 { break }
            if let connected = try? FrameLink.connect(port: port) {
                linkLock.lock()
                activeLink = connected
                linkLock.unlock()
                do {
                    try connected.hello()
                    link = connected
                    break
                } catch {
                    connected.close()
                    detail = "\\(error)"
                }
            }
            Thread.sleep(forTimeInterval: 0.5)
        }
    } else {
        if resetOnStart {
            resetOnStart = false
            detail = "resetting USB accessory pipe"
            logTun("manual USB reset requested")
            writeStatus()
            spefi_aoa_reset()
        }
        while stopFlag == 0 && link == nil {
            if reconnectFailures >= 2 {
                reconnectFailures = 0
                detail = "auto-resetting USB accessory pipe"
                logTun("auto-resetting USB accessory pipe after handshake failures")
                writeStatus()
                spefi_aoa_reset()
            }
            do {
                let connected = try AoaLink.connect()
                linkLock.lock()
                activeLink = connected
                linkLock.unlock()
                if stopFlag != 0 {
                    connected.close()
                    break
                }
                do {
                    try connected.hello()
                    link = connected
                } catch {
                    connected.close()
                    reconnectFailures += 1
                    detail = "\\(error)"
                    logTun("hello failed (\\(reconnectFailures)): \\(error)")
                    writeStatus()
                    Thread.sleep(forTimeInterval: 0.6)
                }
            } catch {
                reconnectFailures += 1
                detail = "\\(error)"
                logTun("connect failed (\\(reconnectFailures)): \\(error)")
                writeStatus()
                if stopFlag != 0 { break }
                Thread.sleep(forTimeInterval: 0.8)
            }
        }
    }
    guard let link, stopFlag == 0 else { break }

    let routes = RouteKeeper(ifname: utun.name)
    do {
        try routes.install()
        keeper = routes
    } catch {
        link.close()
        state = "error"
        detail = "\\(error)"
        writeStatus()
        teardownRoutes()
        break
    }

    let engine = NatEngine(link: link)
    let utunWrite = NSLock()
    engine.onOutgoingPacket = { _, ip in
        utunWrite.lock()
        try? utun.writePacket(ip: ip)
        utunWrite.unlock()
    }
    engineBox = engine
    phoneLinked = true
    recvPct = 100
    recvMbps = 0.0
    reconnectFailures = 0
    logTun("session up on \\(utun.name)")
    state = "up"
    detail = useAdb
        ? "routing through \\(utun.name) via adb, Wi-Fi service not used"
        : "routing through \\(utun.name) via AOA, Wi-Fi service not used"
    writeStatus()
    let pump = Thread { engine.pumpPhone() }
    pump.start()

    let upSince = Date()
    var lastStatusWrite = Date()
    var lastMeterAt = Date()
    var lastRxBytes: UInt64 = 0
    var lastPhoneTxBytes: UInt64 = 0

    while stopFlag == 0 && !engine.linkDead {
        if let packet = utun.readPacket() {
            engine.ingest(ip: packet.ip)
        }
        let now = Date()
        let quiet = now.timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 30 : now.timeIntervalSince(upSince) > 30
        if missed {
            detail = "keepalive missed, reconnecting"
            logTun("drop: keepalive missed (sawPong=\\(engine.sawPong), quiet=\\(Int(quiet))s, flows=\\(engine.flowCount))")
            engine.requestStop()
            break
        }
        let meterElapsed = now.timeIntervalSince(lastMeterAt)
        if meterElapsed >= 5.0 {
            let snap = engine.metricsSnapshot()
            let deltaRx = snap.rxBytes >= lastRxBytes ? (snap.rxBytes - lastRxBytes) : 0
            let deltaTx = snap.phoneTxBytes >= lastPhoneTxBytes ? (snap.phoneTxBytes - lastPhoneTxBytes) : 0
            recvMbps = (Double(deltaRx) * 8.0) / (meterElapsed * 1_000_000.0)
            if deltaTx > 0 {
                recvPct = min(100, Int((Double(deltaRx) * 100.0 / Double(deltaTx)).rounded()))
            } else if deltaRx > 0 {
                recvPct = 100
            } else {
                recvPct = 100
            }
            lastRxBytes = snap.rxBytes
            lastPhoneTxBytes = snap.phoneTxBytes
            lastMeterAt = now
            writeStatus()
            lastStatusWrite = now
        } else if now.timeIntervalSince(lastStatusWrite) >= 0.5 {
            writeStatus()
            lastStatusWrite = now
        }
    }
    engine.requestStop()
    let joinDeadline = Date().addingTimeInterval(2.0)
    while !pump.isFinished && Date() < joinDeadline { Thread.sleep(forTimeInterval: 0.01) }
    teardownRoutes()
    engineBox = nil
    linkLock.lock()
    activeLink = nil
    linkLock.unlock()
    if stopFlag != 0 { break }
    recvPct = 0
    recvMbps = 0.0
    if engine.linkDead { logTun("drop: linkDead (flows=\\(engine.flowCount), err=\\(engine.lastError))") }
    reconnectFailures = 2
    state = "reconnecting"
    detail = "relay dropped, routes removed until it returns"
    writeStatus()
    Thread.sleep(forTimeInterval: 0.4)
}

phoneLinked = false
recvPct = 0
recvMbps = 0.0
state = "stopping"
detail = stopFlag != 0 ? "routes restored" : detail
writeStatus()
teardownRoutes()
utun.closeFd()
if stopFlag != 0 {
    try? FileManager.default.removeItem(atPath: statusPath)
}
exit(stopFlag != 0 ? 0 : 1)
`},{path:`macos/icon/DrawIcon.swift`,platform:`macos`,body:`
import AppKit
import Foundation

private let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (29.930, 20.903, 31.615, 20.754, 33.554, 20.967, 35.171, 21.473),
    (35.171, 21.473, 36.787, 21.978, 38.236, 22.888, 39.628, 23.934),
    (39.628, 23.934, 41.021, 24.980, 42.245, 26.469, 43.525, 27.749),
    (43.525, 27.749, 44.804, 29.029, 46.036, 30.328, 47.306, 31.612),
    (47.306, 31.612, 48.576, 32.896, 49.892, 34.184, 51.145, 35.451),
    (51.145, 35.451, 52.399, 36.718, 53.605, 37.964, 54.826, 39.213),
    (54.826, 39.213, 56.047, 40.461, 57.930, 41.658, 58.473, 42.941),
    (58.473, 42.941, 59.016, 44.224, 58.772, 45.609, 58.082, 46.909),
    (58.082, 46.909, 57.392, 48.209, 55.604, 49.455, 54.334, 50.738),
    (54.334, 50.738, 53.064, 52.022, 51.753, 53.320, 50.462, 54.611),
    (50.462, 54.611, 49.171, 55.902, 47.872, 57.214, 46.589, 58.484),
    (46.589, 58.484, 45.305, 59.754, 44.032, 60.973, 42.760, 62.232),
    (42.760, 62.232, 41.487, 63.490, 40.234, 64.757, 38.954, 66.037),
    (38.954, 66.037, 37.675, 67.317, 36.372, 68.619, 35.081, 69.910),
    (35.081, 69.910, 33.791, 71.201, 32.500, 72.492, 31.209, 73.782),
    (31.209, 73.782, 29.918, 75.073, 28.627, 76.364, 27.336, 77.655),
    (27.336, 77.655, 26.045, 78.946, 24.754, 80.237, 23.463, 81.528),
    (23.463, 81.528, 22.172, 82.819, 20.559, 84.907, 19.590, 85.401),
    (19.590, 85.401, 18.622, 85.895, 17.974, 85.556, 17.651, 84.492),
    (17.651, 84.492, 17.327, 83.428, 17.651, 80.841, 17.651, 79.015),
    (17.651, 79.015, 17.651, 77.190, 17.651, 75.364, 17.651, 73.538),
    (17.651, 73.538, 17.651, 71.713, 17.651, 69.887, 17.651, 68.061),
    (17.651, 68.061, 17.651, 66.236, 17.651, 64.410, 17.651, 62.585),
    (17.651, 62.585, 17.651, 60.759, 17.651, 58.933, 17.651, 57.108),
    (17.651, 57.108, 17.651, 55.282, 17.651, 53.456, 17.651, 51.631),
    (17.651, 51.631, 17.651, 49.805, 17.651, 47.980, 17.651, 46.154),
    (17.651, 46.154, 17.651, 44.328, 17.651, 42.503, 17.651, 40.677),
    (17.651, 40.677, 17.651, 38.851, 17.515, 36.970, 17.651, 35.200),
    (17.651, 35.200, 17.786, 33.431, 17.908, 31.655, 18.464, 30.060),
    (18.464, 30.060, 19.019, 28.465, 19.885, 26.909, 20.985, 25.627),
    (20.985, 25.627, 22.084, 24.345, 23.568, 23.154, 25.059, 22.367),
    (25.059, 22.367, 26.550, 21.580, 28.244, 21.052, 29.930, 20.903),
]

private let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (90.268, 26.433, 90.949, 26.696, 90.336, 30.195, 90.349, 32.097),
    (90.349, 32.097, 90.363, 33.999, 90.349, 35.927, 90.349, 37.842),
    (90.349, 37.842, 90.349, 39.757, 90.349, 41.673, 90.349, 43.588),
    (90.349, 43.588, 90.349, 45.503, 90.349, 47.418, 90.349, 49.333),
    (90.349, 49.333, 90.349, 51.248, 90.349, 53.163, 90.349, 55.078),
    (90.349, 55.078, 90.349, 56.993, 90.349, 58.909, 90.349, 60.824),
    (90.349, 60.824, 90.349, 62.739, 90.349, 64.654, 90.349, 66.569),
    (90.349, 66.569, 90.349, 68.484, 90.349, 70.399, 90.349, 72.314),
    (90.349, 72.314, 90.349, 74.229, 90.838, 77.331, 90.349, 78.060),
    (90.349, 78.060, 89.861, 78.788, 88.626, 77.497, 87.421, 76.687),
    (87.421, 76.687, 86.216, 75.876, 84.608, 74.229, 83.120, 73.199),
    (83.120, 73.199, 81.631, 72.169, 80.084, 71.282, 78.489, 70.508),
    (78.489, 70.508, 76.895, 69.734, 75.265, 69.044, 73.552, 68.556),
    (73.552, 68.556, 71.839, 68.068, 70.040, 67.750, 68.211, 67.580),
    (68.211, 67.580, 66.383, 67.410, 64.413, 67.387, 62.582, 67.536),
    (62.582, 67.536, 60.752, 67.685, 58.961, 68.041, 57.226, 68.475),
    (57.226, 68.475, 55.491, 68.909, 53.809, 69.474, 52.171, 70.141),
    (52.171, 70.141, 50.532, 70.809, 48.946, 71.604, 47.394, 72.479),
    (47.394, 72.479, 45.841, 73.354, 43.608, 75.085, 42.855, 75.391),
    (42.855, 75.391, 42.101, 75.698, 42.242, 75.137, 42.873, 74.316),
    (42.873, 74.316, 43.504, 73.495, 45.393, 71.728, 46.642, 70.466),
    (46.642, 70.466, 47.891, 69.203, 49.107, 68.014, 50.368, 66.740),
    (50.368, 66.740, 51.628, 65.466, 52.899, 64.141, 54.204, 62.822),
    (54.204, 62.822, 55.510, 61.503, 56.857, 60.170, 58.200, 58.827),
    (58.200, 58.827, 59.543, 57.484, 60.908, 56.118, 62.262, 54.764),
    (62.262, 54.764, 63.616, 53.410, 64.986, 52.054, 66.325, 50.702),
    (66.325, 50.702, 67.664, 49.349, 68.957, 48.001, 70.296, 46.649),
    (70.296, 46.649, 71.635, 45.296, 73.020, 43.939, 74.359, 42.586),
    (74.359, 42.586, 75.698, 41.234, 76.991, 39.886, 78.330, 38.534),
    (78.330, 38.534, 79.669, 37.181, 81.071, 35.807, 82.393, 34.471),
    (82.393, 34.471, 83.715, 33.135, 84.950, 31.859, 86.263, 30.519),
    (86.263, 30.519, 87.576, 29.180, 89.587, 26.170, 90.268, 26.433),
]

private func point(_ x: CGFloat, _ y: CGFloat, scale: CGFloat, size: CGFloat) -> NSPoint {
    NSPoint(x: x * scale, y: size - y * scale)
}

private func shape(_ curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)], scale: CGFloat, size: CGFloat) -> NSBezierPath {
    let path = NSBezierPath()
    guard let first = curves.first else { return path }
    path.move(to: point(first.0, first.1, scale: scale, size: size))
    for c in curves {
        path.curve(
            to: point(c.6, c.7, scale: scale, size: size),
            controlPoint1: point(c.2, c.3, scale: scale, size: size),
            controlPoint2: point(c.4, c.5, scale: scale, size: size)
        )
    }
    path.close()
    path.lineJoinStyle = .miter
    path.miterLimit = 3
    return path
}

private func paintMark(size: CGFloat, solid: Bool, background: Bool) {
    let scale = size / 108
    if background, let ctx = NSGraphicsContext.current?.cgContext {
        let colors = [
            CGColor(srgbRed: 106.0 / 255, green: 104.0 / 255, blue: 108.0 / 255, alpha: 1),
            CGColor(srgbRed: 238.0 / 255, green: 238.0 / 255, blue: 238.0 / 255, alpha: 1),
        ] as CFArray
        let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()
        if let gradient = CGGradient(colorsSpace: space, colors: colors, locations: [0, 1]) {
            ctx.drawLinearGradient(
                gradient,
                start: CGPoint(x: 0, y: size * 0.5),
                end: CGPoint(x: size, y: size * 0.5),
                options: []
            )
        }
    }
    let orange = shape(orangeCurves, scale: scale, size: size)
    let blue = shape(blueCurves, scale: scale, size: size)
    let orangeColor = NSColor(srgbRed: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255, alpha: 1)
    let blueColor = NSColor(srgbRed: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255, alpha: 1)
    if solid {
        orangeColor.setFill()
        orange.fill()
        blueColor.setFill()
        blue.fill()
    } else {
        orange.lineWidth = max(1, size * 0.045)
        blue.lineWidth = max(1, size * 0.045)
        orangeColor.setStroke()
        orange.stroke()
        blueColor.setStroke()
        blue.stroke()
    }
}

let dir = CommandLine.arguments.dropFirst().first ?? "AppIcon.iconset"
try FileManager.default.createDirectory(atPath: dir, withIntermediateDirectories: true)

let names: [(String, CGFloat)] = [
    ("icon_16x16.png", 16),
    ("icon_16x16@2x.png", 32),
    ("icon_32x32.png", 32),
    ("icon_32x32@2x.png", 64),
    ("icon_128x128.png", 128),
    ("icon_128x128@2x.png", 256),
    ("icon_256x256.png", 256),
    ("icon_256x256@2x.png", 512),
    ("icon_512x512.png", 512),
    ("icon_512x512@2x.png", 1024),
]

for (name, size) in names {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { _ in
        paintMark(size: size, solid: true, background: true)
        return true
    }
    guard let tiff = image.tiffRepresentation,
          let rep = NSBitmapImageRep(data: tiff),
          let data = rep.representation(using: .png, properties: [:]) else {
        fputs("failed \\(name)\\n", stderr)
        exit(1)
    }
    let url = URL(fileURLWithPath: dir).appendingPathComponent(name)
    try data.write(to: url)
}
`},{path:`macos/Sources/App/SpefiApp.swift`,platform:`macos`,body:`import AppKit
import SwiftUI

@main
struct SpefiApp: App {
    @StateObject private var model = AppModel()

    var body: some Scene {
        MenuBarExtra {
            MenuContentView(model: model)
        } label: {
            Image(nsImage: MenuMark.image(live: model.up))
        }
        .menuBarExtraStyle(.window)
    }
}

enum MenuMark {
    private static let idle = draw(live: false)
    private static let live = draw(live: true)

    static func image(live: Bool) -> NSImage {
        live ? Self.live : Self.idle
    }

    private static func draw(live: Bool) -> NSImage {
        let side: CGFloat = 18
        let image = NSImage(size: NSSize(width: side, height: side), flipped: false) { _ in
            paintMark(size: side, solid: live, background: false)
            return true
        }
        image.isTemplate = false
        return image
    }
}


private let orangeCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (29.930, 20.903, 31.615, 20.754, 33.554, 20.967, 35.171, 21.473),
    (35.171, 21.473, 36.787, 21.978, 38.236, 22.888, 39.628, 23.934),
    (39.628, 23.934, 41.021, 24.980, 42.245, 26.469, 43.525, 27.749),
    (43.525, 27.749, 44.804, 29.029, 46.036, 30.328, 47.306, 31.612),
    (47.306, 31.612, 48.576, 32.896, 49.892, 34.184, 51.145, 35.451),
    (51.145, 35.451, 52.399, 36.718, 53.605, 37.964, 54.826, 39.213),
    (54.826, 39.213, 56.047, 40.461, 57.930, 41.658, 58.473, 42.941),
    (58.473, 42.941, 59.016, 44.224, 58.772, 45.609, 58.082, 46.909),
    (58.082, 46.909, 57.392, 48.209, 55.604, 49.455, 54.334, 50.738),
    (54.334, 50.738, 53.064, 52.022, 51.753, 53.320, 50.462, 54.611),
    (50.462, 54.611, 49.171, 55.902, 47.872, 57.214, 46.589, 58.484),
    (46.589, 58.484, 45.305, 59.754, 44.032, 60.973, 42.760, 62.232),
    (42.760, 62.232, 41.487, 63.490, 40.234, 64.757, 38.954, 66.037),
    (38.954, 66.037, 37.675, 67.317, 36.372, 68.619, 35.081, 69.910),
    (35.081, 69.910, 33.791, 71.201, 32.500, 72.492, 31.209, 73.782),
    (31.209, 73.782, 29.918, 75.073, 28.627, 76.364, 27.336, 77.655),
    (27.336, 77.655, 26.045, 78.946, 24.754, 80.237, 23.463, 81.528),
    (23.463, 81.528, 22.172, 82.819, 20.559, 84.907, 19.590, 85.401),
    (19.590, 85.401, 18.622, 85.895, 17.974, 85.556, 17.651, 84.492),
    (17.651, 84.492, 17.327, 83.428, 17.651, 80.841, 17.651, 79.015),
    (17.651, 79.015, 17.651, 77.190, 17.651, 75.364, 17.651, 73.538),
    (17.651, 73.538, 17.651, 71.713, 17.651, 69.887, 17.651, 68.061),
    (17.651, 68.061, 17.651, 66.236, 17.651, 64.410, 17.651, 62.585),
    (17.651, 62.585, 17.651, 60.759, 17.651, 58.933, 17.651, 57.108),
    (17.651, 57.108, 17.651, 55.282, 17.651, 53.456, 17.651, 51.631),
    (17.651, 51.631, 17.651, 49.805, 17.651, 47.980, 17.651, 46.154),
    (17.651, 46.154, 17.651, 44.328, 17.651, 42.503, 17.651, 40.677),
    (17.651, 40.677, 17.651, 38.851, 17.515, 36.970, 17.651, 35.200),
    (17.651, 35.200, 17.786, 33.431, 17.908, 31.655, 18.464, 30.060),
    (18.464, 30.060, 19.019, 28.465, 19.885, 26.909, 20.985, 25.627),
    (20.985, 25.627, 22.084, 24.345, 23.568, 23.154, 25.059, 22.367),
    (25.059, 22.367, 26.550, 21.580, 28.244, 21.052, 29.930, 20.903),
]

private let blueCurves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)] = [
    (90.268, 26.433, 90.949, 26.696, 90.336, 30.195, 90.349, 32.097),
    (90.349, 32.097, 90.363, 33.999, 90.349, 35.927, 90.349, 37.842),
    (90.349, 37.842, 90.349, 39.757, 90.349, 41.673, 90.349, 43.588),
    (90.349, 43.588, 90.349, 45.503, 90.349, 47.418, 90.349, 49.333),
    (90.349, 49.333, 90.349, 51.248, 90.349, 53.163, 90.349, 55.078),
    (90.349, 55.078, 90.349, 56.993, 90.349, 58.909, 90.349, 60.824),
    (90.349, 60.824, 90.349, 62.739, 90.349, 64.654, 90.349, 66.569),
    (90.349, 66.569, 90.349, 68.484, 90.349, 70.399, 90.349, 72.314),
    (90.349, 72.314, 90.349, 74.229, 90.838, 77.331, 90.349, 78.060),
    (90.349, 78.060, 89.861, 78.788, 88.626, 77.497, 87.421, 76.687),
    (87.421, 76.687, 86.216, 75.876, 84.608, 74.229, 83.120, 73.199),
    (83.120, 73.199, 81.631, 72.169, 80.084, 71.282, 78.489, 70.508),
    (78.489, 70.508, 76.895, 69.734, 75.265, 69.044, 73.552, 68.556),
    (73.552, 68.556, 71.839, 68.068, 70.040, 67.750, 68.211, 67.580),
    (68.211, 67.580, 66.383, 67.410, 64.413, 67.387, 62.582, 67.536),
    (62.582, 67.536, 60.752, 67.685, 58.961, 68.041, 57.226, 68.475),
    (57.226, 68.475, 55.491, 68.909, 53.809, 69.474, 52.171, 70.141),
    (52.171, 70.141, 50.532, 70.809, 48.946, 71.604, 47.394, 72.479),
    (47.394, 72.479, 45.841, 73.354, 43.608, 75.085, 42.855, 75.391),
    (42.855, 75.391, 42.101, 75.698, 42.242, 75.137, 42.873, 74.316),
    (42.873, 74.316, 43.504, 73.495, 45.393, 71.728, 46.642, 70.466),
    (46.642, 70.466, 47.891, 69.203, 49.107, 68.014, 50.368, 66.740),
    (50.368, 66.740, 51.628, 65.466, 52.899, 64.141, 54.204, 62.822),
    (54.204, 62.822, 55.510, 61.503, 56.857, 60.170, 58.200, 58.827),
    (58.200, 58.827, 59.543, 57.484, 60.908, 56.118, 62.262, 54.764),
    (62.262, 54.764, 63.616, 53.410, 64.986, 52.054, 66.325, 50.702),
    (66.325, 50.702, 67.664, 49.349, 68.957, 48.001, 70.296, 46.649),
    (70.296, 46.649, 71.635, 45.296, 73.020, 43.939, 74.359, 42.586),
    (74.359, 42.586, 75.698, 41.234, 76.991, 39.886, 78.330, 38.534),
    (78.330, 38.534, 79.669, 37.181, 81.071, 35.807, 82.393, 34.471),
    (82.393, 34.471, 83.715, 33.135, 84.950, 31.859, 86.263, 30.519),
    (86.263, 30.519, 87.576, 29.180, 89.587, 26.170, 90.268, 26.433),
]

private func point(_ x: CGFloat, _ y: CGFloat, scale: CGFloat, size: CGFloat) -> NSPoint {
    NSPoint(x: x * scale, y: size - y * scale)
}

private func shape(_ curves: [(CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat, CGFloat)], scale: CGFloat, size: CGFloat) -> NSBezierPath {
    let path = NSBezierPath()
    guard let first = curves.first else { return path }
    path.move(to: point(first.0, first.1, scale: scale, size: size))
    for c in curves {
        path.curve(
            to: point(c.6, c.7, scale: scale, size: size),
            controlPoint1: point(c.2, c.3, scale: scale, size: size),
            controlPoint2: point(c.4, c.5, scale: scale, size: size)
        )
    }
    path.close()
    path.lineJoinStyle = .miter
    path.miterLimit = 3
    return path
}

private func paintMark(size: CGFloat, solid: Bool, background: Bool) {
    let scale = size / 108
    if background, let ctx = NSGraphicsContext.current?.cgContext {
        let colors = [
            CGColor(srgbRed: 106.0 / 255, green: 104.0 / 255, blue: 108.0 / 255, alpha: 1),
            CGColor(srgbRed: 238.0 / 255, green: 238.0 / 255, blue: 238.0 / 255, alpha: 1),
        ] as CFArray
        let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()
        if let gradient = CGGradient(colorsSpace: space, colors: colors, locations: [0, 1]) {
            ctx.drawLinearGradient(
                gradient,
                start: CGPoint(x: 0, y: size * 0.5),
                end: CGPoint(x: size, y: size * 0.5),
                options: []
            )
        }
    }
    let orange = shape(orangeCurves, scale: scale, size: size)
    let blue = shape(blueCurves, scale: scale, size: size)
    let orangeColor = NSColor(srgbRed: 238.0 / 255, green: 143.0 / 255, blue: 16.0 / 255, alpha: 1)
    let blueColor = NSColor(srgbRed: 62.0 / 255, green: 180.0 / 255, blue: 247.0 / 255, alpha: 1)
    if solid {
        orangeColor.setFill()
        orange.fill()
        blueColor.setFill()
        blue.fill()
    } else {
        orange.lineWidth = max(1, size * 0.045)
        blue.lineWidth = max(1, size * 0.045)
        orangeColor.setStroke()
        orange.stroke()
        blueColor.setStroke()
        blue.stroke()
    }
}
`},{path:`macos/Sources/App/MenuContentView.swift`,platform:`macos`,body:`import AppKit
import SwiftUI

struct MenuContentView: View {
    @ObservedObject var model: AppModel

    private let void = Color(red: 0.035, green: 0.047, blue: 0.071)
    private let card = Color(red: 0.067, green: 0.086, blue: 0.129)
    private let ink = Color(red: 0.957, green: 0.965, blue: 0.980)
    private let steel = Color(red: 0.588, green: 0.627, blue: 0.702)
    private let dim = Color(red: 0.357, green: 0.392, blue: 0.459)
    private let copper = Color(red: 0.961, green: 0.620, blue: 0.043)
    private let sapphire = Color(red: 0.220, green: 0.741, blue: 0.973)
    private let live = Color(red: 0.133, green: 0.773, blue: 0.369)
    private let drop = Color(red: 0.937, green: 0.267, blue: 0.267)

    private var badge: String {
        if model.adbFallback && (model.up || model.busy) { return "ADB FALLBACK" }
        if model.up && model.phoneLinked { return "18D1:2D00 LIVE" }
        if model.busy || model.up { return "AOA 51→53" }
        return "IDLE"
    }

    private var led: Color {
        if model.up && model.phoneLinked { return live }
        if model.busy || model.up { return copper }
        return dim
    }

    private var meterColor: Color {
        if !model.up || !model.phoneLinked { return dim }
        if model.recvPct >= 90 { return live }
        if model.recvPct >= 60 { return copper }
        return drop
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                Emblem()
                VStack(alignment: .leading, spacing: 2) {
                    Text("Spefi")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(ink)
                    Text(model.deviceLine)
                        .font(.system(size: 11))
                        .foregroundStyle(steel)
                        .lineLimit(2)
                }
                Spacer(minLength: 8)
                HStack(spacing: 6) {
                    Circle().fill(led).frame(width: 6, height: 6)
                    Text(badge)
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(steel)
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 5)
                .background(card)
                .clipShape(RoundedRectangle(cornerRadius: 8))
            }

            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text("FLOWS")
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(dim)
                    Spacer()
                    Text("\\(model.flows)")
                        .font(.system(size: 13, weight: .medium, design: .monospaced))
                        .foregroundStyle(ink)
                }
                HStack {
                    Text("IFACE")
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(dim)
                    Spacer()
                    Text(model.ifaceName)
                        .font(.system(size: 13, weight: .medium, design: .monospaced))
                        .foregroundStyle(ink)
                        .lineLimit(1)
                }
                HStack {
                    Text("PIPE")
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(dim)
                    Spacer()
                    Text(model.adbFallback ? "127.0.0.1:8400" : "18d1:2d00 · if 0")
                        .font(.system(size: 13, weight: .medium, design: .monospaced))
                        .foregroundStyle(sapphire)
                        .lineLimit(1)
                }

                VStack(alignment: .leading, spacing: 5) {
                    HStack {
                        Text("RECEIVED (5S)")
                            .font(.system(size: 10, weight: .medium, design: .monospaced))
                            .foregroundStyle(dim)
                        Spacer()
                        Text(model.up && model.phoneLinked
                             ? String(format: "%d%% · %.1f Mbps", model.recvPct, model.recvMbps)
                             : "—")
                            .font(.system(size: 12, weight: .semibold, design: .monospaced))
                            .foregroundStyle(meterColor)
                    }
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: 4)
                                .fill(Color.white.opacity(0.08))
                            RoundedRectangle(cornerRadius: 4)
                                .fill(meterColor)
                                .frame(width: geo.size.width * CGFloat(model.up && model.phoneLinked ? max(0, min(100, model.recvPct)) : 0) / 100.0)
                                .animation(.easeOut(duration: 0.35), value: model.recvPct)
                        }
                    }
                    .frame(height: 6)
                }
                .padding(.top, 2)

                Text("Wi-Fi Off Safe")
                    .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    .foregroundStyle(live)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .overlay(RoundedRectangle(cornerRadius: 6).stroke(live.opacity(0.45), lineWidth: 1))
            }
            .padding(12)
            .background(card)
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.white.opacity(0.09), lineWidth: 1))

            if model.needsPasswordPrompt {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Mac password for utun")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(ink)

                    SecureField("Enter Mac login password", text: $model.passwordInput)
                        .textFieldStyle(.roundedBorder)
                        .onSubmit { model.submitPassword() }

                    HStack(spacing: 6) {
                        ForEach(AuthPersistence.allCases, id: \\.self) { mode in
                            let selected = model.authPersistence == mode
                            Button(mode.label) {
                                model.authPersistence = mode
                            }
                            .buttonStyle(.plain)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(selected ? void : steel)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 6)
                            .background(selected ? sapphire : Color.white.opacity(0.06))
                            .clipShape(RoundedRectangle(cornerRadius: 7))
                        }
                    }

                    Text(model.authPersistence.hint)
                        .font(.system(size: 10))
                        .foregroundStyle(dim)
                        .fixedSize(horizontal: false, vertical: true)

                    if let err = model.authError {
                        Text(err)
                            .font(.system(size: 11))
                            .foregroundStyle(drop)
                            .fixedSize(horizontal: false, vertical: true)
                    }

                    HStack(spacing: 8) {
                        Button("Cancel") {
                            model.cancelPasswordPrompt()
                        }
                        .buttonStyle(.plain)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(steel)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(Color.white.opacity(0.06))
                        .clipShape(RoundedRectangle(cornerRadius: 8))

                        Button(model.busy ? "Checking…" : "Save & Connect") {
                            model.submitPassword()
                        }
                        .buttonStyle(.plain)
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(void)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(ink)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                        .disabled(model.busy)
                    }
                }
                .padding(12)
                .background(card)
                .clipShape(RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(sapphire.opacity(0.45), lineWidth: 1))
            } else {
                Text(model.detail)
                    .font(.system(size: 11))
                    .foregroundStyle(steel)
                    .fixedSize(horizontal: false, vertical: true)

                Button(model.busy ? "Working…" : (model.up ? "Disconnect Tether" : "Connect USB Tether")) {
                    if model.up { model.disconnect() } else { model.connect() }
                }
                .buttonStyle(TetherButtonStyle(up: model.up, ink: ink, void: void, drop: drop))
                .disabled(model.busy)
                .keyboardShortcut(.defaultAction)

                Button {
                    model.restart()
                } label: {
                    HStack(spacing: 6) {
                        Image(systemName: "arrow.clockwise")
                            .font(.system(size: 12, weight: .semibold))
                        Text("Restart Tether")
                            .font(.system(size: 13, weight: .semibold))
                    }
                    .foregroundStyle(model.canRestart ? sapphire : dim)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 9)
                    .background(model.canRestart ? sapphire.opacity(0.14) : Color.white.opacity(0.03))
                    .clipShape(RoundedRectangle(cornerRadius: 10))
                    .overlay(
                        RoundedRectangle(cornerRadius: 10)
                            .stroke(model.canRestart ? sapphire.opacity(0.65) : Color.white.opacity(0.07), lineWidth: 1)
                    )
                }
                .buttonStyle(.plain)
                .disabled(!model.canRestart)
                .animation(.easeOut(duration: 0.2), value: model.canRestart)
            }

            DisclosureGroup(isExpanded: $model.debugOpen) {
                VStack(alignment: .leading, spacing: 8) {
                    if let saved = model.savedAuthMode {
                        HStack {
                            Text("Password: \\(saved.label)")
                                .font(.system(size: 11))
                                .foregroundStyle(steel)
                            Spacer()
                            Button("Forget") {
                                model.forgetPassword()
                            }
                            .buttonStyle(.plain)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(copper)
                        }
                    }

                    Toggle("ADB debug fallback (--adb)", isOn: $model.adbFallback)
                        .disabled(model.up || model.busy)
                        .font(.system(size: 12))
                        .tint(copper)

                    Text(model.adbFallback
                         ? "USB debugging and adb forward. Wireless debugging breaks once the route moves."
                         : "Normal connect is the USB accessory. No Developer Options. Password is saved only if you choose.")
                        .font(.system(size: 11))
                        .foregroundStyle(dim)
                        .fixedSize(horizontal: false, vertical: true)

                    Button("Quit") {
                        model.disconnect()
                        NSApplication.shared.terminate(nil)
                    }
                    .font(.system(size: 12))
                    .keyboardShortcut("q")
                }
                .padding(.top, 4)
            } label: {
                Text("Settings & fallback")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(steel)
            }
            .tint(steel)
        }
        .padding(16)
        .frame(width: 332)
        .background(void)
        .onAppear { model.refreshDevices() }
        .onChange(of: model.adbFallback) { _, _ in
            model.refreshDevices()
        }
    }
}

private struct Emblem: View {
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 7)
                .fill(Color(red: 0.08, green: 0.09, blue: 0.12))
            Capsule()
                .fill(Color(red: 0.15, green: 0.17, blue: 0.22))
                .frame(width: 18, height: 7)
            HStack(spacing: 2) {
                Capsule().fill(Color(red: 0.961, green: 0.620, blue: 0.043)).frame(width: 6, height: 3)
                Capsule().fill(Color(red: 0.220, green: 0.741, blue: 0.973)).frame(width: 6, height: 3)
            }
        }
        .frame(width: 28, height: 28)
        .overlay(RoundedRectangle(cornerRadius: 7).stroke(Color.white.opacity(0.12), lineWidth: 1))
    }
}

private struct TetherButtonStyle: ButtonStyle {
    var up: Bool
    var ink: Color
    var void: Color
    var drop: Color

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 15, weight: .semibold))
            .foregroundStyle(up ? ink : void)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 12)
            .background(up ? Color(red: 0.09, green: 0.1, blue: 0.12) : ink)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(up ? drop.opacity(0.85) : Color.clear, lineWidth: 1)
            )
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .animation(.spring(response: 0.3, dampingFraction: 0.82), value: up)
            .animation(.spring(response: 0.3, dampingFraction: 0.82), value: configuration.isPressed)
    }
}
`},{path:`macos/Sources/App/AppModel.swift`,platform:`macos`,body:`import AppKit
import Darwin
import Foundation
import SwiftUI

enum AuthPersistence: String, CaseIterable {
    case session = "session"
    case forever = "forever"

    var label: String {
        switch self {
        case .session: return "This session"
        case .forever: return "Forever"
        }
    }

    var hint: String {
        switch self {
        case .session: return "Zero prompts until you shut down or restart your Mac."
        case .forever: return "Zero prompts across restarts. Click Forget anytime in Settings."
        }
    }
}

private enum HelperAuth {
    static let installedHelperPath = "/Library/PrivilegedHelperTools/dev.spefi.tether.tun"
    static let sessionFilePath = "/Library/PrivilegedHelperTools/dev.spefi.tether.session"

    static func currentBootToken() -> String {
        var tv = timeval()
        var size = MemoryLayout<timeval>.size
        if sysctlbyname("kern.boottime", &tv, &size, nil, 0) == 0 {
            return "\\(tv.tv_sec)"
        }
        return "0"
    }

    static func bundledHelperURL() -> URL? {
        guard let exe = Bundle.main.executableURL else { return nil }
        let url = exe.deletingLastPathComponent().appendingPathComponent("spefi-tun")
        return FileManager.default.isExecutableFile(atPath: url.path) ? url : nil
    }

    static func installedHelperMatchesBundle() -> Bool {
        guard let bundled = bundledHelperURL(),
              FileManager.default.isExecutableFile(atPath: installedHelperPath),
              let a = try? Data(contentsOf: bundled),
              let b = try? Data(contentsOf: URL(fileURLWithPath: installedHelperPath))
        else { return false }
        return a == b
    }

    static func isSudoReady() -> Bool {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-n", installedHelperPath, "--check"]
        let pipe = Pipe()
        proc.standardOutput = pipe
        proc.standardError = pipe
        do {
            try proc.run()
        } catch {
            return false
        }
        proc.waitUntilExit()
        return proc.terminationStatus == 0
    }

    static func uninstall() {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-n", installedHelperPath, "--uninstall-sudoers"]
        let pipe = Pipe()
        proc.standardOutput = pipe
        proc.standardError = pipe
        try? proc.run()
        proc.waitUntilExit()
    }

    static func currentValidMode() -> AuthPersistence? {
        guard installedHelperMatchesBundle() else { return nil }
        if FileManager.default.fileExists(atPath: sessionFilePath) {
            let savedBoot = (try? String(contentsOfFile: sessionFilePath, encoding: .utf8))?
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            if savedBoot != currentBootToken() {
                uninstall()
                return nil
            }
            return isSudoReady() ? .session : nil
        }
        return isSudoReady() ? .forever : nil
    }

    static func verifyAdminPassword(_ password: String) -> Bool {
        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = ["-S", "-k", "-p", "", "/usr/bin/true"]
        let inPipe = Pipe()
        let outPipe = Pipe()
        proc.standardInput = inPipe
        proc.standardOutput = outPipe
        proc.standardError = outPipe
        do {
            try proc.run()
        } catch {
            return false
        }
        if let data = (password + "\\n").data(using: .utf8) {
            inPipe.fileHandleForWriting.write(data)
        }
        try? inPipe.fileHandleForWriting.close()
        proc.waitUntilExit()
        return proc.terminationStatus == 0
    }

    static func install(password: String, mode: AuthPersistence) -> String? {
        guard let bundled = bundledHelperURL() else {
            return "spefi-tun is missing from the app bundle."
        }
        let user = NSUserName()
        let allowed = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._-")
        guard !user.isEmpty, user.unicodeScalars.allSatisfy({ allowed.contains($0) }) else {
            return "Unsupported macOS username for helper setup."
        }
        let stagePath = "/tmp/spefi-tun-stage-\\(getpid())"
        let stageURL = URL(fileURLWithPath: stagePath)
        try? FileManager.default.removeItem(at: stageURL)
        do {
            try FileManager.default.copyItem(at: bundled, to: stageURL)
        } catch {
            return "Could not stage helper binary: \\(error.localizedDescription)"
        }
        defer { try? FileManager.default.removeItem(at: stageURL) }

        let script = """
        set -e
        USER_NAME="$1"
        SRC_BIN="$2"
        MODE="$3"
        BOOT_TOKEN="$4"
        DEST_DIR="/Library/PrivilegedHelperTools"
        DEST_BIN="$DEST_DIR/dev.spefi.tether.tun"
        SESSION_FILE="$DEST_DIR/dev.spefi.tether.session"
        SUDOERS_TMP="/tmp/spefi-sudoers.$$"
        SUDOERS_DST="/etc/sudoers.d/spefi"
        mkdir -p "$DEST_DIR"
        chown root:wheel "$DEST_DIR"
        chmod 755 "$DEST_DIR"
        cp "$SRC_BIN" "$DEST_BIN.tmp"
        chown root:wheel "$DEST_BIN.tmp"
        chmod 755 "$DEST_BIN.tmp"
        mv -f "$DEST_BIN.tmp" "$DEST_BIN"
        if [ "$MODE" = "session" ]; then
            printf '%s\\\\n' "$BOOT_TOKEN" > "$SESSION_FILE"
            chown root:wheel "$SESSION_FILE"
            chmod 644 "$SESSION_FILE"
        else
            rm -f "$SESSION_FILE"
        fi
        mkdir -p /etc/sudoers.d
        printf '%s ALL=(root) NOPASSWD: %s\\\\n' "$USER_NAME" "$DEST_BIN" > "$SUDOERS_TMP"
        chown root:wheel "$SUDOERS_TMP"
        chmod 440 "$SUDOERS_TMP"
        /usr/sbin/visudo -cf "$SUDOERS_TMP" >/dev/null
        mv -f "$SUDOERS_TMP" "$SUDOERS_DST"
        """

        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        proc.arguments = [
            "-S", "-k", "-p", "",
            "/bin/sh", "-c", script, "--",
            user, stagePath, mode.rawValue, currentBootToken(),
        ]
        let inPipe = Pipe()
        let outPipe = Pipe()
        proc.standardInput = inPipe
        proc.standardOutput = outPipe
        proc.standardError = outPipe
        do {
            try proc.run()
        } catch {
            return "Could not run sudo: \\(error.localizedDescription)"
        }
        if let data = (password + "\\n").data(using: .utf8) {
            inPipe.fileHandleForWriting.write(data)
        }
        try? inPipe.fileHandleForWriting.close()
        proc.waitUntilExit()
        if proc.terminationStatus != 0 {
            let errData = outPipe.fileHandleForReading.readDataToEndOfFile()
            let errText = String(data: errData, encoding: .utf8)?
                .trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            return errText.isEmpty ? "Helper setup failed (exit \\(proc.terminationStatus))." : errText
        }
        return isSudoReady() ? nil : "Helper installed, but passwordless rule did not activate."
    }
}

@MainActor
final class AppModel: ObservableObject {
    @Published var deviceLine = "USB accessory. No Developer Options."
    @Published var detail = "Start Spefi on the phone, plug in the cable, then connect."
    @Published var busy = false
    @Published var up = false
    @Published var phoneLinked = false
    @Published var adbFallback = false
    @Published var debugOpen = false
    @Published var flows = 0
    @Published var ifaceName = "—"
    @Published var recvPct = 0
    @Published var recvMbps = 0.0

    @Published var needsPasswordPrompt = false
    @Published var passwordInput = ""
    @Published var authPersistence: AuthPersistence = .forever
    @Published var savedAuthMode: AuthPersistence? = nil
    @Published var authError: String? = nil

    var canRestart: Bool {
        up && !busy && phoneLinked
    }

    private var adbURL: URL?
    private var forwardTimer: Timer?
    private var statusTimer: Timer?
    private var helper: Process?
    private var pendingResetAfterAuth = false

    init() {
        Task { [weak self] in
            let mode = await Task.detached { HelperAuth.currentValidMode() }.value
            await MainActor.run {
                guard let self else { return }
                self.savedAuthMode = mode
                if let mode { self.authPersistence = mode }
            }
        }
        NotificationCenter.default.addObserver(
            forName: NSApplication.willTerminateNotification,
            object: nil,
            queue: .main
        ) { _ in
            Self.sendStopSignal()
        }
    }

    func refreshDevices() {
        if !adbFallback {
            deviceLine = "USB accessory. No Developer Options."
            return
        }
        Task { await self.lookForDevice() }
    }

    func connect() {
        guard !busy else { return }
        pendingResetAfterAuth = false
        Task { await self.authenticateAndStart(reset: false) }
    }

    func restart() {
        guard canRestart else { return }
        busy = true
        pendingResetAfterAuth = true
        detail = "Restarting tether and resetting USB pipe…"
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        let currentHelper = helper
        helper = nil
        Task { [weak self] in
            guard let self else { return }
            await Task.detached {
                Self.sendStopSignal()
                if let proc = currentHelper, proc.isRunning {
                    let deadline = Date().addingTimeInterval(2.0)
                    while proc.isRunning && Date() < deadline {
                        usleep(50_000)
                    }
                    if proc.isRunning { proc.terminate() }
                }
            }.value
            self.up = false
            self.flows = 0
            self.recvPct = 0
            self.recvMbps = 0.0
            await self.authenticateAndStart(reset: true)
        }
    }

    func submitPassword() {
        guard !busy else { return }
        let candidate = passwordInput
        guard !candidate.isEmpty else {
            authError = "Enter your Mac login password."
            return
        }
        busy = true
        authError = nil
        let mode = authPersistence
        let shouldReset = pendingResetAfterAuth
        Task { [weak self] in
            guard let self else { return }
            let ok = await Task.detached { HelperAuth.verifyAdminPassword(candidate) }.value
            guard ok else {
                self.busy = false
                self.authError = "Incorrect Mac password. Try again."
                return
            }
            let installErr = await Task.detached { HelperAuth.install(password: candidate, mode: mode) }.value
            if let installErr {
                self.busy = false
                self.authError = installErr
                return
            }
            self.savedAuthMode = mode
            self.passwordInput = ""
            self.needsPasswordPrompt = false
            await self.startTunnel(reset: shouldReset)
        }
    }

    func cancelPasswordPrompt() {
        needsPasswordPrompt = false
        passwordInput = ""
        authError = nil
        pendingResetAfterAuth = false
    }

    func forgetPassword() {
        savedAuthMode = nil
        authError = nil
        Task.detached {
            HelperAuth.uninstall()
        }
    }

    func disconnect() {
        busy = true
        needsPasswordPrompt = false
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        Self.sendStopSignal()
        if let adb = adbURL {
            _ = run(adb, ["forward", "--remove", "tcp:8400"])
        }
        up = false
        phoneLinked = false
        flows = 0
        recvPct = 0
        recvMbps = 0.0
        busy = false
        detail = "Disconnected. Routes are removed by the helper."
        refreshDevices()
    }

    private func authenticateAndStart(reset: Bool) async {
        busy = true
        authError = nil
        let mode = await Task.detached { HelperAuth.currentValidMode() }.value
        if let mode {
            savedAuthMode = mode
            await startTunnel(reset: reset)
            return
        }
        savedAuthMode = nil
        busy = false
        pendingResetAfterAuth = reset
        needsPasswordPrompt = true
        NSApp.activate(ignoringOtherApps: true)
    }

    private func startTunnel(reset: Bool) async {
        detail = adbFallback
            ? "Preparing adb and the tunnel helper."
            : (reset ? "Resetting USB accessory pipe…" : "Opening the USB accessory.")
        do {
            var args: [String] = []
            if adbFallback {
                let adb = try await resolveAdb()
                adbURL = adb
                _ = run(adb, ["start-server"])
                let devices = run(adb, ["devices"])
                let line = parseDevice(devices.1)
                deviceLine = line ?? "No phone in adb devices"
                guard line != nil else {
                    busy = false
                    detail = "ADB fallback needs USB debugging and the RSA prompt. Leave the checkbox off for a normal cable."
                    return
                }
                let forwarded = run(adb, ["forward", "tcp:8400", "tcp:8400"])
                if forwarded.0 != 0 {
                    busy = false
                    detail = "adb forward failed: \\(forwarded.1)"
                    return
                }
                args.append("--adb")
            } else {
                adbURL = nil
                deviceLine = "USB accessory. No Developer Options."
                if reset { args.append("--reset") }
            }
            try launchHelper(arguments: args)
            busy = false
            up = true
            detail = reset ? "Reconnecting over USB-C…" : "Helper is up. Waiting for phone link…"
            watch()
        } catch {
            busy = false
            up = false
            phoneLinked = false
            detail = "\\(error)"
        }
    }

    private func lookForDevice() async {
        guard let adb = try? await resolveAdb() else {
            deviceLine = "adb will download on first connect"
            return
        }
        adbURL = adb
        let devices = run(adb, ["devices"])
        deviceLine = parseDevice(devices.1) ?? "No phone yet"
    }

    private func watch() {
        forwardTimer?.invalidate()
        statusTimer?.invalidate()
        forwardTimer = Timer.scheduledTimer(withTimeInterval: 3, repeats: true) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.adbFallback, let adb = self.adbURL, self.up else { return }
                _ = self.run(adb, ["forward", "tcp:8400", "tcp:8400"])
            }
        }
        statusTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.readStatus() }
        }
    }

    private func readStatus() {
        guard let data = try? Data(contentsOf: URL(fileURLWithPath: "/tmp/spefi-status.json")),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else { return }
        let state = json["state"] as? String ?? ""
        let text = json["detail"] as? String ?? ""
        let flows = json["flows"] as? Int ?? 0
        self.flows = flows
        self.phoneLinked = (json["phoneLinked"] as? Bool) ?? (state == "up")
        self.recvPct = json["recvPct"] as? Int ?? 0
        self.recvMbps = json["recvMbps"] as? Double ?? 0.0
        if let name = json["ifname"] as? String, !name.isEmpty {
            ifaceName = name
        }
        if state == "error" {
            up = false
            phoneLinked = false
            detail = text
        } else if state == "up" {
            up = true
            detail = "\\(text) · \\(flows) flows"
        } else if !text.isEmpty {
            detail = text
        }
    }

    private func launchHelper(arguments: [String]) throws {
        guard FileManager.default.isExecutableFile(atPath: HelperAuth.installedHelperPath) else {
            throw LinkBox(message: "spefi-tun helper is not installed yet")
        }
        Self.sendStopSignal()
        let process = Process()
        process.executableURL = URL(fileURLWithPath: "/usr/bin/sudo")
        process.arguments = ["-n", HelperAuth.installedHelperPath] + arguments
        let outPipe = Pipe()
        process.standardOutput = outPipe
        process.standardError = outPipe
        try process.run()
        self.helper = process
        Task.detached { [weak self] in
            process.waitUntilExit()
            let data = outPipe.fileHandleForReading.readDataToEndOfFile()
            let text = String(data: data, encoding: .utf8) ?? ""
            let status = process.terminationStatus
            await MainActor.run { [weak self] in
                guard let self else { return }
                if self.helper === process {
                    self.helper = nil
                    self.up = false
                    self.phoneLinked = false
                    self.busy = false
                    self.recvPct = 0
                    self.recvMbps = 0.0
                    if status != 0 && !text.isEmpty {
                        self.detail = text.trimmingCharacters(in: .whitespacesAndNewlines)
                    }
                }
            }
        }
    }

    nonisolated private static func sendStopSignal() {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { return }
        var tv = timeval(tv_sec: 0, tv_usec: 300_000)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = UInt16(8755).bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc == 0 {
            let bytes = Array("STOP\\n".utf8)
            bytes.withUnsafeBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.write(fd, base, raw.count) }
            }
            var ack = [UInt8](repeating: 0, count: 16)
            ack.withUnsafeMutableBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.read(fd, base, raw.count) }
            }
        }
        close(fd)
    }

    private func resolveAdb() async throws -> URL {
        if let adbURL, FileManager.default.isExecutableFile(atPath: adbURL.path) { return adbURL }
        let home = FileManager.default.homeDirectoryForCurrentUser
        let candidates = [
            home.appendingPathComponent("Library/Android/sdk/platform-tools/adb"),
            URL(fileURLWithPath: "/opt/homebrew/bin/adb"),
            URL(fileURLWithPath: "/usr/local/bin/adb"),
            supportDir().appendingPathComponent("platform-tools/adb"),
        ]
        for url in candidates where FileManager.default.isExecutableFile(atPath: url.path) {
            return url
        }
        return try await downloadAdb()
    }

    private func downloadAdb() async throws -> URL {
        let dir = supportDir()
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let zip = dir.appendingPathComponent("platform-tools.zip")
        let (file, response) = try await URLSession.shared.download(
            from: URL(string: "https://dl.google.com/android/repository/platform-tools-latest-darwin.zip")!
        )
        if let http = response as? HTTPURLResponse, http.statusCode != 200 {
            throw LinkBox(message: "adb download HTTP \\(http.statusCode)")
        }
        if FileManager.default.fileExists(atPath: zip.path) {
            try FileManager.default.removeItem(at: zip)
        }
        try FileManager.default.moveItem(at: file, to: zip)
        let unzip = run(URL(fileURLWithPath: "/usr/bin/unzip"), ["-o", zip.path, "-d", dir.path])
        if unzip.0 != 0 { throw LinkBox(message: "unzip failed: \\(unzip.1)") }
        let adb = dir.appendingPathComponent("platform-tools/adb")
        try FileManager.default.setAttributes([.posixPermissions: 0o755], ofItemAtPath: adb.path)
        return adb
    }

    private func supportDir() -> URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("Spefi", isDirectory: true)
    }

    private func parseDevice(_ text: String) -> String? {
        for line in text.split(separator: "\\n") {
            let parts = line.split(whereSeparator: { $0 == "\\t" || $0 == " " })
            if parts.count >= 2 && parts[1] == "device" {
                return String(parts[0])
            }
            if parts.count >= 2 && parts[1] == "unauthorized" {
                return nil
            }
        }
        return nil
    }

    private func run(_ url: URL, _ args: [String]) -> (Int32, String) {
        let process = Process()
        process.executableURL = url
        process.arguments = args
        let pipe = Pipe()
        process.standardOutput = pipe
        process.standardError = pipe
        do { try process.run() } catch { return (-1, "\\(error)") }
        process.waitUntilExit()
        let data = pipe.fileHandleForReading.readDataToEndOfFile()
        return (process.terminationStatus, String(data: data, encoding: .utf8) ?? "")
    }
}

private struct LinkBox: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}
`},{path:`macos/Sources/Extension/PacketTunnelProvider.swift`,platform:`macos`,body:`import Foundation
import NetworkExtension

/// No-sudo path. This file is not built by \`build.sh\`.
/// It needs a paid Apple Developer team, the packet-tunnel entitlement, and an
/// embedded .appex. Ad-hoc signing cannot load a packet tunnel provider.
/// This extension still uses the adb TCP fallback. The default menu-bar path
/// is AOA inside the unsandboxed root helper, which a sandboxed appex cannot host.
@objc(PacketTunnelProvider)
final class PacketTunnelProvider: NEPacketTunnelProvider {
    private var link: FrameLink?
    private var engine: NatEngine?
    private var stopped = false

    override func startTunnel(options: [String: NSObject]?, completionHandler: @escaping (Error?) -> Void) {
        let settings = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: "10.66.66.2")
        let v4 = NEIPv4Settings(addresses: ["10.66.66.1"], subnetMasks: ["255.255.255.255"])
        v4.includedRoutes = [NEIPv4Route.default()]
        settings.ipv4Settings = v4
        let v6 = NEIPv6Settings(addresses: ["fd66:66::1"], networkPrefixLengths: [128])
        v6.includedRoutes = [NEIPv6Route.default()]
        settings.ipv6Settings = v6
        let dns = NEDNSSettings(servers: ["1.1.1.1", "8.8.8.8"])
        dns.matchDomains = [""]
        settings.dnsSettings = dns
        settings.mtu = 1280

        setTunnelNetworkSettings(settings) { error in
            if let error {
                completionHandler(error)
                return
            }
            do {
                let link = try FrameLink.connect(port: SpefiProto.port)
                try link.hello()
                self.link = link
                let engine = NatEngine(link: link)
                self.engine = engine
                engine.onOutgoingPacket = { [weak self] _, ip in
                    let proto: NSNumber = (ip.first ?? 0) >> 4 == 6 ? NSNumber(value: AF_INET6) : NSNumber(value: AF_INET)
                    self?.packetFlow.writePackets([Data(ip)], withProtocols: [proto])
                }
                Thread { engine.pumpPhone() }.start()
                self.readFromFlow(engine)
                completionHandler(nil)
            } catch {
                completionHandler(error)
            }
        }
    }

    private func readFromFlow(_ engine: NatEngine) {
        packetFlow.readPackets { [weak self] packets, _ in
            guard let self, !self.stopped else { return }
            for packet in packets {
                engine.ingest(ip: [UInt8](packet))
            }
            if !self.stopped { self.readFromFlow(engine) }
        }
    }

    override func stopTunnel(with reason: NEProviderStopReason, completionHandler: @escaping () -> Void) {
        stopped = true
        engine?.requestStop()
        link?.close()
        completionHandler()
    }
}
`}],I={type:`spring`,stiffness:360,damping:30,mass:.8},L=[{id:`tun`,label:`macOS · spefi-tun`,blurb:`The quiet helper on the Mac. It holds the cable and the internet path. You only click the menu-bar icon.`,test:e=>e.path.includes(`/Tun/`)||e.path.endsWith(`build.sh`)},{id:`swift`,label:`macOS · Swift`,blurb:`The menu-bar app. This is the part you see, and the spare system extension that a normal build does not use.`,test:e=>e.path.endsWith(`.swift`)&&!e.path.includes(`/Tun/`)},{id:`kt`,label:`Android · Kotlin`,blurb:`The phone app. One start button, then it stays awake and shares the mobile connection.`,test:e=>e.path.endsWith(`.kt`)},{id:`xml`,label:`Android · XML`,blurb:`The phone’s screen, words, icon, and the note that tells Android this cable belongs to Spefi.`,test:e=>e.platform===`android`&&!e.path.endsWith(`.kt`)},{id:`doc`,label:`Notes`,blurb:`The short readme, plus the paperwork macOS reads when the app opens.`,test:e=>e.platform===`doc`||e.path.endsWith(`.plist`)||e.path.endsWith(`.entitlements`)}],R={"README.md":`A short introduction: what Spefi is, and the order to open the two apps.`,"android/settings.gradle.kts":`Tells Android Studio which folders belong to the phone project.`,"android/build.gradle.kts":`Shared build settings for that project.`,"android/gradle.properties":`A few switches the build reads before it starts.`,"android/app/build.gradle.kts":`The phone app’s name, and the Android versions it runs on.`,"android/app/src/main/AndroidManifest.xml":`What the phone app is allowed to do: stay awake, use the network, and open when the cable is plugged in.`,"android/.../Protocol.kt":`The shared language both sides use, so a message from the Mac still makes sense on the phone.`,"android/.../RelayServer.kt":`The phone’s switchboard. It takes each request from the Mac and opens a real connection on mobile data.`,"android/.../CellularBinder.kt":`Keeps that connection on the mobile network, even if the phone’s Wi-Fi is on.`,"android/.../TetherService.kt":`Stays running in the background with a notification, so the phone does not fall asleep mid-transfer.`,"android/.../MainActivity.kt":`The screen on the phone, with start and stop.`,"android/.../activity_main.xml":`How that screen is laid out.`,"android/.../strings.xml":`The words on the phone screen.`,"android/.../themes.xml":`The phone screen’s colors and type.`,"android/.../ic_launcher.xml":`The phone’s app icon.`,"android/.../accessory_filter.xml":`How the phone recognizes the cable as Spefi and offers to open the app.`,"android/.../AoaIdentity.kt":`The name the phone expects the Mac to use when it introduces itself.`,"android/.../AccessoryReader.kt":`Reads the cable in large pieces so no part of a message is dropped.`,"android/.../ic_launcher_foreground.xml":`The front of the phone icon.`,"android/.../ic_launcher_background.xml":`The back of the phone icon.`,"android/.../mipmap/ic_launcher.xml":`The adaptive icon Android shows on the home screen.`,"macos/build.sh":`Builds the Mac app with one command. No paid developer account.`,"macos/Info.plist":`The Mac app’s name, and the fact that it lives in the menu bar.`,"macos/PacketTunnel.Info.plist":`Paperwork for a spare system extension. The normal app does not use it.`,"macos/Spefi.entitlements":`What the normal Mac app is allowed to do. The cable needs nothing extra.`,"macos/PacketTunnel.entitlements":`A permission only a paid Apple account can grant. Left unused.`,"macos/Sources/Shared/Protocol.swift":`The Mac’s copy of the same message language the phone speaks.`,"macos/Sources/Shared/Checksum.swift":`Checks that each network packet is intact.`,"macos/Sources/Shared/FrameLink.swift":`A backup cable path, only if you turn the debug option on.`,"macos/Sources/Shared/NatEngine.swift":`Lets Mac apps think they are online, while the phone makes the real connections.`,"macos/Sources/Tun/Utun.swift":`Opens a stand-in network port so the Mac’s Wi-Fi can stay off.`,"macos/Sources/Tun/Routes.swift":`Points the Mac’s internet at that port, and puts the old path back when you unplug.`,"macos/Sources/Tun/aoa.h":`The introduction the Mac sends down the cable, and the commands that start it.`,"macos/Sources/Tun/aoa.c":`Speaks USB to the phone and asks it to switch into tether mode.`,"macos/Sources/Tun/AoaLink.swift":`The Mac’s side of the cable once the phone has switched.`,"macos/Sources/Tun/main.swift":`Starts the link, watches it, and drops everything the moment the cable leaves.`,"macos/icon/DrawIcon.swift":`Draws the icon in the menu bar.`,"macos/Sources/App/SpefiApp.swift":`The Mac app itself.`,"macos/Sources/App/MenuContentView.swift":`The panel that opens when you click the menu-bar icon.`,"macos/Sources/App/AppModel.swift":`Remembers if you are connected, and asks for your Mac password only the first time.`,"macos/Sources/Extension/PacketTunnelProvider.swift":`An unused alternate path. It needs a paid Apple developer account.`};function z(){let[e,t]=(0,o.useState)(L[0].id),n=L.find(t=>t.id===e)??L[0],r=(0,o.useMemo)(()=>F.filter(n.test),[n]),[a,s]=(0,o.useState)(r[0]?.path??``),c=r.find(e=>e.path===a)??r[0];return(0,o.useEffect)(()=>{!r.some(e=>e.path===a)&&r[0]&&s(r[0].path)},[r,a]),(0,d.jsx)(`section`,{id:`source`,className:`scroll-mt-24 px-4 py-20 sm:px-6`,children:(0,d.jsxs)(`div`,{className:`mx-auto max-w-6xl`,children:[(0,d.jsx)(`p`,{className:`stamp`,children:`Source`}),(0,d.jsx)(`h2`,{className:`display mt-3 text-4xl text-ink sm:text-5xl`,children:`The instruments, open.`}),(0,d.jsx)(`p`,{className:`mt-4 max-w-xl text-sm leading-relaxed text-steel sm:text-base`,children:`Short notes for each file. The long version, every step of the cable, is on the GitHub page.`}),(0,d.jsx)(`div`,{className:`mt-6 flex flex-wrap gap-2`,children:L.map(n=>(0,d.jsxs)(`button`,{type:`button`,onClick:()=>t(n.id),className:`relative min-h-11 px-3 font-mono text-xs`,children:[e===n.id&&(0,d.jsx)(i.span,{layoutId:`file-group`,className:`absolute inset-0 rounded-inner bg-well`,transition:I}),(0,d.jsx)(`span`,{className:`relative ${e===n.id?`text-ink`:`text-dim`}`,children:n.label})]},n.id))}),(0,d.jsx)(`p`,{className:`mt-4 max-w-2xl text-sm leading-relaxed text-steel`,children:n.blurb}),(0,d.jsxs)(`div`,{className:`mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]`,children:[(0,d.jsx)(`ul`,{className:`max-h-80 overflow-auto rounded-card border bg-panel lg:max-h-[28rem]`,style:{borderColor:`rgba(240,244,250,0.08)`},children:r.map(e=>(0,d.jsx)(`li`,{children:(0,d.jsx)(`button`,{type:`button`,onClick:()=>s(e.path),className:`w-full px-3 py-2 text-left font-mono text-[11px] ${c?.path===e.path?`bg-well text-copper`:`text-steel`}`,children:e.path.split(`/`).slice(-2).join(`/`)})},e.path))}),(0,d.jsxs)(`div`,{className:`rounded-card border bg-panel p-5 sm:p-6`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,d.jsx)(`h3`,{className:`font-mono text-xs text-ink`,children:c?c.path.split(`/`).slice(-2).join(`/`):``}),(0,d.jsx)(`p`,{className:`mt-4 max-w-xl text-base leading-relaxed text-steel`,children:c?R[c.path]??`One piece of the two apps.`:``})]})]})]})})}function B(){return(0,o.useEffect)(()=>{let e=null;return l().then(t=>{e=t}),()=>e?.()},[]),(0,d.jsxs)(`div`,{className:`bg-void text-ink`,children:[(0,d.jsx)(`header`,{className:`glass fixed inset-x-0 top-0 z-20 border-b`,style:{borderColor:`rgba(240,244,250,0.08)`},children:(0,d.jsxs)(`div`,{className:`mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6`,children:[(0,d.jsxs)(`a`,{href:`#top`,className:`flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink`,children:[(0,d.jsx)(a,{}),`Spefi`]}),(0,d.jsxs)(`nav`,{className:`flex flex-wrap items-center gap-1 text-sm text-steel`,"aria-label":`Sections`,children:[(0,d.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#path`,children:`Path`}),(0,d.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#sandbox`,children:`Sandbox`}),(0,d.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#source`,children:`Source`})]}),(0,d.jsxs)(`div`,{className:`ml-auto flex items-center gap-2`,children:[(0,d.jsx)(`a`,{className:`min-h-11 px-3 text-sm leading-[44px] text-steel`,href:`/github`,target:`_blank`,rel:`noopener noreferrer`,children:`GitHub`}),(0,d.jsx)(_,{})]})]})}),(0,d.jsxs)(`main`,{id:`top`,children:[(0,d.jsx)(w,{}),(0,d.jsx)(m,{}),(0,d.jsx)(j,{}),(0,d.jsx)(z,{})]}),(0,d.jsxs)(`footer`,{className:`overflow-hidden px-4 pb-8 pt-16 sm:px-6`,children:[(0,d.jsxs)(`div`,{className:`mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,d.jsx)(`p`,{className:`text-sm text-dim`,children:`AOA 2.0 · interface 0 · utun · cellular`}),(0,d.jsxs)(`p`,{className:`text-sm text-dim`,children:[`© 2026`,` `,(0,d.jsx)(`a`,{href:`https://github.com/I-amLake`,target:`_blank`,rel:`noopener noreferrer`,className:`text-steel`,children:`I-amLake`}),`. All rights reserved.`]})]}),(0,d.jsx)(`p`,{className:`wordmark text-center`,children:`Spefi`})]})]})}function V(){return(0,d.jsx)(B,{})}export{V as component};