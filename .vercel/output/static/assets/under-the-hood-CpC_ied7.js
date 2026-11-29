import{i as e,n as t,r as n,t as r}from"./index-yR1-SvgG.js";var i=e(n(),1),a=!1,o=null;async function s(){if(a)return o;if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return null;a=!0;let[{default:e},t,n]=await Promise.all([r(()=>import(`./lenis-B9mkTIhM.js`),[]),r(()=>import(`./gsap-CDSk5lG8.js`),[]),r(()=>import(`./ScrollTrigger-muPj4UZS.js`),[])]),i=t.default,{ScrollTrigger:s}=n;i.registerPlugin(s);let c=new e({lerp:.1,anchors:!0,autoRaf:!1});c.on(`scroll`,s.update);let l=e=>{c.raf(e*1e3)};return i.ticker.add(l),i.ticker.lagSmoothing(0),o=()=>{i.ticker.remove(l),c.destroy(),a=!1,o=null},o}function c(){return window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}var l=t(),u=[{title:`Wi-Fi off. Still online.`,body:`macOS opens a utun interface, then installs two IPv4 /1 routes and a global DNS override to 1.1.1.1 and 8.8.8.8. The Wi-Fi service is never configured, so a dead radio cannot drop the path.`},{title:`Zero Developer Mode.`,body:`The Mac sends AOA requests 51, 52, and 53, drops that USB handle, and waits for the phone to return as 18d1:2d00 or 18d1:2d01. Only bulk interface 0 is claimed.`},{title:`32 KB bulk. Zero drops.`,body:`AccessoryReader reads 32 KB at a time and parses frames in memory. A 4-byte read would discard the rest of the USB packet. The phone holds a specialUse foreground service, a partial wake lock, and sockets bound to TRANSPORT_CELLULAR.`}],d=[{value:`300+ Mbps`,note:`Sustained 5G USB-C ceiling. Window scale 7, about an 8 MB local TCP window.`},{value:`32 KB`,note:`Single-shot AOA bulk read buffer, parsed in memory.`},{value:`0`,note:`Wi-Fi networks or Developer Options required.`},{value:`18d1:2d00`,note:`Direct IOKit interface 0 bulk pipe. --adb stays a debug fallback.`}];function f(){let e=(0,i.useRef)(null),t=(0,i.useRef)(null),[n,a]=(0,i.useState)(0);return(0,i.useEffect)(()=>{let n=t.current,i=e.current;if(!n||!i)return;let o=null,l=!1,u=null,d=c();return(async()=>{await s();let e=await r(()=>import(`./conduit-engine-Bh0RygAB.js`),[]);if(l||(o=e.mountConduit(n,d),d))return;let t=await r(()=>import(`./gsap-CDSk5lG8.js`),[]),c=(await r(()=>import(`./ScrollTrigger-muPj4UZS.js`),[])).ScrollTrigger;t.default.registerPlugin(c),u=c.create({trigger:i,start:`top top`,end:`+=280%`,pin:!0,scrub:.8,invalidateOnRefresh:!0,onUpdate:e=>{o?.setProgress(e.progress);let t=e.progress<.25?0:e.progress<.5?1:e.progress<.75?2:3;a(e=>e===t?e:t)}}),c.refresh()})(),()=>{l=!0,u?.kill(),o?.destroy()}},[]),(0,l.jsx)(`section`,{id:`path`,className:`scroll-mt-24`,children:(0,l.jsxs)(`div`,{ref:e,className:`conduit-stage`,children:[(0,l.jsx)(`canvas`,{ref:t,className:`absolute inset-0`}),(0,l.jsx)(`div`,{className:`pointer-events-none absolute inset-0`,style:{background:`linear-gradient(90deg, rgba(6,8,13,0.82) 0%, rgba(6,8,13,0.28) 42%, rgba(6,8,13,0) 68%)`}}),(0,l.jsx)(`div`,{className:`relative flex h-full items-center px-5 sm:px-10 lg:px-16`,children:(0,l.jsxs)(`div`,{className:`relative h-[24rem] w-full max-w-xl sm:h-[28rem]`,children:[u.map((e,t)=>(0,l.jsxs)(`article`,{className:`absolute inset-0 ${n===t?`beat on`:`beat`}`,children:[(0,l.jsx)(`h2`,{className:`display mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl`,children:e.title}),(0,l.jsx)(`p`,{className:`mt-4 max-w-lg text-sm leading-relaxed text-steel sm:text-base`,children:e.body})]},e.title)),(0,l.jsx)(`div`,{className:`absolute inset-0 grid grid-cols-2 content-center gap-3 ${n===3?`beat on`:`beat`}`,children:d.map(e=>(0,l.jsxs)(`article`,{className:`glass pointer-events-auto rounded-card border p-3 sm:p-4`,style:{borderColor:`rgba(240,244,250,0.12)`},children:[(0,l.jsx)(`p`,{className:`tabular font-mono text-lg text-ink sm:text-2xl`,children:e.value}),(0,l.jsx)(`p`,{className:`mt-2 text-xs leading-relaxed text-steel sm:text-sm`,children:e.note})]},e.value))})]})})]})})}var p=[{kicker:`01`,title:`The phone becomes a USB accessory`,body:`Spefi does not use adb or a SOCKS proxy. The Mac speaks Android Open Accessory 2.0: control requests 51 (protocol), 52 (identity strings), and 53 (start). Identity is manufacturer Spefi, model Tether, description USB tether, version 1, serial spefi-1. The Mac closes that USB handle and waits for the phone to come back as Google 18d1:2d00 or 18d1:2d01. Only bulk interface 0 is claimed. Interface 1 is left alone.`},{kicker:`02`,title:`Frames stay inside the USB packet`,body:`Every message is u32be body length, one type byte, u32be connection id, then payload. AccessoryReader on the phone, and AoaLink on the Mac, read 32 KB at a time and parse frames in memory. A 4-byte read would throw away the rest of the USB packet. Separately, RelayServer caps each TCP read at 12 KB, under Android’s 16 KB f_accessory bulk limit, so one cellular read always fits in one accessory write.`},{kicker:`03`,title:`The phone splices real sockets onto cellular`,body:`RelayServer accepts TCP_OPEN and UDP_OPEN, then opens a normal socket bound with CellularBinder to ConnectivityManager TRANSPORT_CELLULAR and bindProcessToNetwork. Each TCP leg is non-blocking toward the USB writer: the socket reader and the writer thread do not share one blocking call. A fresh HELLO closes every live socket and clears the connection maps before HELLO_ACK, so a reconnect cannot resume a dead flow. PONG carries the phone’s usbTxBytes as 8 big-endian bytes.`},{kicker:`04`,title:`The Mac routes through utun, never Wi-Fi`,body:`spefi-tun opens a utun interface with 2 MB send and receive buffers, falling back to 512 KB if the kernel refuses the larger size. RouteKeeper addresses it 10.66.66.1/32, then installs 0.0.0.0/1 and 128.0.0.0/1 plus IPv6 ::/1 and 8000::/1. scutil writes State:/Network/Service/Spefi/DNS (1.1.1.1 and 8.8.8.8) and State:/Network/Service/Spefi/IPv4 with OverridePrimary. The Wi-Fi service is never configured. Unplug or stop deletes those routes and both scutil keys immediately.`},{kicker:`05`,title:`One stalled flow cannot freeze the tunnel`,body:`NatEngine translates each Mac flow into the shared frame stream. If a TCP send buffer stops advancing for 15 seconds, that flow is reset and dropped. UDP flows idle out at 45 seconds. The tunnel itself stays up. A ping goes out every 2.5 seconds. If the phone link dies, pumpPhone marks linkDead, routes come down, and main.swift sets the reconnect counter so the next pass calls spefi_aoa_reset().`},{kicker:`06`,title:`The USB pipe can reset without an unplug`,body:`aoa.c treats kIOUSBPipeStalled by clearing both ends of the pipe and retrying the transfer. kIOUSBTransactionTimeout is a quiet retry, not a dead link. spefi_aoa_reset() finds the accessory and calls USBDeviceReEnumerate. Restart Tether in the menu bar requests that reset on purpose. Two failed handshakes, or a linkDead drop, do the same automatically.`},{kicker:`07`,title:`One password, then a scoped helper`,body:`Spefi does not store the Mac password in Keychain. The first Connect shows an inline password field and runs sudo once. That installs the bundled spefi-tun binary to /Library/PrivilegedHelperTools/dev.spefi.tether.tun and writes /etc/sudoers.d/spefi so only that user may run only that binary with NOPASSWD. This session also writes the current kern.boottime into dev.spefi.tether.session; a reboot no longer matches, and the helper is removed. Forever omits the session file, so later connects skip the prompt until you choose Forget, which runs --uninstall-sudoers.`}];function m(){return(0,l.jsx)(`section`,{id:`pipeline`,className:`scroll-mt-24 px-4 pt-28 pb-8 sm:px-6`,children:(0,l.jsxs)(`div`,{className:`mx-auto max-w-6xl`,children:[(0,l.jsx)(`a`,{href:`/`,className:`inline-flex min-h-11 items-center text-sm text-steel`,children:`← Back to Spefi`}),(0,l.jsx)(`p`,{className:`stamp mt-6`,children:`Under the hood`}),(0,l.jsx)(`h1`,{className:`display mt-3 max-w-3xl text-4xl text-ink sm:text-6xl`,children:`Two apps. One USB-C cable.`}),(0,l.jsx)(`p`,{className:`mt-5 max-w-2xl text-base leading-relaxed text-steel sm:text-lg`,children:`Spefi is a menu-bar Mac app and an Android foreground service that share a single framed byte stream over USB. The phone’s cellular radio is the internet. The Mac thinks it has a normal interface. Nothing in this path depends on Wi-Fi, Developer Options, or a proxy you have to leave running.`}),(0,l.jsx)(`div`,{className:`mt-10 flex flex-col gap-4`,children:p.map(e=>(0,l.jsxs)(`article`,{className:`rounded-card border bg-panel p-5 sm:p-6`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsx)(`p`,{className:`stamp`,children:e.kicker}),(0,l.jsx)(`h2`,{className:`mt-2 font-display text-2xl tracking-tight text-ink`,children:e.title}),(0,l.jsx)(`p`,{className:`mt-3 max-w-3xl text-sm leading-relaxed text-steel sm:text-base`,children:e.body})]},e.kicker))})]})})}var h=[{kicker:`01`,label:`PLUG IN`,mbps:0,density:0},{kicker:`02`,label:`REQ 51–53`,mbps:24,density:.22},{kicker:`03`,label:`18D1:2D00`,mbps:96,density:.5},{kicker:`04`,label:`UTUN LIVE`,mbps:312,density:1}];function g(){return(0,l.jsxs)(`svg`,{viewBox:`0 0 54 22`,className:`mx-2 inline-block h-[0.62em] w-[1.5em] align-[-0.08em]`,"aria-hidden":`true`,children:[(0,l.jsx)(`rect`,{x:`1`,y:`1`,width:`52`,height:`20`,rx:`10`,fill:`#141922`,stroke:`rgba(240,244,250,0.28)`}),(0,l.jsx)(`rect`,{x:`8`,y:`7`,width:`16`,height:`8`,rx:`4`,fill:`#F59E0B`}),(0,l.jsx)(`rect`,{x:`30`,y:`7`,width:`16`,height:`8`,rx:`4`,fill:`#38BDF8`})]})}function _(){let[e,t]=(0,i.useState)(3),[n,r]=(0,i.useState)(!0),a=(0,i.useRef)(null),o=(0,i.useRef)(null),s=(0,i.useRef)({stage:3,plugged:!0});s.current={stage:e,plugged:n};let c=n?h[e].mbps:0,u=y(c);return(0,i.useEffect)(()=>{let e=a.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,i=t,o=0,c=1,l=0,u=!1,d=Array.from({length:28},(e,t)=>({t:t/28,amber:t%3==0}));function f(){let e=n.parentElement;if(!e)return;let t=Math.min(window.devicePixelRatio||1,2),r=e.clientWidth,a=e.clientHeight;n.width=Math.max(1,Math.floor(r*t)),n.height=Math.max(1,Math.floor(a*t)),i.setTransform(t,0,0,t,0,0)}function p(e){let t=n.getBoundingClientRect();return e.clientX-t.left}function m(e){let t=n.getBoundingClientRect(),r=p(e),i=72+c*(t.width-144);Math.abs(r-i)<36&&(u=!0,n.setPointerCapture(e.pointerId))}function g(e){if(!u)return;let t=n.getBoundingClientRect(),r=p(e);c=Math.min(1,Math.max(0,(r-72)/Math.max(1,t.width-144))),l=0}function _(){u&&(u=!1,r(c>.62))}function v(){let e=n.parentElement,t=e?.clientWidth??320,r=e?.clientHeight??150,a=+!!s.current.plugged;u||(l+=(a-c)*.16,l*=.74,c+=l),i.clearRect(0,0,t,r);let f=r*.58,p=t-36;i.fillStyle=`#10151d`,b(i,18,f-34,28,68,8),i.fill(),i.strokeStyle=`rgba(240,244,250,0.16)`,i.stroke(),i.fillStyle=`#10151d`,b(i,p-10,f-40,26,80,6),i.fill(),i.stroke();let m=52+c*(p-36-42);i.strokeStyle=`#1c2430`,i.lineWidth=14,i.lineCap=`round`,i.beginPath(),i.moveTo(44,f),i.lineTo(m,f),i.stroke(),i.strokeStyle=`#F59E0B`,i.lineWidth=2,i.beginPath(),i.moveTo(44,f-3),i.lineTo(m-8,f-3),i.stroke(),i.strokeStyle=`#38BDF8`,i.beginPath(),i.moveTo(44,f+3),i.lineTo(m-8,f+3),i.stroke(),i.fillStyle=`#252c38`,b(i,m-10,f-12,22,24,8),i.fill();let g=s.current.plugged?h[s.current.stage].density:0,_=Math.round(4+g*24);if(c>.9)for(let e=0;e<_;e+=1){let t=d[e];t.t+=.004+g*.012,t.t>1&&--t.t;let n=48+t.t*(m-36-24);i.fillStyle=t.amber?`#FBBF24`:`#7DD3FC`,i.beginPath(),i.arc(n,f+(t.amber?-3:3),2.2,0,Math.PI*2),i.fill()}i.fillStyle=`#5b6475`,i.font=`11px JetBrains Mono, ui-monospace, monospace`,i.fillText(`ANDROID`,18,f-46),i.fillText(`MACBOOK`,p-54,f-52),o=requestAnimationFrame(v)}return f(),n.addEventListener(`pointerdown`,m),n.addEventListener(`pointermove`,g),n.addEventListener(`pointerup`,_),window.addEventListener(`resize`,f),o=requestAnimationFrame(v),()=>{cancelAnimationFrame(o),n.removeEventListener(`pointerdown`,m),n.removeEventListener(`pointermove`,g),n.removeEventListener(`pointerup`,_),window.removeEventListener(`resize`,f)}},[]),(0,i.useEffect)(()=>{let e=o.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,r=t,i=Array.from({length:48},()=>c),a=0,l=0,u=performance.now();function d(e){let t=e-u;if(u=e,l+=t,l>180){l=0,i.shift();let t=s.current.plugged?h[s.current.stage].mbps:0,n=t===0?0:Math.sin(e/280)*6;i.push(Math.max(0,t+n))}let o=Math.min(window.devicePixelRatio||1,2),c=n.clientWidth||160,f=n.clientHeight||42;n.width=Math.floor(c*o),n.height=Math.floor(f*o),r.setTransform(o,0,0,o,0,0),r.clearRect(0,0,c,f),r.beginPath(),i.forEach((e,t)=>{let n=t/(i.length-1)*c,a=f-4-e/360*(f-8);t===0?r.moveTo(n,a):r.lineTo(n,a)}),r.strokeStyle=`#38BDF8`,r.lineWidth=1.5,r.stroke(),a=requestAnimationFrame(d)}return a=requestAnimationFrame(d),()=>cancelAnimationFrame(a)},[c]),(0,l.jsxs)(`section`,{className:`relative overflow-hidden px-4 pb-8 pt-24 sm:px-6 sm:pt-28`,children:[(0,l.jsx)(v,{}),(0,l.jsxs)(`div`,{className:`relative mx-auto max-w-6xl`,children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Zero Wi-Fi`}),(0,l.jsxs)(`h1`,{className:`reveal display mt-4 max-w-4xl text-5xl text-ink sm:text-7xl`,children:[`300 Mbps 5G`,(0,l.jsxs)(`span`,{className:`mt-2 block`,children:[`over one `,(0,l.jsx)(g,{}),` cable.`]})]}),(0,l.jsx)(`p`,{className:`reveal mt-6 max-w-xl text-base leading-relaxed text-steel sm:text-lg`,children:`Direct AOA 2.0 USB-C tethering from Android to MacBook. Zero Wi-Fi needed, zero ADB, zero sleep drops.`}),(0,l.jsxs)(`div`,{className:`mt-10 grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]`,children:[(0,l.jsxs)(`div`,{className:`relative`,role:`tablist`,"aria-label":`Connection stages`,children:[(0,l.jsx)(`div`,{className:`absolute left-3 right-3 top-3 h-px`,style:{background:`rgba(240,244,250,0.14)`}}),(0,l.jsx)(`div`,{className:`grid grid-cols-4 gap-2`,children:h.map((n,i)=>{let a=i===e;return(0,l.jsxs)(`button`,{type:`button`,role:`tab`,"aria-selected":a,onClick:()=>{t(i),r(!0)},className:`relative min-h-11 pt-6 text-left`,children:[(0,l.jsx)(`span`,{className:`absolute left-0 top-[9px] size-2.5 rounded-full border`,style:{borderColor:a?`#F59E0B`:`rgba(240,244,250,0.28)`,background:a?`#F59E0B`:`#06080D`}}),(0,l.jsx)(`span`,{className:`stamp block`,children:n.kicker}),(0,l.jsx)(`span`,{className:`mt-1 block font-mono text-[11px] sm:text-xs ${a?`text-ink`:`text-dim`}`,children:n.label})]},n.label)})})]}),(0,l.jsxs)(`aside`,{className:`glass hairline w-full rounded-card p-4`,children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Throughput`}),(0,l.jsxs)(`p`,{className:`display tabular mt-2 text-5xl text-ink`,children:[Math.round(u),(0,l.jsx)(`span`,{className:`ml-2 font-mono text-sm font-normal tracking-normal text-steel`,children:`Mbps`})]}),(0,l.jsx)(`div`,{className:`mt-3 h-11`,children:(0,l.jsx)(`canvas`,{ref:o,className:`spark-canvas h-11 w-full`})}),(0,l.jsx)(`div`,{className:`mt-3 flex flex-wrap gap-1.5`,children:[`WI-FI: OFF`,`ADB: OFF`,`BUFFER: 32 KB`].map(e=>(0,l.jsx)(`span`,{className:`rounded-full border px-2 py-1 font-mono text-[10px] text-steel`,style:{borderColor:`rgba(240,244,250,0.14)`},children:e},e))})]})]}),(0,l.jsx)(`div`,{className:`relative mt-6 h-36 sm:h-40`,children:(0,l.jsx)(`canvas`,{ref:a,className:`bus-canvas h-full w-full touch-none`,"aria-label":`Drag the USB-C plug to unplug the simulated cable`})}),(0,l.jsx)(`p`,{className:`mt-3 max-w-sm text-xs text-dim`,children:`Drag the plug head. Routes drop the moment the cable leaves the port.`})]})]})}function v(){let e=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let t=e.current;if(!t)return;let n=t.getContext(`2d`);if(!n)return;let r=t,i=n,a=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,o=0,s=performance.now();function c(){let e=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(1,r.clientWidth),n=Math.max(1,r.clientHeight);r.width=Math.floor(t*e),r.height=Math.floor(n*e),i.setTransform(e,0,0,e,0,0)}function l(e){let t=Math.max(1,r.clientWidth),n=Math.max(1,r.clientHeight);if(e<=2){let e=i.createLinearGradient(0,0,t,n);e.addColorStop(0,`#070a10`),e.addColorStop(.55,`#0a1016`),e.addColorStop(1,`#101820`),i.fillStyle=e,i.fillRect(0,0,t,n),i.fillStyle=`rgba(245,158,11,0.045)`,i.fillRect(t*.12,n*.22,t*.28,2),i.fillStyle=`rgba(56,189,248,0.05)`,i.fillRect(t*.48,n*.58,t*.26,2);return}let a=e;for(let e=0;e<n;e+=a)for(let r=0;r<t;r+=a){let o=r/t,s=8+e/n*10+o*6;i.fillStyle=`rgb(${s} ${s+2} ${s+8})`,i.fillRect(r,e,a+.5,a+.5)}}function u(e){let t=a?1:Math.min(1,(e-s)/900),n=1-(1-t)**3;l(t>=1?1:Math.max(16,64-n*48)),t<1&&(o=requestAnimationFrame(u))}return c(),window.addEventListener(`resize`,c),o=requestAnimationFrame(u),()=>{cancelAnimationFrame(o),window.removeEventListener(`resize`,c)}},[]),(0,l.jsx)(`canvas`,{ref:e,className:`pointer-events-none absolute inset-0 h-full w-full`,"aria-hidden":`true`})}function y(e){let[t,n]=(0,i.useState)(e),r=(0,i.useRef)(e);return(0,i.useEffect)(()=>{let t=0;if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){r.current=e,n(e);return}let i=()=>{r.current+=(e-r.current)*.08,Math.abs(e-r.current)<.4?(r.current=e,n(e)):(n(r.current),t=requestAnimationFrame(i))};return t=requestAnimationFrame(i),()=>cancelAnimationFrame(t)},[e]),t}function b(e,t,n,r,i,a){e.beginPath(),e.roundRect(t,n,r,i,a)}var x=(0,i.createContext)({});function S(e){let t=(0,i.useRef)(null);return t.current===null&&(t.current=e()),t.current}var C=typeof window<`u`?i.useLayoutEffect:i.useEffect,w=(0,i.createContext)(null);function T(e,t){e.indexOf(t)===-1&&e.push(t)}function E(e,t){let n=e.indexOf(t);n>-1&&e.splice(n,1)}var D=(e,t,n)=>n>t?t:n<e?e:n,O={},k=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),ee=e=>typeof e==`object`&&!!e,te=e=>/^0[^.\s]+$/u.test(e);function ne(e){let t;return()=>(t===void 0&&(t=e()),t)}var A=e=>e,j=(...e)=>e.reduce((e,t)=>n=>t(e(n))),re=(e,t,n)=>{let r=t-e;return r?(n-e)/r:1},M=class{constructor(){this.subscriptions=[]}add(e){return T(this.subscriptions,e),()=>this.remove(e)}remove(e){E(this.subscriptions,e)}notify(e,t,n){let r=this.subscriptions.length;if(r){if(r===1)this.subscriptions[0](e,t,n);else for(let i=0;i<r;i++){let r=this.subscriptions[i];r&&r(e,t,n)}}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}},N=e=>e*1e3,P=e=>e/1e3,ie=(e,t)=>t?1e3/t*e:0,ae=(e,t,n)=>e*(3*(1-e)*((1-e)*t+e*n)+e*e);function oe(e,t,n,r){return e===t&&n===r?A:i=>{let a=0,o=1,s=i;for(let t=0;;t++){s>=a&&s<=o||(s=(a+o)/2);let r=ae(s,e,n)-i;if(r*r<1e-28||t===40)break;r>0?o=s:a=s,s-=r*1e-7/(ae(s+1e-7,e,n)-i-r)}return ae(s,t,r)}}var se=e=>t=>t<=.5?e(2*t)/2:(2-e(2*(1-t)))/2,ce=e=>t=>1-e(1-t),le=oe(.33,1.53,.69,.99),ue=ce(le),de=se(ue),fe=e=>e>=1?1:(e*=2)<1?.5*ue(e):.5*(2-2**(-10*(e-1))),pe=e=>1-Math.sin(Math.acos(e)),me=ce(pe),he=se(pe),ge=oe(.42,0,1,1),_e=oe(0,0,.58,1),ve=oe(.42,0,.58,1),ye=e=>Array.isArray(e)&&typeof e[0]!=`number`,be=e=>Array.isArray(e)&&typeof e[0]==`number`,xe={linear:A,easeIn:ge,easeInOut:ve,easeOut:_e,circIn:pe,circInOut:he,circOut:me,backIn:ue,backInOut:de,backOut:le,anticipate:fe},Se=e=>typeof e==`string`,Ce=e=>{if(be(e)){let[t,n,r,i]=e;return oe(t,n,r,i)}return Se(e)?xe[e]:e},F={delta:0,timestamp:0,isProcessing:!1},we;function Te(){we=void 0}var I={now:()=>(we===void 0&&I.set(F.isProcessing||O.useManualTiming?F.timestamp:performance.now()),we),set:e=>{we=e,queueMicrotask(Te)}},Ee=e=>Math.round(e*1e5)/1e5,De=e=>t=>typeof t==`string`&&t.startsWith(e),Oe=De(`--`),ke=De(`var(--`),Ae=e=>ke(e)?je.test(e.split(`/*`)[0].trim()):!1,je=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;function Me(e){return typeof e==`string`&&e.split(`/*`)[0].includes(`var(--`)}var Ne={test:e=>typeof e==`number`,parse:parseFloat,transform:e=>e},Pe={...Ne,transform:e=>D(0,1,e)},Fe={...Ne,default:1},Ie=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function Le(e){return e==null}var Re=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ze=(e,t)=>n=>!!(typeof n==`string`&&Re.test(n)&&n.startsWith(e)||t&&!Le(n)&&Object.prototype.hasOwnProperty.call(n,t)),Be=(e,t,n)=>r=>{if(typeof r!=`string`)return r;let[i,a,o,s]=r.match(Ie);return{[e]:parseFloat(i),[t]:parseFloat(a),[n]:parseFloat(o),alpha:s===void 0?1:parseFloat(s)}},Ve=e=>D(0,255,e),He={...Ne,transform:e=>Math.round(Ve(e))},Ue={test:ze(`rgb`,`red`),parse:Be(`red`,`green`,`blue`),transform:({red:e,green:t,blue:n,alpha:r=1})=>`rgba(`+He.transform(e)+`, `+He.transform(t)+`, `+He.transform(n)+`, `+Ee(Pe.transform(r))+`)`},We=(e,t,n)=>{let r=e.substring(1+t*n,1+(t+1)*n);return n>1?r:r+r};function Ge(e){let t=e.length>5?2:1,n=We(e,3,t);return{red:parseInt(We(e,0,t),16),green:parseInt(We(e,1,t),16),blue:parseInt(We(e,2,t),16),alpha:n?parseInt(n,16)/255:1}}var Ke={test:ze(`#`),parse:Ge,transform:Ue.transform},qe=e=>({test:t=>typeof t==`string`&&t.endsWith(e)&&t.split(` `).length===1,parse:parseFloat,transform:t=>`${t}${e}`}),L=qe(`deg`),R=qe(`%`),z=qe(`px`),Je=qe(`vh`),Ye=qe(`vw`),Xe={...R,parse:e=>R.parse(e)/100,transform:e=>R.transform(e*100)},Ze={test:ze(`hsl`,`hue`),parse:Be(`hue`,`saturation`,`lightness`),transform:({hue:e,saturation:t,lightness:n,alpha:r=1})=>`hsla(`+Math.round(e)+`, `+R.transform(Ee(t))+`, `+R.transform(Ee(n))+`, `+Ee(Pe.transform(r))+`)`},B={test:e=>Ue.test(e)||Ke.test(e)||Ze.test(e),parse:e=>Ue.test(e)?Ue.parse(e):Ze.test(e)?Ze.parse(e):Ke.parse(e),transform:e=>typeof e==`string`?e:e.hasOwnProperty(`red`)?Ue.transform(e):Ze.transform(e),getAnimatableNone:e=>{let t=B.parse(e);return t.alpha=0,B.transform(t)}},Qe=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu,$e=new RegExp(Ie.source),et=new RegExp(Qe.source,`i`);function tt(e){return isNaN(e)&&typeof e==`string`&&($e.test(e)||et.test(e))}var nt=`number`,rt=`color`,it=`var`,at=`var(`,ot="${}",st=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)(?![a-z]*\()/giu;function ct(e){let t=e.toString();return $e.test(t)||et.test(t)}function lt(e){let t=e.toString(),n=[],r={color:[],number:[],var:[]},i=[],a=0;return{values:n,split:t.replace(st,e=>(B.test(e)?(r.color.push(a),i.push(rt),n.push(B.parse(e))):e.startsWith(at)?(r.var.push(a),i.push(it),n.push(e)):(r.number.push(a),i.push(nt),n.push(parseFloat(e))),++a,ot)).split(ot),indexes:r,types:i}}function ut(e){return lt(e).values}function dt({split:e,types:t}){let n=e.length;return r=>{let i=``;for(let a=0;a<n;a++)if(i+=e[a],r[a]!==void 0){let e=t[a];i+=e===nt?Ee(r[a]):e===rt?B.transform(r[a]):r[a]}return i}}function ft(e){return dt(lt(e))}var pt=e=>typeof e==`number`?0:B.test(e)?B.getAnimatableNone(e):e,mt=(e,t)=>typeof e==`number`?t?.trim().endsWith(`/`)?e:0:pt(e);function ht(e){let t=lt(e);return dt(t)(t.values.map((e,n)=>mt(e,t.split[n])))}var V={test:tt,parse:ut,createTransformer:ft,getAnimatableNone:ht};function gt(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*(2/3-n)*6:e}function _t({hue:e,saturation:t,lightness:n,alpha:r}){e/=360,t/=100,n/=100;let i=0,a=0,o=0;if(!t)i=a=o=n;else{let r=n<.5?n*(1+t):n+t-n*t,s=2*n-r;i=gt(s,r,e+1/3),a=gt(s,r,e),o=gt(s,r,e-1/3)}return{red:Math.round(i*255),green:Math.round(a*255),blue:Math.round(o*255),alpha:r}}function vt(e,t){return n=>n>0?t:e}var H=(e,t,n)=>e+(t-e)*n,yt=(e,t,n)=>{let r=e*e,i=n*(t*t-r)+r;return i<0?0:Math.sqrt(i)},bt=[Ke,Ue,Ze],xt=e=>bt.find(t=>t.test(e));function St(e){let t=xt(e);if(!t)return!1;let n=t.parse(e);return t===Ze&&(n=_t(n)),n}var Ct=(e,t)=>{let n=St(e),r=St(t);if(!n||!r)return vt(e,t);let i={...n};return e=>(i.red=yt(n.red,r.red,e),i.green=yt(n.green,r.green,e),i.blue=yt(n.blue,r.blue,e),i.alpha=H(n.alpha,r.alpha,e),Ue.transform(i))},wt=new Set([`none`,`hidden`]);function Tt(e,t){return wt.has(e)?n=>n<=0?e:t:n=>n>=1?t:e}function Et(e,t){return n=>H(e,t,n)}function Dt(e){return typeof e==`number`?Et:typeof e==`string`?Ae(e)?vt:B.test(e)?Ct:jt:Array.isArray(e)?Ot:typeof e==`object`?B.test(e)?Ct:kt:vt}function Ot(e,t){let n=[...e],r=n.length,i=e.map((e,n)=>Dt(e)(e,t[n]));return e=>{for(let t=0;t<r;t++)n[t]=i[t](e);return n}}function kt(e,t){let n={...e,...t},r={};for(let i in n)e[i]!==void 0&&t[i]!==void 0&&(r[i]=Dt(e[i])(e[i],t[i]));return e=>{for(let t in r)n[t]=r[t](e);return n}}function At(e,t){let n=[],r={color:0,var:0,number:0};for(let i=0;i<t.values.length;i++){let a=t.types[i],o=e.indexes[a][r[a]],s=e.values[o]??0;n[i]=s,r[a]++}return n}var jt=(e,t)=>{let n=lt(e),r=lt(t);return n.indexes.var.length===r.indexes.var.length&&n.indexes.color.length===r.indexes.color.length&&n.indexes.number.length>=r.indexes.number.length?wt.has(e)&&!r.values.length||wt.has(t)&&!n.values.length?Tt(e,t):j(Ot(At(n,r),r.values),dt(r)):vt(e,t)},Mt=/^(-?(?:\d+(?:\.\d*)?|\.\d+))([a-z%]*)$/iu;function Nt(e,t){let n=Mt.exec(e);if(!n)return;let r=Mt.exec(t);if(!r||n[2]!==r[2])return;let i=n[2],a=parseFloat(n[1]),o=parseFloat(r[1]);return e=>Ee(H(a,o,e))+i}function Pt(e,t,n){if(typeof e==`number`&&typeof t==`number`&&typeof n==`number`)return H(e,t,n);if(typeof e==`string`&&typeof t==`string`){let n=Nt(e,t);if(n)return n}return Dt(e)(e,t)}var Ft=[`setup`,`read`,`resolveKeyframes`,`preUpdate`,`update`,`preRender`,`render`,`postRender`];function It(e){let t=new Set,n=new Set,r=!1,i=!1,a,o=new Set,s={delta:0,timestamp:0,isProcessing:!1};function c(t){o.has(t)&&(n.add(t),e()),(a=t)(s)}let l={schedule:(e,i=!1,s=!1)=>{let c=s&&r,l=c?t:n;return i&&o.add(e),c&&e!==a&&l.delete(e),l.add(e),e},cancel:e=>{n.delete(e),o.delete(e)},process:e=>{if(s=e,r){i=!0;return}r=!0;let o=t;t=n,n=o,t.forEach(c),t.clear(),a=void 0,r=!1,i&&(i=!1,l.process(e))}};return l}var Lt=40;function Rt(e,t,n={delta:0,timestamp:0,isProcessing:!1}){let r=!1,i=!0,a=()=>r=!0,o=Ft.reduce((e,t)=>(e[t]=It(a),e),{}),{setup:s,read:c,resolveKeyframes:l,preUpdate:u,update:d,preRender:f,render:p,postRender:m}=o,h=()=>{let a=O.useManualTiming,o=a?n.timestamp:performance.now();r=!1,a||(n.delta=i?1e3/60:Math.max(Math.min(o-n.timestamp,Lt),1)),n.timestamp=o,n.isProcessing=!0,s.process(n),c.process(n),l.process(n),u.process(n),d.process(n),f.process(n),p.process(n),m.process(n),n.isProcessing=!1,r&&t&&(i=!1,e(h))},g=()=>{r=!0,i=!0,n.isProcessing||e(h)};return{schedule:Ft.reduce((e,t)=>{let n=o[t];return e[t]=(e,t=!1,i=!1)=>(r||g(),n.schedule(e,t,i)),e},{}),cancel:e=>{for(let t=0;t<Ft.length;t++)o[Ft[t]].cancel(e)},state:n,steps:o}}var{schedule:U,cancel:W,steps:zt}=Rt(typeof requestAnimationFrame<`u`?requestAnimationFrame:A,!0,F),Bt=e=>{let t=({timestamp:t})=>e(t);return{start:(e=!0)=>U.update(t,e),stop:()=>W(t),now:()=>F.isProcessing?F.timestamp:I.now()}},Vt=(e,t,n=10)=>{let r=``,i=Math.max(Math.round(t/n),2);for(let t=0;t<i;t++)r+=Math.round(e(t/(i-1))*1e4)/1e4+`, `;return`linear(${r.substring(0,r.length-2)})`},Ht=2e4;function Ut(e,t=50,n=Ht,r){let i=0,a=e.next(i);for(r?.push(a.value);!a.done&&i<n;)i+=t,a=e.next(i),r?.push(a.value);return i>=n?1/0:i}function Wt(e,t=100,n){let{keyframes:r,velocity:i}=e,a=r&&r[r.length-1]-r[0],o=n({...e,velocity:i&&a?i*t/a:i,keyframes:[0,t]}),s=Math.min(Ut(o),Ht);return{type:`keyframes`,ease:e=>o.next(s*e).value/t,duration:P(s)}}var Gt=100,Kt=10,qt=1,Jt=800,Yt=.3,Xt=.3,Zt=.01,Qt=2,$t=.005,en=.5,tn=.01,nn=10,rn=.05,an=e=>e<0?1/Math.max(1+e,rn):Math.max(1-e,rn);function on(e,t){if(!(e>1))return 1;let n=Math.sqrt(e*e-1),r=e-n,i=e+n,a=2*n*Math.exp(-t)*(1+t);return ln(e=>i*Math.exp(-r*e)-r*Math.exp(-i*e)-a,e=>Math.exp(-i*e)-Math.exp(-r*e),t)/t}function sn(e,t){return e*Math.sqrt(1-t*t)}var cn=12;function ln(e,t,n){let r=n;for(let n=1;n<cn;n++)r-=e(r)/t(r);return r}var un=.001;function dn({duration:e=Jt,bounce:t=Yt}){let n,r,i=an(t);e=D(tn,nn,P(e)),i<1?(n=t=>{let n=t*i,r=n*e,a=sn(t,i),o=Math.exp(-r);return un-n/a*o},r=t=>{let r=t*i*e,a=i*i*t*t*e,o=Math.exp(-r),s=sn(t*t,i);return(-n(t)+un>0?-1:1)*-a*o/s}):(n=t=>-.001+Math.exp(-t*e)*(t*e+1),r=t=>Math.exp(-t*e)*(-t*(e*e)));let a=5/e,o=ln(n,r,a),s=o*on(i,o*e),c=s*s;return{stiffness:c,damping:i*2*Math.sqrt(c),duration:N(e)}}var fn=(e,t)=>(t?e>=0:e>0)&&e<1/0;function pn(e,t){if(fn(e,t))return e}function mn(e){let t=pn(e.stiffness),n=pn(e.damping,!0),r=pn(e.mass),i={...e,stiffness:t??Gt,damping:n??Kt,mass:r??qt,isResolvedFromDuration:!1,isTimeDefined:(t??n??r)===void 0&&(e.duration!==void 0||e.bounce!==void 0)};if(i.isTimeDefined){if(e.visualDuration){let t=an(e.bounce||0),n=2*Math.PI/(e.visualDuration*1.2)*on(t,2*Math.PI/1.2);i.stiffness=n*n,i.damping=2*t*Math.sqrt(i.stiffness)}else Object.assign(i,dn(i)),i.isResolvedFromDuration=!0;(!fn(i.stiffness)||!fn(i.damping,!0))&&(i.stiffness=Gt,i.damping=Kt)}return i}function hn(e=Xt,t=Yt){let n=typeof e==`object`?e:{visualDuration:e,keyframes:[0,1],bounce:t},r=n.keyframes[0],i=n.keyframes[n.keyframes.length-1],a={done:!1,value:r},{stiffness:o,damping:s,mass:c,duration:l,isResolvedFromDuration:u,isTimeDefined:d}=mn({...n}),f=e=>u?0:-P(e),p=s/(2*Math.sqrt(o*c)),m=P(Math.sqrt(o/c)),h=p*m,g={target:i,delta:i-r,velocity:f(n.velocity)||0,restSpeed:0,restDelta:0},_=()=>{let e=Math.abs(g.delta)<5;g.restSpeed=n.restSpeed||(e?Zt:Qt),g.restDelta=n.restDelta||(e?$t:en)};_();let v,y,b;if(p<1){let e=sn(m,p),t={A:0,sinC:0,cosC:0,t:-1,env:0,sin:0,cos:0};b=()=>{t.A=(g.velocity+h*g.delta)/e,t.sinC=h*t.A+g.delta*e,t.cosC=h*g.delta-t.A*e};let n=n=>{n!==t.t&&(t.t=n,t.env=Math.exp(-h*n),t.sin=Math.sin(e*n),t.cos=Math.cos(e*n))};v=e=>(n(e),g.target-t.env*(t.A*t.sin+g.delta*t.cos)),y=e=>(n(e),t.env*(t.sinC*t.sin+t.cosC*t.cos))}else if(p===1){v=e=>g.target-Math.exp(-m*e)*(g.delta+(g.velocity+m*g.delta)*e);let e={C:0};b=()=>{e.C=g.velocity+m*g.delta},y=t=>Math.exp(-m*t)*(m*e.C*t-g.velocity)}else{let e=m*Math.sqrt(p*p-1),t=h-e,n=h+e,r=e<1||d?1/0:300/e,i=(e,t)=>Math.exp(t>r?(h-e)*r-h*t:-e*t),a={S:0,F:0};b=()=>{let t=(g.velocity+h*g.delta)/e;a.S=(g.delta+t)/2,a.F=(g.delta-t)/2},v=e=>g.target-a.S*i(t,e)-a.F*i(n,e),y=e=>t*a.S*i(t,e)+n*a.F*i(n,e)}b();let x=u&&l||null,S={calculatedDuration:x,retarget:(e,t)=>{g.target=e[e.length-1],g.delta=g.target-e[0],g.velocity=f(t),n.restSpeed&&n.restDelta||_(),S.calculatedDuration=x,a.done=!1,b()},velocity:e=>N(y(e)),next:e=>{let t=v(e);if(u)a.done=e>=l;else{let n=N(y(e));a.done=Math.abs(n)<=g.restSpeed&&Math.abs(g.target-t)<=g.restDelta}return a.value=a.done?g.target:t,a},toString:()=>{let e=Math.min(Ut(S),Ht),t=Vt(t=>S.next(e*t).value,e,30);return e+`ms `+t}};return S}var gn=Object.assign(hn,{applyToOptions:e=>{let t=Wt(e,100,hn);return e.ease=t.ease,e.duration=N(t.duration),e.type=`keyframes`,e}});function _n({keyframes:e,velocity:t=0,power:n=.8,timeConstant:r=325,bounceDamping:i=10,bounceStiffness:a=500,modifyTarget:o,min:s,max:c,restDelta:l=.5,restSpeed:u}){let d=e[0],f={done:!1,value:d},p=e=>e<s||e>c,m=e=>s===void 0?c:c===void 0||Math.abs(s-e)<Math.abs(c-e)?s:c,h=n*t,g=d+h,_=o?o(g):g;_!==g&&(h=_-d);let v=e=>-h*Math.exp(-e/r),y=e=>{let t=v(e);f.done=Math.abs(t)<=l,f.value=f.done?_:e?_+t:d},b,x,S=e=>{p(f.value)&&(b=e,x=gn({keyframes:[f.value,m(f.value)],velocity:-v(e)/r*1e3,damping:i,stiffness:a,restDelta:l,restSpeed:u}))};return S(0),{calculatedDuration:null,next:e=>{let t=!1;return!x&&b===void 0&&(t=!0,y(e),S(e)),b!==void 0&&e>=b?x.next(e-b):(!t&&y(e),f)}}}function vn(e,t,n){let r=[],i=O.mix||Pt,a=e.length-1;for(let o=0;o<a;o++){let a=n?.(e[o],e[o+1])||i(e[o],e[o+1]);t&&(a=j(Array.isArray(t)?t[o]||A:t,a)),r.push(a)}return r}function yn(e,t,{clamp:n=!0,ease:r,mixer:i}={}){let a=e.length;if(a===1)return()=>t[0];if(a===2&&t[0]===t[1])return()=>t[1];let o=e[0]===e[1];e[0]>e[a-1]&&(e=[...e].reverse(),t=[...t].reverse());let s=vn(t,r,i),c=s.length,l=n=>{if(o&&n<e[0])return t[0];let r=0;if(c>1)for(;r<e.length-2&&!(n<e[r+1]);r++);let i=re(e[r],e[r+1],n);return s[r](i)};return n?t=>l(D(e[0],e[a-1],t)):l}function bn(e,t){let n=e[e.length-1];for(let r=1;r<=t;r++){let i=re(0,t,r);e.push(H(n,1,i))}}function xn(e){let t=[0];return bn(t,e.length-1),t}function Sn(e,t){return e.map(e=>e*t)}function Cn(e,t){return e.map(()=>t||ve).splice(0,e.length-1)}function G({duration:e=300,keyframes:t,times:n,ease:r=`easeInOut`,mixer:i}){let a=typeof t[0]==`number`?void 0:i,o=ye(r)?r.map(Ce):Ce(r)||ve,s={done:!1,value:t[0]},c=-1;if(!a){for(let e=1;e<t.length;e++)if(t[e]!==t[e-1]){if(c>=0){c=-2;break}c=e-1}}if(c>=0){let r=n&&n.length===t.length?n:xn(t),i=r[c]*e,a=r[c+1]*e,l=t[c],u=t[c+1],d=Array.isArray(o)?o[c]:o,f=(O.mix||Pt)(l,u),p=t.length-2;return{calculatedDuration:e,next:t=>(s.value=c&&t<i?f(0):c<p&&(t>=a||!e)?typeof u==`number`?u:f(1):f(d(t>=a||!e?1:t<=i?0:(t-i)/(a-i))),s.done=t>=e,s)}}let l=yn(Sn(n&&n.length===t.length?n:xn(t),e),t,{ease:Array.isArray(o)?o:Cn(t,o),mixer:a});return{calculatedDuration:e,next:t=>(s.value=l(t),s.done=t>=e,s)}}var wn=5;function Tn(e,t,n){let r=Math.max(t-wn,0);return ie(n-e(r),t-r)}function En(e,t,n=0){return t<=0?n:e.velocity?e.velocity(t):Tn(t=>e.next(t).value,t,e.next(t).value)}function Dn(e,{repeat:t,repeatType:n=`loop`},r,i=1){let a,o,s=0;for(let t=0;t<e.length;t++){let n=e[t];n!==null&&(s++||(a=n),o=n)}let c=i<0||t&&n!==`loop`&&t%2==1?0:s-1;return!c||r===void 0?c?o:a:r}var On={decay:_n,inertia:_n,tween:G,keyframes:G,spring:gn};function kn(e){typeof e.type==`string`&&(e.type=On[e.type])}var An=40,jn=(e,t)=>t-e>An&&!O.useManualTiming?t:e;function Mn(e,t){return{kind:e,animation:t,timestamp:I.now(),frameTimestamp:F.timestamp,frameIsProcessing:F.isProcessing}}function Nn(e,t,n){let r=globalThis.__MOTION_INSPECT__;if(r)try{r({...Mn(`animation-start`,e),options:n?{...t,...n}:t})}catch{}}function Pn(e,t){let n=globalThis.__MOTION_INSPECT__;if(n)try{n({...Mn(`layout-animation-start`,e),node:t})}catch{}}var Fn=class{constructor(){this.isResolved=!1}get finished(){return this._finished||=this.isResolved?Promise.resolve():new Promise(e=>{this._resolve=e}),this._finished}updateFinished(){this._finished=this._resolve=void 0,this.isResolved=!1}notifyFinished(){this.isResolved=!0,this._resolve?.()}then(e,t){return this.finished.then(e,t)}},In=e=>e/100,Ln=e=>Math.round(e*1e4)/1e4,Rn=class extends Fn{constructor(e){super(),this.state=`idle`,this.startTime=null,this.isStopped=!1,this.currentTime=0,this.holdTime=null,this.playbackSpeed=1,this.delayState={done:!1,value:void 0},this.stop=()=>{let{motionValue:e}=this.options,t=I.now();e&&e.updatedAt!==t&&this.tick(e.updatedAt=t),this.isStopped=!0,this.state!==`idle`&&(this.teardown(),this.options.onStop?.())},this.options=e,this.initAnimation(),this.play(),e.autoplay===!1&&this.pause(),Nn(this,this.options)}initAnimation(){let{options:e}=this;kn(e);let{type:t=G,repeat:n=0,repeatDelay:r=0,repeatType:i,velocity:a=0}=e,{keyframes:o}=e,s=t||G;this.mixKeyframes=void 0,s!==G&&typeof o[0]!=`number`&&(this.mixKeyframes=j(In,e.mixer?.(o[0],o[1])||Pt(o[0],o[1])),o=[0,100]);let c=s(o===e.keyframes?e:{...e,keyframes:o});i===`mirror`&&(this.mirroredGenerator=s({...e,keyframes:[...o].reverse(),velocity:-a})),c.calculatedDuration===null&&(c.calculatedDuration=Ut(c));let{calculatedDuration:l}=c;this.calculatedDuration=l,this.resolvedDuration=l+r,this.totalDuration=this.resolvedDuration*(n+1)-r,this.generator=c}updateTime(e){this.currentTime=this.holdTime??Math.round(e-this.startTime)*this.playbackSpeed}tick(e,t=!1){let{generator:n,totalDuration:r,calculatedDuration:i}=this;if(this.startTime===null)return n.next(0);let{delay:a=0,keyframes:o,type:s,onUpdate:c,finalKeyframe:l}=this.options;this.startTime===this.pendingStartTime&&(this.startTime=jn(this.startTime,e)),this.pendingStartTime=void 0,this.speed>0?this.startTime=Math.min(this.startTime,e):this.speed<0&&(this.startTime=Math.min(e-r/this.speed,this.startTime)),t?this.currentTime=e:this.updateTime(e);let u=this.currentTime-a*(this.playbackSpeed>=0?1:-1),d=this.playbackSpeed>=0?u<0:u>r;this.currentTime=Math.max(u,0),this.state===`finished`&&this.holdTime===null&&(this.currentTime=r);let f=this.generate(this.currentTime,d),{done:p}=f;d||(p=this.playbackSpeed>=0?i<1/0?this.currentTime>=r:p:this.currentTime<=0);let m=this.holdTime===null&&(this.state===`finished`||this.state===`running`&&p);return m&&s!==_n&&(f.value=Dn(o,this.options,l,this.speed)),c&&c(f.value),m&&this.finish(),f}at(e){return this.holdTime??Ln((e-this.startTime)*this.playbackSpeed)}sampleAt(e,t){let{options:n,totalDuration:r}=this,i=this.at(e)-(n.delay||0);return i>=r&&n.type!==_n?Dn(n.keyframes,n,t?void 0:n.finalKeyframe):this.generate(Math.max(i,0),i<0).value}generate(e,t){let{generator:n,totalDuration:r,mixKeyframes:i,mirroredGenerator:a,resolvedDuration:o}=this,{keyframes:s,repeat:c,repeatType:l,repeatDelay:u}=this.options,d=e,f=n;if(c){let t=Math.min(e,r)/o,n=Math.floor(t),i=t%1;!i&&t>=1&&(i=1),i===1&&n--,n=Math.min(n,c+1),n%2&&(l===`reverse`?(i=1-i,u&&(i-=u/o)):l===`mirror`&&(f=a)),d=D(0,1,i)*o}let p;return t?(this.delayState.value=s[0],p=this.delayState):p=f.next(d),i&&!t&&(p.value=i(p.value)),p}get duration(){return P(this.calculatedDuration)}get iterationDuration(){return this.duration+P(this.options.delay??0)}get time(){return P(this.currentTime)}set time(e){this.state===`finished`&&this.updateFinished(),e=N(e),this.currentTime=e,this.startTime===null||this.holdTime!==null||this.playbackSpeed===0?this.holdTime=e:this.driver&&(this.startTime=this.driver.now()-e/this.playbackSpeed),this.driver?this.driver.start(!1):(this.startTime=0,this.state=`paused`,this.holdTime=e,this.tick(e))}getGeneratorVelocity(){return En(this.generator,this.currentTime,this.options.velocity)}get speed(){return this.playbackSpeed}set speed(e){let t=this.playbackSpeed!==e;t&&this.driver&&this.updateTime(I.now()),this.playbackSpeed=e,t&&this.driver&&(this.time=P(this.currentTime))}play(){if(this.isStopped)return;let{driver:e=Bt,startTime:t}=this.options;this.driver||=e(e=>this.tick(e)),this.options.onPlay?.();let n=this.driver.now();this.state===`finished`?(this.updateFinished(),this.startTime=n):this.holdTime===null?this.startTime||=t??(this.pendingStartTime=n):this.startTime=n-this.holdTime/(this.playbackSpeed||1),this.state===`finished`&&this.speed<0&&(this.startTime+=this.calculatedDuration),this.holdTime=null,this.state=`running`,this.driver.start()}pause(){this.state=`paused`,this.updateTime(I.now()),this.holdTime=this.currentTime}complete(){this.state!==`running`&&this.play(),this.state=`finished`,this.holdTime=null}finish(){this.notifyFinished(),this.teardown(),this.state=`finished`,this.options.onComplete?.()}cancel(){this.holdTime=null,this.startTime=0,this.tick(0),this.teardown(),this.options.onCancel?.()}teardown(){this.state=`idle`,this.driver?.stop(),this.driver=void 0,this.startTime=this.holdTime=null}sample(e){return this.startTime=0,this.tick(e,!0)}attachTimeline(e){return this.options.allowFlatten&&(this.options.type=`keyframes`,this.options.ease=`linear`,this.initAnimation()),this.driver?.stop(),e.observe(this)}},zn=new Set([`brightness`,`contrast`,`saturate`,`opacity`]);function Bn(e){let[t,n]=e.slice(0,-1).split(`(`);if(t===`drop-shadow`)return e;let[r]=n.match(Ie)||[];if(!r)return e;let i=n.replace(r,``),a=+!!zn.has(t);return r!==n&&(a*=100),t+`(`+a+i+`)`}var Vn=/\b([a-z-]*)\(.*?\)/gu,Hn={...V,getAnimatableNone:e=>{let t=e.match(Vn);return t?t.map(Bn).join(` `):e}},Un={...V,getAnimatableNone:e=>{let t=V.parse(e);return V.createTransformer(e)(t.map(e=>typeof e==`number`?0:typeof e==`object`?{...e,alpha:1}:e))}},Wn={...Ne,transform:Math.round},Gn={rotate:L,pathRotation:L,rotateX:L,rotateY:L,rotateZ:L,scale:Fe,scaleX:Fe,scaleY:Fe,scaleZ:Fe,skew:L,skewX:L,skewY:L,distance:z,translateX:z,translateY:z,translateZ:z,x:z,y:z,z,perspective:z,transformPerspective:z,opacity:Pe,originX:Xe,originY:Xe,originZ:z},Kn={borderWidth:z,borderTopWidth:z,borderRightWidth:z,borderBottomWidth:z,borderLeftWidth:z,borderRadius:z,borderTopLeftRadius:z,borderTopRightRadius:z,borderBottomRightRadius:z,borderBottomLeftRadius:z,width:z,maxWidth:z,height:z,maxHeight:z,top:z,right:z,bottom:z,left:z,inset:z,insetBlock:z,insetBlockStart:z,insetBlockEnd:z,insetInline:z,insetInlineStart:z,insetInlineEnd:z,padding:z,paddingTop:z,paddingRight:z,paddingBottom:z,paddingLeft:z,paddingBlock:z,paddingBlockStart:z,paddingBlockEnd:z,paddingInline:z,paddingInlineStart:z,paddingInlineEnd:z,margin:z,marginTop:z,marginRight:z,marginBottom:z,marginLeft:z,marginBlock:z,marginBlockStart:z,marginBlockEnd:z,marginInline:z,marginInlineStart:z,marginInlineEnd:z,fontSize:z,backgroundPositionX:z,backgroundPositionY:z,...Gn,zIndex:Wn,fillOpacity:Pe,strokeOpacity:Pe,numOctaves:Wn},qn={...Kn,color:B,backgroundColor:B,outlineColor:B,fill:B,stroke:B,borderColor:B,borderTopColor:B,borderRightColor:B,borderBottomColor:B,borderLeftColor:B,filter:Hn,WebkitFilter:Hn,mask:Un,WebkitMask:Un},Jn=e=>qn[e],Yn=new Set([Hn,Un]),Xn,Zn,Qn;function $n(e,t){if(e===Xn&&t===Zn)return Qn;let n=Jn(e);return Yn.has(n)||(n=V),Qn=n.getAnimatableNone?n.getAnimatableNone(t):void 0,Xn=e,Zn=t,Qn}function er(e){for(let t=1;t<e.length;t++)e[t]??(e[t]=e[t-1])}var tr=e=>e*180/Math.PI,nr=e=>ir(tr(Math.atan2(e[1],e[0]))),rr={x:4,y:5,translateX:4,translateY:5,scaleX:0,scaleY:3,scaleZ:()=>1,scale:e=>(Math.abs(e[0])+Math.abs(e[3]))/2,rotate:nr,rotateZ:nr,skewX:e=>tr(Math.atan(e[1])),skewY:e=>tr(Math.atan(e[2])),skew:e=>(Math.abs(e[1])+Math.abs(e[2]))/2},ir=e=>(e%=360,e<0&&(e+=360),e),ar=nr,or=e=>Math.hypot(e[0],e[1]),sr=e=>Math.hypot(e[4],e[5]),cr={x:12,y:13,z:14,translateX:12,translateY:13,translateZ:14,scaleX:or,scaleY:sr,scaleZ:e=>Math.hypot(e[8],e[9],e[10]),scale:e=>(or(e)+sr(e))/2,rotateX:e=>ir(tr(Math.atan2(e[6],e[5]))),rotateY:e=>ir(tr(Math.atan2(-e[2],e[0]))),rotateZ:ar,rotate:ar,skewX:e=>tr(Math.atan(e[4])),skewY:e=>tr(Math.atan(e[1])),skew:e=>(Math.abs(e[1])+Math.abs(e[4]))/2};function lr(e){return+!!e.includes(`scale`)}function ur(e,t){if(!e||e===`none`)return lr(t);let n=e.match(/^matrix(3d)?\(([-\d.e\s,]+)\)$/u);if(!n)return lr(t);let r=(n[1]?cr:rr)[t],i=n[2].split(`,`).map(e=>parseFloat(e));return typeof r==`function`?r(i):i[r]}var dr=(e,t)=>{let{transform:n=`none`}=getComputedStyle(e);return ur(n,t)},K=[`transformPerspective`,`x`,`y`,`z`,`translateX`,`translateY`,`translateZ`,`scale`,`scaleX`,`scaleY`,`scaleZ`,`rotate`,`rotateX`,`rotateY`,`rotateZ`,`skew`,`skewX`,`skewY`],fr=new Set([...K,`pathRotation`]),pr=e=>e===Ne||e===z,mr=new Set([`x`,`y`,`z`]),hr=K.filter(e=>!mr.has(e));function gr(e){let t=[];return hr.forEach(n=>{let r=e.getValue(n);if(r!==void 0){let e=r.get(),i=+!!n.startsWith(`scale`);if(e===i)return;t.push([n,e]),r.set(i)}}),t}var _r=new Set([`bottom`,`right`]);function vr(e,t,n,r,i,a){let o=parseFloat(e);if(!isNaN(o))return o;let{min:s,max:c}=t()[n],l=c-s;return a===`border-box`?l:l-parseFloat(r)-parseFloat(i)}var yr=({transform:e})=>ur(e,`x`),br=({transform:e})=>ur(e,`y`),xr={width:({width:e,paddingLeft:t=`0`,paddingRight:n=`0`,boxSizing:r},i)=>vr(e,i,`x`,t,n,r),height:({height:e,paddingTop:t=`0`,paddingBottom:n=`0`,boxSizing:r},i)=>vr(e,i,`y`,t,n,r),top:({top:e})=>parseFloat(e),left:({left:e})=>parseFloat(e),bottom:({top:e},t)=>{let{y:n}=t();return parseFloat(e)+(n.max-n.min)},right:({left:e},t)=>{let{x:n}=t();return parseFloat(e)+(n.max-n.min)},x:yr,y:br,translateX:yr,translateY:br},Sr=new Set,Cr=!1,wr=!1,Tr=!1;function Er(){if(wr){let e=[],t=new Set,n=new Set;Sr.forEach(r=>{r.needsMeasurement&&(e.push(r),t.add(r.element),_r.has(r.name)&&n.add(r.element))});let r=new Map;n.forEach(e=>{let t=gr(e);t.length&&(r.set(e,t),e.render())}),e.forEach(e=>e.measureInitialState()),t.forEach(e=>{e.render();let t=r.get(e);t&&t.forEach(([t,n])=>{e.getValue(t)?.set(n)})}),e.forEach(e=>e.measureEndState()),e.forEach(e=>{e.suspendedScrollY!==void 0&&window.scrollTo(0,e.suspendedScrollY)})}wr=!1,Cr=!1,Sr.forEach(e=>e.complete(Tr)),Sr.clear()}function Dr(){Sr.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&(wr=!0)})}function Or(){Tr=!0,Dr(),Er(),Tr=!1}function kr(e,t,n){if(typeof e==`string`){if(k(e)||te(e))return parseFloat(e);if(!V.test(e)&&V.test(n))return $n(t,n)}return e??void 0}var Ar=class{constructor(e,t,n,r,i,a=!1){this.state=`pending`,this.isAsync=!1,this.needsMeasurement=!1,this.unresolvedKeyframes=[...e],this.onComplete=t,this.name=n,this.motionValue=r,this.element=i,this.isAsync=a}scheduleResolve(){this.state=`scheduled`,this.isAsync?(Sr.add(this),Cr||(Cr=!0,U.read(Dr),U.resolveKeyframes(Er))):(this.readKeyframes(),this.complete())}readKeyframes(){let{unresolvedKeyframes:e,name:t,element:n,motionValue:r}=this;if(e[0]===null){let i=r?.get(),a=e[e.length-1];if(i!==void 0)e[0]=i;else if(n&&t){let r=kr(n.readValue(t,a),t,a);r!==void 0&&(e[0]=r)}e[0]===void 0&&(e[0]=a),r&&i===void 0&&r.set(e[0])}er(e)}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(e=!1){this.state=`complete`,this.onComplete(this.unresolvedKeyframes,this.finalKeyframe,e),Sr.delete(this)}cancel(){this.state===`scheduled`&&(Sr.delete(this),this.state=`pending`)}resume(){this.state===`pending`&&this.scheduleResolve()}},jr=e=>e.startsWith(`--`);function Mr(e,t,n){jr(t)?e.style.setProperty(t,n):e.style[t]=n}var Nr={};function Pr(e,t){let n=ne(e);return()=>Nr[t]??n()}var Fr=Pr(()=>window.ScrollTimeline!==void 0,`scrollTimeline`),Ir=Pr(()=>{try{document.createElement(`div`).animate({opacity:0},{easing:`linear(0, 1)`})}catch{return!1}return!0},`linearEasing`),Lr=([e,t,n,r])=>`cubic-bezier(${e}, ${t}, ${n}, ${r})`,Rr={linear:`linear`,ease:`ease`,easeIn:`ease-in`,easeOut:`ease-out`,easeInOut:`ease-in-out`,circIn:Lr([0,.65,.55,1]),circOut:Lr([.55,0,1,.45]),backIn:Lr([.31,.01,.66,-.59]),backOut:Lr([.33,1.53,.69,.99])};function zr(e,t){if(e)return typeof e==`function`?Ir()?Vt(e,t):`ease-out`:be(e)?Lr(e):Array.isArray(e)?e.map(e=>zr(e,t)||Rr.easeOut):Rr[e]}function Br(e,t,n,{delay:r=0,duration:i=300,repeat:a=0,repeatType:o=`loop`,ease:s=`easeOut`,times:c}={},l=void 0){let u={[t]:n};c&&(u.offset=c);let d=zr(s,i);Array.isArray(d)&&(u.easing=d);let f={delay:r,duration:i,easing:Array.isArray(d)?`linear`:d,fill:`both`,iterations:a+1,direction:o===`reverse`?`alternate`:`normal`};return l&&(f.pseudoElement=l),e.animate(u,f)}function Vr(e){return typeof e==`function`&&`applyToOptions`in e}function Hr({type:e,...t}){return Vr(e)&&Ir()?e.applyToOptions(t):(t.duration??=300,t.ease??=`easeOut`,t)}var Ur=class extends Fn{constructor(e){if(super(),this.finishedTime=null,this.isStopped=!1,this.manualStartTime=null,!e)return;let{element:t,name:n,keyframes:r,pseudoElement:i,allowFlatten:a=!1,finalKeyframe:o,onComplete:s}=e;this.isPseudoElement=!!i,this.allowFlatten=a,this.options=e;let c=Hr(e);this.animation=Br(t,n,r,c,i),c.autoplay===!1&&this.animation.pause(),this.animation.onfinish=this.onFinish=()=>{if(this.animation.onfinish=null,this.finishedTime=this.time,!i){let e=Dn(r,this.options,o,this.speed);this.updateMotionValue?.(e),Mr(t,n,e),this.animation.cancel()}s?.(),this.notifyFinished()},Nn(this,e,c)}play(){this.isStopped||(this.manualStartTime=null,this.animation.onfinish=this.onFinish,this.animation.play(),this.state===`finished`&&this.updateFinished())}pause(){this.animation.pause()}complete(){this.isStopped||(this.animation.onfinish=this.onFinish),this.animation.finish?.()}cancel(){this.animation.onfinish=null;try{this.animation.cancel()}catch{}}stop(){this.isStopped||(this.isStopped=!0,this.state!==`idle`&&this.finishedTime===null&&(this.updateMotionValue?this.updateMotionValue():this.commitStyles(),this.isPseudoElement||this.cancel()))}commitStyles(){let e=this.options?.element;!this.isPseudoElement&&e?.isConnected&&this.animation.commitStyles?.()}get duration(){let e=this.animation.effect?.getComputedTiming?.().duration||0;return P(Number(e))}get iterationDuration(){let{delay:e=0}=this.options||{};return this.duration+P(e)}get time(){return P(Number(this.animation.currentTime)||0)}set time(e){let t=this.finishedTime!==null;this.manualStartTime=null,this.finishedTime=null,this.animation.currentTime=N(e),t&&(this.animation.pause(),this.updateFinished())}get speed(){return this.animation.playbackRate}set speed(e){e<0&&(this.finishedTime=null),this.animation.playbackRate=e}get state(){return this.finishedTime===null?this.animation.playState:`finished`}get startTime(){return this.manualStartTime??Number(this.animation.startTime)}set startTime(e){this.manualStartTime=this.animation.startTime=e}attachTimeline({timeline:e,onAttach:t,observe:n}){return this.allowFlatten&&this.animation.effect?.updateTiming({easing:`linear`}),this.animation.onfinish=this.onFinish=null,e&&Fr()?(this.animation.timeline=e,t?.(this.animation),A):n(this)}},Wr={anticipate:fe,backInOut:de,circInOut:he};function Gr(e){return e in Wr}function Kr(e){typeof e.ease==`string`&&Gr(e.ease)&&(e.ease=Wr[e.ease])}var qr=class extends Ur{constructor(e){Kr(e),kn(e),super(e),e.startTime!==void 0&&e.autoplay!==!1&&(this.startTime=e.startTime),this.options=e}elapsed(){return this.state===`running`?(I.now()-this.startTime)*this.speed:this.time*1e3}sample(e){if(!this.sampler){let{motionValue:e,onUpdate:t,onComplete:n,onPlay:r,onStop:i,element:a,...o}=this.options;this.sampler=new Rn({...o,autoplay:!1}),this.sampler.stop()}return this.sampler.sample(Math.max(0,e)).value}liveValue(){let{state:e}=this;if(e===`running`||e===`paused`)return this.sample(this.elapsed())}updateMotionValue(e){let{motionValue:t,element:n,name:r}=this.options;if(!t)return;if(e!==void 0){t.set(e);return}let{speed:i}=this,a=this.elapsed(),o=this.state===`running`&&i?D(0,10,a):0,s=this.sample(a);n&&r&&Mr(n,r,s),t.setWithVelocity(this.sample(a-o*Math.sign(i)),s,o/Math.abs(i||1))}},Jr=(e,t)=>t!==`zIndex`&&!!(typeof e==`number`||Array.isArray(e)||typeof e==`string`&&(V.test(e)||e===`0`)&&!e.startsWith(`url(`));function Yr(e){let t=e[0];if(e.length===1)return!0;for(let n=0;n<e.length;n++)if(e[n]!==t)return!0}function Xr(e,t,n,r){let i=e[0];if(i===null)return!1;if(t===`display`||t===`visibility`)return!0;let a=e[e.length-1],o=Jr(i,t),s=Jr(a,t);return!o||!s?!1:Yr(e)||(n===`spring`||Vr(n))&&r}function Zr(e){e.duration=0,e.type=`keyframes`}var Qr=new Set([`opacity`,`clipPath`,`filter`,`transform`]),$r=/^(?:oklch|oklab|lab|lch|color|color-mix|light-dark)\(/;function ei(e){for(let t=0;t<e.length;t++)if(typeof e[t]==`string`&&$r.test(e[t]))return!0;return!1}var ti=({mixer:e,keyframes:t})=>e&&typeof t[0]!=`number`&&t.some((n,r)=>r&&e(t[r-1],n)),ni=new Set([`color`,`backgroundColor`,`outlineColor`,`fill`,`stroke`,`borderColor`,`borderTopColor`,`borderRightColor`,`borderBottomColor`,`borderLeftColor`]),ri=()=>!O.useManualTiming&&Object.hasOwnProperty.call(Element.prototype,`animate`);function ii(e){let{motionValue:t,name:n,repeatDelay:r,repeatType:i,damping:a,type:o,keyframes:s}=e;if(!n||!(Qr.has(n)||ni.has(n)))return!1;let c=t?.owner?.current;if(!(c instanceof HTMLElement)&&!(c instanceof SVGElement))return!1;let{onUpdate:l,transformTemplate:u}=t.owner.getProps();return ri()&&(Qr.has(n)||ni.has(n)&&ei(s))&&(n!==`transform`||!u)&&!l&&!r&&i!==`mirror`&&a!==0&&o!==`inertia`&&!ti(e)}var ai=(e,t)=>t&&typeof e==`number`?t.transform(e):e,oi={x:`translateX`,y:`translateY`,z:`translateZ`,transformPerspective:`perspective`},si=K.length,ci={},li=(e,t,n=ai(t,Gn[e]))=>(ci[e]||(ci[e]=(oi[e]||e)+`(`))+n+`)`,ui=(e,t)=>(typeof t==`number`?t:parseFloat(t))===+!!e.startsWith(`scale`);function di(e,t,n){let r=``;for(let i=0;i<si;i++){let a=K[i],o=e[a];if(o===void 0)continue;let s=n&&(t[a]=ai(o,Kn[a]));ui(a,o)||(r+=li(a,o,s||void 0)+` `)}let i=e.pathRotation;return i&&(r+=li(`rotate`,i)),r=r.trim(),n?n(t,r):r||`none`}var fi=new WeakMap,pi=200,mi=.001,hi=.1,gi=.001,_i=100,vi=100,yi=new Set([`linear`,`easeIn`,`easeOut`,`easeInOut`]),bi=e=>yi.has(e),xi=new WeakMap,Si=(e,t)=>{let n=xi.get(e);return n?.[0]!==t&&(n=[t,`linear(`+xn(Array(t+1)).map(t=>Ln(e(t))+` `+Ln(t*100)+`%`)+`)`],xi.set(e,n)),n[1]},Ci=(e,t)=>Math.min(pi,Math.max(2,Math.ceil((t-e)/10))),wi=(e,t)=>Math.abs(e-t)<=mi,Ti=(e,t)=>e-t,Ei=(e,t,n)=>xn(Array(n+1)).map(n=>H(e,t,n)),Di=e=>e.motionValue.owner,Oi=e=>fi.get(e),ki=({state:e})=>e===`idle`||e===`finished`,Ai=(e,t)=>e.latestValues?e.latestValues[t]:e.getValue(t)?.get(),ji=({name:e,motionValue:t})=>e&&K.includes(e)&&t?.owner?.current instanceof HTMLElement&&ri()&&Ir();function Mi(e){let t=Di(e),{onUpdate:n,transformTemplate:r}=t.getProps();return!e.isHandoff&&!n&&!e.hasOnUpdate&&!r&&e.type!==`inertia`&&(Ai(t,`transform`)||`none`)===`none`&&!Ai(t,`pathRotation`)&&!t.projection?.isProjecting()&&!ti(e)}var Ni=class{constructor(e,t,n,r){this.element=e,this.update=t,this.makeDriver=n,this.animation=r}get js(){return this.driver||=this.makeDriver(this.update)}now(){return this.driver||this.makeDriver!==Bt?this.js.now():F.isProcessing?F.timestamp:I.now()}start(e=!0){let t=Oi(this.element);!t||t.isJS?this.js.start(e):t.schedule(!1,!e)}stopJS(){this.driver?.stop()}stop(){this.stopJS();let e=Oi(this.element);e&&!e.isFinishing&&e.release(this.animation)}},Pi,Fi=class extends Rn{constructor(e){let t=Di(e).current,{driver:n=Bt}=e,r,i=Mi(e);e.driver=e=>new Ni(t,e,n,r),super(e),r=this;let a=this.driver;a&&(a.animation=this),this.canAccelerate=i;let{stop:o}=this;this.stop=()=>{this.isAccelerated()&&this.sync(),o()}}offsets(){let{keyframes:e,times:t}=this.options;return t||(this.offsetsOf!==e&&(this.offsetsOf=e,this.cachedOffsets=xn(e)),this.cachedOffsets)}get group(){return Oi(Di(this.options).current)}get js(){return this.driver?.js}stopJS(){this.driver?.stopJS()}get name(){return this.options.name}timing(){let{startTime:e,speed:t,totalDuration:n}=this,{delay:r=0,repeatType:i}=this.options;return this.holdTime===null?n===1/0?[e+r/t,this.resolvedDuration*(i===`loop`?1:2)/t||1]:[e+(r+n)/t,0]:[1/0,0]}isAccelerated(){let{group:e,state:t}=this;return e?.tracks.has(this)&&!e.isJS&&this.canAccelerate&&(t===`running`||t===`paused`)}liveValue(){return this.isAccelerated()?this.sampleAt(I.now()):void 0}tween(){let{keyframes:e,type:t,repeat:n,delay:r=0}=this.options,i=-1;if(n||t!==G||this.holdTime!==null)return;for(let t=1;t<e.length;t++)if(e[t]!==e[t-1]){if(i>=0)return;i=t-1}let{ease:a}=this.options;ye(a)&&(a=a[i]);let o=this.offsets(),s=e=>this.startTime+(r+o[e]*this.totalDuration)/this.speed;if(i>=0){let e=be(a)?Lr(a):bi(a)?Rr[a]:Ce(a);return[s(i),s(i+1),typeof e==`string`||wi(e(0),0)&&wi(e(1),1)?e:void 0]}}boundaries(e,t){let{startTime:n,speed:r,resolvedDuration:i,options:a}=this,{delay:o=0,repeat:s=0,repeatDelay:c=0,repeatType:l,type:u}=a,d=(u||G)===G?this.offsets():[0,1],f=n+o/r,p=[];if(this.holdTime!==null||!(i>0))return p;for(let n=Math.max(0,Math.floor((e-f)*r/i));n<=s;n++){let a=f+n*i/r;if(a>t)break;for(let o of d){let s=a+(n%2&&l&&l!==`loop`?1-o:o)*(i-c)/r;s>e&&s<t&&p.push(s)}}return p}numberAt(e){return parseFloat(this.sampleAt(e,!0))}sync(){let e=I.now(),t=this.sampleAt(e,!0);this.options.motionValue.setWithVelocity(this.holdTime===null?this.sampleAt(e-10,!0):t,t,10)}play(){this.isStopped||((this.group||Ri(Di(this.options))).tracks.add(this),super.play())}pause(){super.pause(),this.isAccelerated()&&this.group.schedule(!1)}complete(){super.complete();let{group:e}=this;e&&!e.isJS&&this.tick(I.now())}get time(){return this.isAccelerated()?P(D(0,this.totalDuration,this.at(I.now())-(this.options.delay||0))):super.time}set time(e){(Pi??=Object.getOwnPropertyDescriptor(Rn.prototype,`time`).set).call(this,e)}attachTimeline(e){return this.canAccelerate=!1,this.group?.demote(!0),super.attachTimeline(e)}},Ii,Li=e=>{Ii||queueMicrotask(()=>{let e=Ii;Ii=void 0,e.forEach(e=>e())}),(Ii||=[]).push(e)};function Ri(e){let t=e.current,n=new Set,r=new Map,i={},a=[],o=new Map,s=[],c=!1,l=!1,u=!1,d=!1,f=-1/0,p,m=1/0,h,g=e=>{for(let t of n)if(t.name===e)return!0},_=(t,n)=>{let o={};for(let s of t===void 0?K:a){let a=r.get(s),c=t===void 0?Ai(e,s):a?a.sampleAt(n>t&&!a.timing()[1]?n:t):i[s];c!==void 0&&(o[s]=c)}return o},v=(e,t)=>{let n=``;for(let r in e){let i=e[r];(!t||!ui(r,i))&&(n+=li(r,i)+` `)}return(t?n.trim():n)||`none`},y=(e,t)=>v(_(e,t)),b=(e=_())=>{t.style.transform=v(e,!0)},x=e=>{e.onfinish=e.oncancel=null,e.cancel()},S=(e=!0)=>{clearTimeout(p),m=1/0,h=void 0,e&&b(),s.forEach(({animation:e})=>x(e)),s=[]},C=(e,n)=>new Animation(new KeyframeEffect(t,e,n)),w=(e,t,n=1/0)=>{let r={animation:e,offset:t,end:n};e.startTime=I.now()+t,n<1/0&&(e.onfinish=()=>{r.isDone=!0,s.some(e=>e.end===1/0)&&(x(e),s=s.filter(e=>e!==r)),M.schedule(!1)}),e.oncancel=()=>s.includes(r)&&M.demote(),s.push(r)},T=(e,t,n)=>{let r=(t,n)=>Math.abs(e(n)-e(t)),i=r(t,n);for(;n-t>.01;){let e=(t+n)/2;r(t,e)>r(e,n)?n=e:t=e}return r(t,n)>i/2?[t,n]:[]},E=(e,t,n,r)=>{let i=Ci(t,n);if(r.length*4>i)return;let a;for(let r of e){let e=r.numberAt(t),i=(r.numberAt((t+n)/2)-e)/(r.numberAt(n)-e);if(i===i){if(a===void 0)a=i;else if(!wi(i,a))return}}let o=Ei(t,n,i).concat(r).sort(Ti),s=e=>re(t,n,e),c,l;for(let n of e){let e=n.numberAt(t),r=o.map(t=>n.numberAt(t)-e),i=r[r.length-1],a=r.some(e=>Math.abs(e)*mi>Math.abs(i))?0:i,s=r.map(e=>a?e/a:e);if(a&&!c)c=s,l=t=>(n.numberAt(t)-e)/a;else if(s.some((e,t)=>!wi(e,a&&c[t])))return}if(!c||c.every((e,t)=>wi(e,s(o[t]))))return`linear`;let u=[],d=(e,t=l(e))=>u.push(Ln(t)+` `+Ln(s(e)*100)+`%`);return c.forEach((e,t)=>{t&&Math.abs(e-c[t-1])>.2&&T(l,o[t-1],o[t]).forEach(e=>d(e)),d(o[t],e)}),`linear(`+u+`)`},D=(e,t,n,r)=>{let i=[t],a=[],o=n,s=t;for(let r of e){let e=r.tween();if(e?.[2]!==`linear`){let[i,c]=r.timing(),[l,u]=e||[t,c?n:i];o=Math.min(o,l),s=Math.max(s,u),a.push(r)}}o=Math.max(t,o),s=Math.min(n,s);let c=(e,t)=>a.every(n=>!(Math.abs(n.numberAt((e+t)/2)-(n.numberAt(e)+n.numberAt(t))/2)>(n.name.startsWith(`scale`)?gi:hi))),l=(t,n,r)=>{if(n-t<1||c(t,n))i.push(n);else if(r<4)l(t,(t+n)/2,r+1),l((t+n)/2,n,r+1);else{for(let r of e)i.push(...T(e=>r.numberAt(e),t,n));i.push(n)}},u=s>o?Ei(o,s,Math.ceil((s-o)/100)):[];u.push(n);for(let e of r)u.push(e,Math.min(e+.01,n));let d=t;for(let e of u.sort(Ti))e>d&&l(d,e,0),d=e;return i.sort(Ti)},O=e=>{let t;for(let n of e){let e=n.tween();if(!e||t&&(Math.abs(e[0]-t[0])>1||Math.abs(e[1]-t[1])>1))return;t=[e[0],e[1],!t||e[2]===t[2]?e[2]:void 0]}return t},k=(e,t,n,r,i={fill:`both`},a)=>{let o=r?[]:e.flatMap(e=>e.boundaries(t,n)),s=r||E(e,t,n,o),c=s?[t,n]:D(e,t,n,o),l=c.map(e=>y(e,a)),u={transform:l};return s||(u.offset=c.map(e=>re(t,n,e))),l.every(e=>e===l[0])&&(b(_(t,a)),u=null),C(u,{...i,duration:n-t,easing:s||`linear`})},ee=e=>{let t=I.now()+e;t<m&&(clearTimeout(p),m=t,p=setTimeout(()=>{m=1/0,M.schedule(!1)},e))},te=t=>{let c=t,l=0,u=0,d=[],f=[],p=new Set;r.clear(),o=new Map;for(let e of n){r.set(e.name,e);let[n,i]=e.timing(),a=n===1/0;if(o.set(e,[e.at(t),e.speed,a]),!a){if(e.speed<0)return;if(i){if(l){let e=(n-u)/i;if(Math.abs(i-l)>1||Math.abs(e-Math.round(e))*l>1)return}else l=i,u=n;f.push(e)}else p.add(n);d.push(e),c=Math.max(c,n)}}i={},a=K.filter(t=>{if(r.has(t))return!0;let n=i[t]=Ai(e,t);return n!==void 0&&!ui(t,n)}),S(!1);let m=!l&&O(d);try{if(c>t){let e;if(m&&m[1]>t){let[n,r,i]=m;if(n-t>vi)return d.forEach(e=>e.sync()),ee(h=n-t-vi),!0;e=typeof i==`string`?i:i?Si(i,Ci(n,r)):E(d,n,r,[]),e&&w(k(d,n,r,e,{fill:`both`,endDelay:c-r}),n-t,c-n)}e||w(k(d,t,c),0,c-t),p.forEach(e=>e<c-1&&w(C(null,{duration:e-t}),0,e-t))}if(l){let e=u+Math.floor((c-u)/l)*l;w(k(f,e,e+l,void 0,{iterations:1/0,iterationStart:(c-e)/l,fill:`forwards`},c),c-t)}}catch{return}return s.length||S(),!0},ne=(e,t)=>{let r,i=0;for(let t of n){let n=o.get(t);if(!n)return!1;let[a,c,l]=n,u=t.at(e),d=t.timing()[0]===1/0;if(l){if(d&&(u===a||!s.length))continue;return!1}let f=(u-a)/c,p=d?0:t.speed/c;if(r===void 0)r=f,i=p;else if(Math.abs(f-r)>1||p!==i)return!1}if(r===void 0)return!0;if(!s.length){if(h===void 0||t&&i)return!1;if(i){let e=(h-r)/i;if(e<1)return!1;ee(e)}return!0}for(let{offset:e,end:n,isDone:i}of s){let a=r-e;if(n<1/0&&(i?a<n-1:a<0&&(t||e<=0)||a>=n))return!1}for(let{animation:t,offset:n,isDone:a}of s){if(a)continue;let o=r-n;i&&t.updatePlaybackRate&&t.playState===`running`&&Math.abs(Number(t.currentTime)-o)<20?t.playbackRate!==i&&t.updatePlaybackRate(i):i?(t.playbackRate!==i&&(t.playbackRate=i),t.startTime=e-o/i):(t.startTime=null,t.currentTime=o)}return!0},A=()=>!n.size&&(u=!0,Oi(t)===M&&fi.delete(t),M.isJS||S(),!0),j=()=>{let t=I.now();if(M.isJS||(M.isFinishing=!0,n.forEach(n=>{let[r,a]=n.timing();n.state===`running`&&n.speed>0&&!a&&r<=t+1&&(n.complete(),i[n.name]=Ai(e,n.name),o.has(n)||(c=!0))}),M.isFinishing=!1),l=!1,u||(n.forEach(e=>ki(e)&&n.delete(e)),A()))return;for(let e of n)if(!e.canAccelerate)return M.demote(!0);M.isJS&&(M.isJS=!1,c=!0,n.forEach(e=>e.stopJS()));let r=c,a=d;if(c=d=!1,r||!ne(t,a)){if(a){if(t-f<_i)return M.demote();f=t}if(!te(t))return M.demote()}else if(h!==void 0&&!a)return;n.forEach(e=>e.timing()[0]===1/0&&e.sync())},M={tracks:n,isJS:!1,isFinishing:!1,schedule(e,t){u||(c||=e,d||=!!t,l||(l=!0,F.isProcessing?U.render(j,!1,!0):Li(j)))},release(e){ki(e)&&n.delete(e),A()||M.schedule(!0)},check(){if(!M.isJS){for(let t in i)if(Ai(e,t)!==i[t]&&!g(t))return M.schedule(!0,!0)}},demote(e){if(!(M.isJS||u))return n.forEach(t=>{t.isAccelerated()&&t.sync(),e||(t.canAccelerate=!1)}),M.isJS=!0,o=new Map,S(),n.forEach(e=>e.state===`running`&&e.js?.start()),!0}};return fi.set(t,M),M}var zi=class extends Fn{constructor(e){super(),this.stop=()=>{this._animation&&(this._animation.stop(),this.stopTimeline?.()),this.keyframeResolver?.cancel()},this.createdAt=I.now();let{keyframes:t,name:n,motionValue:r,element:i}=e,a=e;a.autoplay??=!0,a.delay??=0,a.type??=`keyframes`,a.repeat??=0,a.repeatDelay??=0,a.repeatType??=`loop`;let o=i?.KeyframeResolver||Ar;this.keyframeResolver=new o(t,(e,t,n)=>this.onKeyframesResolved(e,t,a,!n),n,r,i),this.keyframeResolver?.scheduleResolve()}onKeyframesResolved(e,t,n,r){this.keyframeResolver=void 0;let{name:i,type:a,velocity:o,delay:s,isHandoff:c,onUpdate:l}=n;this.resolvedAt=I.now();let u=Xr(e,i,a,o);u||((O.instantAnimations||!s)&&l?.(Dn(e,n,t)),e[0]=e[e.length-1],Zr(n),n.repeat=0);let{onComplete:d}=n;n.finalKeyframe=t,n.keyframes=e,n.onComplete=()=>{d?.(),this.notifyFinished()};let f=u&&!c&&ii(n),p=!f&&ji(n);r&&(f||p||this.resolvedAt!==this.createdAt)&&(n.startTime??=jn(this.createdAt,this.resolvedAt));let m;if(f){n.element=n.motionValue?.owner?.current;try{m=new qr(n)}catch{m=new Rn(n)}}else m=p?new Fi(n):new Rn(n);this.pendingTimeline&&=(this.stopTimeline=m.attachTimeline(this.pendingTimeline),void 0),this._animation=m}get finished(){return this._animation?this._animation.finished:super.finished}then(e,t){return this.finished.finally(e).then(()=>{})}liveValue(){return this._animation?.liveValue?.()}get animation(){return this._animation||(this.keyframeResolver?.resume(),Or()),this._animation}get duration(){return this.animation.duration}get iterationDuration(){return this.animation.iterationDuration}get time(){return this.animation.time}set time(e){this.animation.time=e}get speed(){return this.animation.speed}get state(){return this.animation.state}set speed(e){this.animation.speed=e}get startTime(){return this.animation.startTime}attachTimeline(e){return this._animation?this.stopTimeline=this.animation.attachTimeline(e):this.pendingTimeline=e,()=>this.stop()}play(){this.animation.play()}pause(){this.animation.pause()}complete(){this.animation.complete()}cancel(){this._animation?.cancel(),this.keyframeResolver?.cancel()}};function Bi(e,t,n,r=0,i=1){let a=Array.from(e).sort((e,t)=>e.sortNodePosition(t)).indexOf(t),o=e.size,s=(o-1)*r;return typeof n==`function`?n(a,o):i===1?a*r:s-a*r}var Vi=30,Hi=e=>!isNaN(parseFloat(e)),Ui={current:void 0},Wi=class{constructor(e,t={}){this.canTrackVelocity=null,this.events={},this.updateAndNotify=e=>{let t=I.now();if(this.updatedAt!==t&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(e),this.current!==this.prev&&(this.dirty(),this.dependents))for(let e of this.dependents)e.dirty()},this.hasAnimated=!1,this.setCurrent(e),this.owner=t.owner}setCurrent(e){this.current=e,this.updatedAt=I.now(),this.canTrackVelocity===null&&e!==void 0&&(this.canTrackVelocity=Hi(this.current))}setPrevFrameValue(e=this.current){this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt}onChange(e){return this.on(`change`,e)}on(e,t){var n;return e===`change`?this.onChangeSubscribe(t):((n=this.events)[e]||(n[e]=new M)).add(t)}onChangeSubscribe(e){let{events:t}=this;return!t.change&&!this.changeSubscriber?this.changeSubscriber=e:(t.change||(t.change=new M,t.change.add(this.changeSubscriber),this.changeSubscriber=void 0),t.change.add(e)),()=>{this.changeSubscriber===e?this.changeSubscriber=void 0:t.change?.remove(e),this.stopIfUnobserved()}}stopIfUnobserved(){U.read(()=>{!this.changeSubscriber&&!this.events.change?.getSize()&&this.stop()})}clearListeners(){this.changeSubscriber=void 0;for(let e in this.events)this.events[e].clear()}attach(e,t){this.passiveEffect=e,this.stopPassiveEffect=t}set(e){this.passiveEffect?this.passiveEffect(e,this.updateAndNotify):this.updateAndNotify(e)}setWithVelocity(e,t,n){this.set(t),this.prev=void 0,this.prevFrameValue=e,this.prevUpdatedAt=this.updatedAt-n}jump(e,t=!0){t&&(this.updatedAt=I.now(),this.stop()),this.updateAndNotify(e),this.prev=e,this.prevUpdatedAt=this.prevFrameValue=void 0,this.stopPassiveEffect?.()}dirty(){let{current:e,changeSubscriber:t}=this;t?t(e):this.events.change?.notify(e)}addDependent(e){(this.dependents||=new Set).add(e)}removeDependent(e){this.dependents?.delete(e)}get(){Ui.current?.push(this);let e=this.animation?.liveValue?.();return e===void 0?this.current:e}getCurrent(){return this.current}getPrevious(){return this.prev}getVelocity(){let e=I.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||e-this.updatedAt>Vi)return 0;let t=Math.min(this.updatedAt-this.prevUpdatedAt,Vi);return ie(parseFloat(this.current)-parseFloat(this.prevFrameValue),t)}start(e){return new Promise(t=>this.run(e,t))}run(e,t){this.stop(),this.hasAnimated=!0;let n=!1,r;r=e(()=>{n=!0,this.events.animationComplete?.notify(),this.animation===r&&(this.animation=void 0),t?.()}),n||(this.animation=r),this.events.animationStart?.notify()}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel?.notify()),this.animation=void 0}isAnimating(){return!!this.animation}destroy(){this.dependents?.clear(),this.events.destroy?.notify(),this.clearListeners(),this.stop(),this.stopPassiveEffect?.()}};function Gi(e,t){return new Wi(e,t)}function Ki(e,t){if(e?.inherit&&t){let{inherit:n,...r}=e;return{...t,...r}}return e}function qi(e,t){let n=e?.[t]??e?.default??e;return n===e?n:Ki(n,e)}var Ji={type:`spring`,stiffness:500,damping:25,restSpeed:10},Yi=e=>({type:`spring`,stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),Xi={type:`keyframes`,duration:.8},Zi={type:`keyframes`,ease:[.25,.1,.35,1],duration:.3},Qi=(e,{keyframes:t})=>t.length>2?Xi:fr.has(e)?e.startsWith(`scale`)?Yi(t[1]):Ji:Zi,$i=new Set([`when`,`delay`,`delayChildren`,`staggerChildren`,`staggerDirection`,`repeat`,`repeatType`,`repeatDelay`,`from`,`elapsed`,`out`,`mixer`]);function ea(e){for(let t in e)if(!$i.has(t))return!0;return!1}var ta=(e,t,n,r={},i,a)=>o=>{let s=qi(r,e)||{},c=s.delay||r.delay||0,{elapsed:l=0}=r;l-=N(c);let u={keyframes:Array.isArray(n)?n:[null,n],ease:`easeOut`,velocity:t.getVelocity(),...s,delay:-l,onUpdate:e=>{t.set(e),s.onUpdate&&s.onUpdate(e)},onComplete:()=>{o(),s.onComplete&&s.onComplete()},name:e,motionValue:t,element:a?void 0:i,hasOnUpdate:!!s.onUpdate};ea(s)||Object.assign(u,Qi(e,u)),u.duration&&=N(u.duration),u.repeatDelay&&=N(u.repeatDelay),u.from!==void 0&&(u.keyframes[0]=u.from);let d=!1;if((u.type===!1||u.duration===0&&!u.repeatDelay)&&(Zr(u),u.delay===0&&(d=!0)),(O.instantAnimations||O.skipAnimations||i?.shouldSkipAnimations||s.skipAnimations)&&(d=!0,Zr(u),u.delay=0),u.allowFlatten=!s.type&&!s.ease,d&&!a&&t.get()!==void 0){let e=Dn(u.keyframes,s);if(e!==void 0){U.update(()=>{u.onUpdate(e),u.onComplete()});return}}return s.isSync?new Rn(u):new zi(u)},na=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function ra(e){let t=na.exec(e);if(!t)return[,];let[,n,r,i]=t;return[`--${n??r}`,i]}function ia(e,t,n=1){let[r,i]=ra(e);if(!r)return;let a=window.getComputedStyle(t).getPropertyValue(r);if(a){let e=a.trim();return k(e)?parseFloat(e):e}return Ae(i)?ia(i,t,n+1):i}function aa(e){let t=[{},{}];return e?.values.forEach((e,n)=>{t[0][n]=e.get(),t[1][n]=e.getVelocity()}),t}function oa(e,t,n,r){let i=t=>typeof t==`function`?t(n===void 0?e.custom:n,...aa(r)):t;return t=i(t),typeof t==`string`&&(t=e.variants&&e.variants[t]),i(t)}function sa(e,t,n){return oa(e.getProps(),t,n,e)}var ca=(e,t)=>t===`exit`?e.presenceContext?.custom:void 0,la=new Set([`width`,`height`,`top`,`left`,`right`,`bottom`,...K]),ua=e=>Array.isArray(e);function da(e,t,n){e.hasValue(t)?e.getValue(t).set(n):e.addValue(t,Gi(n))}function fa(e){return ua(e)?e[e.length-1]||0:e}function pa(e,t){let{transitionEnd:n={},transition:r={},...i}=sa(e,t)||{};i={...i,...n};for(let t in i)da(e,t,fa(i[t]))}var q=e=>!!(e&&e.getVelocity);function ma(e){return!!(q(e)&&e.add)}function ha(e,t){let n=e.getValue(`willChange`);if(ma(n))return n.add(t);if(!n&&O.WillChange){let n=new O.WillChange(`auto`);e.addValue(`willChange`,n),n.add(t)}}var ga=`data-framer-appear-id`;function _a(e){return e.props[ga]}var va=typeof window<`u`;function ya({protectedKeys:e,needsAnimating:t},n){let r=n in e&&!t[n];return t[n]=!1,r}function ba(e,t,{delay:n=0,transitionOverride:r,type:i}={}){let{transition:a,transitionEnd:o,...s}=t,c=e.getDefaultTransition();a=a?Ki(a,c):c;let l=a?.reduceMotion,u=a?.skipAnimations;r&&(a=r);let d=[],f=i&&e.animationState?.getState()[i],p=a?.path;p&&(p.animateValues?p.animateValues(t=>e.getValue(t,e.latestValues[t]??0),s,a,n,d):p.animateVisualElement?.(e,s,a,n,d));for(let t in s){let r=e.getValue(t,e.latestValues[t]??null),i=s[t];if(i===void 0||f&&ya(f,t))continue;let o={delay:n,...qi(f?.out[t]||a||{},t)};u&&(o.skipAnimations=!0);let c=r.get();if(c!==void 0&&!r.isAnimating()&&!Array.isArray(i)&&i===c&&!o.velocity){U.update(()=>r.set(i));continue}let p=!1;if(va&&window.MotionHandoffAnimation){let n=_a(e);if(n){let e=window.MotionHandoffAnimation(n,t,U);e!==null&&(o.startTime=e,p=!0)}}ha(e,t);let m=l??e.shouldReduceMotion;r.run(ta(t,r,i,m&&la.has(t)?{type:!1}:o,e,p));let h=r.animation;h&&d.push(h)}if(o){let t=()=>U.update(()=>{o&&pa(e,o)});d.length?Promise.all(d).then(t):t()}return d}function xa(e,t,n={}){let r=sa(e,t,ca(e,n.type)),i=n.transitionOverride||(r?.transition??(e.getDefaultTransition()||{})),a=()=>Promise.all(r?ba(e,r,n):[]),o=(r=0)=>{let{variantChildren:a}=e,{delayChildren:o=0,staggerChildren:s,staggerDirection:c}=i,l=[];return a?.forEach(e=>{e.notify(`AnimationStart`,t),l.push(xa(e,t,{...n,delay:r+(typeof o==`function`?0:o)+Bi(a,e,o,s,c)}).then(()=>e.notify(`AnimationComplete`,t)))}),Promise.all(l)},{when:s}=i;return s?s===`beforeChildren`?a().then(()=>o()):o().then(a):Promise.all([a(),o(n.delay)])}function Sa(e,t,n={}){return e.notify(`AnimationStart`,t),(Array.isArray(t)?Promise.all(t.map(t=>xa(e,t,n))):typeof t==`string`?xa(e,t,n):Promise.all(ba(e,sa(e,t,n.custom),n))).then(()=>{e.notify(`AnimationComplete`,t)})}var Ca={test:e=>e===`auto`,parse:e=>e},wa=e=>t=>t.test(e),Ta=[Ne,z,R,L,Ye,Je,Ca],Ea=e=>Ta.find(wa(e));function Da(e){return typeof e==`number`?e===0:e===null||e===`none`||e===`0`||te(e)}var Oa=new Set([`auto`,`none`,`0`]);function ka(e,t,n){let r=0,i;for(;r<e.length&&!i;){let t=e[r];typeof t==`string`&&!Oa.has(t)&&ct(t)&&(i=e[r]),r++}if(i&&n)for(let r of t)e[r]!==i&&(e[r]=$n(n,i))}var Aa=class extends Ar{constructor(e,t,n,r,i){super(e,t,n,r,i,!0)}scheduleResolve(){if(this.canReadNow()&&(this.readKeyframes(),!this.needsMeasurement))return this.complete();super.scheduleResolve()}canReadNow(){let{unresolvedKeyframes:e,element:t,motionValue:n}=this,r=e[0]??n?.get();if(!t?.current||r===void 0)return!1;for(let t=0;t<e.length;t++)if(Me(t?e[t]:r))return!1;return!0}readKeyframes(){let{unresolvedKeyframes:e,element:t,name:n}=this;if(!t?.current)return;super.readKeyframes();for(let n=0;n<e.length;n++){let r=e[n];if(typeof r==`string`&&(r=r.trim(),Ae(r))){let i=ia(r,t.current);i!==void 0&&(e[n]=i),n===e.length-1&&(this.finalKeyframe=r)}}if(this.resolveNoneKeyframes(),!la.has(n)||e.length!==2)return;let[r,i]=e;if(typeof r==`number`&&typeof i==`number`)return;let a=Ea(r),o=Ea(i);if(Me(r)!==Me(i)&&xr[n])this.needsMeasurement=!0;else if(a!==o){if(pr(a)&&pr(o))for(let t=0;t<e.length;t++){let n=e[t];typeof n==`string`&&(e[t]=parseFloat(n))}else xr[n]&&(this.needsMeasurement=!0)}}resolveNoneKeyframes(){let{unresolvedKeyframes:e,name:t}=this,n=[];for(let t=0;t<e.length;t++)(e[t]===null||Da(e[t]))&&n.push(t);n.length&&ka(e,n,t)}measure(){let{element:e,name:t}=this;return xr[t](window.getComputedStyle(e.current),()=>e.measureViewportBox())}measureInitialState(){let{element:e,unresolvedKeyframes:t,name:n}=this;if(!e?.current)return;n===`height`&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=this.measure(),t[0]=this.measuredOrigin;let r=t[t.length-1];r!==void 0&&this.motionValue?.jump(r,!1)}measureEndState(){let{element:e,unresolvedKeyframes:t}=this;if(!e?.current)return;this.motionValue?.jump(this.measuredOrigin,!1);let n=t.length-1,r=t[n];t[n]=this.measure(),r!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=r),this.resolveNoneKeyframes()}},ja=[`borderTopLeftRadius`,`borderTopRightRadius`,`borderBottomRightRadius`,`borderBottomLeftRadius`];function Ma(e){return ee(e)&&`offsetHeight`in e&&!(`ownerSVGElement`in e)}function Na(e){return ee(e)&&`ownerSVGElement`in e}var Pa={};function Fa(e){return Pa.current?.add(e),e}var Ia=e=>Pa.current?Pa.current.bind(e):e;function La(e,t,n){if(e==null)return[];if(e instanceof EventTarget)return[e];if(typeof e==`string`){let r=t?t.current:Pa.current?.root||document,i=n?.[e]??r.querySelectorAll(e);return i?Array.from(i):[]}return Array.from(e).filter(e=>e!=null)}function Ra(e){return e.replace(/([A-Z])/g,e=>`-${e.toLowerCase()}`)}function za(e,t,n){let{style:r,vars:i,transformOrigin:a}=e,o=!1,s=!1;for(let e in t){let n=t[e];if(fr.has(e))o=!0;else if(Oe(e))i[e]=n;else{let t=ai(n,Kn[e]);e.startsWith(`origin`)?(s=!0,a[e]=t):r[e]=t}}if(t.transform||(o||n?r.transform=di(t,e.transform,n):r.transform&&=`none`),s){let{originX:e=`50%`,originY:t=`50%`,originZ:n=0}=a;r.transformOrigin=`${e} ${t} ${n}`}}var Ba={offset:`stroke-dashoffset`,array:`stroke-dasharray`},Va={offset:`strokeDashoffset`,array:`strokeDasharray`};function Ha(e,t,n=1,r=0,i=!0){e.pathLength=1;let a=i?Ba:Va;e[a.offset]=`${-r}`,e[a.array]=`${t} ${n}`}var Ua=[`transform`,`opacity`,`clipPath`,`filter`,`offsetDistance`,`offsetPath`,`offsetRotate`,`offsetAnchor`];function Wa(e,{attrX:t,attrY:n,attrScale:r,pathLength:i,pathSpacing:a=1,pathOffset:o=0,...s},c,l,u){if(za(e,s,l),c){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};let{attrs:d,style:f}=e;for(let e of Ua)d[e]!==void 0&&(f[e]=d[e],delete d[e]);(f.transform||d.transformOrigin)&&(f.transformOrigin=d.transformOrigin??`50% 50%`,delete d.transformOrigin),f.transform&&(f.transformBox=u?.transformBox??`fill-box`,delete d.transformBox),t!==void 0&&(d.x=t),n!==void 0&&(d.y=n),r!==void 0&&(d.scale=r),i!==void 0&&Ha(d,i,a,o,!1)}function Ga({top:e,left:t,right:n,bottom:r}){return{x:{min:t,max:n},y:{min:e,max:r}}}function Ka({x:e,y:t}){return{top:t.min,right:e.max,bottom:t.max,left:e.min}}function qa(e,t){if(!t)return e;let n=t({x:e.left,y:e.top}),r=t({x:e.right,y:e.bottom});return{top:n.y,left:n.x,bottom:r.y,right:r.x}}function Ja(e){return e===void 0||e===1}function Ya({scale:e,scaleX:t,scaleY:n}){return!Ja(e)||!Ja(t)||!Ja(n)}var Xa=[`rotate`,`rotateX`,`rotateY`,`rotateZ`,`skewX`,`skewY`];function Za(e){return Ya(e)||$a(e)||Qa(e)}function Qa(e){return e.z||e.rotate||e.rotateX||e.rotateY||e.rotateZ||e.skewX||e.skewY}function $a(e){return eo(e.x)||eo(e.y)}function eo(e){return e&&e!==`0%`}function to(e,t,n){return n+t*(e-n)}function no(e,t,n,r,i){return i!==void 0&&(e=to(e,i,r)),to(e,n,r)+t}function ro(e,t=0,n=1,r,i){e.min=no(e.min,t,n,r,i),e.max=no(e.max,t,n,r,i)}function io(e,{x:t,y:n}){ro(e.x,t.translate,t.scale,t.originPoint),ro(e.y,n.translate,n.scale,n.originPoint)}var ao=.999999999999,oo=1.0000000000001;function so(e,t,n,r=!1){let i=n.length;if(!i)return;t.x=t.y=1;let a,o;for(let s=0;s<i;s++)a=n[s],o=a.projectionDelta,a.options.visualElement?.props.style?.display!==`contents`&&(r===!0&&a.options.layoutScroll&&a.scroll&&a!==a.root&&(J(e.x,-a.scroll.offset.x),J(e.y,-a.scroll.offset.y)),o&&(t.x*=o.x.scale,t.y*=o.y.scale,io(e,o)),r&&(r.path?.[s]||r)!==a&&Za(a.latestValues)&&uo(e,a.latestValues,a.layout?.layoutBox));t.x<oo&&t.x>ao&&(t.x=1),t.y<oo&&t.y>ao&&(t.y=1)}function J(e,t){e.min+=t,e.max+=t}function co(e,t,n,r,i=.5){ro(e,t,n,H(e.min,e.max,i),r)}function lo(e,t){return typeof e==`string`?parseFloat(e)/100*(t.max-t.min):e}function uo(e,t,n){let r=n??e;co(e.x,lo(t.x,r.x),t.scaleX,t.scale,t.originX),co(e.y,lo(t.y,r.y),t.scaleY,t.scale,t.originY)}function fo(e,t){return Ga(qa(e.getBoundingClientRect(),t))}function po(e,t,n){let r=fo(e,n),{scroll:i}=t;return i&&(J(r.x,i.offset.x),J(r.y,i.offset.y)),r}var mo=()=>({x:document.documentElement.scrollLeft||document.body?.scrollLeft||0,y:document.documentElement.scrollTop||document.body?.scrollTop||0}),{schedule:ho,cancel:go}=Rt(queueMicrotask,!1);function _o(e,t,n){let r=q(e)?e:Gi(e);return r.run(ta(``,r,t,n)),r.animation}var vo={},yo={value:null,addProjectionMetrics:null,countProjection:void 0};function bo(e,t){let n=I.now();e=Ia(e);let r=({timestamp:i})=>{let a=i-n;a>=t&&(W(r),e(a-t))};return U.setup(r,!0),Fa(()=>W(r))}function xo(e){return e&&typeof e==`object`&&Object.prototype.hasOwnProperty.call(e,`current`)}function So(e){return Na(e)&&e.tagName===`svg`}function Co(e){return q(e)?e.get():e}var wo=e=>typeof e==`number`?e:parseFloat(e),To=ja.length,Eo=e=>typeof e==`number`||z.test(e);function Do(e,t,n,r,i,a){i?(e.opacity=H(0,n.opacity??1,ko(r)),e.opacityExit=H(t.opacity??1,0,Ao(r))):a&&(e.opacity=H(t.opacity??1,n.opacity??1,r));for(let i=0;i<To;i++){let a=ja[i],o=Oo(t,a),s=Oo(n,a);(o!==void 0||s!==void 0)&&(o||=0,s||=0,o===0||s===0||Eo(o)===Eo(s)?(e[a]=Math.max(H(wo(o),wo(s),r),0),(R.test(s)||R.test(o))&&(e[a]+=`%`)):e[a]=s)}for(let i=0;i<Xa.length;i++){let a=Xa[i];(t[a]||n[a])&&(e[a]=H(t[a]||0,n[a]||0,r))}}function Oo(e,t){return e[t]===void 0?e.borderRadius:e[t]}var ko=jo(0,.5,me),Ao=jo(.5,.95,A);function jo(e,t,n){return r=>r<e?0:r>t?1:n(re(e,t,r))}var Mo=(e,t,{x:n,y:r})=>{let i=e*e+t*t;return i<1?0:-1e3*(n*e+r*t)/i},No=(e,t=300)=>{let n=D(.25,2,t/300),{stiffness:r,damping:i}=mn({...e,duration:e.duration&&N(e.duration)});return{...e,stiffness:r,damping:i*Math.sqrt(n),mass:n}};function Po(e,t){e.min=t.min,e.max=t.max}function Y(e,t){Po(e.x,t.x),Po(e.y,t.y)}function Fo(e,t){e.translate=t.translate,e.scale=t.scale,e.originPoint=t.originPoint,e.origin=t.origin}var Io=.9999,Lo=1.0001,Ro=-.01,zo=.01;function X(e){return e.max-e.min}function Bo(e,t,n){return Math.abs(e-t)<=n}function Vo(e,t,n,r=.5){e.origin=r,e.originPoint=H(t.min,t.max,e.origin),e.scale=X(n)/X(t),e.translate=H(n.min,n.max,e.origin)-e.originPoint,(e.scale>=Io&&e.scale<=Lo||isNaN(e.scale))&&(e.scale=1),(e.translate>=Ro&&e.translate<=zo||isNaN(e.translate))&&(e.translate=0)}function Ho(e,t,n,r){Vo(e.x,t.x,n.x,r?.originX),Vo(e.y,t.y,n.y,r?.originY)}function Uo(e,t,n,r=0){e.min=(r?H(n.min,n.max,r):n.min)+t.min,e.max=e.min+X(t)}function Wo(e,t,n,r){Uo(e.x,t.x,n.x,r?.x),Uo(e.y,t.y,n.y,r?.y)}function Go(e,t,n,r=0){let i=r?H(n.min,n.max,r):n.min;e.min=t.min-i,e.max=e.min+X(t)}function Ko(e,t,n,r){Go(e.x,t.x,n.x,r?.x),Go(e.y,t.y,n.y,r?.y)}function qo(e,t,n,r,i){return e-=t,e=to(e,1/n,r),i!==void 0&&(e=to(e,1/i,r)),e}function Jo(e,t=0,n=1,r=.5,i,a=e,o=e){if(R.test(t)&&(t=parseFloat(t),t=H(o.min,o.max,t/100)-o.min),typeof t!=`number`)return;let s=H(a.min,a.max,r);e===a&&(s-=t),e.min=qo(e.min,t,n,s,i),e.max=qo(e.max,t,n,s,i)}function Yo(e,t,[n,r,i],a,o){Jo(e,t[n],t[r],t[i],t.scale,a,o)}var Xo=[`x`,`scaleX`,`originX`],Zo=[`y`,`scaleY`,`originY`];function Qo(e,t,n,r){Yo(e.x,t,Xo,n?.x,r?.x),Yo(e.y,t,Zo,n?.y,r?.y)}var $o=e=>typeof navigator<`u`&&navigator.userAgent&&navigator.userAgent.toLowerCase().includes(e),es=$o(`applewebkit/`)&&!$o(`chrome/`)?Math.round:A;function ts(e){e.min=es(e.min),e.max=es(e.max)}function ns(e){ts(e.x),ts(e.y)}var rs=()=>({translate:0,scale:1,origin:0,originPoint:0}),is=()=>({x:rs(),y:rs()}),as=()=>({min:0,max:0}),Z=()=>({x:as(),y:as()});function os(e){return e.translate===0&&e.scale===1}function ss(e){return os(e.x)&&os(e.y)}function cs(e,t){return e.min===t.min&&e.max===t.max}function ls(e,t){return cs(e.x,t.x)&&cs(e.y,t.y)}function us(e,t){return Math.round(e.min)===Math.round(t.min)&&Math.round(e.max)===Math.round(t.max)}function ds(e,t){return us(e.x,t.x)&&us(e.y,t.y)}function fs(e){return X(e.x)/X(e.y)}function ps(e,t){return e.translate===t.translate&&e.scale===t.scale&&e.originPoint===t.originPoint}var ms=class{constructor(){this.members=[]}add(e){T(this.members,e);for(let t=this.members.length-1;t>=0;t--){let n=this.members[t];if(n===e||n===this.lead||n===this.prevLead)continue;let r=n.instance;(!r||r.isConnected===!1)&&!n.snapshot&&(E(this.members,n),n.unmount())}e.scheduleRender()}remove(e){if(E(this.members,e),e===this.prevLead&&(this.prevLead=void 0),e===this.lead){let e=this.members[this.members.length-1];e&&this.promote(e)}}relegate(e){for(let t=this.members.indexOf(e)-1;t>=0;t--){let e=this.members[t];if(e.isPresent!==!1&&e.instance?.isConnected!==!1)return this.promote(e),!0}return!1}promote(e,t){let n=this.lead;if(e!==n&&(this.prevLead=n,this.lead=e,e.show(),n)){n.updateSnapshot(),e.scheduleRender();let{layoutDependency:r}=n.options,{layoutDependency:i}=e.options;(r===void 0||r!==i)&&(e.resumeFrom=n,t&&(n.preserveOpacity=!0),n.snapshot&&(e.snapshot=n.snapshot,e.snapshot.latestValues=n.animationValues||n.latestValues),e.root?.isUpdating&&(e.isLayoutDirty=!0)),e.options.crossfade===!1&&n.hide()}}exitAnimationComplete(){this.members.forEach(e=>{e.options.onExitComplete?.(),e.resumingFrom?.options.onExitComplete?.()})}scheduleRender(){this.members.forEach(e=>e.instance&&e.scheduleRender(!1))}removeLeadSnapshot(){this.lead?.snapshot&&(this.lead.snapshot=void 0)}};function hs(e,t){return t.max===t.min?0:e/(t.max-t.min)*100}var gs={correct:(e,t)=>{if(!t.target)return e;if(typeof e==`string`){if(z.test(e))e=parseFloat(e);else return e}return`${hs(e,t.target.x)}% ${hs(e,t.target.y)}%`}},_s={borderRadius:Object.assign({},gs,{applyTo:ja.slice()}),borderTopLeftRadius:gs,borderTopRightRadius:gs,borderBottomLeftRadius:gs,borderBottomRightRadius:gs,boxShadow:{correct:(e,{treeScale:t,projectionDelta:n})=>{let r=e,i=V.parse(e);if(i.length>5)return r;let a=V.createTransformer(e),o=typeof i[0]==`number`?0:1,s=n.x.scale*t.x,c=n.y.scale*t.y;i[0+o]/=s,i[1+o]/=c;let l=H(s,c,.5);return typeof i[2+o]==`number`&&(i[2+o]/=l),typeof i[3+o]==`number`&&(i[3+o]/=l),a(i)}}};function vs(e,t,n){let r=``,i=e.x.translate/t.x,a=e.y.translate/t.y,o=n?.z||0;(i||a||o)&&(r=`translate3d(${i}px, ${a}px, ${o}px) `);let s=``;if(n){let{transformPerspective:e}=n;e&&(r=`perspective(${e}px) ${r}`);for(let e=0;e<Xa.length;e++){let t=Xa[e],r=n[t];r&&(s+=`${t}(${r}deg) `),!e&&n.pathRotation&&(s+=`rotate(${n.pathRotation}deg) `)}}if(s){(t.x!==1||t.y!==1)&&(r+=`scale(${1/t.x}, ${1/t.y}) `),r+=s;let n=e.x.scale*t.x,i=e.y.scale*t.y;(n!==1||i!==1)&&(r+=`scale(${n}, ${i})`)}else e.x.scale!==1||e.y.scale!==1?r+=`scale(${e.x.scale}, ${e.y.scale})`:!r&&(t.x!==1||t.y!==1)&&(r=`scale(1, 1)`);return r||`none`}function Q(e){return[e(`x`),e(`y`)]}var ys=(e,t)=>e.depth-t.depth,bs=class{constructor(){this.children=[],this.isDirty=!1}add(e){T(this.children,e),this.isDirty=!0}remove(e){E(this.children,e),this.isDirty=!0}forEach(e){this.isDirty&&this.children.sort(ys),this.isDirty=!1,this.children.forEach(e)}},xs={hasAnimatedSinceResize:!0,hasEverUpdated:!1},Ss=[`z`,`skew`,`skewZ`],Cs=1e3,ws=0;function Ts(e,t,n,r){let{latestValues:i}=t;i[e]&&(n[e]=i[e],t.setStaticValue(e,0),r&&(r[e]=0))}var Es=e=>e.instance&&fi.get(e.instance)?.demote()&&e.resetSkewAndRotation();function Ds(e){if(e.hasCheckedOptimisedAppear=!0,e.root===e)return;let{visualElement:t}=e.options;if(!t)return;let n=_a(t);if(window.MotionHasOptimisedAnimation(n,`transform`)){let{layout:t,layoutId:r}=e.options;window.MotionCancelOptimisedAnimation(n,`transform`,U,!(t||r))}let{parent:r}=e;r&&!r.hasCheckedOptimisedAppear&&Ds(r)}function Os(e){if(e)return e.options.allowProjection===!1?Os(e.parent):e.projection}function ks({attachResizeListener:e,defaultParent:t,measureScroll:n,checkIsScrollRoot:r,resetTransform:i}){return Object.assign(vo,{..._s,...vo}),class{static create(e,t,n){let{layoutId:r,layout:i,drag:a,dragConstraints:o,layoutScroll:s,layoutRoot:c,layoutAnchor:l,layoutCrossfade:u}=t,d=e.projection=new this(e.latestValues,t[`data-framer-portal-id`]?void 0:Os(e.parent));d.setOptions({layoutId:r,layout:i,alwaysMeasureLayout:!!a||o&&xo(o),visualElement:e,animationType:typeof i==`string`?i:`both`,initialPromotionConfig:n,crossfade:u,layoutScroll:s,layoutRoot:c,layoutAnchor:l});let f=d.getStack()?.lead;f&&!d.root.isUpdateBlocked()&&(f.willUpdate(),f.scheduleCheckAfterUnmount())}constructor(e={},n=t?.()){this.id=ws++,this.animationId=0,this.animationCommitId=0,this.children=new Set,this.options={},this.isTreeAnimating=!1,this.isAnimationBlocked=!1,this.isLayoutDirty=!1,this.isProjectionDirty=!1,this.isSharedProjectionDirty=!1,this.isTransformDirty=!1,this.updateManuallyBlocked=!1,this.updateBlockedByResize=!1,this.isUpdating=!1,this.isSVG=!1,this.needsReset=!1,this.shouldResetTransform=!1,this.hasCheckedOptimisedAppear=!1,this.treeScale={x:1,y:1},this.eventHandlers=new Map,this.hasTreeAnimated=!1,this.updateScheduled=!1,this.scheduleUpdate=()=>this.update(),this.projectionUpdateScheduled=!1,this.checkUpdateFailed=()=>{this.isUpdating&&(this.isUpdating=!1,this.clearAllSnapshots())},this.updateProjection=()=>{this.projectionUpdateScheduled=!1,this.nodes.forEach(Ms),this.nodes.forEach(Us),this.nodes.forEach(Ws),this.nodes.forEach(Ns),yo.countProjection?.()},this.resolvedRelativeTargetAt=0,this.hasProjected=!1,this.isVisible=!0,this.animationProgress=0,this.sharedNodes=new Map,this.latestValues=e,this.root=n?n.root||n:this,this.path=n?[...n.path,n]:[],this.parent=n,this.depth=n?n.depth+1:0;for(let e=0;e<this.path.length;e++)this.path[e].shouldResetTransform=!0;this.root===this&&(this.nodes=new bs)}addEventListener(e,t){return this.eventHandlers.has(e)||this.eventHandlers.set(e,new M),this.eventHandlers.get(e).add(t)}notifyListeners(e,...t){this.eventHandlers.get(e)?.notify(...t)}hasListeners(e){return this.eventHandlers.has(e)}mount(t){if(this.instance)return;this.isSVG=Na(t)&&!So(t),this.instance=t;let{layoutId:n,layout:r,visualElement:i}=this.options;if(i&&!i.current&&i.mount(t),this.root.nodes.add(this),this.parent?.children.add(this),this.root.hasTreeAnimated&&(r||n)&&(this.isLayoutDirty=!0),e){let n,r=0,i=()=>this.root.updateBlockedByResize=!1;U.read(()=>{r=window.innerWidth}),e(t,()=>{let e=window.innerWidth;e!==r&&(r=e,this.root.updateBlockedByResize=!0,n?.(),n=bo(i,250),xs.hasAnimatedSinceResize&&(xs.hasAnimatedSinceResize=!1,this.nodes.forEach(Hs)))})}n&&this.root.registerSharedNode(n,this),this.addLayoutListener()}addLayoutListener(){let{layoutId:e,layout:t,visualElement:n,animate:r}=this.options;this.instance&&!this.hasLayoutListener&&r!==!1&&n&&(e||t)&&(this.hasLayoutListener=!0,this.addEventListener(`didUpdate`,({delta:e,hasLayoutChanged:t,hasRelativeLayoutChanged:r,layout:i})=>{if(this.isAnimationBlocked){this.target=void 0,this.relativeTarget=void 0;return}let a=this.options.transition||n.getDefaultTransition()||Zs,{onLayoutAnimationStart:o,onLayoutAnimationComplete:s}=n.getProps(),c=!this.targetLayout||!ds(this.targetLayout,i),l=!t&&r;if(this.options.layoutRoot||this.resumeFrom||l||t&&(c||!this.currentAnimation)){this.resumeFrom&&(this.resumingFrom=this.resumeFrom,this.resumingFrom.resumingFrom=void 0);let t={...qi(a,`layout`),onPlay:o,onComplete:s};(n.shouldReduceMotion||this.options.layoutRoot)&&(t.delay=0,t.type=!1),this.startAnimation(t),this.setAnimationOrigin(e,l,t.path)}else t||Hs(this),this.isLead()&&this.options.onExitComplete?.();this.targetLayout=i}))}unmount(){this.options.layoutId&&this.willUpdate(),this.root.nodes.remove(this),this.getStack()?.remove(this),this.parent?.children.delete(this),this.instance=void 0,this.eventHandlers.clear(),this.hasLayoutListener=!1,W(this.updateProjection)}blockUpdate(){this.updateManuallyBlocked=!0}unblockUpdate(){this.updateManuallyBlocked=!1}isUpdateBlocked(){return this.updateManuallyBlocked||this.updateBlockedByResize}startUpdate(){this.isUpdateBlocked()||(this.isUpdating=!0,this.nodes?.forEach(Gs),this.animationId++)}getTransformTemplate(){let{visualElement:e}=this.options;return e&&e.getProps().transformTemplate}willUpdate(e=!0){if(this.root.hasTreeAnimated=!0,this.root.isUpdateBlocked()){this.options.onExitComplete?.();return}if(window.MotionCancelOptimisedAnimation&&!this.hasCheckedOptimisedAppear&&Ds(this),!this.root.isUpdating&&this.root.startUpdate(),this.isLayoutDirty)return;Es(this),this.isLayoutDirty=!0;for(let e=0;e<this.path.length;e++){let t=this.path[e];t.shouldResetTransform=!0,Es(t),(typeof t.latestValues.x==`string`||typeof t.latestValues.y==`string`)&&(t.isLayoutDirty=!0),t.updateScroll(`snapshot`),t.options.layoutRoot&&t.willUpdate(!1),t.isAnimationBlocked&&(t.dragSnapshot||=t.measure(),this.dragAncestor=t)}let{layoutId:t,layout:n}=this.options;if(t===void 0&&!n)return;let r=this.getTransformTemplate();this.prevTransformTemplateValue=r?r(this.latestValues,``):void 0,this.updateSnapshot(),e&&this.notifyListeners(`willUpdate`)}update(){if(this.updateScheduled=!1,this.isUpdateBlocked()){let e=this.updateBlockedByResize;this.unblockUpdate(),this.updateBlockedByResize=!1,this.clearAllSnapshots(),e&&this.nodes.forEach(Is),this.nodes.forEach(Fs);return}if(this.animationId<=this.animationCommitId){this.nodes.forEach(Ls);return}this.animationCommitId=this.animationId,this.isUpdating?(this.isUpdating=!1,this.nodes.forEach(zs),this.nodes.forEach(Bs),this.nodes.forEach(Vs),this.nodes.forEach(As),this.nodes.forEach(js)):this.nodes.forEach(Ls),this.clearAllSnapshots();let e=I.now();F.delta=D(0,1e3/60,e-F.timestamp),F.timestamp=e,F.isProcessing=!0,zt.update.process(F),zt.preRender.process(F),zt.render.process(F),F.isProcessing=!1}didUpdate(){this.updateScheduled||(this.updateScheduled=!0,ho.read(this.scheduleUpdate))}clearAllSnapshots(){this.nodes.forEach(Ps),this.sharedNodes.forEach((e,t)=>e.members.length?e.removeLeadSnapshot():this.sharedNodes.delete(t))}scheduleUpdateProjection(){this.projectionUpdateScheduled||(this.projectionUpdateScheduled=!0,U.preRender(this.updateProjection,!1,!0))}scheduleCheckAfterUnmount(){U.postRender(()=>{this.isLayoutDirty?this.root.didUpdate():this.root.checkUpdateFailed()})}updateSnapshot(){if(!this.snapshot&&this.instance&&(this.snapshot=this.measure(),this.snapshot&&!X(this.snapshot.measuredBox.x)&&!X(this.snapshot.measuredBox.y)&&(this.snapshot=void 0),this.snapshot)){let{visualElement:e}=this.options,t=this.currentAnimation?.state===`running`,n=t&&this.animationEdges;t&&this.relativeTarget&&(this.snapshot.relativeVelocity=this.relativeVelocity?.slice()||[]);let r=n&&this.motionValue?.getVelocity()||0,i=[0,1,2,3,4,5].map(t=>(t<4?n&&(this.edgeValues?this.edgeVelocity(t):-n[t]*r/1e3):e?.getValue(t<5?`x`:`y`)?.getVelocity())||0);i.some(Boolean)&&(this.snapshot.velocity=i)}}updateLayout(){if(!this.instance||(this.updateScroll(),!(this.options.alwaysMeasureLayout&&this.isLead())&&!this.isLayoutDirty))return;if(this.resumeFrom&&!this.resumeFrom.instance)for(let e=0;e<this.path.length;e++)this.path[e].updateScroll();let e=this.layout;this.layout=this.measure(!1),this.layoutCorrected||=Z(),this.isLayoutDirty=!1,this.projectionDelta=void 0,this.notifyListeners(`measure`,this.layout.layoutBox);let{visualElement:t}=this.options;t?.notify(`LayoutMeasure`,this.layout.layoutBox,e?.layoutBox)}updateScroll(e=`measure`){let{scroll:t,instance:i}=this,{animationId:a}=this.root;if(this.options.layoutScroll&&i&&!(t&&t.animationId===a&&t.phase===e)){let o=r(i);this.scroll={animationId:a,phase:e,isRoot:o,offset:n(i),wasRoot:t?t.isRoot:o}}}resetTransform(){if(!i)return;let e=this.isLayoutDirty||this.shouldResetTransform||this.options.alwaysMeasureLayout;e&&Es(this);let t=this.projectionDelta&&!ss(this.projectionDelta),n=this.getTransformTemplate(),r=n?n(this.latestValues,``):void 0,a=r!==this.prevTransformTemplateValue;e&&this.instance&&(t||Za(this.latestValues)||a)&&(i(this.instance,r),this.shouldResetTransform=!1,this.scheduleRender())}measure(e=!0){let t=this.measurePageBox(),n=this.removeElementScroll(t);return e&&(n=this.removeTransform(n)),ns(n),{animationId:this.root.animationId,measuredBox:t,layoutBox:n,latestValues:{},source:this.id}}measurePageBox(){let{visualElement:e}=this.options;if(!e)return Z();let t=e.measureViewportBox();if(!(this.scroll?.wasRoot||this.path.some(ec))){let{scroll:e}=this.root;e&&(J(t.x,e.offset.x),J(t.y,e.offset.y))}return t}removeElementScroll(e){let t=Z();if(Y(t,e),this.scroll?.wasRoot)return t;for(let n=0;n<this.path.length;n++){let r=this.path[n],{scroll:i,options:a}=r;r!==this.root&&i&&a.layoutScroll&&(i.wasRoot&&Y(t,e),J(t.x,i.offset.x),J(t.y,i.offset.y))}return t}applyTransform(e,t=!1,n,r,i=0){let a=n||Z();Y(a,e);for(let e=i;e<this.path.length;e++){let n=this.path[e];!t&&n.options.layoutScroll&&n.scroll&&n!==n.root&&(J(a.x,-n.scroll.offset.x),J(a.y,-n.scroll.offset.y)),Za(n.latestValues)&&uo(a,n.latestValues,n.layout?.layoutBox)}return!r&&Za(this.latestValues)&&uo(a,this.latestValues,this.layout?.layoutBox),a}removeTransform(e){let t=Z();Y(t,e);for(let e=0;e<this.path.length;e++){let n=this.path[e];if(!Za(n.latestValues))continue;let r;n.instance&&(Ya(n.latestValues)&&n.updateSnapshot(),r=Z(),Y(r,n.measurePageBox())),Qo(t,n.latestValues,n.snapshot?.layoutBox,r)}return Za(this.latestValues)&&Qo(t,this.latestValues),t}setTargetDelta(e){this.targetDelta=e,this.root.scheduleUpdateProjection(),this.isProjectionDirty=!0}setOptions(e){this.options={...this.options,...e,crossfade:e.crossfade===void 0||e.crossfade},this.addLayoutListener()}clearMeasurements(){this.scroll=void 0,this.layout=void 0,this.snapshot=void 0,this.prevTransformTemplateValue=void 0,this.targetDelta=void 0,this.target=void 0,this.isLayoutDirty=!1}forceRelativeParentToResolveTarget(){this.relativeParent&&this.relativeParent.resolvedRelativeTargetAt!==F.timestamp&&this.relativeParent.resolveTargetDelta(!0)}resolveTargetDelta(e=!1){let t=this.getLead();this.isProjectionDirty||=t.isProjectionDirty,this.isTransformDirty||=t.isTransformDirty,this.isSharedProjectionDirty||=t.isSharedProjectionDirty;let n=!!this.resumingFrom||this!==t;if(!(e||n&&this.isSharedProjectionDirty||this.isProjectionDirty||this.parent?.isProjectionDirty||this.attemptToResolveRelativeTarget||this.root.updateBlockedByResize))return;let{layout:r,layoutId:i}=this.options;if(!this.layout||!(r||i))return;this.resolvedRelativeTargetAt=F.timestamp;let a=this.getClosestProjectingParent();!this.targetDelta&&!this.relativeTarget&&(this.options.layoutAnchor!==!1&&a&&a.layout?this.createRelativeTarget(a,this.layout.layoutBox,a.layout.layoutBox):this.removeRelativeTarget()),(this.relativeTarget||this.targetDelta)&&(this.target||(this.target=Z(),this.targetWithTransforms=Z()),this.relativeTarget&&this.relativeTargetOrigin&&this.relativeParent&&this.relativeParent.target?(this.forceRelativeParentToResolveTarget(),Wo(this.target,this.relativeTarget,this.relativeParent.target,this.options.layoutAnchor||void 0)):this.targetDelta?(this.resumingFrom?this.applyTransform(this.layout.layoutBox,!1,this.target,!0):Y(this.target,this.layout.layoutBox),io(this.target,this.targetDelta)):Y(this.target,this.layout.layoutBox),this.attemptToResolveRelativeTarget&&(this.attemptToResolveRelativeTarget=!1,this.options.layoutAnchor!==!1&&a&&(!a.resumingFrom==!this.resumingFrom||a.options.layoutRoot&&!a.resumingFrom)&&!a.options.layoutScroll&&a.target&&this.animationProgress!==1?this.createRelativeTarget(a,this.target,a.target):this.relativeParent=this.relativeTarget=void 0),yo.countProjection?.(1))}getClosestProjectingParent(){if(!(!this.parent||Ya(this.parent.latestValues)||$a(this.parent.latestValues)))return this.parent.isProjecting()?this.parent:this.parent.getClosestProjectingParent()}isProjecting(){return!!((this.relativeTarget||this.targetDelta||this.options.layoutRoot)&&this.layout)}createRelativeTarget(e,t,n){this.relativeParent=e,this.forceRelativeParentToResolveTarget(),this.relativeTarget=Z(),this.relativeTargetOrigin=Z(),Ko(this.relativeTargetOrigin,t,n,this.options.layoutAnchor||void 0),Y(this.relativeTarget,this.relativeTargetOrigin)}removeRelativeTarget(){this.relativeParent=this.relativeTarget=void 0}calcProjection(){let e=this.getLead(),t=!!this.resumingFrom||this!==e,n=!0;if((this.isProjectionDirty||this.parent?.isProjectionDirty)&&(n=!1),t&&(this.isSharedProjectionDirty||this.isTransformDirty)&&(n=!1),this.resolvedRelativeTargetAt===F.timestamp&&(n=!1),n)return;let{layout:r,layoutId:i}=this.options;if(this.isTreeAnimating=!!(this.parent?.isTreeAnimating||this.currentAnimation||this.pendingAnimation),this.isTreeAnimating||(this.targetDelta=this.relativeTarget=void 0),!this.layout||!(r||i))return;Y(this.layoutCorrected,this.layout.layoutBox);let a=this.treeScale.x,o=this.treeScale.y;so(this.layoutCorrected,this.treeScale,this.path,t&&(e.relativeTarget&&!e.relativeParent.resumingFrom?e.relativeParent:!0)),e.layout&&!e.target&&(this.treeScale.x!==1||this.treeScale.y!==1)&&(e.target=e.layout.layoutBox,e.targetWithTransforms=Z());let{target:s}=e;s?(!this.projectionDelta||!this.prevProjectionDelta?this.createProjectionDeltas():(Fo(this.prevProjectionDelta.x,this.projectionDelta.x),Fo(this.prevProjectionDelta.y,this.projectionDelta.y)),Ho(this.projectionDelta,this.layoutCorrected,s,this.latestValues),(this.treeScale.x!==a||this.treeScale.y!==o||!ps(this.projectionDelta.x,this.prevProjectionDelta.x)||!ps(this.projectionDelta.y,this.prevProjectionDelta.y))&&(this.hasProjected=!0,this.scheduleRender(),this.notifyListeners(`projectionUpdate`,s)),yo.countProjection?.(2)):this.prevProjectionDelta&&(this.createProjectionDeltas(),this.scheduleRender())}hide(){this.isVisible=!1}show(){this.isVisible=!0}scheduleRender(e=!0){this.options.visualElement?.scheduleRender(),e&&this.getStack()?.scheduleRender(),this.resumingFrom&&!this.resumingFrom.instance&&(this.resumingFrom=void 0)}createProjectionDeltas(){this.prevProjectionDelta=is(),this.projectionDelta=is(),this.projectionDeltaWithTransform=is()}setAnimationOrigin(e,t=!1,n){let r=this.snapshot,i=r?r.latestValues:{},a={...this.latestValues},o=is();(!this.relativeParent||!this.relativeParent.options.layoutRoot)&&(this.relativeTarget=this.relativeTargetOrigin=void 0),this.attemptToResolveRelativeTarget=!t;let s=Z(),c=r?.source!==this.layout?.source,l=this.getStack(),u=!l||l.members.length<=1,d=!(!c||u||this.options.crossfade!==!0||this.path.some(Xs));this.animationProgress=0;let f,p=n?.interpolateProjection(e),m=this.layout?.layoutBox,h=m&&[m.x.min,m.x.max,m.y.min,m.y.max].map((t,n)=>{let{translate:r,scale:i,originPoint:a}=e[n<2?`x`:`y`];return(t-a)*(i-1)+r});h?.every(isFinite)||(h=void 0),this.animationEdges=h,this.edgeValues=this.startVelocity=this.impulse=this.relativeVelocity=this.relativeStart=void 0;let g=r?.velocity,_=r?.relativeVelocity||g;if(_?.slice(0,4).some(Boolean)&&this.getClosestProjectingParent()&&(this.relativeStart=_),g&&h){let t=g.slice(0,4).map((e,t)=>e+(c?g[4+(t>>1)]:0));t.some(Boolean)&&(this.startVelocity=p?Mo(e.x.translate,e.y.translate,{x:(t[0]+t[1])/2,y:(t[2]+t[3])/2}):t)}this.mixTargetDelta=t=>{let n=t/1e3,r=p?.(n),l=this.edgeValues;for(let t=0;t<2;t++){let r=t?`y`:`x`;l?Ks(o[r],e[r],this.layout.layoutBox[r],l[t*2],l[t*2+1]):qs(o[r],e[r],n)}if(r&&(o.x.translate=r.x,o.y.translate=r.y),this.setTargetDelta(o),this.relativeTarget&&this.relativeTargetOrigin&&this.layout&&this.relativeParent&&this.relativeParent.layout){Ko(s,this.layout.layoutBox,this.relativeParent.layout.layoutBox,this.options.layoutAnchor||void 0);let e=this.relativeTargetOrigin,t=s;if(Ys(this.relativeTarget,e,t,n),this.isSpringLayout){let e=this.relativeTarget,t=this.impulse||0,n=this.relativeStart,r=I.now(),i=(r-this.relativeTime)/1e3;this.relativeTime=r;let a=this.relativeVelocity||=[0,0,0,0];for(let r=0;r<4;r++){let o=r<2?`x`:`y`,s=r&1?`max`:`min`;n&&(e[o][s]+=n[r]*t),f&&i>0&&(a[r]=(e[o][s]-f[o][s])/i)}}f&&ls(this.relativeTarget,f)&&(this.isProjectionDirty=!1),f||=Z(),Y(f,this.relativeTarget)}c&&(this.animationValues=a,Do(a,i,this.latestValues,n,d,u)),r?.rotate!==void 0&&(this.animationValues||=a,this.animationValues.pathRotation=r.rotate),this.root.scheduleUpdateProjection(),this.scheduleRender(),this.animationProgress=n},this.mixTargetDelta(this.options.layoutRoot?1e3:0)}startAnimation(e){this.notifyListeners(`animationStart`);let t=this.isSpringLayout=e.type===`spring`;this.currentAnimation?.stop(),this.resumingFrom?.currentAnimation?.stop(),this.resumingFrom&&(this.resumingFrom.edgeValues=void 0),this.pendingAnimation&&=(W(this.pendingAnimation),void 0),this.pendingAnimation=U.update(()=>{xs.hasAnimatedSinceResize=!0,this.motionValue||=Gi(0),this.motionValue.jump(0,!1);let n=this.startVelocity;this.startVelocity=void 0;let r=e,i=0;if(t){if(e.mass===`auto`){let t=this.layout?.layoutBox;r=No(e,t&&Math.sqrt(X(t.x)*X(t.y)))}let t=this.relativeStart;if((n||t)&&!e.repeat){if(typeof n==`number`)i=n;else{let e=n&&this.animationEdges;r={...r,type:r=>{let i=[r.velocity,...n||[]].map((t,n)=>gn({...r,keyframes:n?[e[n-1],0]:r.keyframes,velocity:t})),a=i.length;t&&i.push(gn({...r,keyframes:[0,0],velocity:1e3,restDelta:.5,restSpeed:5}));let o=0,s=[],c={calculatedDuration:null,next:t=>{o=t;let n=i[0].next(t),r=n.done;for(let e=1;e<i.length;e++){let{value:n,done:o}=i[e].next(t);e<a?s[e-1]=n:this.impulse=n/1e3,r&&=o}return e&&(this.edgeValues=s),n.done=r,n}};return c.calculatedDuration=Ut(c),c.next(0),this.edgeVelocity=e=>i[e+1].velocity(o),c}}}}}let a=_o(this.motionValue,[0,1e3],{...r,velocity:i,isSync:!0,onUpdate:t=>{this.mixTargetDelta(t),e.onUpdate&&e.onUpdate(t)},onComplete:()=>{e.onComplete&&e.onComplete(),this.completeAnimation()}});this.currentAnimation=a,Pn(this.currentAnimation,this),this.resumingFrom&&(this.resumingFrom.currentAnimation=this.currentAnimation),this.pendingAnimation=void 0})}completeAnimation(){this.resumingFrom&&(this.resumingFrom.currentAnimation=void 0,this.resumingFrom.preserveOpacity=void 0);let e=this.getStack();e&&e.exitAnimationComplete(),this.resumingFrom=this.currentAnimation=this.animationValues=this.edgeValues=this.edgeVelocity=this.impulse=void 0,this.notifyListeners(`animationComplete`)}finishAnimation(){this.currentAnimation&&(this.edgeValues=this.impulse=void 0,this.mixTargetDelta?.(Cs),this.currentAnimation.stop()),this.completeAnimation()}applyTransformsToTarget(){let e=this.getLead(),{targetWithTransforms:t,layout:n,latestValues:r}=e,{target:i}=e;if(t&&i&&n){if(this!==e&&this.layout&&n&&$s(this.options.animationType,this.layout.layoutBox,n.layoutBox)){let{layoutBox:e}=this.layout,t=i;i=this.target||Z(),Qs(i.x,t.x,e.x),Qs(i.y,t.y,e.y)}Y(t,i),uo(t,r),Ho(this.projectionDeltaWithTransform,this.layoutCorrected,t,r)}}registerSharedNode(e,t){this.sharedNodes.has(e)||this.sharedNodes.set(e,new ms),this.sharedNodes.get(e).add(t);let n=t.options.initialPromotionConfig;t.promote({transition:n?.transition,preserveFollowOpacity:n?.shouldPreserveFollowOpacity?n.shouldPreserveFollowOpacity(t):void 0})}isLead(){let e=this.getStack();return!e||e.lead===this}getLead(){let{layoutId:e}=this.options;return e&&this.getStack()?.lead||this}getPrevLead(){let{layoutId:e}=this.options;return e?this.getStack()?.prevLead:void 0}getStack(){let{layoutId:e}=this.options;if(e)return this.root.sharedNodes.get(e)}promote({needsReset:e,transition:t,preserveFollowOpacity:n}={}){this.getStack()?.promote(this,n),e&&(this.projectionDelta=void 0,this.needsReset=!0),t&&this.setOptions({transition:t})}relegate(){return this.getStack()?.relegate(this)||!1}resetSkewAndRotation(){let{visualElement:e}=this.options;if(!e)return;let{latestValues:t}=e;if(!Qa(t))return;let n={};for(let t=0;t<Ss.length;t++)Ts(Ss[t],e,n,this.animationValues);for(let t=0;t<Xa.length;t++)Ts(Xa[t],e,n,this.animationValues);e.render();for(let t in n)e.setStaticValue(t,n[t]),this.animationValues&&(this.animationValues[t]=n[t]);e.scheduleRender()}applyProjectionStyles(e,t){if(!this.instance||this.isSVG)return;let n=this.getLead();if(!this.isVisible&&n!==this){e.visibility=`hidden`;return}let r=this.getTransformTemplate();if(this.needsReset){this.needsReset=!1,e.visibility=``,e.opacity=``,e.pointerEvents=Co(t?.pointerEvents)||``,e.transform=r?r(this.latestValues,``):`none`;return}if(!this.projectionDelta||!this.layout||!n.target){(this.options.layoutId||this.needsShow)&&(this.needsShow=!1,e.visibility=``,e.opacity=this.latestValues.opacity===void 0?1:this.latestValues.opacity,e.pointerEvents=Co(t?.pointerEvents)||``),this.hasProjected&&!Za(this.latestValues)&&(e.transform=r?r({},``):`none`,this.hasProjected=!1);return}e.visibility=``;let i=n.animationValues||n.latestValues;this.applyTransformsToTarget();let a=vs(this.projectionDeltaWithTransform,this.treeScale,i);r&&(a=r(i,a)),e.transform=a;let{x:o,y:s}=this.projectionDelta;e.transformOrigin=`${o.origin*100}% ${s.origin*100}% 0`,e.opacity=n.animationValues?n===this?i.opacity??this.latestValues.opacity??1:this.preserveOpacity?this.latestValues.opacity:i.opacityExit:n===this?i.opacity===void 0?``:i.opacity:i.opacityExit===void 0?0:i.opacityExit;for(let t in vo){if(i[t]===void 0)continue;let{correct:r,applyTo:o,isCSSVariable:s}=vo[t],c=a===`none`?i[t]:r(i[t],n);if(o){let t=o.length;for(let n=0;n<t;n++)e[o[n]]=c}else s?this.options.visualElement.renderState.vars[t]=c:e[t]=c}this.options.layoutId&&(e.pointerEvents=n===this?Co(t?.pointerEvents)||``:`none`)}clearSnapshot(){this.resumeFrom=this.snapshot=this.dragSnapshot=this.dragAncestor=void 0}resetTree(){this.root.nodes.forEach(e=>e.currentAnimation?.stop()),this.root.nodes.forEach(Fs),this.root.sharedNodes.clear()}}}function As(e){e.updateLayout(),Rs(e)}function js(e){let t=e.resumeFrom?.snapshot||e.snapshot;if(e.isLead()&&e.layout&&t&&e.hasListeners(`didUpdate`)){let{layoutBox:n,measuredBox:r}=e.layout,{animationType:i}=e.options,a=t.source!==e.layout.source,o=(r,a)=>{if(i===`size`)Q(e=>{let t=X(r[e]);r[e].min=a[e].min,r[e].max=r[e].min+t});else if(i===`x`||i===`y`){let e=i===`x`?`y`:`x`;Po(r[e],a[e])}else $s(i,t.layoutBox,n)&&Q(t=>{let n=X(a[t]);r[t].max=r[t].min+n,e.relativeTarget&&!e.currentAnimation&&(e.isProjectionDirty=!0,e.relativeTarget[t].max=e.relativeTarget[t].min+n)})},s=a?t.measuredBox:t.layoutBox;o(s,n);let c=is();Ho(c,n,t.layoutBox);let l=is();Ho(l,a?e.applyTransform(r,!0):n,s);let u=!ss(c),d=!1,f=e.getClosestProjectingParent();if((!a||f?.options.layoutRoot&&e.resumeFrom?.path.includes(f))&&f&&!f.resumeFrom){let{snapshot:r,layout:i}=f;if(r&&i){let s=e.options.layoutAnchor||void 0,c=Z();Ko(c,a?e.resumeFrom.applyTransform(t.layoutBox,!0,void 0,!0,f.depth+1):t.layoutBox,r.layoutBox,s);let l=Z();Ko(l,n,i.layoutBox,s),a&&o(c,l),ds(c,l)||(d=!0),f.options.layoutRoot&&(e.relativeTarget=l,e.relativeTargetOrigin=c,e.relativeParent=f)}}e.notifyListeners(`didUpdate`,{layout:n,snapshot:t,delta:l,layoutDelta:c,hasLayoutChanged:u,hasRelativeLayoutChanged:d})}else e.isLead()&&e.options.onExitComplete?.();e.options.transition=void 0}function Ms(e){yo.countProjection?.(0),e.parent&&(e.isProjecting()||(e.isProjectionDirty=e.parent.isProjectionDirty),e.isSharedProjectionDirty||=!!(e.isProjectionDirty||e.parent.isProjectionDirty||e.parent.isSharedProjectionDirty),e.isTransformDirty||=e.parent.isTransformDirty)}function Ns(e){e.isProjectionDirty=e.isSharedProjectionDirty=e.isTransformDirty=!1}function Ps(e){e.clearSnapshot()}function Fs(e){e.clearMeasurements()}function Is(e){e.isLayoutDirty=!0,e.updateLayout()}function Ls(e){e.isLayoutDirty=!1}function Rs(e){let{snapshot:t,dragAncestor:n}=e,r=n?.isAnimationBlocked&&n.layout;if(!t||!r||e.resumeFrom||e.isAnimationBlocked)return;let i=n.dragSnapshot;Q(e=>J(t.layoutBox[e],r.layoutBox[e].min-i.layoutBox[e].min))}function zs(e){e.isAnimationBlocked&&e.layout&&!e.isLayoutDirty&&(e.snapshot=e.dragSnapshot||e.layout,e.isLayoutDirty=!0)}function Bs(e){e.relativeTarget&&e.relativeParent?.isLayoutDirty&&(e.currentAnimation?e.isLayoutDirty=!0:(e.targetDelta=void 0,e.removeRelativeTarget()))}function Vs(e){let{visualElement:t}=e.options;t?.getProps().onBeforeLayoutMeasure&&t.notify(`BeforeLayoutMeasure`),e.resetTransform()}function Hs(e){e.finishAnimation(),e.targetDelta=e.relativeTarget=e.target=void 0,e.isProjectionDirty=!0}function Us(e){e.resolveTargetDelta()}function Ws(e){e.calcProjection()}function Gs(e){e.resetSkewAndRotation()}function Ks(e,t,n,r,i){let a=n.max-n.min,o=a?Math.max(0,(a+i-r)/a):1,s=e.originPoint=t.originPoint;e.origin=t.origin,e.scale=o,e.translate=n.min+r-(s+(n.min-s)*o)}function qs(e,t,n){e.translate=H(t.translate,0,n),e.scale=H(t.scale,1,n),e.origin=t.origin,e.originPoint=t.originPoint}function Js(e,t,n,r){e.min=H(t.min,n.min,r),e.max=H(t.max,n.max,r)}function Ys(e,t,n,r){Js(e.x,t.x,n.x,r),Js(e.y,t.y,n.y,r)}function Xs(e){return e.animationValues?.opacityExit!==void 0}var Zs={duration:.45,ease:[.4,0,.1,1]};function Qs(e,t,n){e.max=X(n)+(e.min=t.min)}function $s(e,t,n){return e===`position`||e===`preserve-aspect`&&!Bo(fs(t),fs(n),.2)}function ec(e){return e!==e.root&&e.scroll?.wasRoot}function tc(e,t,n,r={passive:!0}){return e.addEventListener(t,n,r),()=>e.removeEventListener(t,n,r)}var nc=ks({attachResizeListener:(e,t)=>tc(e,`resize`,t),measureScroll:mo,checkIsScrollRoot:()=>!0}),rc={current:void 0},ic=ks({measureScroll:e=>({x:e.scrollLeft,y:e.scrollTop}),defaultParent:()=>{if(!rc.current){let e=new nc({});e.mount(window),e.setOptions({layoutScroll:!0}),rc.current=e}return rc.current},resetTransform:(e,t)=>{e.style.transform=t===void 0?`none`:t},checkIsScrollRoot:e=>window.getComputedStyle(e).position===`fixed`}),ac=new WeakMap;function oc(e){return typeof e==`object`&&!!e&&typeof e.start==`function`}function sc(e){return typeof e==`string`||Array.isArray(e)}var cc=[`animate`,`whileInView`,`whileFocus`,`whileHover`,`whileTap`,`whileDrag`,`whilePinch`,`exit`],lc=[`initial`].concat(cc);function uc(e){if(oc(e.animate))return!0;for(let t=0;t<lc.length;t++)if(sc(e[lc[t]]))return!0;return!1}function dc(e){return!!(uc(e)||e.variants)}function fc(e,t,n){for(let r in t){let i=t[r],a=n[r];if(q(i))e.addValue(r,i);else if(q(a))e.addValue(r,Gi(i,{owner:e}));else if(a!==i){if(e.hasValue(r)){let t=e.getValue(r);t.liveStyle===!0?t.jump(i):t.hasAnimated||t.set(i)}else{let t=e.getStaticValue(r);e.addValue(r,Gi(t===void 0?i:t,{owner:e}))}}}for(let r in n)t[r]===void 0&&e.removeValue(r);return t}var pc={current:null},mc={current:!1},hc=typeof window<`u`;function gc(){if(mc.current=!0,hc){if(window.matchMedia){let e=window.matchMedia(`(prefers-reduced-motion)`),t=()=>pc.current=e.matches;e.addEventListener(`change`,t),t()}else pc.current=!1}}var _c=[`AnimationStart`,`AnimationComplete`,`Update`,`BeforeLayoutMeasure`,`LayoutMeasure`,`LayoutAnimationStart`,`LayoutAnimationComplete`],vc={};function yc(e){vc=e}function bc(){return vc}var xc=class{scrapeMotionValuesFromProps(e,t,n){return{}}constructor({parent:e,props:t,presenceContext:n,reducedMotionConfig:r,skipAnimations:i,blockInitialAnimation:a,visualState:o},s={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.shouldSkipAnimations=!1,this.values=new Map,this.KeyframeResolver=Ar,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.hasBeenMounted=!1,this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify(`Update`,this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{let e=I.now();this.renderScheduledAt<e&&(this.renderScheduledAt=e,U.render(this.render,!1,!0))};let{latestValues:c,renderState:l}=o;this.latestValues=c,this.baseTarget={...c},this.initialValues=t.initial?{...c}:{},this.renderState=l,this.parent=e,this.props=t,this.presenceContext=n,this.depth=e?e.depth+1:0,this.reducedMotionConfig=r,this.skipAnimationsConfig=i,this.options=s,this.blockInitialAnimation=!!a,this.isControllingVariants=uc(t),this.isVariantNode=dc(t),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(e&&e.current);let{willChange:u,...d}=this.scrapeMotionValuesFromProps(t,{},this);for(let e in d){let t=d[e];c[e]!==void 0&&q(t)&&t.set(c[e])}}mount(e){let t=this.presenceContext;if(this.hasBeenMounted&&t?.isPresent!==!1&&!t?.keepValuesOnRemount)for(let e in this.initialValues)this.values.get(e)?.jump(this.initialValues[e]),this.latestValues[e]=this.initialValues[e];if(this.current=e,ac.set(e,this),this.projection?.instance||this.projection?.mount(e),this.isVariantNode&&!this.isControllingVariants){let e=this;do e=e.props.inherit!==!1&&e.parent;while(e&&!e.isVariantNode);if(e){let{variantChildren:t}=e;t.add(this),this.removeFromVariantTree=()=>t.delete(this)}}this.values.forEach((e,t)=>this.bindToMotionValue(t,e)),this.reducedMotionConfig===`never`?this.shouldReduceMotion=!1:this.reducedMotionConfig===`always`?this.shouldReduceMotion=!0:(mc.current||gc(),this.shouldReduceMotion=pc.current),this.shouldSkipAnimations=this.skipAnimationsConfig??!1,this.parent?.addChild(this),this.update(this.props,this.presenceContext),this.hasBeenMounted=!0}unmount(){this.projection?.unmount(),W(this.notifyUpdate),W(this.render),this.valueSubscriptions.forEach(e=>e()),this.valueSubscriptions.clear(),this.removeFromVariantTree?.(),this.parent?.removeChild(this);for(let e in this.events)this.events[e].clear();for(let e in this.features){let t=this.features[e];t&&(t.unmount(),t.isMounted=!1)}this.current=null}addChild(e){this.children.add(e),(this.enteringChildren||=new Set).add(e)}removeChild(e){this.children.delete(e),this.enteringChildren?.delete(e)}bindToMotionValue(e,t){if(this.valueSubscriptions.get(e)?.(),t.accelerate&&Qr.has(e)&&this.current instanceof HTMLElement){let{factory:n,keyframes:r,times:i,ease:a,duration:o}=t.accelerate,s=new Ur({element:this.current,name:e,keyframes:r,times:i,ease:a,duration:N(o)}),c=n(s);this.valueSubscriptions.set(e,()=>{c(),s.cancel()});return}let n=fr.has(e);n&&this.onBindTransform&&this.onBindTransform();let r=t.on(`change`,t=>{this.latestValues[e]=t,this.props.onUpdate&&U.preRender(this.notifyUpdate),n&&(this.projection&&(this.projection.isTransformDirty=!0),fi.get(this.current)?.check()),this.scheduleRender()}),i;typeof window<`u`&&window.MotionCheckAppearSync&&(i=window.MotionCheckAppearSync(this,e,t)),this.valueSubscriptions.set(e,()=>{r(),i?.()})}sortNodePosition(e){return!this.current||!e.current||!this.sortInstanceNodePosition||this.type!==e.type?0:this.sortInstanceNodePosition(this.current,e.current)}updateFeatures(){let e=`animation`;for(e in vc){let t=vc[e];if(!t)continue;let{isEnabled:n,Feature:r}=t;if(!this.features[e]&&r&&n(this.props)&&(this.features[e]=new r(this)),this.features[e]){let t=this.features[e];t.isMounted?t.update():(t.mount(),t.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):Z()}getStaticValue(e){return this.latestValues[e]}setStaticValue(e,t){this.latestValues[e]=t}update(e,t){let{transformTemplate:n,onUpdate:r}=this.props;(e.transformTemplate||n)&&this.scheduleRender(),(e.transformTemplate&&!n||e.onUpdate&&!r)&&fi.get(this.current)?.demote(),this.prevProps=this.props,this.props=e,this.prevPresenceContext=this.presenceContext,this.presenceContext=t;for(let t=0;t<_c.length;t++){let n=_c[t];this.propEventSubscriptions[n]?.(),delete this.propEventSubscriptions[n];let r=e[`on`+n];r&&(this.propEventSubscriptions[n]=this.on(n,r))}this.prevMotionValues=fc(this,this.scrapeMotionValuesFromProps(e,this.prevProps||{},this),this.prevMotionValues),this.handleChildMotionValue?.()}getProps(){return this.props}getVariant(e){return this.props.variants?.[e]}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}addValue(e,t){let n=this.values.get(e);if(t!==n){n&&this.removeValue(e),this.bindToMotionValue(e,t),this.values.set(e,t);let r=t.get();r!==void 0&&(this.latestValues[e]=r)}}removeValue(e){this.values.delete(e),this.valueSubscriptions.get(e)?.(),this.valueSubscriptions.delete(e),delete this.latestValues[e],this.removeValueFromRenderState(e,this.renderState)}hasValue(e){return this.values.has(e)}getValue(e,t){let n=this.props.values?.[e];return n||(n=this.values.get(e),n===void 0&&t!==void 0&&(n=Gi(t??this.getDefaultValue?.(e),{owner:this}),this.addValue(e,n)),n)}readValue(e,t){let n=this.latestValues[e]!==void 0||!this.current?this.latestValues[e]:this.getBaseTargetFromProps(this.props,e)??this.readValueFromInstance(this.current,e,this.options);return n!=null&&(typeof n==`string`&&(k(n)||te(n))?n=parseFloat(n):typeof n!=`number`&&!V.test(n)&&V.test(t)&&(n=$n(e,t)),this.setBaseTarget(e,q(n)?n.get():n)),q(n)?n.get():n}setBaseTarget(e,t){this.baseTarget[e]=t}on(e,t){return(this.events[e]||(this.events[e]=new M)).add(t)}notify(e,...t){this.events[e]?.notify(...t)}scheduleRenderMicrotask(){ho.render(this.render)}},Sc=class extends xc{constructor(){super(...arguments),this.KeyframeResolver=Aa}sortInstanceNodePosition(e,t){return e.compareDocumentPosition(t)&2?1:-1}getBaseTargetFromProps(e,t){let n=e.style;return n?n[t]:void 0}removeValueFromRenderState(e,{vars:t,style:n}){delete t[e],delete n[e]}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);let{children:e}=this.props;q(e)&&(this.childSubscription=e.on(`change`,e=>{this.current&&(this.current.textContent=`${e}`)}))}};function Cc(e,{style:t,vars:n},r,i){let a=e.style,o;for(o in t)a[o]=t[o];for(o in i?.applyProjectionStyles(a,r),n)a.setProperty(o,n[o])}function wc(e,{layout:t,layoutId:n}){return fr.has(e)||e.startsWith(`origin`)||(t||n!==void 0)&&(!!vo[e]||e===`opacity`)}function Tc(e,t,n){let r=e.style,i=t?.style,a={};if(!r)return a;for(let t in r)(q(r[t])||i&&q(i[t])||wc(t,e)||n?.getValue(t)?.liveStyle!==void 0)&&(a[t]=r[t]);return a}function Ec(e){return window.getComputedStyle(e)}var Dc=class extends Sc{constructor(){super(...arguments),this.type=`html`,this.renderInstance=Cc}mount(e){super.mount(e)}readValueFromInstance(e,t){if(fr.has(t))return this.projection?.isProjecting?lr(t):dr(e,t);{let n=Ec(e),r=(Oe(t)?n.getPropertyValue(t):n[t])||0;return typeof r==`string`?r.trim():r}}measureInstanceViewportBox(e,{transformPagePoint:t}){return fo(e,t)}build(e,t,n){za(e,t,n.transformTemplate)}scrapeMotionValuesFromProps(e,t,n){return Tc(e,t,n)}},Oc=e=>e.pointerType===`mouse`?typeof e.button!=`number`||e.button<=0:e.isPrimary!==!1;function kc(e){return{point:{x:e.pageX,y:e.pageY}}}var Ac=e=>t=>Oc(t)&&e(t,kc(t));function jc(e,t,n,r){return tc(e,t,Ac(n),r)}var Mc=new WeakMap,Nc,Pc=(e,t,n)=>(r,i)=>i&&i[0]?i[0][e+`Size`]:Na(r)&&`getBBox`in r?r.getBBox()[t]:r[n],Fc=Pc(`inline`,`width`,`offsetWidth`),Ic=Pc(`block`,`height`,`offsetHeight`);function Lc({target:e,borderBoxSize:t}){Mc.get(e)?.forEach(n=>{n(e,{get width(){return Fc(e,t)},get height(){return Ic(e,t)}})})}function Rc(e){e.forEach(Lc)}function zc(){typeof ResizeObserver<`u`&&(Nc=new ResizeObserver(Rc))}function Bc(e,t){Nc||zc();let n=La(e);return n.forEach(e=>{let n=Mc.get(e);n||(n=new Set,Mc.set(e,n)),n.add(t),Nc?.observe(e)}),()=>{n.forEach(e=>{let n=Mc.get(e);n?.delete(t),n?.size||Nc?.unobserve(e)})}}var Vc=new Set,Hc;function Uc(){Hc=()=>{let e={get width(){return window.innerWidth},get height(){return window.innerHeight}};Vc.forEach(t=>t(e))},window.addEventListener(`resize`,Hc)}function Wc(e){return Vc.add(e),Hc||Uc(),()=>{Vc.delete(e),!Vc.size&&typeof Hc==`function`&&(window.removeEventListener(`resize`,Hc),Hc=void 0)}}function Gc(e,t){return Fa(typeof e==`function`?Wc(e):Bc(e,t))}var Kc=(e,t)=>Math.abs(e-t);function qc(e,t){let n=Kc(e.x,t.x),r=Kc(e.y,t.y);return Math.sqrt(n**2+r**2)}var Jc=new Set([`auto`,`scroll`]),Yc=class{constructor(e,t,{transformPagePoint:n,contextWindow:r=window,dragSnapToOrigin:i=!1,distanceThreshold:a=3,element:o,immediate:s}={}){if(this.startEvent=null,this.lastMoveEvent=null,this.lastMoveEventInfo=null,this.lastRawMoveEventInfo=null,this.handlers={},this.contextWindow=window,this.scrollPositions=new Map,this.onElementScroll=e=>{this.handleScroll(e.target)},this.onWindowScroll=()=>{this.handleScroll(window)},this.updatePoint=()=>{if(!(this.lastMoveEvent&&this.lastMoveEventInfo))return;this.hasPendingMove=!1,this.lastRawMoveEventInfo&&(this.lastMoveEventInfo=Zc(this.lastRawMoveEventInfo,this.transformPagePoint));let e=$c(this.lastMoveEventInfo,this.history),t=this.startEvent!==null,n=qc(e.offset,{x:0,y:0})>=this.distanceThreshold;if(!t&&!n)return;let{point:r}=e;this.history.push({...r,timestamp:I.now()});let{onStart:i,onMove:a}=this.handlers;t||(i?.(this.lastMoveEvent,e),this.startEvent=this.lastMoveEvent),a?.(this.lastMoveEvent,e)},this.handlePointerMove=(e,t)=>{this.handleScroll(window),this.lastMoveEvent=e,this.lastRawMoveEventInfo=t,this.lastMoveEventInfo=Zc(t,this.transformPagePoint),this.hasPendingMove=!0,U.update(this.updatePoint,!0)},this.handlePointerUp=(e,t)=>{this.hasPendingMove&&this.updatePoint(),this.end();let{onEnd:n,onSessionEnd:r,resumeAnimation:i}=this.handlers;if((this.dragSnapToOrigin||!this.startEvent)&&i?.(),!(this.lastMoveEvent&&this.lastMoveEventInfo))return;let a=$c(e.type===`pointercancel`?this.lastMoveEventInfo:Zc(t,this.transformPagePoint),this.history);this.startEvent&&n?.(e,a),r?.(e,a)},!Oc(e))return;this.dragSnapToOrigin=i,this.handlers=t,this.transformPagePoint=n,this.distanceThreshold=s?0:a,this.contextWindow=r||window;let c=kc(e),l=Zc(c,this.transformPagePoint),{point:u}=l;this.history=[{...u,timestamp:I.now()}];let{onSessionStart:d}=t;d&&d(e,$c(l,this.history));let f={passive:!0,capture:!0};this.removeListeners=j(jc(this.contextWindow,`pointermove`,this.handlePointerMove,f),jc(this.contextWindow,`pointerup`,this.handlePointerUp,f),jc(this.contextWindow,`pointercancel`,this.handlePointerUp,f)),o&&this.startScrollTracking(o),s&&(this.handlePointerMove(e,c),this.updatePoint())}startScrollTracking(e){let t=e.parentElement;for(;t;){let e=getComputedStyle(t);(Jc.has(e.overflowX)||Jc.has(e.overflowY))&&this.scrollPositions.set(t,Xc(t)),t=t.parentElement}this.scrollPositions.set(window,Xc(window)),this.removeScrollListeners=j(tc(window,`scroll`,this.onElementScroll,{capture:!0}),tc(window,`scroll`,this.onWindowScroll,{}))}handleScroll(e){let t=this.scrollPositions.get(e);if(!t)return;let n=e===window,r=Xc(e),i={x:r.x-t.x,y:r.y-t.y};(i.x!==0||i.y!==0)&&(n?this.lastMoveEventInfo&&(this.lastMoveEventInfo.point.x+=i.x,this.lastMoveEventInfo.point.y+=i.y):this.history.length>0&&(this.history[0].x-=i.x,this.history[0].y-=i.y),this.scrollPositions.set(e,r),U.update(this.updatePoint,!0))}updateHandlers(e){this.handlers=e}end(){this.removeListeners?.(),this.removeScrollListeners?.(),this.scrollPositions.clear(),W(this.updatePoint)}},Xc=e=>e===window?{x:window.scrollX,y:window.scrollY}:{x:e.scrollLeft,y:e.scrollTop};function Zc(e,t){return t?{point:t(e.point)}:e}function Qc(e,t){return{x:e.x-t.x,y:e.y-t.y}}function $c({point:e},t){return{point:e,delta:Qc(e,tl(t)),offset:Qc(e,el(t)),velocity:nl(t,.1)}}function el(e){return e[0]}function tl(e){return e[e.length-1]}function nl(e,t){if(e.length<2)return{x:0,y:0};let n=e.length-1,r=null,i=tl(e);for(;n>=0&&(r=e[n],!(i.timestamp-r.timestamp>N(t)));)n--;if(!r)return{x:0,y:0};r===e[0]&&e.length>2&&i.timestamp-r.timestamp>N(t)*2&&(r=e[1]);let a=P(i.timestamp-r.timestamp);if(a===0)return{x:0,y:0};let o={x:(i.x-r.x)/a,y:(i.y-r.y)/a};return o.x===1/0&&(o.x=0),o.y===1/0&&(o.y=0),o}var rl=new Set([`BUTTON`,`INPUT`,`SELECT`,`TEXTAREA`,`A`]);function il(e){return rl.has(e.tagName)||e.isContentEditable===!0}var al=new Set([`INPUT`,`SELECT`,`TEXTAREA`]);function ol(e){return al.has(e.tagName)||e.isContentEditable===!0}var $={x:!1,y:!1};function sl(){return $.x||$.y}function cl(e){return e===`x`||e===`y`?$[e]?null:($[e]=!0,()=>{$[e]=!1}):$.x||$.y?null:($.x=$.y=!0,()=>{$.x=$.y=!1})}function ll(e,{min:t,max:n},r){return t!==void 0&&e<t?e=r?H(t,e,r.min):Math.max(e,t):n!==void 0&&e>n&&(e=r?H(n,e,r.max):Math.min(e,n)),e}function ul(e,t,n){return{min:t===void 0?void 0:e.min+t,max:n===void 0?void 0:e.max+n-(e.max-e.min)}}function dl(e,{top:t,left:n,bottom:r,right:i}){return{x:ul(e.x,n,i),y:ul(e.y,t,r)}}function fl(e,t){let n=t.min-e.min,r=t.max-e.max;return t.max-t.min<e.max-e.min&&([n,r]=[r,n]),{min:n,max:r}}function pl(e,t){return{x:fl(e.x,t.x),y:fl(e.y,t.y)}}function ml(e,t){let n=.5,r=X(e),i=X(t);return i>r?n=re(t.min,t.max-r,e.min):r>i&&(n=re(e.min,e.max-i,t.min)),D(0,1,n)}function hl(e,t){let n={};return t.min!==void 0&&(n.min=t.min-e.min),t.max!==void 0&&(n.max=t.max-e.min),n}var gl=.35;function _l(e=gl){return e===!1?e=0:e===!0&&(e=gl),{x:vl(e,`left`,`right`),y:vl(e,`top`,`bottom`)}}function vl(e,t,n){return{min:yl(e,t),max:yl(e,n)}}function yl(e,t){return typeof e==`number`?e:e[t]||0}function bl(e){let t=``;for(let n of e.path){n.scroll=void 0,n.updateScroll();let{scroll:r}=n;n!==e.root&&r&&(t+=r.offset.x+`,`+r.offset.y+`,`)}return t}var xl=new WeakMap,Sl=class{constructor(e,t=()=>e.getProps()){this.openDragLock=null,this.isDragging=!1,this.currentDirection=null,this.originPoint={x:0,y:0},this.constraints=!1,this.hasMutatedConstraints=!1,this.elastic=Z(),this.latestPointerEvent=null,this.latestPanInfo=null,this.visualElement=e,this.readProps=t}start(e,t={}){if(this.visualElement.presenceContext?.isPresent===!1)return;let n=e=>{t.snapToCursor&&this.snapToCursor(e),this.stopAnimation()},r=(e,t)=>{let{drag:n,dragConstraints:r,dragPropagation:i,onDragStart:a}=this.getProps();if(n&&!i&&(this.openDragLock?.(),this.openDragLock=cl(n),!this.openDragLock))return;this.latestPointerEvent=e,this.latestPanInfo=t,this.isDragging=!0,this.currentDirection=null,this.resolveConstraints();let{projection:o}=this.visualElement;o&&(o.isAnimationBlocked=!0,o.target=void 0),Q(e=>{let t=this.getAxisMotionValue(e).get()||0;if(Ae(t)&&(t=ia(t,this.visualElement.current)||0),z.test(t))t=parseFloat(t);else if(R.test(t)){let n=o?.layout?.layoutBox[e];n&&(t=X(n)*(parseFloat(t)/100))}this.originPoint[e]=t}),this.point=typeof r==`function`&&r(this),a&&U.update(()=>a(e,t),!1,!0),ha(this.visualElement,`transform`),this.visualElement.animationState?.setActive(`whileDrag`,!0)},i=(e,t)=>{this.latestPointerEvent=e,this.latestPanInfo=t;let{dragPropagation:n,dragDirectionLock:r,onDirectionLock:i,onDrag:a}=this.getProps();if(!n&&!this.openDragLock)return;let{offset:o}=t;if(r&&this.currentDirection===null){if(this.currentDirection=Ol(o),this.currentDirection===null)return;i&&i(this.currentDirection)}this.updateAxis(`x`,o),this.updateAxis(`y`,o),this.point&&this.point.move(),this.visualElement.render(),a&&U.update(()=>a(e,t),!1,!0)},a=(e,t)=>{this.latestPointerEvent=e,this.latestPanInfo=t,this.stop(e,t),this.latestPointerEvent=null,this.latestPanInfo=null},o=()=>{let{dragSnapToOrigin:e}=this.getProps();(e||this.constraints||this.point)&&this.startAnimation({x:0,y:0})},{dragSnapToOrigin:s}=this.getProps();this.panSession=new Yc(e,{onSessionStart:n,onStart:r,onMove:i,onSessionEnd:a,resumeAnimation:o},{...t,transformPagePoint:this.visualElement.getTransformPagePoint(),dragSnapToOrigin:s,contextWindow:this.visualElement.current?.ownerDocument.defaultView,element:this.visualElement.current})}stop(e,t,n){let r=e||this.latestPointerEvent,i=t||this.latestPanInfo,a=this.isDragging;if(this.cancel(),!a||!i||!r)return;let{velocity:o}=i;this.startAnimation(o,n);let{onDragEnd:s}=this.getProps();s&&U.postRender(()=>s(r,i))}cancel(){this.isDragging=!1;let{projection:e,animationState:t}=this.visualElement;e&&(e.isAnimationBlocked=!1),this.endPanSession(),!this.getProps().dragPropagation&&this.openDragLock&&(this.openDragLock(),this.openDragLock=null),t?.setActive(`whileDrag`,!1)}endPanSession(){this.panSession?.end(),this.panSession=void 0}updateAxis(e,t){let{drag:n}=this.readProps();if(!t||!Dl(e,n,this.currentDirection))return;let r=this.getAxisMotionValue(e),i=this.originPoint[e]+t[e],a=this.constraints&&this.constraints[e];a&&(i=ll(i,a,this.elastic[e])),this.point?this.point[e]=i:r.set(i)}resolveConstraints(){let{dragConstraints:e,dragElastic:t}=this.getProps(),{projection:n}=this.visualElement,r=n&&(n.layout||n.measure(!1)),i=this.constraints;Cl(e)?(!this.constraints||this.scroll!==bl(n))&&(this.constraints=this.resolveRefConstraints()):this.constraints=e&&r&&typeof e==`object`?dl(r.layoutBox,e):!1,this.elastic=_l(t),i!==this.constraints&&!Cl(e)&&r&&this.constraints&&!this.hasMutatedConstraints&&Q(e=>{this.constraints!==!1&&this.getAxisMotionValue(e)&&(this.constraints[e]=hl(r.layoutBox[e],this.constraints[e]))})}resolveRefConstraints(){let{dragConstraints:e,onMeasureDragConstraints:t}=this.getProps();if(!Cl(e))return!1;let n=wl(e),{projection:r}=this.visualElement;if(!r||!r.layout)return!1;this.scroll=bl(r);let i=po(n,r.root,this.visualElement.getTransformPagePoint()),a=pl(r.layout.layoutBox,r.removeElementScroll(i));if(t){let e=t(Ka(a));this.hasMutatedConstraints=!!e,e&&(a=Ga(e))}return a}startAnimation(e,t){let{drag:n,dragMomentum:r,dragElastic:i,dragTransition:a,dragSnapToOrigin:o,onDragTransitionEnd:s}=this.getProps(),c={bounceStiffness:i?200:1e6,bounceDamping:i?40:1e7,timeConstant:750,restDelta:1,restSpeed:10,...a},l=i=>r&&!(this.point&&o)&&Dl(i,t||n,this.currentDirection)?e[i]:0;if(this.point&&!o)return this.point.release({x:l(`x`),y:l(`y`)},c).then(s);let u=this.constraints||{},d=Q(e=>{if(!Dl(e,t||n,this.currentDirection))return;let r=u[e]||{};(o===!0||o===e)&&(r={min:0,max:0});let i={type:`inertia`,velocity:l(e),...c,...r};return this.startAxisValueAnimation(e,i)});return Promise.all(d).then(s)}startAxisValueAnimation(e,t){let n=this.getAxisMotionValue(e);return ha(this.visualElement,e),n.start(ta(e,n,0,t,this.visualElement,!1))}stopAnimation(){Q(e=>this.getAxisMotionValue(e).stop())}getAxisMotionValue(e){let t=`_drag${e.toUpperCase()}`;return this.readProps()[t]||this.visualElement.getValue(e,this.visualElement.latestValues[e]??0)}snapToCursor({clientX:e,clientY:t}){let{drag:n}=this.getProps(),r={x:e,y:t},i=this.visualElement.getTransformPagePoint()?.(r)||r,a=this.visualElement.measureViewportBox();Q(e=>{if(!Dl(e,n,this.currentDirection))return;let t=this.getAxisMotionValue(e),{min:r,max:o}=a[e];t.set((t.get()||0)+i[e]-H(r,o,.5))})}scalePositionWithinConstraints(){if(!this.visualElement.current)return;let{drag:e,dragConstraints:t}=this.getProps(),{projection:n}=this.visualElement;if(!Cl(t)||!n||!this.constraints)return;this.stopAnimation();let r=this.constraints,i={x:0,y:0};Q(e=>{let t=this.getAxisMotionValue(e).get();i[e]=ml({min:t,max:t},r[e])});let{transformTemplate:a}=this.visualElement.getProps();this.visualElement.current.style.transform=a?a({},``):`none`,n.root?.updateScroll(),n.updateLayout(),this.constraints=!1,this.resolveConstraints(),Q(t=>{let n=this.getAxisMotionValue(t);if(!Dl(t,e,null)||!n.get())return;let{min:r,max:a}=this.constraints[t];n.set(H(r,a,i[t]))}),this.visualElement.render()}addListeners(){if(!this.visualElement.current)return;xl.set(this.visualElement,this);let e=this.visualElement.current,t=jc(e,`pointerdown`,t=>{let{drag:n,dragListener:r=!0}=this.getProps(),i=t.target,a=i!==e&&ol(i);n&&r&&!a&&this.start(t)}),n,r=()=>{let{dragConstraints:t}=this.getProps(),r=Cl(t)&&wl(t);r&&(this.constraints=this.resolveRefConstraints(),n||=El(e,r,()=>this.scalePositionWithinConstraints()))},{projection:i}=this.visualElement,a=i.addEventListener(`measure`,r);i.layout||(i.root?.updateScroll(),i.updateLayout()),U.read(r);let o=tc(window,`resize`,()=>this.scalePositionWithinConstraints()),s=i.addEventListener(`didUpdate`,(({delta:e,hasLayoutChanged:t})=>{this.isDragging&&t&&(Q(t=>{if(!Dl(t,this.getProps().drag,this.currentDirection))return;let n=this.getAxisMotionValue(t);this.originPoint[t]+=e[t].translate,n.set(n.get()+e[t].translate)}),this.visualElement.render())}));return()=>{o(),t(),a(),s(),n?.()}}getProps(){let e=this.readProps(),{dragElastic:t=gl,dragMomentum:n=!0}=e;return{...e,dragElastic:t,dragMomentum:n}}};function Cl(e){return!!e&&typeof e==`object`&&(`current`in e||`nodeType`in e)}var wl=e=>`current`in e?e.current:e;function Tl(e){let t=!0;return()=>{t?t=!1:e()}}function El(e,t,n){let r=Gc(e,Tl(n)),i=Gc(t,Tl(n));return()=>{r(),i()}}function Dl(e,t,n){return(t===!0||t===e)&&(n===null||n===e)}function Ol(e,t=10){let n=null;return Math.abs(e.y)>t?n=`y`:Math.abs(e.x)>t&&(n=`x`),n}function kl(e,t){let n=La(e),r=new AbortController;return[n,{passive:!0,...t,signal:r.signal},Fa(()=>r.abort())]}function Al(e){return!(e.pointerType===`touch`||sl())}function jl(e,t,n={}){t=Ia(t);let[r,i,a]=kl(e,n);return r.forEach(e=>{let n=!1,r=!1,a,o=()=>{e.removeEventListener(`pointerleave`,u)},s=e=>{a&&=(a(e),void 0),o()},c=e=>{n=!1,window.removeEventListener(`pointerup`,c),window.removeEventListener(`pointercancel`,c),r&&(r=!1,s(e))},l=()=>{n=!0,window.addEventListener(`pointerup`,c,i),window.addEventListener(`pointercancel`,c,i)},u=e=>{e.pointerType!==`touch`&&(n?r=!0:s(e))};e.addEventListener(`pointerenter`,n=>{if(!Al(n))return;r=!1;let o=t(e,n);typeof o==`function`&&(a=o,e.addEventListener(`pointerleave`,u,i))},i),e.addEventListener(`pointerdown`,l,i)}),a}var Ml=(e,t)=>t?e===t||Ml(e,t.parentElement):!1,Nl=new WeakSet;function Pl(e){return t=>{t.key===`Enter`&&e(t)}}function Fl(e,t){e.dispatchEvent(new PointerEvent(`pointer`+t,{isPrimary:!0,bubbles:!0}))}var Il=(e,t)=>{let n=!1,r=Pl(()=>{n||Nl.has(e)||(n=!0,Fl(e,`down`))}),i=Pl(()=>{n&&(n=!1,Fl(e,`up`))});e.addEventListener(`keydown`,r,t),e.addEventListener(`keyup`,i,t),e.addEventListener(`blur`,()=>{e.removeEventListener(`keydown`,r),e.removeEventListener(`keyup`,i),n&&Fl(e,`cancel`)},{...t,once:!0})};function Ll(e){return Oc(e)&&!sl()}var Rl=new WeakSet,zl=100,Bl=8,Vl=(e,t,n)=>Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)>n,Hl=e=>e.preventDefault();function Ul(e,t,n={}){t=Ia(t);let[r,i,a]=kl(e,n),o=new WeakMap,s=e=>{let r=e.currentTarget;if(!Ll(e)||Rl.has(e))return;n.stopPropagation&&Rl.add(e);let{count:a=1,countTimeout:s=.3,hold:c=0,repeat:l}=n,u=I.now(),d=N(c),f=N(s),p=o.get(r);p?.expire(Vl(p.event,e,zl))?p=void 0:p&&(W(p.expire),o.delete(r));let m=p?p.count+1:1,h=m>=a,g=h&&(c||l),_=!c,v=0,y;if(Nl.add(r),p)y=p.handlers;else{let n=t(r,e);y=typeof n==`function`?{onComplete:n}:n||{}}h&&_&&y.onActive?.();let b=N(l),x=d||b,S=u+x,C=!0,w=()=>{if(i.signal.aborted)return W(w);let e=Math.min(1-(S-I.now())/x,1);C&&e<1&&(e=0),C=!1,y.onHold?.(e),!(e<1)&&(_?y.onRepeat?.(++v):(_=!0,y.onActive?.()),l?(C=!0,S+=x=b):W(w))},T={...i,capture:!0},E=(t,n)=>{if(Oc(t)){if(window.removeEventListener(`pointerup`,D,T),window.removeEventListener(`pointercancel`,O,T),window.removeEventListener(`pointermove`,k,T),r.removeEventListener(`contextmenu`,Hl),W(w),Nl.delete(r),sl()&&(n=!1),n&&!h){let n=I.now(),a=e=>{let s=i.signal.aborted;if(s||e===!0||I.now()-n>f)return W(a),o.delete(r),s||y.onComplete?.(t,{success:!1}),!0};o.set(r,{count:m,event:e,handlers:y,expire:a}),U.update(a,!0)}else y.onComplete?.(t,{success:n&&_})}},D=e=>{E(e,r===window||r===document||n.useGlobalTarget||Ml(r,e.target))},O=e=>{E(e,!1)},k=t=>{Oc(t)&&((l||!_)&&Vl(e,t,Bl)||a>1&&sl())&&O(t)};window.addEventListener(`pointerup`,D,T),window.addEventListener(`pointercancel`,O,T),(g||a>1)&&window.addEventListener(`pointermove`,k,T),g&&(U.update(w,!0),r.addEventListener(`contextmenu`,Hl,{...i,passive:!1}))};return r.forEach(e=>{(n.useGlobalTarget?window:e).addEventListener(`pointerdown`,s,i),Ma(e)&&(e.addEventListener(`focus`,()=>Il(e,i),i),!il(e)&&!e.hasAttribute(`tabindex`)&&(e.tabIndex=0))}),a}var Wl=class{constructor(e){this.isMounted=!1,this.node=e}update(){}},Gl=new Set([`baseFrequency`,`diffuseConstant`,`kernelMatrix`,`kernelUnitLength`,`keySplines`,`keyTimes`,`limitingConeAngle`,`markerHeight`,`markerWidth`,`numOctaves`,`targetX`,`targetY`,`surfaceScale`,`specularConstant`,`specularExponent`,`stdDeviation`,`tableValues`,`viewBox`,`gradientTransform`,`pathLength`,`startOffset`,`textLength`,`lengthAdjust`]),Kl=e=>typeof e==`string`&&e.toLowerCase()===`svg`;function ql(e,t,n,r){Cc(e,t,void 0,r);for(let n in t.attrs)e.setAttribute(Gl.has(n)?n:Ra(n),t.attrs[n])}function Jl(e,t,n){let r=Tc(e,t,n);for(let n in e)if(n!==`children`&&(q(e[n])||q(t[n]))){let t=K.indexOf(n)===-1?n:`attr`+n.charAt(0).toUpperCase()+n.substring(1);r[t]=e[n]}return r}var Yl=class extends Sc{constructor(){super(...arguments),this.type=`svg`,this.isSVGTag=!1,this.measureInstanceViewportBox=Z}getBaseTargetFromProps(e,t){return fr.has(t)?super.getBaseTargetFromProps(e,t)??lr(t):e[t]}getDefaultValue(e){return fr.has(e)?this.latestValues[e]??lr(e):void 0}readValueFromInstance(e,t){if(fr.has(t)){let e=Jn(t);return e&&e.default||0}if(Ua.includes(t)){let n=getComputedStyle(e)[t];if(typeof n==`string`&&n)return n.trim()}return t=Gl.has(t)?t:Ra(t),e.getAttribute(t)}scrapeMotionValuesFromProps(e,t,n){return Jl(e,t,n)}build(e,t,n){Wa(e,t,this.isSVGTag,n.transformTemplate,n.style)}renderInstance(e,t,n,r){ql(e,t,n,r)}mount(e){this.isSVGTag=Kl(e.tagName),super.mount(e)}};function Xl(e,t){if(!Array.isArray(t))return!1;let n=t.length;if(n!==e.length)return!1;for(let r=0;r<n;r++)if(t[r]!==e[r])return!1;return!0}var Zl=[...cc].reverse(),Ql=e=>e?.out===!0?e:e?.out;function $l(e){let t=t=>Promise.all(t.map(({animation:t,options:n})=>Sa(e,t,n))),n=tu(),r=!0,i=!1;function a(a){let{props:o,parent:s,manuallyAnimateOnMount:c}=e,{initial:l}=o,u=r||i,d=[],f=(t=l)=>typeof t!=`boolean`&&sa(e,Array.isArray(t)?t[0]:t,e.presenceContext?.custom)||void 0,p=new Map,m={},h=1/0,g=e;do g=g.props.inherit!==!1&&g.parent;while(g&&!g.isControllingVariants);let _=u&&Ql(f(l??(g&&g.props.initial))?.transition);if(Zl.forEach((t,r)=>{let i=n[t],l=o[t],f=g&&g.props[t],v=l===void 0?sc(f)||f===!1?f:void 0:l,y=sc(v),b=t===a?i.isActive:null,x=y&&l===void 0&&!(u&&c);if(i.protectedKeys={...m},!i.isActive&&b===null||!v&&!i.prevProp||oc(v)||typeof v==`boolean`)return;if(b===!1&&(h=r),t===`exit`&&i.isActive&&b!==!0){m={...m,...i.prevResolvedValues};return}let S=eu(i.prevProp,v),C=S||y&&(b&&!x||r>h),w=!1,T=Array.isArray(v)?v:[v],E={},D;if(b!==!1)for(let n of T){let{transition:r,transitionEnd:i,...a}=sa(e,n,ca(e,t))||{};E={...E,...a,...i},D=Ql(r)||D}let{prevResolvedValues:O}=i;for(let t in{...O,...E}){if(t in m)continue;let n=E[t],r=O[t],a=Array.isArray(n)&&Array.isArray(r)?!Xl(n,r)||S:n!==r,o;if(a&&n==null)p.has(t)||p.set(t,i.prevOut);else if(a||n!==void 0&&p.has(t)){C=!0,o=p.get(t)||_,p.delete(t)&&(w=!0),i.needsAnimating[t]=!0;let n=e.getValue(t);n&&(n.liveStyle=!1)}else i.protectedKeys[t]=!0;i.out[t]=o}if(i.prevProp=v,i.prevResolvedValues=E,i.prevOut=D,i.isActive&&(m={...m,...E}),C&&(!(x&&S)||w))for(let n of T){let r={type:t};if(typeof n==`string`&&u&&c&&s?.enteringChildren){let t=sa(s,n)?.transition?.delayChildren;r.delay=Bi(s.enteringChildren,e,t)}d.push({animation:n,options:r})}}),p.size){let t={},n=f(),r=n?.transition;p.forEach((i,a)=>{i&&(r={...r||e.getDefaultTransition(),[a]:i});let s=e.getValue(a);s&&(s.liveStyle=!0);let c=n&&!Array.isArray(l)?n[a]:void 0,u=e.getBaseTargetFromProps(o,a);t[a]=(c===void 0?u!==void 0&&!q(u)?u:e.initialValues[a]===void 0?e.baseTarget[a]:void 0:c)??null}),r&&(t.transition=r),d.push({animation:t})}let v=u&&e.blockInitialAnimation||r&&!c&&(o.initial===!1||o.initial===o.animate);return r=i=!1,!v&&d.length?t(d):Promise.resolve()}function o(t,r){if(n[t].isActive===r)return Promise.resolve();e.variantChildren?.forEach(e=>e.animationState?.setActive(t,r)),n[t].isActive=r;let i=a(t);for(let e in n)n[e].protectedKeys={};return i}return{animateChanges:a,setActive:o,setAnimateFunction:n=>{t=n(e)},getState:()=>n,reset:()=>{n=tu(),i=!0}}}function eu(e,t){return typeof t==`string`?t!==e:Array.isArray(t)?!Xl(t,e):!1}function tu(){let e={};for(let t of cc)e[t]={isActive:t===`animate`,protectedKeys:{},needsAnimating:{},prevResolvedValues:{},out:{}};return e}var nu=(0,i.createContext)({transformPagePoint:e=>e,isStatic:!1,reducedMotion:`never`});function ru(e=!0){let t=(0,i.useContext)(w);if(t===null)return[!0,null];let{isPresent:n,onExitComplete:r,register:a}=t,o=(0,i.useId)();(0,i.useEffect)(()=>{if(e)return a(o)},[e]);let s=(0,i.useCallback)(()=>e&&r&&r(o),[o,r,e]);return!n&&r?[!1,s]:[!0]}var iu=(0,i.createContext)({strict:!1}),au={animation:[`variants`,...cc],exit:[`exit`],drag:[`drag`,`dragControls`],focus:[`whileFocus`],hover:[`whileHover`,`onHoverStart`,`onHoverEnd`],tap:[`whileTap`,`onTap`,`onTapStart`,`onTapCancel`],pan:[`onPan`,`onPanStart`,`onPanSessionStart`,`onPanEnd`],inView:[`whileInView`,`onViewportEnter`,`onViewportLeave`],layout:[`layout`,`layoutId`]},ou=!1;function su(){if(ou)return;let e={};for(let t in au)e[t]={isEnabled:e=>au[t].some(t=>!!e[t])};yc(e),ou=!0}function cu(){return su(),bc()}function lu(e){let t=cu();for(let n in e)t[n]={...t[n],...e[n]};yc(t)}var uu=(0,i.createContext)({});function du(e,t){if(uc(e)){let{initial:t,animate:n}=e;return{initial:t===!1||sc(t)?t:void 0,animate:sc(n)?n:void 0}}return e.inherit===!1?{}:t}function fu(e){let{initial:t,animate:n}=du(e,(0,i.useContext)(uu));return(0,i.useMemo)(()=>({initial:t,animate:n}),[pu(t),pu(n)])}function pu(e){return Array.isArray(e)?e.join(` `):e}var mu=()=>({style:{},transform:{},transformOrigin:{},vars:{}});function hu(e,t,n){for(let r in t)!q(t[r])&&!wc(r,n)&&(e[r]=t[r])}function gu({transformTemplate:e},t){return(0,i.useMemo)(()=>{let n=mu();return za(n,t,e),Object.assign({},n.vars,n.style)},[t])}function _u(e,t){let n=e.style||{},r={};return hu(r,n,e),Object.assign(r,gu(e,t)),r}function vu(e,t){let n={},r=_u(e,t);return e.drag&&e.dragListener!==!1&&(n.draggable=!1,r.userSelect=r.WebkitUserSelect=r.WebkitTouchCallout=`none`,r.touchAction=e.drag===!0?`none`:`pan-${e.drag===`x`?`y`:`x`}`),e.tabIndex===void 0&&(e.onTap||e.onTapStart||e.whileTap)&&(n.tabIndex=0),n.style=r,n}var yu=()=>({...mu(),attrs:{}});function bu(e,t,n,r){let a=(0,i.useMemo)(()=>{let n=yu();return Wa(n,t,Kl(r),e.transformTemplate,e.style),{...n.attrs,style:{...n.style}}},[t]);if(e.style){let t={};return hu(t,e.style,e),{...a,style:{...t,...a.style}}}return a}var xu=new Set(`animate.exit.variants.initial.style.values.transition.transformTemplate.custom.inherit.onBeforeLayoutMeasure.onAnimationStart.onAnimationComplete.onUpdate.onDragStart.onDrag.onDragEnd.onMeasureDragConstraints.onDirectionLock.onDragTransitionEnd._dragX._dragY.onHoverStart.onHoverEnd.onViewportEnter.onViewportLeave.globalTapTarget.tap.propagate.ignoreStrict.viewport.pinch`.split(`.`));function Su(e){return e.startsWith(`while`)||e.startsWith(`drag`)&&e!==`draggable`||e.startsWith(`layout`)||e.startsWith(`onTap`)||e.startsWith(`onPan`)||e.startsWith(`onLayout`)||xu.has(e)}function Cu(e,t){return e.startsWith(`on`)?!Su(e):t?.(e)??!Su(e)}function wu(e,t,n,r){let i={};for(let a in e)(a!==`values`||typeof e.values!=`object`)&&(q(e[a])||(a===`fx`?e.fx&&(i.fx=``):(Cu(a,r)||n===!0&&Su(a)||!t&&!Su(a)||e.draggable&&a.startsWith(`onDrag`))&&(i[a]=e[a])));return i}var Tu=[`animate`,`circle`,`defs`,`desc`,`ellipse`,`g`,`image`,`line`,`filter`,`marker`,`mask`,`metadata`,`path`,`pattern`,`polygon`,`polyline`,`rect`,`stop`,`switch`,`symbol`,`svg`,`text`,`tspan`,`use`,`view`];function Eu(e){return typeof e!=`string`||e.includes(`-`)?!1:!!(Tu.indexOf(e)>-1||/[A-Z]/u.test(e))}function Du(e,t,n,{latestValues:r},a,o=!1,s,c){let l=(s??Eu(e)?bu:vu)(t,r,a,e),u=wu(t,typeof e==`string`,o,c),d=e===i.Fragment?{}:{...u,...l,ref:n},{children:f}=t,p=(0,i.useMemo)(()=>q(f)?f.get():f,[f]);return(0,i.createElement)(e,{...d,children:p})}function Ou({scrapeMotionValuesFromProps:e,createRenderState:t},n,r,i){return{latestValues:ku(n,r,i,e),renderState:t()}}function ku(e,t,n,r){let i={},a=r(e,{});for(let e in a)i[e]=Co(a[e]);let{initial:o,animate:s}=e,c=uc(e),l=dc(e);t&&l&&!c&&e.inherit!==!1&&(o===void 0&&(o=t.initial),s===void 0&&(s=t.animate));let u=n?n.initial===!1:!1;u||=o===!1;let d=u?s:o;if(d&&typeof d!=`boolean`&&!oc(d)){let t=Array.isArray(d)?d:[d];for(let n=0;n<t.length;n++){let r=oa(e,t[n]);if(r){let{transitionEnd:e,transition:t,...n}=r;for(let e in n){let t=n[e];if(Array.isArray(t)){let e=u?t.length-1:0;t=t[e]}t!==null&&(i[e]=t)}for(let t in e)i[t]=e[t]}}}return i}var Au=e=>(t,n)=>{let r=(0,i.useContext)(uu),a=(0,i.useContext)(w),o=()=>Ou(e,t,r,a);return n?o():S(o)},ju=Au({scrapeMotionValuesFromProps:Tc,createRenderState:mu}),Mu=Au({scrapeMotionValuesFromProps:Jl,createRenderState:yu}),Nu=Symbol.for(`motionComponentSymbol`);function Pu(e,t,n){let r=(0,i.useRef)(n);(0,i.useInsertionEffect)(()=>{r.current=n});let a=(0,i.useRef)(null);return(0,i.useCallback)(n=>{n&&e.onMount?.(n),t&&(n?t.mount(n):t.unmount());let i=r.current;if(typeof i==`function`){if(n){let e=i(n);typeof e==`function`&&(a.current=e)}else a.current?(a.current(),a.current=null):i(n)}else i&&(i.current=n)},[t])}var Fu=(0,i.createContext)({});function Iu(e,t,n,r,a,o){let{visualElement:s}=(0,i.useContext)(uu),c=(0,i.useContext)(iu),l=(0,i.useContext)(w),u=(0,i.useContext)(nu),d=u.reducedMotion,f=u.skipAnimations,p=(0,i.useRef)(null),m=(0,i.useRef)(!1);r||=c.renderer,!p.current&&r&&(p.current=r(e,{visualState:t,parent:s,props:n,presenceContext:l,blockInitialAnimation:l?l.initial===!1:!1,reducedMotionConfig:d,skipAnimations:f,isSVG:o}),m.current&&p.current&&(p.current.manuallyAnimateOnMount=!0));let h=p.current,g=(0,i.useContext)(Fu);h&&!h.projection&&a&&(h.type===`html`||h.type===`svg`)&&a.create(h,n,g),(0,i.useInsertionEffect)(()=>{h&&h.props!==n&&h.update(n,l)});let _=n[ga],v=(0,i.useRef)(!!_&&typeof window<`u`&&!window.MotionHandoffIsComplete?.(_)&&window.MotionHasOptimisedAnimation?.(_));return C(()=>{m.current&&h&&(h.animationState?.animateChanges(),h.enteringChildren=void 0)},[]),C(()=>{m.current=!0,h&&(window.MotionIsMounted=!0,h.updateFeatures(),h.scheduleRenderMicrotask(),v.current&&h.animationState&&h.animationState.animateChanges())}),(0,i.useEffect)(()=>{h&&(!v.current&&h.animationState&&h.animationState.animateChanges(),v.current&&=(queueMicrotask(()=>{window.MotionHandoffMarkAsComplete?.(_)}),!1),h.enteringChildren=void 0)}),h}function Lu(e,{forwardMotionProps:t=!1,type:n}={},r,a){r&&lu(r);let o=n?n===`svg`:Eu(e),s=o?Mu:ju;function c(n,c){let u,d=Ru(n);S(()=>!!rc.current?.sharedNodes.get(d)?.lead&&n.initial)&&(n={...n,initial:!1});let f={...(0,i.useContext)(nu),...n,layoutId:d},{isStatic:p,isValidProp:m}=f,h=fu(n),g=s(n,p);if(!p&&typeof window<`u`){zu(f,r);let t=Bu(f);h.visualElement=Iu(e,g,f,a,t.ProjectionNode,o),(t.isEnabled||h.visualElement?.projection?.options.layoutId)&&(u=t.MeasureLayout)}return(0,l.jsxs)(uu.Provider,{value:h,children:[u&&h.visualElement?(0,l.jsx)(u,{visualElement:h.visualElement,...f}):null,Du(e,n,Pu(g,h.visualElement,c),g,p,t,o,m)]})}c.displayName=`motion.${typeof e==`string`?e:`create(${e.displayName??e.name??``})`}`;let u=(0,i.forwardRef)(c);return u[Nu]=e,u}function Ru({layoutId:e}){let t=(0,i.useContext)(x).id;return t&&e!==void 0?t+`-`+e:e}function zu(e,t){(0,i.useContext)(iu).strict}function Bu(e){let{drag:t,layout:n}=cu();if(!t&&!n)return{};let r={...t,...n};return{MeasureLayout:r.MeasureLayout,isEnabled:t?.isEnabled(e)||n?.isEnabled(e),ProjectionNode:r.ProjectionNode}}function Vu(e,t){if(typeof Proxy>`u`)return Lu;let n=new Map,r=(n,r)=>Lu(n,r,e,t);return new Proxy((e,t)=>r(e,t),{get:(i,a)=>a===`create`?r:(n.has(a)||n.set(a,Lu(a,void 0,e,t)),n.get(a))})}var Hu=(e,t)=>t.isSVG??Eu(e)?new Yl(t):new Dc(t,{allowProjection:e!==i.Fragment}),Uu=class extends Wl{constructor(e){super(e),e.animationState||=$l(e)}updateAnimationControlsSubscription(){let{animate:e}=this.node.getProps();oc(e)&&(this.unmountControls=e.subscribe(this.node))}mount(){this.updateAnimationControlsSubscription()}update(){this.node.getProps().animate!==this.node.prevProps?.animate&&this.updateAnimationControlsSubscription()}unmount(){this.node.animationState.reset(),this.unmountControls?.()}},Wu=0,Gu={animation:{Feature:Uu},exit:{Feature:class extends Wl{constructor(){super(...arguments),this.id=Wu++}update(){let{presenceContext:e,animationState:t}=this.node;if(!e||!t)return;let{isPresent:n,onExitComplete:r}=e;if(n===!this.exit)return;if(n){if(this.exit===!0){let{initial:e}=this.node.getProps();if(e&&!Array.isArray(e)){let{transition:t,transitionEnd:n,...r}=sa(this.node,e)||{};for(let e in r)this.node.getValue(e)?.jump(r[e])}this.node.blockInitialAnimation=!1,t.reset(),t.animateChanges()}else t.setActive(`exit`,!1);this.exit=void 0;return}let i=this.exit=t.setActive(`exit`,!0);r&&i.then(()=>{this.exit===i&&(this.exit=!0,r(this.id))})}mount(){let{register:e}=this.node.presenceContext||{};e&&(this.unmount=e(this.id,this.node)),this.update()}unmount(){}}}},Ku=class extends Wl{constructor(e){super(e),this.removeGroupControls=A,this.removeListeners=A,this.controls=new Sl(e)}mount(){let{dragControls:e}=this.node.getProps();e&&(this.removeGroupControls=e.subscribe(this.controls)),this.removeListeners=this.controls.addListeners()||A}update(){let{dragControls:e,drag:t}=this.node.getProps(),{dragControls:n,drag:r}=this.node.prevProps||{};e!==n&&(this.removeGroupControls(),e&&(this.removeGroupControls=e.subscribe(this.controls))),r&&!t&&this.controls.stop(void 0,void 0,r)}unmount(){this.removeGroupControls(),this.removeListeners(),this.controls.isDragging||this.controls.endPanSession()}},qu=e=>(t,n)=>{e&&U.update(()=>e(t,n),!1,!0)},Ju=class extends Wl{constructor(){super(...arguments),this.removePointerDownListener=A}onPointerDown(e){this.session=new Yc(e,this.createPanHandlers(),{transformPagePoint:this.node.getTransformPagePoint(),contextWindow:this.node.current?.ownerDocument.defaultView})}createPanHandlers(){let{onPanSessionStart:e,onPanStart:t,onPan:n,onPanEnd:r}=this.node.getProps();return{onSessionStart:qu(e),onStart:qu(t),onMove:qu(n),onEnd:(e,t)=>{delete this.session,r&&U.postRender(()=>r(e,t))}}}mount(){this.removePointerDownListener=jc(this.node.current,`pointerdown`,e=>this.onPointerDown(e))}update(){this.session?.updateHandlers(this.createPanHandlers())}unmount(){this.removePointerDownListener(),this.session?.end()}},Yu=!1,Xu=({layout:e,layoutDependency:t,layoutAnchor:n})=>({layout:e,layoutDependency:t,layoutAnchor:n,animationType:typeof e==`string`?e:`both`}),Zu=(e,t)=>{let{snapshot:n}=e,r=e.getStack();r?.remove(e);let i=r?.lead;if(r?.prevLead===e&&i.resumeFrom===e&&(i.resumeFrom=i.currentAnimation=e.resumingFrom=void 0),e.options.layoutId=t,!t)e.needsShow=!0;else return e.root.registerSharedNode(t,e),()=>{let{resumeFrom:t}=e;t?.isPresent!==!1&&e.getStack().members.includes(t)&&(t.hide(),e.resumeFrom=void 0,e.snapshot=n)}},Qu=class extends i.Component{componentDidMount(){let{visualElement:e,layoutGroup:t,switchLayoutGroup:n,layoutId:r}=this.props,{projection:i}=e;i&&(t.group?.add(i),r&&n?.register?.(i),Yu&&i.root.didUpdate(),i.options.layoutId!==r&&Zu(i,r)?.(),i.addEventListener(`animationComplete`,()=>this.safeToRemove()),i.setOptions({...i.options,...Xu(this.props),onExitComplete:()=>this.safeToRemove()})),xs.hasEverUpdated=!0}getSnapshotBeforeUpdate(e){let{layoutDependency:t,layoutId:n,visualElement:r,drag:i,isPresent:a}=this.props,{projection:o}=r;return o&&(o.isPresent=a,this.takeOver=e.layoutId===n?void 0:(o.willUpdate(),Zu(o,n)),o.setOptions({...o.options,...Xu(this.props)}),Yu=!0,i||e.layoutDependency!==t||t===void 0||e.isPresent!==a?o.willUpdate():this.safeToRemove(),e.isPresent!==a&&(a?o.promote():o.relegate()||U.postRender(()=>{o.getStack()?.members.length||this.safeToRemove()}))),null}componentDidUpdate(){let{projection:e}=this.props.visualElement;e&&(this.takeOver?.(),e.root.didUpdate(),ho.postRender(()=>{!e.currentAnimation&&e.isLead()&&this.safeToRemove()}))}componentWillUnmount(){let{visualElement:e,layoutGroup:t,switchLayoutGroup:n}=this.props,{projection:r}=e;Yu=!0,r&&(r.scheduleCheckAfterUnmount(),t.group?.remove(r),n?.deregister?.(r))}safeToRemove(){this.props.safeToRemove?.()}render(){return null}};function $u(e){let[t,n]=ru(),r=(0,i.useContext)(x);return(0,l.jsx)(Qu,{...e,layoutGroup:r,switchLayoutGroup:(0,i.useContext)(Fu),isPresent:t,safeToRemove:n})}var ed={pan:{Feature:Ju},drag:{Feature:Ku,ProjectionNode:ic,MeasureLayout:$u}};function td(e,t,n,r,i){let{props:a}=e,o=`while`+n;!i&&e.animationState&&a[o]&&e.animationState.setActive(o,r===`Start`);let s=a[`on`+n+r];s&&U.postRender(()=>s(t,kc(t)))}var nd=class extends Wl{mount(){let{current:e}=this.node;e&&(this.unmount=jl(e,(e,t)=>(td(this.node,t,`Hover`,`Start`),e=>td(this.node,e,`Hover`,`End`))))}unmount(){}},rd=class extends Wl{constructor(){super(...arguments),this.isActive=!1}onFocus(){let e=!1;try{e=this.node.current.matches(`:focus-visible`)}catch{e=!0}e&&this.node.animationState&&(this.node.animationState.setActive(`whileFocus`,!0),this.isActive=!0)}onBlur(){this.isActive&&this.node.animationState&&(this.node.animationState.setActive(`whileFocus`,!1),this.isActive=!1)}mount(){this.unmount=j(tc(this.node.current,`focus`,()=>this.onFocus()),tc(this.node.current,`blur`,()=>this.onBlur()))}unmount(){}};function id(e,t,n,r){e.current instanceof HTMLButtonElement&&e.current.disabled||td(e,t,`Tap`,n,r)}var ad=class extends Wl{constructor(){super(...arguments),this.options={}}mount(){let{current:e}=this.node;e&&(this.update(),this.unmount=Ul(e,(e,t)=>(id(this.node,t,`Start`),{onComplete:(e,{success:t})=>id(this.node,e,t?``:`Cancel`),onRepeat:()=>id(this.node,t,``,!0)}),this.options))}update(){let{options:e,node:t}=this,{globalTapTarget:n,propagate:r,tap:i}=t.props;for(let t in e)delete e[t];Object.assign(e,i,{useGlobalTarget:n,stopPropagation:r?.tap===!1})}unmount(){}},od=new WeakMap,sd=new WeakMap,cd=e=>{let t=od.get(e.target);t&&t(e)},ld=e=>{e.forEach(cd)};function ud({root:e,...t}){let n=e||document;sd.has(n)||sd.set(n,{});let r=sd.get(n),i=JSON.stringify(t);return r[i]||(r[i]=new IntersectionObserver(ld,{root:e,...t})),r[i]}function dd(e,t,n){let r=ud(t);return od.set(e,n),r.observe(e),()=>{od.delete(e),r.unobserve(e)}}var fd={some:0,all:1},pd=class extends Wl{constructor(){super(...arguments),this.hasEnteredView=!1,this.isInView=!1}startObserver(){this.stopObserver?.();let{viewport:e={}}=this.node.getProps(),{root:t,margin:n,amount:r=`some`,once:i}=e,a={root:t?t.current:void 0,rootMargin:n,threshold:typeof r==`number`?r:fd[r]},o=e=>{let{isIntersecting:t}=e;if(this.isInView===t||(this.isInView=t,i&&!t&&this.hasEnteredView))return;t&&(this.hasEnteredView=!0),this.node.animationState&&this.node.animationState.setActive(`whileInView`,t);let{onViewportEnter:n,onViewportLeave:r}=this.node.getProps(),a=t?n:r;a&&a(e)};this.stopObserver=dd(this.node.current,a,o)}mount(){this.startObserver()}update(){if(typeof IntersectionObserver>`u`)return;let{props:e,prevProps:t}=this.node;[`amount`,`margin`,`root`].some(md(e,t))&&this.startObserver()}unmount(){this.stopObserver?.(),this.hasEnteredView=!1,this.isInView=!1}};function md({viewport:e={}},{viewport:t={}}={}){return n=>e[n]!==t[n]}var hd=Vu(Object.assign({},Gu,{inView:{Feature:pd},tap:{Feature:ad},focus:{Feature:rd},hover:{Feature:nd}},ed,{layout:{ProjectionNode:ic,MeasureLayout:$u}}),Hu),gd=[{name:`IOKit match`,ms:12},{name:`Req 51`,ms:18},{name:`Req 52 strings`,ms:41},{name:`Req 53 start`,ms:9},{name:`Re-enum 18d1:2d00`,ms:420},{name:`Bulk I/O active`,ms:6}],_d=[{id:`TCP STREAM`,hex:`00 00 00 15  06  00 00 00 2A  16 03 01 00 10 …`,note:`bodyLength 21, type TCP_DATA = 6, connId 42, then the byte stream. Same layout in Protocol.swift and Protocol.kt.`},{id:`UDP/DNS`,hex:`00 00 00 19  09  00 00 00 07  …dns payload`,note:`UDP_DATA = 9. DNS to 1.1.1.1 is an ordinary datagram, not a SOCKS handshake.`},{id:`QUIC`,hex:`00 00 00 3D  09  00 00 00 11  …udp/443`,note:`QUIC stays on UDP_DATA. The phone splices a real datagram socket onto cellular.`},{id:`CTRL`,hex:`00 00 00 05  0B  00 00 00 00`,note:`PING = 11. Body length counts type + id only, five bytes. PONG is type 12.`}],vd={type:`spring`,stiffness:360,damping:30,mass:.8};function yd(){let[e,t]=(0,i.useState)(!1),[n,r]=(0,i.useState)(!0),[a,o]=(0,i.useState)(!1),[s,c]=(0,i.useState)(!0),[u,d]=(0,i.useState)(`identity`),[f,p]=(0,i.useState)(0),[m,h]=(0,i.useState)(-1),[g,_]=(0,i.useState)(0),v=(0,i.useRef)(null),y=(0,i.useRef)({wifi:e,awake:n,dev:a,aoa:s});y.current={wifi:e,awake:n,dev:a,aoa:s};let b=e&&n,x=s||a,S=x?312:0;(0,i.useEffect)(()=>{let e=v.current;if(!e)return;let t=e.getContext(`2d`);if(!t)return;let n=e,r=t,i=0,a={legacy:0,spefi:0};function o(){let e=n.clientWidth||320,t=n.clientHeight||120,c=Math.min(window.devicePixelRatio||1,2);n.width=Math.floor(e*c),n.height=Math.floor(t*c),r.setTransform(c,0,0,c,0,0),r.clearRect(0,0,e,t);let l=y.current,u=l.wifi&&l.awake,d=l.aoa||l.dev;s(r,28,e,u,a,`legacy`,`#EF4444`,`#5B6475`),s(r,78,e,d,a,`spefi`,`#38BDF8`,`#F59E0B`),r.fillStyle=`#96A0B3`,r.font=`12px JetBrains Mono, ui-monospace, monospace`,r.fillText(u?`LEGACY SOCKS  ·  LINKED`:`LEGACY SOCKS  ·  0 Mbps  ·  DROPPED`,12,18),r.fillText(d?`SPEFI  ·  ${l.aoa?`AOA`:`ADB`}  ·  312 Mbps`:`SPEFI  ·  ADB BLOCKED`,12,68),i=requestAnimationFrame(o)}function s(e,t,n,r,i,a,o,s){if(e.strokeStyle=`rgba(240,244,250,0.12)`,e.lineWidth=1.5,e.beginPath(),e.moveTo(12,t),e.lineTo(n-12,t),e.stroke(),r){i[a]=(i[a]+(a===`spefi`?3.2:1.4))%(n+40);for(let r=0;r<8;r+=1){let c=(i[a]+r*48)%(n+20)-10;e.fillStyle=r%2==0?o:s,e.fillRect(c,t-3,10,6)}}}return i=requestAnimationFrame(o),()=>cancelAnimationFrame(i)},[]);function C(){if(window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){let e=gd.reduce((e,t)=>e+t.ms,0);h(gd.length-1),_(e);return}h(0),_(0);let e=0,t=0,n=()=>{t+=gd[e].ms,_(t),h(e),e+=1,e<gd.length&&window.setTimeout(n,280)};n()}return(0,l.jsx)(`section`,{id:`sandbox`,className:`scroll-mt-24 px-4 py-20 sm:px-6`,children:(0,l.jsxs)(`div`,{className:`mx-auto grid max-w-6xl gap-8 lg:grid-cols-2`,children:[(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Sandbox`}),(0,l.jsx)(`h2`,{className:`display mt-3 text-4xl text-ink sm:text-5xl`,children:`Break the old path. Keep this one.`}),(0,l.jsxs)(`div`,{className:`mt-6 flex flex-col gap-3`,children:[(0,l.jsx)(bd,{label:`MacBook Wi-Fi radio`,off:`OFF`,on:`ON`,checked:e,onChange:t}),(0,l.jsx)(bd,{label:`Android screen`,off:`LOCKED / DOZE`,on:`AWAKE`,checked:n,onChange:r}),(0,l.jsx)(bd,{label:`Developer Options`,off:`OFF`,on:`ON`,checked:a,onChange:o}),(0,l.jsx)(bd,{label:`Transport`,off:`--adb fallback`,on:`AOA 2.0 direct`,checked:s,onChange:c})]}),(0,l.jsx)(`div`,{className:`mt-5 h-36 rounded-card border bg-well`,style:{borderColor:`rgba(240,244,250,0.08)`},children:(0,l.jsx)(`canvas`,{ref:v,className:`lane-canvas h-full w-full`})}),(0,l.jsxs)(`p`,{className:`mt-3 text-sm text-steel`,children:[b?`Legacy SOCKS is only up while Wi-Fi and the screen stay awake.`:`Legacy SOCKS is dropped. Wi-Fi offline or Doze kills that proxy.`,` `,x?`Spefi holds ${S} Mbps ${s?`on the accessory pipe`:`through the adb fallback`}.`:`The adb fallback cannot start while Developer Options are off.`]}),(0,l.jsx)(hd.button,{type:`button`,onClick:C,whileTap:{scale:.98},transition:vd,className:`mt-5 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-void`,children:`Step through AOA handshake`}),(0,l.jsx)(`ol`,{className:`mt-4 flex flex-col gap-2`,children:gd.map((e,t)=>(0,l.jsxs)(`li`,{className:`flex items-center justify-between font-mono text-xs`,children:[(0,l.jsxs)(`span`,{className:t<=m?`text-ink`:`text-dim`,children:[`0`,t+1,` `,e.name]}),(0,l.jsx)(`span`,{className:`tabular text-steel`,children:t<=m?`${e.ms} ms`:`—`})]},e.name))}),(0,l.jsxs)(`p`,{className:`stamp mt-2 tabular`,children:[`elapsed `,g,` ms`]})]}),(0,l.jsxs)(`div`,{className:`rounded-card border bg-panel p-4 sm:p-5`,style:{borderColor:`rgba(240,244,250,0.1)`},children:[(0,l.jsxs)(`div`,{className:`flex items-center justify-between gap-3`,children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Connection manifest`}),(0,l.jsx)(`span`,{className:`font-mono text-[10px] tracking-widest text-dim`,children:`USB DESCRIPTOR`})]}),(0,l.jsx)(`div`,{className:`mt-4 flex gap-2`,role:`tablist`,children:[`identity`,`hex`,`routes`].map(e=>(0,l.jsxs)(`button`,{type:`button`,onClick:()=>d(e),className:`relative min-h-11 px-3 font-mono text-xs uppercase`,children:[u===e&&(0,l.jsx)(hd.span,{layoutId:`manifest-tab`,className:`absolute inset-0 rounded-inner bg-well`,transition:vd}),(0,l.jsx)(`span`,{className:`relative ${u===e?`text-ink`:`text-dim`}`,children:e})]},e))}),(0,l.jsxs)(`div`,{className:`mt-4 min-h-64 border-t pt-4`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[u===`identity`&&(0,l.jsx)(xd,{}),u===`hex`&&(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:_d.map((e,t)=>(0,l.jsx)(`button`,{type:`button`,onClick:()=>p(t),className:`min-h-11 rounded-full border px-3 font-mono text-[11px] ${f===t?`border-copper text-ink`:`text-steel`}`,style:{borderColor:f===t?`#F59E0B`:`rgba(240,244,250,0.14)`},children:e.id},e.id))}),(0,l.jsx)(`p`,{className:`tabular mt-4 break-all font-mono text-sm leading-7 text-sapphire`,children:_d[f].hex}),(0,l.jsx)(`p`,{className:`mt-3 text-sm leading-relaxed text-steel`,children:_d[f].note})]}),u===`routes`&&(0,l.jsx)(Sd,{aoa:s,dev:a,wifi:e,awake:n})]}),(0,l.jsx)(Cd,{})]})]})})}function bd({label:e,off:t,on:n,checked:r,onChange:i}){return(0,l.jsxs)(`div`,{className:`flex items-center justify-between gap-3 rounded-card border bg-well px-3 py-2`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`p`,{className:`text-sm text-ink`,children:e}),(0,l.jsx)(`p`,{className:`font-mono text-[11px] text-dim`,children:r?n:t})]}),(0,l.jsx)(`button`,{type:`button`,role:`switch`,"aria-checked":r,"aria-label":e,onClick:()=>i(!r),className:`relative h-8 w-14 shrink-0 overflow-hidden rounded-full border`,style:{borderColor:`rgba(240,244,250,0.16)`,background:r?`#F4F6FA`:`#0C1017`},children:(0,l.jsx)(hd.span,{className:`absolute top-0.5 left-0 size-6 rounded-full`,animate:{x:r?26:2,backgroundColor:r?`#06080D`:`#F59E0B`},transition:vd})})]})}function xd(){return(0,l.jsx)(`table`,{className:`w-full text-sm`,children:(0,l.jsx)(`tbody`,{children:[[`Manufacturer`,`Spefi`],[`Model`,`Tether`],[`Description`,`USB tether`],[`Version`,`1`],[`URI`,`https://spefi.dev`],[`Serial`,`spefi-1`]].map(([e,t])=>(0,l.jsxs)(`tr`,{className:`border-b`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsx)(`th`,{className:`py-2 pr-3 text-left font-normal text-dim`,children:e}),(0,l.jsx)(`td`,{className:`tabular py-2 text-right font-mono text-ink`,children:t})]},e))})})}function Sd({aoa:e,dev:t,wifi:n,awake:r}){return!e&&!t?(0,l.jsx)(`p`,{className:`text-sm text-drop`,children:`adb forward is not installed. Developer Options are off, and that is the normal state.`}):(0,l.jsxs)(`div`,{className:`font-mono text-xs leading-7 text-steel`,children:[(0,l.jsx)(`p`,{className:`text-ink`,children:e?`pipe  18d1:2d00  interface 0`:`pipe  127.0.0.1:8400  adb forward`}),(0,l.jsx)(`p`,{children:`0.0.0.0/1      → utun`}),(0,l.jsx)(`p`,{children:`128.0.0.0/1    → utun`}),(0,l.jsx)(`p`,{children:`::/1 and 8000::/1 → utun`}),(0,l.jsx)(`p`,{children:`lo0            bypass`}),(0,l.jsx)(`p`,{children:`DNS            1.1.1.1 / 8.8.8.8`}),n&&(0,l.jsx)(`p`,{className:`mt-3 text-dim`,children:`Wi-Fi is up. Spefi still does not attach a proxy to that service.`}),!r&&(0,l.jsx)(`p`,{className:`text-dim`,children:`Screen is locked. The partial wake lock keeps the phone relay alive.`})]})}function Cd(){return(0,l.jsx)(`div`,{className:`mt-6 flex h-8 items-end gap-px`,"aria-hidden":`true`,children:[2,1,3,1,1,4,1,2,1,3,2,1,4,1,2,1,1,3,1,2].map((e,t)=>(0,l.jsx)(`span`,{className:`block`,style:{width:e,height:t%4==0?28:18,background:t%5==0?`#F59E0B`:`rgba(244,246,250,0.55)`}},`${e}-${t}`))})}var wd=[{path:`README.md`,platform:`doc`,body:`# Spefi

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
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#080B10"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#252C38"
        android:pathData="M30,46h48a8,8 0 0 1 0,16h-48a8,8 0 0 1 0,-16z" />
    <path
        android:fillColor="#F59E0B"
        android:pathData="M40,51h14v6h-14z" />
    <path
        android:fillColor="#38BDF8"
        android:pathData="M54,51h14v6h-14z" />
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
    <group android:name="spefi_scale" android:pivotX="54" android:pivotY="54" android:scaleX="1.45" android:scaleY="1.45">
    <path
        android:fillColor="#05070B"
        android:pathData="M26,49h56a12,12 0 0 1 0,24H26a12,12 0 0 1 0,-24z" />
    <path
        android:fillColor="#2A3340"
        android:pathData="M26,44h56a12,12 0 0 1 0,24H26a12,12 0 0 1 0,-24z" />
    <path
        android:fillColor="#2EFFFFFF"
        android:pathData="M38,46.2h32a1,1 0 0 1 0,2H38a1,1 0 0 1 0,-2z" />
    <path
        android:fillColor="#C9843A"
        android:pathData="M40,52h12a3,3 0 0 1 0,6H40a3,3 0 0 1 0,-6z" />
    <path
        android:fillColor="#6BA7C9"
        android:pathData="M56,52h12a3,3 0 0 1 0,6H56a3,3 0 0 1 0,-6z" />
    </group>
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
                android:centerX="54"
                android:centerY="18"
                android:gradientRadius="120"
                android:type="radial">
                <item android:color="#1C232C" android:offset="0" />
                <item android:color="#07090D" android:offset="1" />
            </gradient>
        </aapt:attr>
    </path>
    <path
        android:fillColor="#18FFFFFF"
        android:pathData="M22,18h64v1.1h-64z" />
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
`},{path:`macos/icon/DrawIcon.swift`,platform:`macos`,body:`import AppKit
import Foundation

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

func drawIcon(size: CGFloat) {
    let rect = NSRect(x: 0, y: 0, width: size, height: size)
    let bg = NSGradient(colors: [
        NSColor(srgbRed: 0.102, green: 0.129, blue: 0.173, alpha: 1),
        NSColor(srgbRed: 0.031, green: 0.043, blue: 0.063, alpha: 1),
    ])
    bg?.draw(in: rect, angle: -90)

    let hi = NSBezierPath()
    hi.move(to: NSPoint(x: size * 0.18, y: size * 0.9))
    hi.line(to: NSPoint(x: size * 0.82, y: size * 0.9))
    NSColor(srgbRed: 1, green: 1, blue: 1, alpha: 0.18).setStroke()
    hi.lineWidth = max(1, size * 0.008)
    hi.stroke()

    let recess = NSBezierPath(
        roundedRect: NSRect(x: size * 0.16, y: size * 0.34, width: size * 0.68, height: size * 0.32),
        xRadius: size * 0.16,
        yRadius: size * 0.16
    )
    NSColor(srgbRed: 0.02, green: 0.027, blue: 0.043, alpha: 1).setFill()
    recess.fill()

    let housing = NSBezierPath(
        roundedRect: NSRect(x: size * 0.2, y: size * 0.38, width: size * 0.6, height: size * 0.24),
        xRadius: size * 0.12,
        yRadius: size * 0.12
    )
    let metal = NSGradient(colors: [
        NSColor(srgbRed: 0.227, green: 0.267, blue: 0.329, alpha: 1),
        NSColor(srgbRed: 0.078, green: 0.098, blue: 0.133, alpha: 1),
    ])
    metal?.draw(in: housing, angle: -90)

    let core = NSBezierPath(
        roundedRect: NSRect(x: size * 0.3, y: size * 0.445, width: size * 0.4, height: size * 0.11),
        xRadius: size * 0.055,
        yRadius: size * 0.055
    )
    let glow = NSGradient(colors: [
        NSColor(srgbRed: 0.961, green: 0.620, blue: 0.043, alpha: 1),
        NSColor(srgbRed: 0.984, green: 0.749, blue: 0.141, alpha: 1),
        NSColor(srgbRed: 0.220, green: 0.741, blue: 0.973, alpha: 1),
    ])
    glow?.draw(in: core, angle: 0)
}

for (name, size) in names {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { _ in
        drawIcon(size: size)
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
        let image = NSImage(size: NSSize(width: 18, height: 18), flipped: false) { _ in
            let pill = NSBezierPath(roundedRect: NSRect(x: 1.2, y: 6.2, width: 15.6, height: 5.6), xRadius: 2.8, yRadius: 2.8)
            if live {
                NSColor.black.setFill()
                pill.fill()
                NSColor.white.setFill()
                NSBezierPath(ovalIn: NSRect(x: 7.2, y: 7.1, width: 3.6, height: 3.6)).fill()
            } else {
                NSColor.black.setStroke()
                pill.lineWidth = 1.35
                pill.stroke()
            }
            return true
        }
        image.isTemplate = true
        return image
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
`}],Td=new Set(`func.let.var.if.else.return.struct.class.enum.import.package.fun.val.when.object.private.public.final.override.static.const.true.false.null.nil.switch.case.for.while.break.continue.try.catch.throw.new.this.self.super.in.as.is.typealias.protocol.extension.guard.defer.internal.open.data.companion.override.suspend.interface.void.int.bool`.split(`.`));function Ed(e){return e.replace(/&/g,`&`).replace(/</g,`<`).replace(/>/g,`>`)}function Dd(e){let t=``,n=0,r=e.length;for(;n<r;){let i=e[n];if(e.startsWith(`//`,n)||i===`#`&&(n===0||e[n-1]===`
`)){let i=e.indexOf(`
`,n),a=e.slice(n,i===-1?r:i);t+=`<span class="tok-c">${Ed(a)}</span>`,n+=a.length}else if(i===`"`||i===`'`||i==="`"){let a=i,o=n+1;for(;o<r&&e[o]!==a&&e[o]!==`
`;)e[o]===`\\`&&(o+=1),o+=1;o<r&&e[o]===a&&(o+=1),t+=`<span class="tok-s">${Ed(e.slice(n,o))}</span>`,n=o}else if(/[0-9]/.test(i)&&(n===0||!/[A-Za-z_]/.test(e[n-1]??``))){let i=n;for(;i<r&&/[0-9a-fA-FxX.]/.test(e[i]??``);)i+=1;t+=`<span class="tok-n">${Ed(e.slice(n,i))}</span>`,n=i}else if(/[A-Za-z_]/.test(i)){let i=n;for(;i<r&&/[A-Za-z0-9_]/.test(e[i]??``);)i+=1;let a=e.slice(n,i);t+=Td.has(a)?`<span class="tok-k">${Ed(a)}</span>`:Ed(a),n=i}else t+=Ed(i),n+=1}return t}var Od={type:`spring`,stiffness:360,damping:30,mass:.8},kd=[{id:`tun`,label:`macOS · spefi-tun`,test:e=>e.path.includes(`/Tun/`)||e.path.endsWith(`build.sh`)},{id:`swift`,label:`macOS · Swift`,test:e=>e.path.endsWith(`.swift`)&&!e.path.includes(`/Tun/`)},{id:`kt`,label:`Android · Kotlin`,test:e=>e.path.endsWith(`.kt`)},{id:`xml`,label:`Android · XML`,test:e=>e.platform===`android`&&!e.path.endsWith(`.kt`)},{id:`doc`,label:`Notes`,test:e=>e.platform===`doc`||e.path.endsWith(`.plist`)||e.path.endsWith(`.entitlements`)}];function Ad(){let[e,t]=(0,i.useState)(kd[0].id),n=(0,i.useMemo)(()=>{let t=kd.find(t=>t.id===e)??kd[0];return wd.filter(t.test)},[e]),[r,a]=(0,i.useState)(n[0]?.path??``),o=n.find(e=>e.path===r)??n[0],[s,c]=(0,i.useState)(!1),[u,d]=(0,i.useState)(`adhoc`),[f,p]=(0,i.useState)(`accessories`);(0,i.useEffect)(()=>{!n.some(e=>e.path===r)&&n[0]&&a(n[0].path)},[n,r]),(0,i.useEffect)(()=>{function e(e){if(e.key.toLowerCase()!==`c`||e.metaKey||e.ctrlKey||e.altKey)return;let t=document.activeElement?.tagName;if(t===`INPUT`||t===`TEXTAREA`)return;let n=document.getElementById(`source`);if(!n)return;let r=n.getBoundingClientRect();r.top>window.innerHeight*.75||r.bottom<0||(e.preventDefault(),m())}return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)});async function m(){if(o)try{await navigator.clipboard.writeText(o.body),c(!0),window.setTimeout(()=>c(!1),1200)}catch{c(!1)}}let h=(0,i.useMemo)(()=>Dd(o?.body??``),[o]);return(0,l.jsx)(`section`,{id:`source`,className:`scroll-mt-24 px-4 py-20 sm:px-6`,children:(0,l.jsxs)(`div`,{className:`mx-auto max-w-6xl`,children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Source`}),(0,l.jsxs)(`div`,{className:`mt-3 flex flex-wrap items-end justify-between gap-4`,children:[(0,l.jsx)(`h2`,{className:`display text-4xl text-ink sm:text-5xl`,children:`The instruments, open.`}),(0,l.jsx)(`a`,{href:`/spefi-native.zip`,download:!0,className:`inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-void`,children:`Download zip`})]}),(0,l.jsx)(`div`,{className:`mt-6 flex flex-wrap gap-2`,children:kd.map(n=>(0,l.jsxs)(`button`,{type:`button`,onClick:()=>t(n.id),className:`relative min-h-11 px-3 font-mono text-xs`,children:[e===n.id&&(0,l.jsx)(hd.span,{layoutId:`file-group`,className:`absolute inset-0 rounded-inner bg-well`,transition:Od}),(0,l.jsx)(`span`,{className:`relative ${e===n.id?`text-ink`:`text-dim`}`,children:n.label})]},n.id))}),(0,l.jsxs)(`div`,{className:`mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]`,children:[(0,l.jsx)(`ul`,{className:`max-h-80 overflow-auto rounded-card border bg-panel lg:max-h-[32rem]`,style:{borderColor:`rgba(240,244,250,0.08)`},children:n.map(e=>(0,l.jsx)(`li`,{children:(0,l.jsx)(`button`,{type:`button`,onClick:()=>a(e.path),className:`w-full px-3 py-2 text-left font-mono text-[11px] ${o?.path===e.path?`bg-well text-copper`:`text-steel`}`,children:e.path.split(`/`).slice(-2).join(`/`)})},e.path))}),(0,l.jsxs)(`div`,{className:`min-w-0 overflow-hidden rounded-card border bg-panel`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsxs)(`div`,{className:`flex items-center justify-between gap-3 border-b px-3 py-2`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsx)(`h3`,{className:`truncate font-mono text-xs text-ink`,children:o?.path}),(0,l.jsxs)(`button`,{type:`button`,onClick:()=>void m(),className:`inline-flex min-h-11 items-center gap-2 rounded-inner bg-ink px-3 text-sm font-semibold text-void`,children:[(0,l.jsx)(`kbd`,{className:`rounded bg-void px-1.5 py-0.5 font-mono text-[10px] text-steel`,children:`C`}),s?`Copied`:`Copy`]})]}),(0,l.jsx)(`pre`,{className:`max-h-[32rem] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-steel`,dangerouslySetInnerHTML:{__html:h}})]})]}),(0,l.jsxs)(`div`,{id:`build`,className:`scroll-mt-24 mt-16`,children:[(0,l.jsx)(`p`,{className:`stamp`,children:`Build guide`}),(0,l.jsx)(`h2`,{className:`display mt-3 text-4xl text-ink`,children:`Two signatures. One cable.`}),(0,l.jsxs)(`div`,{className:`mt-5 inline-flex rounded-full border p-1`,style:{borderColor:`rgba(240,244,250,0.14)`},children:[(0,l.jsx)(jd,{active:u===`adhoc`,onClick:()=>d(`adhoc`),children:`Free ad-hoc`}),(0,l.jsx)(jd,{active:u===`paid`,onClick:()=>d(`paid`),children:`Paid team`})]}),u===`adhoc`?(0,l.jsx)(Md,{}):(0,l.jsx)(Nd,{}),(0,l.jsxs)(`div`,{className:`mt-6 flex flex-col gap-2`,children:[(0,l.jsx)(Fd,{id:`accessories`,title:`Allow accessories to connect`,open:f===`accessories`,onToggle:()=>p(e=>e===`accessories`?null:`accessories`),body:`On Apple Silicon, macOS can block a newly attached phone until you allow accessories. Unlock the Mac and accept that prompt before expecting the AOA re-enumeration.`}),(0,l.jsx)(Fd,{id:`aft`,title:`Android File Transfer and ptpcamera`,open:f===`aft`,onToggle:()=>p(e=>e===`aft`?null:`aft`),body:`Google’s Android File Transfer, or the ptpcamera agent, seizes the phone. USBDeviceOpen then fails. Quit that app and unplug once. The unsandboxed helper needs no USB entitlement.`}),(0,l.jsx)(Fd,{id:`notify`,title:`Android notification permission`,open:f===`notify`,onToggle:()=>p(e=>e===`notify`?null:`notify`),body:`The specialUse foreground service must keep its notification. On Android 13+ accept notifications. On Xiaomi, Oppo, Vivo, and Samsung also set unrestricted battery and autostart. The wake lock stays until you tap Stop, even if the cable leaves.`})]})]})]})})}function jd({active:e,onClick:t,children:n}){return(0,l.jsxs)(`button`,{type:`button`,onClick:t,className:`relative min-h-11 rounded-full px-4 text-sm ${e?`text-void`:`text-steel`}`,children:[e&&(0,l.jsx)(hd.span,{layoutId:`build-track`,className:`absolute inset-0 rounded-full bg-ink`,transition:Od}),(0,l.jsx)(`span`,{className:`relative`,children:n})]})}function Md(){return(0,l.jsxs)(`ol`,{className:`mt-6 flex list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel`,children:[(0,l.jsx)(`li`,{children:`Open the android folder in Android Studio, install SDK 35, and run the app. Leave Developer Options off.`}),(0,l.jsx)(`li`,{children:`Tap Start Tether. The first plug shows the USB accessory prompt. Accept it. Keep the notification visible.`}),(0,l.jsxs)(`li`,{children:[`On the Mac, from the macos folder:`,(0,l.jsx)(Pd,{text:`chmod +x build.sh
./build.sh`}),`build.sh compiles aoa.c, links IOKit into spefi-tun, and writes AppIcon.icns.`]}),(0,l.jsx)(`li`,{children:`Right-click Spefi.app and choose Open the first time. The icon lives in the menu bar, not the Dock.`}),(0,l.jsx)(`li`,{children:`Press Connect USB Tether. The first time, enter your Mac password once. Spefi installs spefi-tun to /Library/PrivilegedHelperTools/dev.spefi.tether.tun and a scoped /etc/sudoers.d/spefi rule. Choose This session (cleared when kern.boottime changes) or Forever. Forget removes both. The password is not stored in Keychain.`})]})}function Nd(){return(0,l.jsxs)(`ol`,{className:`mt-6 flex list-decimal flex-col gap-4 pl-5 text-sm leading-relaxed text-steel`,children:[(0,l.jsx)(`li`,{children:`A free Apple ID cannot grant packet-tunnel-provider. Do not ad-hoc sign that entitlement.`}),(0,l.jsx)(`li`,{children:`Add an app extension whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.`}),(0,l.jsx)(`li`,{children:`Embed the appex with a development profile that includes Network Extensions. The extension still uses the adb socket, because it is sandboxed and is not the default build.`}),(0,l.jsx)(`li`,{children:`The menu bar app plus the root helper remains the path that works tonight.`})]})}function Pd({text:e}){let[t,n]=(0,i.useState)(!1);return(0,l.jsxs)(`div`,{className:`mt-2 flex items-start justify-between gap-3 rounded-inner bg-void px-3 py-2 font-mono text-xs text-ink`,children:[(0,l.jsx)(`pre`,{children:e}),(0,l.jsx)(`button`,{type:`button`,className:`shrink-0 text-sapphire`,onClick:()=>{navigator.clipboard.writeText(e).then(()=>{n(!0),window.setTimeout(()=>n(!1),1e3)})},children:t?`Copied`:`Copy`})]})}function Fd({id:e,title:t,body:n,open:r,onToggle:i}){return(0,l.jsxs)(`div`,{className:`overflow-hidden rounded-card border bg-panel`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsxs)(`button`,{type:`button`,"aria-expanded":r,"aria-controls":e,onClick:i,className:`flex min-h-11 w-full items-center justify-between px-4 text-left text-sm text-ink`,children:[t,(0,l.jsx)(`span`,{className:`font-mono text-xs text-dim`,children:r?`−`:`+`})]}),(0,l.jsx)(hd.div,{id:e,initial:!1,animate:{height:r?`auto`:0,opacity:+!!r},transition:Od,className:`overflow-hidden`,children:(0,l.jsx)(`p`,{className:`px-4 pb-4 text-sm leading-relaxed text-steel`,children:n})})]})}function Id(){return(0,i.useEffect)(()=>{let e=null;return s().then(t=>{e=t}),()=>e?.()},[]),(0,l.jsxs)(`div`,{className:`bg-void text-ink`,children:[(0,l.jsx)(`header`,{className:`glass fixed inset-x-0 top-0 z-20 border-b`,style:{borderColor:`rgba(240,244,250,0.08)`},children:(0,l.jsxs)(`div`,{className:`mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6`,children:[(0,l.jsxs)(`a`,{href:`/`,className:`flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink`,children:[(0,l.jsxs)(`svg`,{viewBox:`0 0 32 32`,className:`size-6`,"aria-hidden":`true`,children:[(0,l.jsx)(`rect`,{width:`32`,height:`32`,rx:`8`,fill:`#11151D`}),(0,l.jsx)(`rect`,{x:`4`,y:`11`,width:`24`,height:`10`,rx:`5`,fill:`#252C38`}),(0,l.jsx)(`rect`,{x:`8`,y:`14`,width:`7`,height:`4`,rx:`2`,fill:`#F59E0B`}),(0,l.jsx)(`rect`,{x:`17`,y:`14`,width:`7`,height:`4`,rx:`2`,fill:`#38BDF8`})]}),`Spefi`]}),(0,l.jsxs)(`nav`,{className:`flex flex-wrap items-center gap-1 text-sm text-steel`,"aria-label":`Sections`,children:[(0,l.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#pipeline`,children:`Pipeline`}),(0,l.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#path`,children:`Path`}),(0,l.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#sandbox`,children:`Sandbox`}),(0,l.jsx)(`a`,{className:`min-h-11 px-2 leading-[44px]`,href:`#source`,children:`Source`})]}),(0,l.jsx)(`a`,{href:`/`,className:`ml-auto inline-flex min-h-11 items-center text-sm text-steel`,children:`← Back to Spefi`})]})}),(0,l.jsxs)(`main`,{children:[(0,l.jsx)(m,{}),(0,l.jsx)(_,{}),(0,l.jsx)(f,{}),(0,l.jsx)(yd,{}),(0,l.jsx)(Ad,{})]}),(0,l.jsxs)(`footer`,{className:`overflow-hidden px-4 pb-8 pt-16 sm:px-6`,children:[(0,l.jsxs)(`div`,{className:`mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6`,style:{borderColor:`rgba(240,244,250,0.08)`},children:[(0,l.jsx)(`a`,{href:`/`,className:`inline-flex min-h-11 items-center text-sm text-steel`,children:`← Back to Spefi`}),(0,l.jsx)(`a`,{href:`/spefi-native.zip`,download:!0,className:`inline-flex min-h-11 items-center rounded-full border px-4 text-sm text-ink`,style:{borderColor:`rgba(240,244,250,0.2)`},children:`Source zip`})]}),(0,l.jsx)(`p`,{className:`wordmark text-center`,children:`Spefi`})]})]})}function Ld(){return(0,l.jsx)(Id,{})}export{Ld as component};