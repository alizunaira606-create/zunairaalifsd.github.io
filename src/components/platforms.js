/**
 * Brand marks for the loader.
 *
 * These are *recognisable silhouettes* drawn as single-path geometry so the
 * loader can render a social ecosystem without shipping third-party icon files.
 * They are used as unauthored stand-ins for the platforms the studio actually
 * works on; no endorsement or affiliation is implied.
 *
 * Each entry is a 24×24 path. `brand` drives the orbiting colour.
 */
export const platformGlyphs = {
  instagram: {
    brand: '#E1568C',
    path: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm4 5.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Zm4.9-1.5a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Z',
  },
  facebook: {
    brand: '#4A7CF7',
    path: 'M13.6 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2h-2.5v2.9h2.5V21h3.2Z',
  },
  youtube: {
    brand: '#F2555A',
    path: 'M21.6 8.2a2.5 2.5 0 0 0-1.8-1.8C18.2 6 12 6 12 6s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 3.8 2.5 2.5 0 0 0 1.8 1.8C5.8 18 12 18 12 18s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-3.8ZM10 15V9l5.2 3-5.2 3Z',
  },
  linkedin: {
    brand: '#3E9BE0',
    path: 'M6.9 8.8H3.6V21h3.3V8.8ZM5.2 3a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM21 14.2c0-3.3-1.8-4.9-4.1-4.9a3.5 3.5 0 0 0-3.2 1.8V8.8H10.4V21h3.3v-6.5c0-1.7.3-3.3 2.4-3.3s2.1 1.9 2.1 3.4V21H21v-6.8Z',
  },
  tiktok: {
    brand: '#63D5E8',
    path: 'M15.6 3h-2.9v12.3a2.4 2.4 0 1 1-2-2.4V9.9a5.6 5.6 0 1 0 5 5.5V9.1a6.6 6.6 0 0 0 3.7 1.2V7.4a3.6 3.6 0 0 1-3.8-3.5V3Z',
  },
  x: {
    brand: '#C9D6E2',
    path: 'M17.5 3h3.2l-7 8 8.2 10h-6.4l-5-6.1L4.8 21H1.6l7.5-8.6L1.2 3h6.6l4.5 5.6L17.5 3Zm-1.1 16.1h1.8L7.7 4.8H5.8l10.6 14.3Z',
  },
  pinterest: {
    brand: '#E0566B',
    path: 'M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5.1s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 2 1.6 2 1.9 0 3.4-2 3.4-5 0-2.6-1.9-4.4-4.5-4.4a4.7 4.7 0 0 0-4.9 4.7c0 .9.3 1.9.8 2.4a.3.3 0 0 1 .1.3l-.3 1.2c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4C5.2 7.4 7.5 4.4 12.3 4.4c3.9 0 6.9 2.8 6.9 6.5 0 3.9-2.4 7-5.9 7-1.2 0-2.2-.6-2.6-1.3l-.7 2.7c-.3 1-1 2.2-1.5 3A10 10 0 1 0 12 2Z',
  },
  whatsapp: {
    brand: '#3FD07B',
    path: 'M12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.5-5.8c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.2.3-.8.8-.8 1.9s.8 2.2 1 2.4a8.7 8.7 0 0 0 3.9 3.3c1.4.5 1.9.5 2.6.4.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.4Z',
  },
};

/** Deterministic orbit grouping: outer/ middle/ inner rings, alternating spin. */
export const ORBITS = [
  { radius: 64, speed: 26, dir: 1, size: 17, items: ['instagram', 'youtube', 'linkedin'] },
  { radius: 47, speed: 34, dir: -1, size: 15, items: ['facebook', 'tiktok'] },
  { radius: 36, speed: 20, dir: 1, size: 13.5, items: ['x', 'pinterest', 'whatsapp'] },
];
