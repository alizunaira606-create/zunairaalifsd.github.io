import { Color } from 'three';

/** Brand colours shared between CSS tokens and the WebGL scene. */
export const palette = {
  deep: new Color('#06263a'),
  shallow: new Color('#1d7f92'),
  glow: new Color('#52e5d0'),
  accent: new Color('#9675ff'),
  sky: new Color('#a9e9f5'),
  rim: new Color('#48c9e8'),
  particle: new Color('#bdf3ff'),
  beam: new Color('#6fd8ef'),
};

/** Also exposed as plain CSS strings for the CSS fallback glow. */
export const cssColors = {
  aqua: '#52e5d0',
  cyan: '#48c9e8',
  violet: '#9675ff',
  deep: '#04121c',
};
