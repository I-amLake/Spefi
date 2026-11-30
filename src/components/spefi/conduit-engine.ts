import * as THREE from "three";
import { laneFragment, laneVertex } from "./shaders";

export type ConduitHandle = {
  setProgress: (value: number) => void;
  destroy: () => void;
};

export function mountConduit(
  canvas: HTMLCanvasElement,
  reduced: boolean,
): ConduitHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x06080d, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x06080d, 12, 32);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-8.2, 0.1, 0),
    new THREE.Vector3(-4.4, 0.7, 1.4),
    new THREE.Vector3(-1.2, -0.35, -0.6),
    new THREE.Vector3(2.2, 0.45, 0.9),
    new THREE.Vector3(5.4, -0.15, -0.3),
    new THREE.Vector3(8.4, 0.2, 0.2),
  ]);

  const shieldGeo = new THREE.TubeGeometry(curve, 140, 0.52, 16, false);
  const shield = new THREE.Mesh(
    shieldGeo,
    new THREE.MeshStandardMaterial({
      color: 0x1a212c,
      metalness: 0.92,
      roughness: 0.28,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  scene.add(shield);

  const laneGeo = new THREE.TubeGeometry(curve, 140, 0.22, 10, false);
  const laneMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlow: { value: 0.4 },
    },
    vertexShader: laneVertex,
    fragmentShader: laneFragment,
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lane = new THREE.Mesh(laneGeo, laneMat);
  scene.add(lane);

  const ringGeo = new THREE.TorusGeometry(0.72, 0.055, 12, 32);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x3a2a16,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    metalness: 0.7,
    roughness: 0.28,
  });
  const rings: THREE.Mesh[] = [];
  for (const t of [0.18, 0.42, 0.66, 0.86]) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    ring.position.copy(p);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent.normalize());
    scene.add(ring);
    rings.push(ring);
  }

  const sapphireGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const copperGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const sapphireMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const copperMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const bluePackets = new THREE.InstancedMesh(sapphireGeo, sapphireMat, 48);
  const amberPackets = new THREE.InstancedMesh(copperGeo, copperMat, 24);
  scene.add(bluePackets);
  scene.add(amberPackets);

  const dummy = new THREE.Object3D();
  scene.add(new THREE.AmbientLight(0x8ea0b8, 0.35));
  const key = new THREE.PointLight(0xf59e0b, 8, 12);
  key.position.set(-2, 2, 3);
  scene.add(key);
  const fill = new THREE.PointLight(0x38bdf8, 6, 14);
  fill.position.set(3, -1, 2);
  scene.add(fill);

  let progress = reduced ? 0.42 : 0;
  let running = true;
  let visible = true;
  const startedAt = performance.now();

  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }

  function placePackets(time: number) {
    const flow = 0.25 + progress * 0.75;
    laneMat.uniforms.uFlow.value = flow;
    for (let i = 0; i < 48; i += 1) {
      const t = (i / 48 + time * (0.03 + flow * 0.08)) % 1;
      const p = curve.getPointAt(t);
      dummy.position.copy(p);
      dummy.scale.setScalar(0.6 + (i % 5) * 0.1);
      dummy.updateMatrix();
      bluePackets.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < 24; i += 1) {
      const t = (i / 24 + time * 0.05 + 0.13) % 1;
      const p = curve.getPointAt(t);
      dummy.position.copy(p);
      dummy.position.y += 0.08;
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
      renderer.setClearColor(light ? 0xf2efe9 : 0x06080d, 1);
      if (scene.fog) scene.fog.color.set(light ? 0xf2efe9 : 0x06080d);
      const shieldMat = shield.material as THREE.MeshStandardMaterial;
      shieldMat.color.set(light ? 0xd5cfc3 : 0x1a212c);
      shieldMat.opacity = light ? 0.38 : 0.22;
      if (laneMat.blending !== (light ? THREE.NormalBlending : THREE.AdditiveBlending)) {
        laneMat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        laneMat.needsUpdate = true;
      }
      const time = (performance.now() - startedAt) / 1000;
      laneMat.uniforms.uTime.value = time;
      const t = reduced ? (0.42 + Math.sin(time * 0.15) * 0.04) : progress;
      const lookT = Math.min(0.92, Math.max(0.08, t));
      const point = curve.getPointAt(Math.min(0.98, Math.max(0.02, t)));
      const look = curve.getPointAt(lookT);
      const tangent = curve.getTangentAt(Math.min(0.98, Math.max(0.02, t))).normalize();
      const side = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0));
      if (side.lengthSq() < 1e-4) side.set(0, 0, 1);
      side.normalize();
      camera.position.copy(point).addScaledVector(tangent, -2.1).addScaledVector(side, 2.35).add(new THREE.Vector3(0, 0.95, 0));
      camera.lookAt(look);
      placePackets(time);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.05 },
  );
  observer.observe(canvas);
  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(frame);

  return {
    setProgress(value: number) {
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
      (shield.material as THREE.Material).dispose();
      laneMat.dispose();
      ringMat.dispose();
      sapphireMat.dispose();
      copperMat.dispose();
      renderer.dispose();
    },
  };
}
