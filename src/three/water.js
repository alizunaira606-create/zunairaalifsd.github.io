import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, AdditiveBlending } from 'three';
import { waterVertex, waterFragment } from './shaders.js';
import { palette } from './palette.js';

/**
 * The water ceiling: a large plane below/behind the camera that is lit from
 * above, with caustics and Fresnel-driven reflectivity. It reacts to the
 * pointer and to discrete ripples raised on click/tap.
 */
export function createWater({ segments = [96, 96], caustics = true } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new Vector2(0, 0) },
    uRipples: { value: [new Vector4(0, 0, -10, 0), new Vector4(0, 0, -10, 0), new Vector4(0, 0, -10, 0), new Vector4(0, 0, -10, 0)] },
    uDeep: { value: palette.deep.clone() },
    uShallow: { value: palette.shallow.clone() },
    uGlow: { value: palette.glow.clone() },
    uAccent: { value: palette.accent.clone() },
    uOpacity: { value: caustics ? 0.34 : 0.28 },
  };

  const geometry = new PlaneGeometry(30, 30, segments[0], segments[1]);
  const material = new ShaderMaterial({
    vertexShader: waterVertex,
    fragmentShader: waterFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  const mesh = new Mesh(geometry, material);
  // Tilted so the camera looks along the surface rather than straight at it.
  mesh.rotation.x = -Math.PI / 2.42;
  mesh.position.set(0, -2.4, -3.4);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;

  let cursor = 0;

  return {
    mesh,
    uniforms,
    setPointer(x, y) {
      uniforms.uPointer.value.set(x, y);
    },
    /** Raise an expanding ripple. `x`/`y` are in the plane's local units. */
    ripple(x = 0, y = 0, strength = 1) {
      const r = uniforms.uRipples.value[cursor];
      r.set(x, y, uniforms.uTime.value, strength);
      cursor = (cursor + 1) % uniforms.uRipples.value.length;
    },
    update(elapsed) {
      uniforms.uTime.value = elapsed;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
