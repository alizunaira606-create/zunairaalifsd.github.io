/**
 * GLSL shader sources.
 *
 * Everything here is hand-written for this project: procedural value noise,
 * fBm, interface ripples, caustic patterning and a physically-motivated
 * Fresnel/Schlick glass term. No textures are downloaded, so there is nothing
 * to fail at runtime and nothing to license.
 */

/** Shared noise helpers injected into every fragment shader that needs them. */
export const noiseChunk = /* glsl */ `
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }
`;

/* ──────────────────────────────────────────────────────────────────────────
   Water surface
   A large plane seen from underneath: procedural waves build the normal,
   Fresnel decides how much of the "sky" is reflected, and a domain-warped
   caustic field supplies the bright filaments you get under moving water.
   ────────────────────────────────────────────────────────────────────────── */
export const waterVertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec4 uRipples[4]; // xy = origin, z = start time, w = strength

  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vElevation;

  ${noiseChunk}

  float waveHeight(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 1.10 + t * 0.55) * 0.34;
    h += sin(p.y * 1.45 - t * 0.42) * 0.26;
    h += sin((p.x + p.y) * 0.72 + t * 0.31) * 0.22;
    h += (fbm(p * 0.55 + vec2(t * 0.05, -t * 0.04)) - 0.5) * 0.95;
    h += (fbm(p * 1.6 - vec2(t * 0.08, t * 0.06)) - 0.5) * 0.34;

    // Pointer-driven swell: a gentle lift around the cursor.
    float pd = distance(p, uPointer * 9.0);
    h += exp(-pd * 0.42) * 0.22;

    // Interface ripples (click / tap).
    for (int i = 0; i < 4; i++) {
      vec4 r = uRipples[i];
      if (r.w > 0.0) {
        float age = t - r.z;
        if (age > 0.0 && age < 5.0) {
          float d = distance(p, r.xy);
          h += sin(d * 11.0 - age * 5.5) * exp(-d * 0.55) * exp(-age * 0.85) * 0.34 * r.w;
        }
      }
    }
    return h;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 p = pos.xy * 0.42;
    float h = waveHeight(p, uTime);
    pos.z += h;
    vElevation = h;

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const waterFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uGlow;
  uniform vec3 uAccent;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vElevation;

  ${noiseChunk}

  float waves(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 1.10 + t * 0.55) * 0.34;
    h += sin(p.y * 1.45 - t * 0.42) * 0.26;
    h += sin((p.x + p.y) * 0.72 + t * 0.31) * 0.22;
    h += (fbm(p * 0.55 + vec2(t * 0.05, -t * 0.04)) - 0.5) * 0.95;
    h += (fbm(p * 1.6 - vec2(t * 0.08, t * 0.06)) - 0.5) * 0.34;
    return h;
  }

  void main() {
    vec2 p = vUv * 8.0;
    float t = uTime;

    // Reconstruct a surface normal from finite differences of the same field.
    float e = 0.06;
    float hL = waves(p - vec2(e, 0.0), t);
    float hR = waves(p + vec2(e, 0.0), t);
    float hD = waves(p - vec2(0.0, e), t);
    float hU = waves(p + vec2(0.0, e), t);
    vec3 n = normalize(vec3((hL - hR) * 1.4, (hD - hU) * 1.4, 1.0));

    vec3 viewDir = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - clamp(dot(n, viewDir), 0.0, 1.0), 3.0);

    // Two directional highlights — a cool key and a violet fill.
    vec3 keyDir = normalize(vec3(-0.35, 0.9, 0.55));
    vec3 fillDir = normalize(vec3(0.7, 0.35, -0.4));
    float key = pow(max(dot(n, keyDir), 0.0), 60.0);
    float fill = pow(max(dot(n, fillDir), 0.0), 18.0);

    // Caustics: warp the domain twice, then take the thin bright ridges.
    vec2 w = vec2(fbm(p * 0.7 + t * 0.12), fbm(p * 0.7 - t * 0.09 + 4.7));
    float c = fbm(p * 1.7 + w * 2.6 + t * 0.18);
    float caustic = pow(smoothstep(0.42, 0.92, c), 2.4);

    // Depth gradient from the plane centre outwards.
    float radial = smoothstep(0.0, 0.75, distance(vUv, vec2(0.5)));
    vec3 base = mix(uDeep, uShallow, radial * 0.85);

    vec3 color = base;
    color += uGlow * caustic * (0.30 + fres * 0.55);
    color += uAccent * key * 0.85;
    color += uGlow * fill * 0.18;
    color += uGlow * fres * 0.26;
    color += uGlow * max(vElevation, 0.0) * 0.06;

    // Soft falloff so the plane dissolves into the page background instead of
    // fogging the content.
    float alpha = uOpacity * (0.10 + fres * 0.34 + caustic * 0.26);
    alpha *= 1.0 - radial * 0.4;
    alpha = clamp(alpha, 0.0, 1.0);

    gl_FragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2)), alpha);
  }
`;

/* ──────────────────────────────────────────────────────────────────────────
   Liquid glass sculpture
   A subdivided icosahedron displaced by 3D noise. Shading is a Schlick
   Fresnel mix between transmitted deep water and reflected sky, plus two
   specular lobes and a chromatic split near the silhouette — which is what
   real thick glass does at grazing angles.
   ────────────────────────────────────────────────────────────────────────── */
export const glassVertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vDisp;
  varying vec3 vObj;

  // 3D value noise + fBm (hash-based, deterministic — no texture lookups).
  float hash3(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453123);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), u.x),
          mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), u.x), u.y),
      mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), u.x),
          mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), u.x), u.y),
      u.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p *= 2.07;
      a *= 0.5;
    }
    return v;
  }

  float displace(vec3 p, float t) {
    float d1 = fbm3(p * 1.25 + vec3(0.0, t * 0.14, t * 0.08));
    float d2 = fbm3(p * 2.7 - vec3(t * 0.10, 0.0, t * 0.06));
    return (d1 - 0.5) * 0.26 + (d2 - 0.5) * 0.09;
  }

  void main() {
    // Use the smooth radial direction as the base normal. Icosahedron geometry
    // ships flat per-face normals, which would make the glass look faceted and
    // plastic — this keeps the silhouette perfectly round while the noise below
    // adds organic, liquid surface detail.
    vec3 baseN = normalize(position);
    float t = uTime;

    float d = displace(position, t);
    // Extra swell toward the pointer so the form acknowledges the cursor.
    vec3 toPointer = normalize(vec3(uPointer * 2.0, 1.2));
    d += pow(max(dot(baseN, toPointer), 0.0), 3.0) * 0.05;

    vec3 displaced = position + baseN * d;
    vDisp = d;
    vObj = displaced;

    // Surface normal from finite differences of the same displacement field,
    // using a pole-safe tangent basis (rotating the reference axis when the
    // radial direction is near vertical).
    float e = 0.14;
    vec3 ref = abs(baseN.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 tangent = normalize(cross(baseN, ref));
    vec3 bitangent = normalize(cross(baseN, tangent));
    float dT = displace(position + tangent * e, t);
    float dB = displace(position + bitangent * e, t);
    // Damped so the surface reads as gently rippling liquid glass rather than
    // crinkled foil.
    vec3 nW = normalize(baseN - (tangent * (dT - d) + bitangent * (dB - d)) * (0.42 / e));

    vNormalW = normalize(mat3(modelMatrix) * nW);
    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const glassFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uSky;
  uniform vec3 uShallowTint;
  uniform vec3 uRim;
  uniform vec3 uAccent;
  uniform vec3 uKeyPos;
  uniform vec3 uFillPos;
  uniform float uOpacity;

  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vDisp;
  varying vec3 vObj;

  void main() {
    vec3 N = normalize(vNormalW);
    // The mesh is rendered double-sided so back faces contribute to the volume;
    // flip their normals toward the viewer and use |cos| so Fresnel behaves
    // symmetrically instead of saturating to 1 on the far hemisphere.
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(cameraPosition - vWorld);
    float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Glass IOR ≈ 1.5 → Schlick F0 of 0.04.
    float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);

    // ── Transmitted body ──────────────────────────────────────────────────
    // Light travels further through the middle of the sphere than the edge, so
    // the centre is darker and picks up the deep-water colour, while the edge
    // gathers the surrounding light.
    vec3 refr = refract(-V, N, 1.0 / 1.5);
    float depthMix = clamp(refr.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 transmitted = mix(uShallowTint * 1.15, uDeep * 1.4, depthMix);

    // ── Specular ──────────────────────────────────────────────────────────
    vec3 L1 = normalize(uKeyPos - vWorld);
    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 340.0);   // tight, bright glint

    vec3 L2 = normalize(uFillPos - vWorld);
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 22.0);    // broad soft sheen

    // ── Rim + internal caustic ────────────────────────────────────────────
    // A real glass sphere focuses light into a bright pool at its lower half.
    float rim = pow(1.0 - ndv, 4.0);
    float caustic = smoothstep(0.9, 0.15, vObj.y) * smoothstep(0.2, 0.85, 1.0 - ndv) * 0.55;
    caustic *= 0.6 + 0.4 * sin(uTime * 0.6 + vObj.x * 2.0);

    // Iridescent sheen — violet/teal film keeps it inside the brand palette.
    float sheen = pow(0.5 + 0.5 * N.y, 2.2);

    // Chromatic dispersion confined to a thin band at the silhouette.
    float chroma = pow(1.0 - ndv, 7.0);
    vec3 dispersion = vec3(0.075, 0.02, -0.045) * chroma;

    // Refracted light gathers opposite the key, creating the bright internal
    // pool that makes a glass sphere read as solid yet transparent.
    float pool = pow(max(dot(N, normalize(vec3(0.45, -0.62, 0.65))), 0.0), 2.0);
    vec3 col = transmitted * 1.5;
    col += uShallowTint * pool * 1.25;
    col += uSky * rim * 2.6;
    col += uRim * rim * 1.15;
    col += uAccent * sheen * 0.42;
    col += uAccent * caustic * 1.3;
    col += vec3(1.0) * spec1 * 2.6;
    col += uRim * spec2 * 0.45;
    col += dispersion;

    // Transparent through the middle so the water and particles show through,
    // dense only where the surface turns away from the viewer.
    float alpha = clamp(uOpacity * (0.12 + pow(fres, 0.8) * 0.95), 0.0, 1.0);

    gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), alpha);
  }
`;

/* ──────────────────────────────────────────────────────────────────────────
   Particles — marine snow rising through the scene.
   ────────────────────────────────────────────────────────────────────────── */
export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uPointer;

  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;

  varying float vFade;
  varying float vTwinkle;

  void main() {
    vec3 p = position;

    // Vertical drift, wrapped deterministically in the shader.
    float span = 16.0;
    p.y = mod(p.y + uTime * aSpeed * 0.35 + aPhase * span, span) - span * 0.5;

    // Lateral sway, different phase per particle.
    p.x += sin(uTime * 0.35 + aPhase * 6.283) * 0.55;
    p.z += cos(uTime * 0.28 + aPhase * 4.1) * 0.4;

    // Parallax response to the pointer.
    p.xy += uPointer * (1.1 + aScale * 0.7);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * (18.0 / max(-mv.z, 0.6));

    vFade = smoothstep(0.0, 3.0, -mv.z);
    vTwinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aPhase * 9.0);
  }
`;

export const particleFragment = /* glsl */ `
  precision mediump float;

  uniform vec3 uColor;

  varying float vFade;
  varying float vTwinkle;

  void main() {
    // Round, soft-edged sprite derived from the point coordinate.
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float falloff = smoothstep(0.5, 0.02, d);
    float a = falloff * 0.62 * vFade * vTwinkle;
    gl_FragColor = vec4(pow(uColor, vec3(1.0 / 2.2)), a);
  }
`;

/* ──────────────────────────────────────────────────────────────────────────
   Caustic light beams — additive quads that give the scene volume.
   ────────────────────────────────────────────────────────────────────────── */
export const beamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const beamFragment = /* glsl */ `
  precision mediump float;

  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uPhase;

  varying vec2 vUv;

  ${noiseChunk}

  void main() {
    // Horizontal soft edges.
    float edge = smoothstep(0.0, 0.32, vUv.x) * smoothstep(1.0, 0.68, vUv.x);
    // Fades out along the beam length.
    float lengthFade = pow(1.0 - vUv.y, 2.2) * smoothstep(0.0, 0.16, vUv.y);
    // Slow shimmer so the shafts breathe.
    float shimmer = 0.72 + 0.28 * fbm(vec2(vUv.x * 4.0, vUv.y * 2.2 + uTime * 0.12) + uPhase);

    float a = edge * lengthFade * shimmer * uOpacity;
    gl_FragColor = vec4(pow(uColor, vec3(1.0 / 2.2)), a);
  }
`;
