import { icons } from './icons.js';
import { services, skillGroups, process } from '../data/profile.js';
import { groups, piecesFor } from '../data/projects.js';
import { media, srcSet, assetUrl } from '../data/media.js';
import { $, el } from '../lib/dom.js';

/** Service cards — one per real offering. */
export function mountServices(root = document) {
  const grid = $('[data-services-grid]', root);
  if (!grid) return;

  grid.innerHTML = '';
  services.forEach((service) => {
    const card = el('article', { class: 'service glass', 'data-reveal': '' }, [
      el('div', { class: 'service__top' }, [
        el('span', { class: 'service__num', text: service.number }),
        el('span', { class: 'service__icon', 'aria-hidden': 'true', html: icons[service.icon] || icons.sparkle }),
      ]),
      el('h3', { class: 'service__title', text: service.title }),
      el('p', { class: 'service__body', text: service.body }),
      el('ul', { class: 'chip-list', 'aria-label': `${service.title} deliverables` },
        service.deliverables.map((item) => el('li', { class: 'chip', text: item }))
      ),
      el('a', { class: 'service__link', href: service.work }, [
        el('span', { text: 'Related work' }),
        el('span', { html: icons.arrowRight, style: 'display:grid' }),
      ]),
    ]);
    grid.appendChild(card);
  });
}

/** Skill groups. */
export function mountSkills(root = document) {
  const grid = $('[data-skills]', root);
  if (!grid) return;

  grid.innerHTML = '';
  skillGroups.forEach((group) => {
    const card = el('div', { class: 'skill-card glass', 'data-reveal': '' }, [
      el('h3', { class: 'skill-card__title', text: group.title }),
      el('ul', { 'aria-label': group.title }, group.items.map((item) => el('li', { text: item }))),
    ]);
    grid.appendChild(card);
  });
}

/** Four-stage process timeline. */
export function mountProcess(root = document) {
  const list = $('[data-process]', root);
  if (!list) return;

  list.innerHTML = '';
  process.forEach((step) => {
    const item = el('li', { class: 'step glass', 'data-reveal': '' }, [
      el('span', { class: 'step__num', 'aria-hidden': 'true', text: step.number }),
      el('h3', { class: 'step__title', text: step.title }),
      el('p', { class: 'step__body', text: step.body }),
    ]);
    list.appendChild(item);
  });
}

/**
 * Client project blocks.
 *
 * Only artwork that was actually supplied is shown. Future Shine School and
 * Lerrey appear with their confirmed scope and an explicit note that the
 * visuals have not been published — never a stock image pretending to be theirs.
 */
export function mountClients(lightbox, root = document) {
  const wrap = $('[data-clients]', root);
  if (!wrap) return;

  wrap.innerHTML = '';

  groups.forEach((group, index) => {
    const artwork = piecesFor(group.slug);
    const isEmpty = artwork.length === 0;

    const copy = el('div', { class: 'client__copy' }, [
      el('p', { class: 'client__eyebrow' }, [
        el('b', { text: `Project ${String(index + 1).padStart(2, '0')}` }),
        document.createTextNode(group.industry),
      ]),
      el('h3', { class: 'client__name', text: group.name }),
      el('p', { class: 'client__summary', text: group.summary }),
      el('ul', { class: 'client__scope', 'aria-label': 'Scope of work' },
        group.scope.map((item) => el('li', { class: 'scope-pill', text: item }))
      ),
      el('div', { class: 'client__actions' },
        isEmpty
          ? [
              el('a', { class: 'btn btn--ghost btn--sm', href: `${import.meta.env.BASE_URL}work/${group.slug}/` }, [
                el('span', { class: 'btn__label', text: 'Read the project page' }),
                el('span', { html: icons.arrowRight, style: 'display:grid' }),
              ]),
            ]
          : [
              el('a', { class: 'btn btn--ghost btn--sm', href: `${import.meta.env.BASE_URL}work/${group.slug}/` }, [
                el('span', { class: 'btn__label', text: 'Open the project page' }),
                el('span', { html: icons.arrowRight, style: 'display:grid' }),
              ]),
              el('a', { class: 'btn btn--ghost btn--sm', href: '#work' }, [
                el('span', { class: 'btn__label', text: 'Browse the gallery' }),
              ]),
            ]
      ),
    ]);

    let art;
    if (isEmpty) {
      art = el('div', { class: 'awaiting' }, [
        el('span', { class: 'awaiting__label', text: 'Artwork not published yet' }),
        el('p', {
          class: 'awaiting__body',
          text: 'The engagement is confirmed, but designs for this client have not been supplied for publication. No stock imagery has been substituted in its place.',
        }),
      ]);
    } else {
      art = el('div', { class: 'client__art' });
      const picks = artwork.slice(0, 3);
      picks.forEach((piece, i) => {
        const asset = media[piece.slug];
        if (!asset) return;
        const frameClass = i === 0 ? 'art art--tall' : i === 1 ? 'art art--sq' : 'art art--wide';
        const button = el(
          'button',
          {
            type: 'button',
            class: frameClass,
            'aria-label': `View ${piece.title}`,
            style: 'padding:0;cursor:zoom-in',
          },
          [
            el('img', {
              src: assetUrl(piece.slug, asset.widths[1] ?? asset.widths[0]),
              srcset: srcSet(piece.slug),
              sizes: '(max-width: 900px) 45vw, 22vw',
              width: asset.w,
              height: asset.h,
              alt: piece.alt,
              loading: 'lazy',
              decoding: 'async',
            }),
          ]
        );
        button.addEventListener('click', () =>
          lightbox.open(
            artwork.map((p) => ({
              slug: p.slug,
              title: p.title,
              description: p.description,
              kind: p.kind,
              client: p.client,
              alt: p.alt,
            })),
            artwork.findIndex((p) => p.slug === piece.slug),
            button
          )
        );
        art.appendChild(button);
      });
    }

    const block = el(
      'article',
      {
        class: `client glass${index % 2 === 1 ? ' client--flip' : ''}`,
        'data-reveal': '',
      },
      [copy, art]
    );

    wrap.appendChild(block);
  });
}
