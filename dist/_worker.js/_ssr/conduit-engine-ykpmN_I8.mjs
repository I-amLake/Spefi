import { r as performance_default } from "../_libs/framer-motion+[...].mjs";
import { _ as TorusGeometry, a as GLSL3, c as MeshBasicMaterial, d as PerspectiveCamera, f as PointLight, g as SphereGeometry, h as ShaderMaterial, i as Fog, l as MeshStandardMaterial, m as Scene, n as AmbientLight, o as InstancedMesh, p as SRGBColorSpace, r as CatmullRomCurve3, s as Mesh, t as WebGLRenderer, u as Object3D, v as TubeGeometry, y as Vector3 } from "../_libs/three.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/conduit-engine-ykpmN_I8.js
var laneVertex = `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
var laneFragment = `
precision highp float;
uniform float uTime;
uniform float uFlow;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float filament = 0.55 + 0.45 * sin(uTime * 4.0 - vUv.x * 36.0);
  float band = smoothstep(0.22, 0.0, abs(vUv.y - 0.5));
  vec3 copper = vec3(0.961, 0.620, 0.043);
  vec3 sapphire = vec3(0.220, 0.741, 0.973);
  vec3 mixcol = mix(copper, sapphire, vUv.x);
  float energy = filament * band * (0.35 + uFlow);
  fragColor = vec4(mixcol * energy, 0.22 + 0.55 * energy);
}
`;
function mountConduit(canvas, reduced) {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: false,
		powerPreference: "high-performance"
	});
	renderer.setClearColor(395277, 1);
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
	const scene = new Scene();
	scene.fog = new Fog(395277, 12, 32);
	const camera = new PerspectiveCamera(42, 1, .1, 40);
	const curve = new CatmullRomCurve3([
		new Vector3(-8.2, .1, 0),
		new Vector3(-4.4, .7, 1.4),
		new Vector3(-1.2, -.35, -.6),
		new Vector3(2.2, .45, .9),
		new Vector3(5.4, -.15, -.3),
		new Vector3(8.4, .2, .2)
	]);
	const shieldGeo = new TubeGeometry(curve, 140, .52, 16, false);
	const shield = new Mesh(shieldGeo, new MeshStandardMaterial({
		color: 1712428,
		metalness: .92,
		roughness: .28,
		transparent: true,
		opacity: .22,
		depthWrite: false
	}));
	scene.add(shield);
	const laneGeo = new TubeGeometry(curve, 140, .22, 10, false);
	const laneMat = new ShaderMaterial({
		uniforms: {
			uTime: { value: 0 },
			uFlow: { value: .4 }
		},
		vertexShader: laneVertex,
		fragmentShader: laneFragment,
		glslVersion: GLSL3,
		transparent: true,
		depthWrite: false,
		blending: 2
	});
	const lane = new Mesh(laneGeo, laneMat);
	scene.add(lane);
	const ringGeo = new TorusGeometry(.72, .055, 12, 32);
	const ringMat = new MeshStandardMaterial({
		color: 3811862,
		emissive: 16096779,
		emissiveIntensity: .85,
		metalness: .7,
		roughness: .28
	});
	const rings = [];
	for (const t of [
		.18,
		.42,
		.66,
		.86
	]) {
		const ring = new Mesh(ringGeo, ringMat);
		const p = curve.getPointAt(t);
		const tangent = curve.getTangentAt(t);
		ring.position.copy(p);
		ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), tangent.normalize());
		scene.add(ring);
		rings.push(ring);
	}
	const sapphireGeo = new SphereGeometry(.07, 8, 8);
	const copperGeo = new SphereGeometry(.055, 8, 8);
	const sapphireMat = new MeshBasicMaterial({ color: 8246268 });
	const copperMat = new MeshBasicMaterial({ color: 16498468 });
	const bluePackets = new InstancedMesh(sapphireGeo, sapphireMat, 48);
	const amberPackets = new InstancedMesh(copperGeo, copperMat, 24);
	scene.add(bluePackets);
	scene.add(amberPackets);
	const dummy = new Object3D();
	scene.add(new AmbientLight(9347256, .35));
	const key = new PointLight(16096779, 8, 12);
	key.position.set(-2, 2, 3);
	scene.add(key);
	const fill = new PointLight(3718648, 6, 14);
	fill.position.set(3, -1, 2);
	scene.add(fill);
	let progress = reduced ? .42 : 0;
	let running = true;
	let visible = true;
	const startedAt = performance_default.now();
	function resize() {
		const width = canvas.clientWidth || 1;
		const height = canvas.clientHeight || 1;
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
		renderer.setSize(width, height, false);
		camera.aspect = width / Math.max(1, height);
		camera.updateProjectionMatrix();
	}
	function placePackets(time) {
		const flow = .25 + progress * .75;
		laneMat.uniforms.uFlow.value = flow;
		for (let i = 0; i < 48; i += 1) {
			const t = (i / 48 + time * (.03 + flow * .08)) % 1;
			const p = curve.getPointAt(t);
			dummy.position.copy(p);
			dummy.scale.setScalar(.6 + i % 5 * .1);
			dummy.updateMatrix();
			bluePackets.setMatrixAt(i, dummy.matrix);
		}
		for (let i = 0; i < 24; i += 1) {
			const t = (i / 24 + time * .05 + .13) % 1;
			const p = curve.getPointAt(t);
			dummy.position.copy(p);
			dummy.position.y += .08;
			dummy.updateMatrix();
			amberPackets.setMatrixAt(i, dummy.matrix);
		}
		bluePackets.instanceMatrix.needsUpdate = true;
		amberPackets.instanceMatrix.needsUpdate = true;
	}
	function frame() {
		if (!running) return;
		if (visible && !document.hidden) {
			const light = document.documentElement.dataset.theme === "light";
			renderer.setClearColor(light ? 15921129 : 395277, 1);
			if (scene.fog) scene.fog.color.set(light ? 15921129 : 395277);
			const shieldMat = shield.material;
			shieldMat.color.set(light ? 14012355 : 1712428);
			shieldMat.opacity = light ? .38 : .22;
			if (laneMat.blending !== (light ? 1 : 2)) {
				laneMat.blending = light ? 1 : 2;
				laneMat.needsUpdate = true;
			}
			const time = (performance_default.now() - startedAt) / 1e3;
			laneMat.uniforms.uTime.value = time;
			const t = reduced ? .42 + Math.sin(time * .15) * .04 : progress;
			const lookT = Math.min(.92, Math.max(.08, t));
			const point = curve.getPointAt(Math.min(.98, Math.max(.02, t)));
			const look = curve.getPointAt(lookT);
			const tangent = curve.getTangentAt(Math.min(.98, Math.max(.02, t))).normalize();
			const side = new Vector3().crossVectors(tangent, new Vector3(0, 1, 0));
			if (side.lengthSq() < 1e-4) side.set(0, 0, 1);
			side.normalize();
			camera.position.copy(point).addScaledVector(tangent, -2.1).addScaledVector(side, 2.35).add(new Vector3(0, .95, 0));
			camera.lookAt(look);
			placePackets(time);
			renderer.render(scene, camera);
		}
		requestAnimationFrame(frame);
	}
	const observer = new IntersectionObserver((entries) => {
		visible = entries.some((entry) => entry.isIntersecting);
	}, { threshold: .05 });
	observer.observe(canvas);
	resize();
	window.addEventListener("resize", resize);
	requestAnimationFrame(frame);
	return {
		setProgress(value) {
			progress = Math.min(1, Math.max(0, value));
		},
		destroy() {
			running = false;
			observer.disconnect();
			window.removeEventListener("resize", resize);
			shieldGeo.dispose();
			laneGeo.dispose();
			ringGeo.dispose();
			sapphireGeo.dispose();
			copperGeo.dispose();
			shield.material.dispose();
			laneMat.dispose();
			ringMat.dispose();
			sapphireMat.dispose();
			copperMat.dispose();
			renderer.dispose();
		}
	};
}
//#endregion
export { mountConduit };
