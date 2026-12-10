import {
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  AdditiveBlending,
  DoubleSide,
} from 'three';
import { beamVertex, beamFragment } from './shaders.js';
import { palette } from './palette.js';

/**
 * Volumetric light shafts. Each is a long, additive quad with soft horizontal
 * edges and a shader-driven shimmer, fanned out beneath the water plane.
 */
export function createBeams({ count = 4 } = {}) {
  const group = new Group();
  const geoms = [];
  const materials = [];

  const geometry = new PlaneGeometry(2.6, 16, 1, 1);
  geoms.push(geometry);

  for (let i = 0; i < count; i++) {
    const uniforms = {
      uTime: { value: 0 },
      uColor: { value: palette.beam.clone() },
      uOpacity: { value: 0.1 + Math.random() * 0.07 },
      uPhase: { value: Math.random() * 10 },
    };
    const material = new ShaderMaterial({
      vertexShader: beamVertex,
      fragmentShader: beamFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    });
    materials.push(material);

    const mesh = new Mesh(geometry, material);
    const offset = (i - (count - 1) / 2) * 2.5;
    mesh.position.set(offset, -1.2, -5 - i * 0.7);
    mesh.rotation.z = (i % 2 === 0 ? 1 : -1) * (0.1 + i * 0.035);
    mesh.rotation.y = 0.2 * (i % 3);
    group.add(mesh);
  }

  return {
    group,
    update(elapsed) {
      materials.forEach((m, i) => {
        m.uniforms.uTime.value = elapsed + i * 3.1;
      });
      group.children.forEach((mesh, i) => {
        mesh.rotation.z += Math.sin(elapsed * 0.1 + i) * 0.0002;
      });
    },
    dispose() {
      geoms.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
