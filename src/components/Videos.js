import { icons } from './icons.js';
import { media, srcSet, assetUrl } from '../data/media.js';
import { $, $$, el } from '../lib/dom.js';

/**
 * Video & reels showcase.
 *
 * IMPORTANT — no video files have been supplied yet. Rather than invent clients,
 * uploads or durations, each slot shows the real poster artwork for that piece
 * plus an explicit "awaiting source" note. The moment an MP4/WebM is dropped in
 * `public/videos/`, set `src` on the entry and the same card becomes a real,
 * fully controlled player with no other changes required.
 */
export const videoEntries = [
  {
    id: 'rozzey-menu-reel',
    title: 'Rozzey Cafe — Menu Reveal',
    category: 'Reel · 9:16',
    orientation: 'portrait',
    poster: 'rozzey-menu-poster',
    note: 'Vertical cut of the printed menu unfolding into the digital version.',
    src: null, // e.g. 'videos/rozzey-menu-reveal.mp4'
  },
  {
    id: 'flameson-brand-film',
    title: 'Flames On — Identity Film',
    category: 'Brand video · 16:9',
    orientation: 'landscape',
    poster: 'flameson-identity',
    note: 'A short walkthrough of the identity board, from mark to packaging.',
    src: null,
  },
  {
    id: 'flameson-packaging-edit',
    title: 'Flames On — Packaging Edit',
    category: 'Product video · 16:9',
    orientation: 'landscape',
    poster: 'flameson-packaging-set',
    note: 'Sequenced look at the takeaway range across the full packaging set.',
    src: null,
  },
  {
    id: 'flameson-sign-loop',
    title: 'Flames On — Signage Loop',
    category: 'Social · 9:16',
    orientation: 'portrait',
    poster: 'flameson-gold-sign',
    note: 'Loopable vertical clip around the acrylic sign study.',
    src: null,
  },
  {
    id: 'rozzey-packaging',
    title: 'Rozzey Cafe — Bag Detail',
    category: 'Reel · 9:16',
    orientation: 'portrait',
    poster: 'rozzey-takeout-bag',
    note: 'Close-up pass on the printed takeaway bag.',
    src: null,
  },
  {
    id: 'flameson-menu-edit',
    title: 'Flames On — Menu Motion',
    category: 'Social · 4:5',
    orientation: 'landscape',
    poster: 'flameson-menu',
    note: 'Category-by-category motion treatment of the menu.',
    src: null,
  },
];

export function mountVideos(root) {
  const grid = $('[data-video-grid]', root);
  if (!grid) return;

  grid.innerHTML = '';

  videoEntries.forEach((entry) => {
    const poster = media[entry.poster];
    if (!poster) return;

    const isPortrait = entry.orientation === 'portrait';
    const card = el('article', { class: 'meridian glass', 'data-video-card': entry.id });

    const mediaWrap = el('div', {
      class: 'meridian__media',
      style: `--ratio: ${isPortrait ? '9 / 16' : '16 / 9'}`,
    });

    if (entry.src) {
      // ── Real player path ──────────────────────────────────────────────────
      const video = el('video', {
        controls: true,
        playsinline: true,
        preload: 'none',
        poster: assetUrl(entry.poster, poster.widths[1] ?? poster.widths[0]),
        'aria-label': `${entry.title} — video`,
      });
      video.src = `${import.meta.env.BASE_URL}${entry.src}`;
      mediaWrap.appendChild(video);
    } else {
      // ── Awaiting-source path: honest placeholder using real artwork ───────
      mediaWrap.append(
        el('img', {
          src: assetUrl(entry.poster, poster.widths[1] ?? poster.widths[0]),
          srcset: srcSet(entry.poster),
          sizes: '(max-width: 700px) 92vw, 32vw',
          width: poster.w,
          height: poster.h,
          alt: `${entry.title} — poster artwork from the supplied design, awaiting the video file`,
          loading: 'lazy',
          decoding: 'async',
        })
      );
      const playWrap = el('button', {
        type: 'button',
        class: 'meridian__play',
        'aria-describedby': `video-note-${entry.id}`,
        'aria-label': `Video file for ${entry.title} has not been supplied yet — read the note`,
      }, [el('span', { class: 'play-ring', html: icons.play })]);
      mediaWrap.appendChild(playWrap);
    }

    const body = el('div', { class: 'meridian__body' }, [
      el('span', { class: 'meridian__meta', text: entry.category }),
      el('h3', { class: 'meridian__title', text: entry.title }),
      el('p', { class: 'meridian__desc', text: entry.note }),
    ]);

    if (!entry.src) {
      const note = el('div', { class: 'awaiting', id: `video-note-${entry.id}` }, [
        el('span', { class: 'awaiting__label', text: 'Awaiting video file' }),
        el('p', {
          class: 'awaiting__body',
          text: 'The artwork above is real. The edited video clip for this piece has not been supplied yet, so no player is shown rather than a play button that does nothing.',
        }),
      ]);
      body.appendChild(note);
      mediaWrap.querySelector('.meridian__play')?.addEventListener('click', () => {
        note.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }

    card.append(mediaWrap, body);
    grid.appendChild(card);
  });
}
