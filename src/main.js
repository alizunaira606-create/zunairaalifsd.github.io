/* ==========================================================================
   Entry point — styles, then boot sequence.
   ========================================================================== */

import '@fontsource-variable/space-grotesk/index.css';
import '@fontsource-variable/inter/index.css';
import './styles/variables.css';
import './styles/global.css';
import './styles/glass.css';
import './styles/components.css';
import './styles/sections.css';
import './styles/typography.css';
import './styles/responsive.css';

import { mountLoader } from './components/Loader.js';
import { mountNavigation } from './components/Navigation.js';
import { mountBrand } from './components/Brand.js';
import { mountPlatformField } from './components/PlatformField.js';
import { mountHero } from './components/Hero.js';
import { mountServices, mountSkills, mountProcess, mountClients } from './components/Sections.js';
import { mountGallery } from './components/Gallery.js';
import { mountVideos } from './components/Videos.js';
import { mountContact } from './components/Contact.js';
import { createLightbox } from './components/Lightbox.js';
import { initReveal, initAnchorScrolling, initParallax } from './animations/reveal.js';
import { $ } from './lib/dom.js';

const boot = () => {
  // ── Content first, so the page is complete even if WebGL never starts ──
  const lightbox = createLightbox();
  mountBrand();
  mountNavigation();
  // Decorative platform drift behind everything. Returns null on a no-op
  // environment, and nothing below depends on it.
  mountPlatformField();
  mountHero($('#home'));
  mountServices();
  mountSkills();
  mountProcess();
  mountClients(lightbox);
  mountGallery($('#work'), lightbox);
  mountVideos($('#videos'));
  mountContact($('#contact'));

  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  initAnchorScrolling();
  initReveal();
  initParallax();

  // ── 3D backplate ────────────────────────────────────────────────────────
  // three.js is a 117 kB (gzip) dependency. It is dynamically imported *after*
  // first paint, and only when the device actually has WebGL, so it never sits
  // on the critical path for LCP on a phone.
  const canvas = $('#water-stage');
  let scene = null;

  const startScene = async () => {
    if (!canvas) return;
    try {
      const { createScene } = await import('./three/SceneManager.js');
      scene = createScene(canvas);
      if (!scene) {
        canvas.remove();
        document.documentElement.dataset.webgl = 'off';
        return;
      }
      scene.attach();
      canvas.classList.add('is-ready');
      document.documentElement.dataset.webgl = scene.tier;

      // Clicking empty space raises a ripple exactly where the pointer meets
      // the water plane. Clicks on real UI are ignored so nothing interferes.
      // Pointer interaction with the water/bubble layer.
      // A touch or click on empty space bursts any bubble under the cursor and
      // raises a ripple; moving the cursor through bubbles pops them in passing.
      document.addEventListener(
        'pointerdown',
        (event) => {
          const target = event.target;
          if (!(target instanceof Element)) return;
          if (target.closest('a, button, input, select, textarea, [role="button"], .lightbox, .drawer, .cb')) return;
          const ndcX = (event.clientX / window.innerWidth) * 2 - 1;
          const ndcY = -((event.clientY / window.innerHeight) * 2 - 1);
          scene.popBubblesAt(ndcX * 3.6, ndcY * 2.3);
          const point = scene.projectToWater(event.clientX, event.clientY);
          if (point) scene.rippleAt(point.x * 0.42, point.y * 0.42, 1.15);
        },
        { passive: true }
      );
    } catch (error) {
      canvas.remove();
      document.documentElement.dataset.webgl = 'failed';
      console.warn('[portfolio] 3D scene unavailable, using the static backdrop.', error);
    }
  };

  // Wait for the browser to be idle so the scene never competes with the first
  // paint, then give it a frame to settle before the geometry is built.
  const canRender3D = () => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) return false;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return true;
    } catch {
      return false;
    }
  };

  const scheduleScene = () => {
    if (!canRender3D()) {
      canvas.remove();
      document.documentElement.dataset.webgl = 'off';
      return;
    }
    const kick = () => requestAnimationFrame(() => startScene());
    if ('requestIdleCallback' in window) window.requestIdleCallback(kick, { timeout: 2500 });
    else window.setTimeout(kick, 600);
  };

  if (canvas && !window.matchMedia('(prefers-reduced-data: reduce)').matches) {
    scheduleScene();
  } else if (canvas) {
    canvas.remove();
    document.documentElement.dataset.webgl = 'off';
  }

  // ── Loading curtain ─────────────────────────────────────────────────────
  mountLoader({
    onComplete: () => {
      document.documentElement.classList.add('is-ready');
      // Renderers injected [data-reveal] nodes after the first pass; observe
      // anything still hidden (the helper is idempotent).
      initReveal();
    },
  });

  // ── Chatbot ─────────────────────────────────────────────────────────────
  // Loaded after first paint, exactly like the 3D scene: the assistant is a
  // secondary surface, so its bundle (and its ~1 000-entry knowledge base) must
  // never delay content. If it fails to load, the site is completely unaffected.
  const mountAssistant = async () => {
    const host = $('#site-chatbot');
    if (!host) return;
    try {
      const { mountChatbot } = await import('./chatbot/ui.js');
      window.__chatbot = mountChatbot(host);
    } catch (error) {
      // Leave the plain WhatsApp link in the footer as the fallback route.
      host.remove();
      console.warn('[portfolio] assistant unavailable, the contact links still work.', error);
    }
  };

  const scheduleAssistant = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => mountAssistant(), { timeout: 3000 });
    } else {
      window.setTimeout(() => mountAssistant(), 800);
    }
  };

  scheduleAssistant();

  // Expose a minimal handle for debugging without polluting the global scope
  // with anything that could collide.
  window.__portfolio = {
    get tier() {
      return scene?.tier ?? 'off';
    },
    get bubblePops() {
      return scene?.bubblePops ?? 0;
    },
    get debug() {
      return scene?.debugState() ?? null;
    },
    dispose: () => scene?.dispose(),
  };
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
