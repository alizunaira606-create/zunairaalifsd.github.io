import {
  Mesh,
  Group,
  IcosahedronGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  DoubleSide,
  CustomBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  AddEquation,
} from 'three';
import { palette } from './palette.js';

/**
 * The hero's glass: not one big sphere, but a small constellation of bubbles.
 *
 * A single large sphere at this scale read as a dark smudge behind the copy —
 * a body with no highlight, no edge, nothing for the eye to grab. Several
 * bubbles of different sizes, depths and refraction tints do the opposite: they
 * overlap, catch the key light on their rims, and give the water volume a sense
 * of scale. They also echo the touchable bubbles passing in front.
 *
 * The shader here is purpose-built for *thin* glass. Physically-correct volume
 * absorption (the right choice for the solid sculpture this replaced) turns a
 * small bubble into a dark bead, because the deep-water colour dominates at
 * every viewing angle. So the body is nearly clear, the light is carried by the
 * rim and the reflections, and colour moves toward the edges — which is how a
 * real bubble behaves.
 */

const bubbleVertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uWobble;

  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vObj;

  void main() {
    vec3 baseN = normalize(position);

    // Low-frequency surface breathing. A bubble is never perfectly spherical:
    // it flattens where it is pushed and bulges where it is free.
    float w =
      sin(position.y * 2.1 + uTime * 0.7) * 0.5 +
      sin(position.x * 1.7 - uTime * 0.5) * 0.3 +
      sin(position.z * 2.6 + uTime * 0.9) * 0.2;
    float disp = w * uWobble;

    vec3 displaced = position * (1.0 + disp);
    vObj = displaced;

    // Analytic normal for a radial wobble: push the base normal by the gradient
    // approximated with a cheap finite difference along the wobble function.
    float e = 0.08;
    vec3 dx = normalize(vec3(position.x + e, position.y, position.z));
    vec3 dy = normalize(vec3(position.x, position.y + e, position.z));
    float wx = sin(dx.y * 2.1 + uTime * 0.7) * 0.5 + sin(dx.x * 1.7 - uTime * 0.5) * 0.3 + sin(dx.z * 2.6 + uTime * 0.9) * 0.2;
    float wy = sin(dy.y * 2.1 + uTime * 0.7) * 0.5 + sin(dy.x * 1.7 - uTime * 0.5) * 0.3 + sin(dy.z * 2.6 + uTime * 0.9) * 0.2;
    vec3 nW = normalize(baseN - (dx - baseN) * (wx - w) * uWobble * 14.0 - (dy - baseN) * (wy - w) * uWobble * 14.0);
    nW = normalize(mix(baseN, nW, 0.55));

    vNormalW = normalize(mat3(modelMatrix) * nW);
    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const bubbleFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uTint;      // the bubble's own refraction colour
  uniform vec3 uRim;       // brand cyan
  uniform vec3 uAccent;    // brand violet
  uniform vec3 uKeyDir;
  uniform float uOpacity;

  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vObj;

  void main() {
    vec3 N = normalize(vNormalW);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vWorld);
    float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // ── Rim ───────────────────────────────────────────────────────────────
    // A bubble is almost entirely rim: light bends at grazing angles and is
    // transmitted straight through the middle.
    float fres = pow(1.0 - ndv, 2.1);

    // Thin-film interference: a slow hue drift across the surface, confined to
    // the brand's teal→violet range so it never looks like an oil slick.
    float film = 0.5 + 0.5 * sin(vObj.y * 3.4 + vObj.x * 1.8 + uTime * 0.35);
    vec3 filmCol = mix(uTint, uAccent, film * 0.45);

    // ── Reflections ───────────────────────────────────────────────────────
    vec3 L = normalize(uKeyDir);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 220.0);

    vec3 L2 = normalize(vec3(-0.6, -1.0, 0.7));
    float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 26.0) * 0.45;

    // ── Environment reflection ────────────────────────────────────────────
    // The single biggest cue that a sphere is glass is not its rim — it is what
    // you can see *inside* it. A cheap procedural environment (lit water above,
    // deep water below, one cool bounce behind) is sampled along the reflected
    // view vector, so the interior rotates with the surface and the whole form
    // gains depth without a cube map.
    vec3 R = reflect(-V, N);
    float up = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 envHi = mix(vec3(0.42, 0.86, 0.94), vec3(0.72, 0.92, 1.0), smoothstep(0.55, 1.0, up));
    vec3 envLo = mix(vec3(0.03, 0.10, 0.16), vec3(0.10, 0.06, 0.22), smoothstep(0.0, 0.5, 1.0 - up));
    vec3 env = mix(envLo, envHi, smoothstep(0.35, 0.72, up));
    // A soft band of violet light behind the subject, picked up on the far wall.
    env += uAccent * pow(max(dot(R, normalize(vec3(0.2, 0.1, -1.0))), 0.0), 4.0) * 0.35;

    vec3 col = env * (0.10 + fres * 0.55);
    col += filmCol * fres * 1.5;
    col += uRim * fres * 0.95;
    col += vec3(1.0) * spec * 2.4;
    col += uRim * spec2;

    // Volume: a bubble's middle is clear, but not empty — it carries a faint
    // wash of the water it sits in, brightest where it looks through the most
    // glass. Without this the orbs read as wire outlines.
    float body = 0.4 + 0.6 * pow(ndv, 1.6);
    col += mix(uTint, uRim, 0.35) * body * 0.16;

    // Caustic: the bright patch a bubble focuses onto its own far wall.
    float caustic = pow(max(dot(N, normalize(vec3(0.35, -0.5, -0.8))), 0.0), 3.0);
    col += uRim * caustic * 0.16;

    float alpha = clamp(uOpacity * (0.30 + fres * 0.8), 0.0, 1.0);

    vec3 finalCol = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    // Premultiplied output + one/one-minus-src-alpha: the correct pairing for
    // this alpha model, and the reason the old sphere went muddy.
    gl_FragColor = vec4(finalCol * alpha, alpha);
  }
`;

const LAYOUT = [
  // x, y, z, radius, tint-shift, drift phase
  [0.0, 0.55, -1.2, 0.55, 0.0, 0.0],
  [0.78, -0.42, -0.1, 0.34, 0.35, 1.7],
  [-0.62, -0.3, 0.15, 0.24, 0.7, 3.1],
  [0.35, -1.05, -2.1, 0.3, 0.15, 4.4],
  [-0.72, 1.0, -2.6, 0.22, 0.5, 2.2],
  [0.95, 0.9, -3.0, 0.17, 0.85, 5.3],
];

export function createGlassBubbles({ detail = 3 } = {}) {
  const group = new Group();
  const geometry = new IcosahedronGeometry(1, Math.max(2, detail));

  const parts = LAYOUT.map(([x, y, z, r, shift, phase], index) => {
    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new Vector2(0, 0) },
      uTint: { value: palette.shallow.clone().lerp(palette.rim, shift * 0.5) },
      uRim: { value: palette.sky.clone() },
      uAccent: { value: palette.accent.clone() },
      uKeyDir: { value: new Vector3(-2.6 + shift * 3.0, 3.4, 2.6) },
      uWobble: { value: 0.03 + r * 0.02 },
      uOpacity: { value: 0.9 },
    };

    const material = new ShaderMaterial({
      vertexShader: bubbleVertex,
      fragmentShader: bubbleFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      blendEquation: AddEquation,
    });

    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(r);
    // Draw far bubbles first so nearer rims layer over them.
    mesh.renderOrder = -1 - index;
    group.add(mesh);

    return { mesh, uniforms, base: { x, y, z }, phase };
  });

  let pointerX = 0;
  let pointerY = 0;

  return {
    group,

    setPointer(x, y) {
      pointerX = x;
      pointerY = y;
    },

    update(elapsed) {
      parts.forEach((part, i) => {
        const { mesh, uniforms, base, phase } = part;
        uniforms.uTime.value = elapsed + phase;
        uniforms.uPointer.value.set(pointerX * (0.6 + i * 0.08), pointerY * 0.5);

        // Slow independent drift: enough to feel alive, never enough to make
        // the composition restless.
        const t = elapsed * 0.22 + phase;
        mesh.position.x = base.x + Math.sin(t) * 0.09;
        mesh.position.y = base.y + Math.cos(t * 0.82) * 0.11;
        mesh.rotation.y = t * 0.18;
        mesh.rotation.x = Math.sin(t * 0.6) * 0.2;

        // Parallax: nearer bubbles answer the pointer more.
        const depth = 1 - Math.min(Math.max((base.z + 3) / 3.6, 0), 1);
        mesh.position.x += pointerX * 0.14 * (0.4 + depth);
        mesh.position.y += pointerY * 0.08 * (0.4 + depth);
      });
    },

    dispose() {
      geometry.dispose();
      parts.forEach((p) => p.mesh.material.dispose());
    },
  };
}
