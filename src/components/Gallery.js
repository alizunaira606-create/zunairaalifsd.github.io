import { icons } from './icons.js';
import { pieces, filters } from '../data/projects.js';
import { media, srcSet, assetUrl } from '../data/media.js';
import { $, $$, el } from '../lib/dom.js';

/**
 * Filterable masonry gallery.
 *
 * Filtering is a pure DOM operation on already-rendered tiles, so there is no
 * re-fetch, no reflow of images (dimensions are declared on every <img>) and the
 * lightbox always receives the currently-filtered list — meaning previous/next
 * matches what the visitor is looking at.
 */
export function mountGallery(root, lightbox) {
  const filterBar = $('[data-filter-bar]', root);
  const grid = $('[data-gallery]', root);
  const empty = $('[data-gallery-empty]', root);
  if (!filterBar || !grid) return;

  // ── Filter chips ────────────────────────────────────────────────────────
  filterBar.innerHTML = filters
    .map((filter) => {
      const count =
        filter.id === 'all'
          ? pieces.length
          : pieces.filter((p) => p.filters.includes(filter.id)).length;
      return `<button type="button" class="filter" data-filter="${filter.id}" aria-pressed="${
        filter.id === 'all' ? 'true' : 'false'
      }">${filter.label}<span class="filter__count">${count}</span></button>`;
    })
    .join('');

  // ── Tiles ───────────────────────────────────────────────────────────────
  grid.innerHTML = '';

  pieces.forEach((piece, index) => {
    const asset = media[piece.slug];
    if (!asset) return;

    const tile = el(
      'button',
      {
        type: 'button',
        class: 'tile',
        'data-slug': piece.slug,
        'data-filters': piece.filters.join(' '),
        'aria-label': `View artwork: ${piece.title}`,
        style: `--ratio: ${piece.ratio}; animation-delay: ${Math.min(index * 55, 420)}ms`,
      },
      [
        el('span', { class: 'tile__media' }, [
          el('img', {
            src: assetUrl(piece.slug, asset.widths[1] ?? asset.widths[0]),
            srcset: srcSet(piece.slug),
            sizes: '(max-width: 560px) 92vw, (max-width: 1080px) 44vw, 29vw',
            width: asset.w,
            height: asset.h,
            alt: piece.alt,
            loading: index < 3 ? 'eager' : 'lazy',
            decoding: 'async',
          }),
          el('span', { class: 'tile__scrim', 'aria-hidden': 'true' }),
          el('span', { class: 'tile__open', 'aria-hidden': 'true', html: icons.expand }),
          el('span', { class: 'tile__meta' }, [
            el('span', { class: 'tile__kind', text: piece.kind }),
            el('span', { class: 'tile__title', text: piece.title }),
          ]),
        ]),
      ]
    );

    tile.addEventListener('click', () => {
      const visible = getVisible();
      const start = visible.findIndex((p) => p.slug === piece.slug);
      lightbox.open(visible.map(toLbItem), Math.max(start, 0), tile);
    });

    grid.appendChild(tile);
  });

  const toLbItem = (p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    kind: p.kind,
    client: p.client,
    alt: p.alt,
  });

  const getVisible = () => {
    const active = filterBar.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter ?? 'all';
    return pieces.filter((p) => active === 'all' || p.filters.includes(active));
  };

  // ── Filtering ───────────────────────────────────────────────────────────
  let activeFilter = 'all';

  const applyFilter = (id) => {
    activeFilter = id;
    $$('[data-filter]', filterBar).forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filter === id ? 'true' : 'false');
    });

    let shown = 0;
    $$('.tile', grid).forEach((tile) => {
      const match = id === 'all' || tile.dataset.filters.split(' ').includes(id);
      tile.hidden = !match;
      if (match) {
        shown += 1;
        // Restart the entrance animation so filtering feels responsive.
        tile.style.animation = 'none';
        // eslint-disable-next-line no-unused-expressions
        tile.offsetHeight;
        tile.style.animation = '';
        tile.style.animationDelay = `${Math.min(shown * 40, 300)}ms`;
      }
    });

    if (empty) empty.hidden = shown > 0;
    // Keep the URL honest for deep links and the back button.
    const url = new URL(window.location.href);
    if (id === 'all') url.hash = 'work';
    else url.hash = `work:${id}`;
    history.replaceState(null, '', url);
  };

  filterBar.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    applyFilter(button.dataset.filter);
  });

  // Deep link support: #work:branding
  const readHash = () => {
    const hash = decodeURIComponent(window.location.hash);
    if (!hash.startsWith('#work:')) return;
    const id = hash.slice(6);
    if (filters.some((f) => f.id === id)) applyFilter(id);
  };
  readHash();
  window.addEventListener('hashchange', readHash);
}
