import {
  BufferGeometry,
  BufferAttribute,
  Points,
  ShaderMaterial,
  AdditiveBlending,
  Vector2,
} from 'three';
import { particleVertex, particleFragment } from './shaders.js';
import { palette } from './palette.js';

/**
 * Marine snow: points that rise, sway and twinkle. Every per-particle property
 * lives in an attribute so the CPU never touches the buffer after creation.
 */
export function createParticles({ count = 400, spread = 16 } = {}) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  // Deterministic pseudo-random so the composition is identical every load.
  let seed = 20260101;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * spread * 1.5;
    positions[i * 3 + 1] = (rand() - 0.5) * spread;
    positions[i * 3 + 2] = (rand() - 0.5) * spread * 0.7 - 3;
    scales[i] = 0.14 + rand() * 0.86;
    speeds[i] = 0.35 + rand() * 1.5;
    phases[i] = rand();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new BufferAttribute(scales, 1));
  geometry.setAttribute('aSpeed', new BufferAttribute(speeds, 1));
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
  geometry.boundingSphere = null;

  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 3.4 },
    uPointer: { value: new Vector2(0, 0) },
    uColor: { value: palette.particle.clone() },
  };

  const material = new ShaderMaterial({
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    uniforms,
    setPointer(x, y) {
      uniforms.uPointer.value.set(x, y);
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
