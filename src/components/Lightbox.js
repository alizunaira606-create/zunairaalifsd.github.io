import { icons } from './icons.js';
import { media, assetUrl } from '../data/media.js';
import { $, trapFocus } from '../lib/dom.js';

/**
 * Accessible image viewer.
 * Keyboard: ← → to step, Esc to close, Tab is trapped inside the dialog.
 * Uses <dialog>-free markup for full control over the backdrop + transitions.
 */
export function createLightbox() {
  const root = document.createElement('div');
  root.className = 'lightbox';
  root.id = 'lightbox';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Artwork preview');
  root.setAttribute('aria-hidden', 'true');

  root.innerHTML = `
    <div class="lightbox__bar">
      <span class="lightbox__count" data-lb-count></span>
      <button type="button" class="lightbox__close" data-lb-close aria-label="Close preview">
        ${icons.close}
      </button>
    </div>
    <div class="lightbox__stage">
      <button type="button" class="lightbox__nav lightbox__nav--prev" data-lb-prev aria-label="Previous artwork">
        ${icons.chevronLeft}
      </button>
      <figure class="lightbox__figure">
        <img data-lb-img alt="" width="1200" height="900" decoding="async">
      </figure>
      <button type="button" class="lightbox__nav lightbox__nav--next" data-lb-next aria-label="Next artwork">
        ${icons.chevronRight}
      </button>
    </div>
    <div class="lightbox__foot">
      <h3 class="lightbox__title" data-lb-title></h3>
      <p class="lightbox__desc" data-lb-desc></p>
      <div class="lightbox__tags">
        <span class="tile__kind" data-lb-kind></span>
        <span class="chip" data-lb-client></span>
      </div>
    </div>
  `;

  document.body.appendChild(root);

  const img = $('[data-lb-img]', root);
  const title = $('[data-lb-title]', root);
  const desc = $('[data-lb-desc]', root);
  const kind = $('[data-lb-kind]', root);
  const client = $('[data-lb-client]', root);
  const count = $('[data-lb-count]', root);
  const btnPrev = $('[data-lb-prev]', root);
  const btnNext = $('[data-lb-next]', root);
  const btnClose = $('[data-lb-close]', root);

  let items = [];
  let index = 0;
  let releaseTrap = null;
  let opener = null;

  const render = () => {
    const item = items[index];
    if (!item) return;
    const piece = media[item.slug];
    if (!piece) return;

    img.src = assetUrl(item.slug, piece.widths[0]);
    img.alt = item.alt;
    img.width = piece.w;
    img.height = piece.h;
    title.textContent = item.title;
    desc.textContent = item.description;
    kind.textContent = item.kind;
    client.textContent = item.client ?? 'Independent piece';
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;

    const single = items.length <= 1;
    btnPrev.hidden = single;
    btnNext.hidden = single;
  };

  const step = (delta) => {
    if (items.length < 2) return;
    index = (index + delta + items.length) % items.length;
    render();
    // Preload neighbours so stepping feels instant.
    [1, -1].forEach((d) => {
      const next = items[(index + d + items.length) % items.length];
      const piece = media[next.slug];
      if (piece) {
        const pre = new Image();
        pre.src = assetUrl(next.slug, piece.widths[0]);
      }
    });
  };

  const close = () => {
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    releaseTrap?.();
    releaseTrap = null;
    window.removeEventListener('keydown', onKeydown);
    if (opener && document.contains(opener)) opener.focus();
  };

  const onKeydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  };

  const open = (list, startIndex, trigger) => {
    items = list;
    index = startIndex;
    opener = trigger ?? null;
    render();
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    releaseTrap = trapFocus(root);
    window.addEventListener('keydown', onKeydown);
    btnClose.focus();
  };

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => step(-1));
  btnNext.addEventListener('click', () => step(1));
  root.addEventListener('click', (event) => {
    // Click outside the figure closes; clicks on controls are handled above.
    if (event.target === root || event.target.classList.contains('lightbox__stage')) close();
  });

  // Basic touch swipe.
  let touchX = 0;
  root.addEventListener('touchstart', (e) => {
    touchX = e.changedTouches[0].clientX;
  }, { passive: true });
  root.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 60) step(dx > 0 ? -1 : 1);
  }, { passive: true });

  return { open, close, root };
}
