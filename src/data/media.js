// ─────────────────────────────────────────────────────────────────────────────
// GENERATED FILE — do not edit by hand.
// Run `node scripts/generate-media.mjs` after adding or re-exporting artwork in
// public/images/work. Dimensions come from the files themselves so <img> can
// always reserve the correct space and the layout never shifts.
// ─────────────────────────────────────────────────────────────────────────────

export const media = {
  "flameson-business-card": {
    "w": 1536,
    "h": 1024,
    "widths": [
      1536,
      800,
      420
    ],
    "avif": [
      1536,
      800
    ]
  },
  "flameson-gold-sign": {
    "w": 1376,
    "h": 768,
    "widths": [
      1376,
      800,
      420
    ],
    "avif": [
      1376,
      800
    ]
  },
  "flameson-identity": {
    "w": 1376,
    "h": 768,
    "widths": [
      1376,
      800,
      420
    ],
    "avif": [
      1376,
      800
    ]
  },
  "flameson-logo": {
    "w": 1254,
    "h": 1254,
    "widths": [
      1254,
      800,
      420
    ],
    "avif": [
      1254,
      800
    ]
  },
  "flameson-luxury": {
    "w": 1536,
    "h": 1024,
    "widths": [
      1536,
      800,
      420
    ],
    "avif": [
      1536,
      800
    ]
  },
  "flameson-menu": {
    "w": 1224,
    "h": 1285,
    "widths": [
      1224,
      800,
      420
    ],
    "avif": [
      1224,
      800
    ]
  },
  "flameson-menu-poster": {
    "w": 1024,
    "h": 1536,
    "widths": [
      1024,
      800,
      420
    ],
    "avif": [
      1024,
      800
    ]
  },
  "flameson-packaging": {
    "w": 1536,
    "h": 1024,
    "widths": [
      1536,
      800,
      420
    ],
    "avif": [
      1536,
      800
    ]
  },
  "flameson-packaging-set": {
    "w": 1254,
    "h": 1254,
    "widths": [
      1254,
      800,
      420
    ],
    "avif": [
      1254,
      800
    ]
  },
  "flameson-signboard": {
    "w": 1452,
    "h": 1083,
    "widths": [
      1452,
      800,
      420
    ],
    "avif": [
      1452,
      800
    ]
  },
  "rozzey-flame-logo": {
    "w": 1536,
    "h": 1024,
    "widths": [
      1536,
      800,
      420
    ],
    "avif": [
      1536,
      800
    ]
  },
  "rozzey-full-menu": {
    "w": 1217,
    "h": 1293,
    "widths": [
      1217,
      800,
      420
    ],
    "avif": [
      1217,
      800
    ]
  },
  "rozzey-menu-poster": {
    "w": 1024,
    "h": 1536,
    "widths": [
      1024,
      800,
      420
    ],
    "avif": [
      1024,
      800
    ]
  },
  "rozzey-takeout-bag": {
    "w": 1230,
    "h": 1278,
    "widths": [
      1230,
      800,
      420
    ],
    "avif": [
      1230,
      800
    ]
  },
  "rozzey-trifold-menu": {
    "w": 1214,
    "h": 1295,
    "widths": [
      1214,
      800,
      420
    ],
    "avif": [
      1214,
      800
    ]
  },
  "sky-not-the-limit": {
    "w": 1312,
    "h": 1199,
    "widths": [
      1312,
      800,
      420
    ],
    "avif": [
      1312,
      800
    ]
  }
};

/** Resolve a derivative URL, respecting the Vite base path. */
export const assetUrl = (slug, width, format = 'webp') =>
  `${import.meta.env.BASE_URL}images/work/${slug}-${width}.${format}`;

/** Build a srcset string for one derivative family. */
export const srcSet = (slug, format = 'webp') =>
  (format === 'avif' ? media[slug].avif : media[slug].widths)
    .map((width) => `${assetUrl(slug, width, format)} ${width}w`)
    .join(', ');
