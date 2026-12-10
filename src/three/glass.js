import {
  Mesh,
  IcosahedronGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  DoubleSide,
} from 'three';
import { glassVertex, glassFragment } from './shaders.js';
import { palette } from './palette.js';

/**
 * The hero sculpture: an icosphere displaced by 3D fBm in the vertex shader and
 * shaded with Fresnel refraction, two specular lobes and chromatic dispersion.
 * Reads as a piece of thick, slowly breathing liquid glass.
 */
export function createGlassSculpture({ detail = 5 } = {}) {
  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new Vector2(0, 0) },
    uDeep: { value: palette.deep.clone() },
    uShallowTint: { value: palette.shallow.clone() },
    uSky: { value: palette.sky.clone() },
    uRim: { value: palette.rim.clone() },
    uAccent: { value: palette.accent.clone() },
    uKeyPos: { value: new Vector3(-3.2, 3.6, 2.4) },
    uFillPos: { value: new Vector3(3.8, -1.6, 1.2) },
    uOpacity: { value: 0.82 },
  };

  const geometry = new IcosahedronGeometry(1.28, detail);
  const material = new ShaderMaterial({
    vertexShader: glassVertex,
    fragmentShader: glassFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });

  const mesh = new Mesh(geometry, material);

  // Slow, continuous tumble.
  const baseRot = { x: 0.25, y: 0.1 };

  return {
    mesh,
    uniforms,
    setPointer(x, y) {
      uniforms.uPointer.value.set(x, y);
    },
    update(elapsed, pointer) {
      uniforms.uTime.value = elapsed;
      // Ease toward a pointer-influenced rotation — smooth, never snappy.
      const targetY = baseRot.y + elapsed * 0.075 + pointer.x * 0.28;
      const targetX = baseRot.x + pointer.y * -0.22;
      mesh.rotation.y += (targetY - mesh.rotation.y) * 0.03;
      mesh.rotation.x += (targetX - mesh.rotation.x) * 0.03;
      mesh.position.y = Math.sin(elapsed * 0.42) * 0.09;
      mesh.position.x = Math.cos(elapsed * 0.31) * 0.06;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
