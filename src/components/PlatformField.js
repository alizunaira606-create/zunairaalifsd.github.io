/**
 * Floating platform field.
 *
 * A slow, random drift of social-platform glyphs behind the page — the ecosystem
 * the studio actually works in, moving through the water rather than pasted on
 * top of it.
 *
 * Deliberately built to be invisible to the rest of the app:
 *  - one fixed, `pointer-events: none` layer at the very back of the stack
 *  - CSS transforms only (no canvas, no WebGL budget, no per-frame JS)
 *  - fully deterministic placement, so the composition is identical each load
 *    and never clusters by accident
 *  - pauses when the tab is hidden, stopped entirely under
 *    `prefers-reduced-motion`, and skipped on very small screens where the
 *    glyphs would only add clutter behind text
 */
import { platformGlyphs } from './platforms.js';

/** Deterministic pseudo-random: same layout every visit. */
const rng = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

const KEYS = Object.keys(platformGlyphs);

export function mountPlatformField({ count = 16 } = {}) {
  if (typeof window === 'undefined') return null;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 700px)');

  const layer = document.createElement('div');
  layer.className = 'platform-field';
  // Purely decorative: nothing here is content, and nothing is focusable.
  layer.setAttribute('aria-hidden', 'true');

  const rand = rng(20261210);
  const items = [];

  for (let i = 0; i < count; i += 1) {
    const key = KEYS[i % KEYS.length];
    const glyph = platformGlyphs[key];

    // Spread across the viewport, but keep the whole column the headline and
    // body copy occupy clear. A decorative glyph drifting behind a word is not
    // "atmosphere", it is a legibility bug — the drift amplitude is allowed for.
    let x = rand() * 92 + 2;
    // Start below the fixed header so nothing drifts behind the wordmark or nav.
    let y = 12 + rand() * 78;
    const inCopyColumn = x > 1 && x < 54;
    if (inCopyColumn && y > 10 && y < 92) {
      x += 46; // push it into the right-hand half, past the satellite artwork
      if (x > 95) x -= 26;
    }

    const size = 15 + rand() * 22;
    const depth = 0.35 + rand() * 0.65; // far → near, drives opacity + blur
    const duration = 34 + rand() * 46;
    const delay = -rand() * duration;
    const driftX = (rand() * 2 - 1) * 80;
    const driftY = -(60 + rand() * 150);
    const spin = (rand() * 2 - 1) * 24;

    const el = document.createElement('span');
    el.className = 'platform-float';
    el.style.cssText = [
      `left:${x.toFixed(2)}%`,
      `top:${y.toFixed(2)}%`,
      `width:${size.toFixed(1)}px`,
      `height:${size.toFixed(1)}px`,
      `--drift-x:${driftX.toFixed(0)}px`,
      `--drift-y:${driftY.toFixed(0)}px`,
      `--spin:${spin.toFixed(0)}deg`,
      `--dur:${duration.toFixed(1)}s`,
      `--delay:${delay.toFixed(1)}s`,
      `--depth:${depth.toFixed(2)}`,
      `--glyph:${glyph.brand}`,
    ].join(';');
    el.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${glyph.path}"/></svg>`;
    layer.appendChild(el);
    items.push({ el, size });
  }

  document.body.insertBefore(layer, document.body.firstChild);

  /** Motion is allowed only when the visitor has not asked for less of it. */
  const applyMotion = () => {
    const allowed = !reduced.matches && !narrow.matches;
    layer.dataset.motion = allowed ? 'on' : 'off';
  };

  applyMotion();

  // Tab visibility: CSS animation keeps running while hidden in some browsers,
  // which is wasted work on a decorative layer.
  const onVisibility = () => {
    layer.style.visibility = document.hidden ? 'hidden' : '';
  };
  document.addEventListener('visibilitychange', onVisibility);

  const onChange = () => applyMotion();
  reduced.addEventListener?.('change', onChange);
  narrow.addEventListener?.('change', onChange);

  return {
    element: layer,
    count: items.length,
    get running() {
      return layer.dataset.motion === 'on';
    },
    destroy() {
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener?.('change', onChange);
      narrow.removeEventListener?.('change', onChange);
      layer.remove();
    },
  };
}
