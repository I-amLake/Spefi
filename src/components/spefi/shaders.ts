export const laneVertex = /* glsl */ `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const laneFragment = /* glsl */ `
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
