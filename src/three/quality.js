/**
 * Device capability probing.
 *
 * The water scene is expensive on purpose, so we decide up-front how much of it
 * a device should receive. Everything is a heuristic — nothing here blocks the
 * site, and the caller always has a CSS fallback.
 *
 * We use WebGL1 rather than WebGL2 deliberately: the shaders are written to
 * GLSL1 rules (attribute/varying, gl_FragColor) so they run on the widest range
 * of mobile GPUs, and older iOS Safari builds expose WebGL1 only.
 */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) return false;
    // Some headless/software contexts exist but cannot render; ask for a param.
    const ok = typeof gl.getParameter === 'function' && !!gl.getParameter(gl.VERSION);
    // Release the probe context immediately so we don't burn a GPU slot.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** Rough tier: 'high' | 'medium' | 'low' | 'off' */
export function detectTier() {
  if (!hasWebGL()) return 'off';

  // Reduced-motion still gets the scene, just a very calm, cheap version of it.
  if (prefersReducedMotion()) return 'low';

  const cores = navigator.hardwareConcurrency || 4;
  const mem = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : null;
  const narrow = Math.min(window.innerWidth, window.innerHeight) < 620;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  if (coarse && narrow) return 'low';
  if (narrow || cores <= 4) return 'medium';
  if (mem !== null && mem < 4) return 'medium';
  return 'high';
}

export const tierSettings = {
  high: {
    dpr: 2,
    waterSegments: [120, 120],
    glassDetail: 5,
    particles: 480,
    beams: 5,
    maxFps: 60,
  },
  medium: {
    dpr: 1.6,
    waterSegments: [76, 76],
    glassDetail: 4,
    particles: 240,
    beams: 3,
    maxFps: 45,
  },
  low: {
    dpr: 1.25,
    waterSegments: [44, 44],
    glassDetail: 3,
    particles: 110,
    beams: 2,
    maxFps: 30,
  },
};
