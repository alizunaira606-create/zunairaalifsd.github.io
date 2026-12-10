/**
 * Inline SVG icon set — hand-drawn paths, no icon-font dependency.
 * Every icon is 24×24, stroke-based and inherits currentColor.
 */

const wrap = (paths, { fill = 'none', size = 24 } = {}) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

export const icons = {
  arrowRight: wrap('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowDown: wrap('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  arrowUp: wrap('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  close: wrap('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevronLeft: wrap('<path d="M15 5l-7 7 7 7"/>'),
  chevronRight: wrap('<path d="M9 5l7 7-7 7"/>'),
  expand: wrap('<path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/>'),
  play: wrap('<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>'),
  mail: wrap('<rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
  phone: wrap('<path d="M6.5 3.5h3l1.6 4-2 1.4a12 12 0 006 6l1.4-2 4 1.6v3a2 2 0 01-2.2 2A17.5 17.5 0 014.5 5.7 2 2 0 016.5 3.5z"/>'),
  whatsapp: wrap('<path d="M20.2 11.7a8.2 8.2 0 01-12.1 7.2L3.8 20.2l1.3-4.2A8.2 8.2 0 1120.2 11.7z"/><path d="M8.9 8.2c-.3.7-.2 1.9.9 3.2 1.1 1.3 2.2 1.8 3 2 .5.1 1.2-.2 1.4-.6l.2-.5-1.8-.9-.6.6c-.7-.3-1.6-1.3-1.8-2l.7-.5-.9-1.8-.6.1z" fill="currentColor" stroke="none"/>'),
  copy: wrap('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0012.5 3H6.5A2.5 2.5 0 004 5.5v6A2.5 2.5 0 006.5 14"/>'),
  location: wrap('<path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>'),
  info: wrap('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  check: wrap('<path d="M4 12.5l5.5 5.5L20 6.5"/>'),
  grid: wrap('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  film: wrap('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M7 5v14M17 5v14M2.5 12h19"/>'),
  reel: wrap('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 8.5h17M8 3.5l3 5M14.5 3.5l3 5"/><path d="M10.5 12.5l4 2.3-4 2.3z" fill="currentColor" stroke="none"/>'),
  pen: wrap('<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>'),
  flame: wrap('<path d="M12 3s5.2 4.1 5.2 9a5.2 5.2 0 01-10.4 0C6.8 9.4 9 8 9.6 6.2c.9 1.5 2.4 2 2.4 2S11.4 6 12 3z"/>'),
  sparkle: wrap('<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  group: wrap('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 20c0-3.2 2.5-5.2 5.5-5.2s5.5 2 5.5 5.2"/><path d="M16 5.8a3.2 3.2 0 010 6.1M17.5 14.2c2 .6 3.2 2.3 3.2 4.4"/>'),
  layers: wrap('<path d="M12 3.5l8.5 4.6L12 12.7 3.5 8.1z"/><path d="M3.5 12.6L12 17.2l8.5-4.6M3.5 16.6L12 21.2l8.5-4.6"/>'),
  external: wrap('<path d="M14 4h6v6"/><path d="M20 4l-8.5 8.5"/><path d="M18 14v4.5A2.5 2.5 0 0115.5 21h-9A2.5 2.5 0 014 18.5v-9A2.5 2.5 0 016.5 7H11"/>'),
  menu: wrap('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};

/** Floating mark used in the loader and footer. */
export const monogram = (size = 44) => `
<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="za-g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#52e5d0"/>
      <stop offset="0.55" stop-color="#48c9e8"/>
      <stop offset="1" stop-color="#9675ff"/>
    </linearGradient>
  </defs>
  <circle cx="24" cy="24" r="22.4" fill="none" stroke="url(#za-g)" stroke-width="1.2" opacity="0.55"/>
  <path d="M14 16.5h14.5L17.5 32H32" fill="none" stroke="url(#za-g)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M25.5 16.5L33 32" fill="none" stroke="url(#za-g)" stroke-width="2.1" stroke-linecap="round" opacity="0.6"/>
</svg>`;
