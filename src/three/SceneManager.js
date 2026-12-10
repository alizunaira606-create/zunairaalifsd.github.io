import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  FogExp2,
  Color,
  Clock,
  Vector2,
  Raycaster,
  Group,
} from 'three';
import { createWater } from './water.js';
import { createGlassBubbles } from './glassOrbs.js';
import { createParticles } from './particles.js';
import { createBeams } from './beams.js';
import { createBubbles } from './bubbles.js';
import { detectTier, tierSettings, prefersReducedMotion } from './quality.js';
import { palette } from './palette.js';

/**
 * Owns the WebGL lifecycle: renderer, camera, scene graph, the frame loop and
 * teardown. Returns `null` when WebGL is unavailable so callers can fall back to
 * the CSS backdrop without any special-casing.
 *
 * Performance rules baked in here:
 *  - the loop pauses when the tab is hidden or the canvas is off-screen
 *  - frames are throttled to a per-tier ceiling
 *  - DPR is capped per tier and re-evaluated on resize
 *  - every GL resource is disposed in `dispose()`
 */
export function createScene(canvas) {
  const tier = detectTier();
  if (tier === 'off') return null;

  const settings = tierSettings[tier];

  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: tier === 'high',
      powerPreference: tier === 'low' ? 'low-power' : 'high-performance',
      premultipliedAlpha: false,
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.dpr));
  renderer.outputColorSpace = 'srgb';

  const scene = new Scene();
  scene.fog = new FogExp2(new Color('#031019').getHex(), 0.075);

  const camera = new PerspectiveCamera(48, 1, 0.1, 100);
  camera.position.set(0, 0.35, 5.1);

  const water = createWater({
    segments: settings.waterSegments,
    caustics: settings.caustics,
  });

  const glass = createGlassBubbles({ detail: settings.glassDetail });
  // The cluster sits right of centre, behind the portrait stage, so it reads as
  // depth behind the artwork rather than a subject competing with it.
  glass.group.position.set(0.55, 0.1, -0.9);

  const particles = createParticles({ count: settings.particles });
  const beams = createBeams({ count: settings.beams });

  // Touchable bubbles. The count scales with the tier so a low-power phone
  // still gets the interaction without paying for a full field.
  const bubbleCount = tier === 'high' ? 22 : tier === 'medium' ? 15 : 9;
  const bubbles = createBubbles({ count: tier === 'off' ? 0 : bubbleCount });
  bubbles.setPopCallback((x, y, r) => water.ripple(x, y * 1.15, 0.55 + r * 1.4));
  bubbles.setViewport(window.innerHeight, camera.fov);

  const rig = new Group();
  rig.add(glass.group);
  rig.add(particles.points);
  rig.add(beams.group);
  rig.add(bubbles.group);

  scene.add(water.mesh);
  scene.add(rig);

  // Diagnostic switch for the visual test harness: ?hide=glass,particles,beams,bubbles
  const hide = new URLSearchParams(location.search).get('hide');
  if (hide) {
    const map = { glass: glass.group, particles: particles.points, beams: beams.group, bubbles: bubbles.group };
    hide.split(',').forEach((k) => { if (map[k]) map[k].visible = false; });
  }

  const clock = new Clock();
  const raycaster = new Raycaster();
  const pointer = new Vector2(0, 0);
  const pointerTarget = new Vector2(0, 0);
  // Bubbles only react once the pointer has actually entered the page, so a
  // freshly loaded page is not silently popping bubbles at the origin.
  let pointerSeen = false;

  let frameId = 0;
  let running = false;
  let elapsed = 0;
  let lastFrame = 0;
  const minFrameGap = 1000 / settings.maxFps;
  let onVisibility = null;
  let observer = null;
  let inView = true;

  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.dpr));
    renderer.setSize(width, height, false);
    bubbles.setViewport(height, camera.fov);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Responsive sculpture placement.
    if (camera.aspect < 0.95) {
      // Portrait phones: the headline and body copy fill the viewport, so there
      // is nowhere to place a foreground object without it crossing text.
      // Drop the sculpture and keep the water surface + particles, which sit
      // behind the content by design.
      glass.group.visible = false;
      camera.position.set(0, 0.2, 5.8);
    } else {
      glass.group.visible = true;
      glass.group.position.set(0.55, 0.1, -0.9);
      camera.position.set(0, 0.35, 5.1);
    }
  };

  // Scroll parallax: the whole rig drifts a little as the page moves.
  let fadedOut = false;

  const onScroll = () => {
    const y = window.scrollY || 0;
    const norm = Math.min(y / (window.innerHeight * 1.6), 1);
    rig.position.y = norm * 1.15;
    rig.position.z = -norm * 1.8;
    camera.rotation.z = norm * 0.035;

    // Past the hero the 3D layer would sit behind long-form copy and compete
    // with it, so it dissolves to nothing and stops drawing entirely.
    const fade = Math.max(0, 1 - y / (window.innerHeight * 0.62));
    canvas.style.opacity = String(fade);
    canvas.style.visibility = fade <= 0.01 ? 'hidden' : 'visible';

    const shouldPause = fade <= 0.01;
    if (shouldPause && !fadedOut) {
      fadedOut = true;
      stop();
    } else if (!shouldPause && fadedOut) {
      fadedOut = false;
      if (!document.hidden) start();
    }
  };

  const onPointerMove = (event) => {
    pointerSeen = true;
    pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };

  const onPointerLeave = () => {
    pointerSeen = false;
  };

  const tick = (now = 0) => {
    frameId = requestAnimationFrame(tick);
    if (!running) return;
    if (now - lastFrame < minFrameGap) return;
    lastFrame = now;

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    pointer.lerp(pointerTarget, prefersReducedMotion() ? 0 : 0.045);

    water.update(elapsed);
    water.setPointer(pointer.x * 0.5, pointer.y * 0.5);
    glass.update(elapsed);
    glass.setPointer(pointer.x, pointer.y);
    particles.update(elapsed);
    particles.setPointer(pointer.x * 0.3, pointer.y * 0.25);
    beams.update(elapsed);

    // Bubbles follow the pointer so touching one bursts it.
    bubbles.setPointer(pointer.x, pointer.y, pointerSeen);
    bubbles.update(elapsed, dt);

    // Subtle camera dolly toward the pointer.
    camera.position.x += (pointer.x * 0.32 - camera.position.x) * 0.02;
    camera.position.y += (0.35 + pointer.y * 0.22 - camera.position.y) * 0.02;
    camera.lookAt(pointer.x * 0.35, pointer.y * 0.25, -2.4);

    renderer.render(scene, camera);
  };

  const start = () => {
    if (running) return;
    running = true;
    clock.getDelta(); // discard the paused gap so time doesn't jump
    if (!frameId) frameId = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
  };

  const attach = () => {
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Pause when the tab is hidden.
    onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Pause when the canvas is scrolled away (it is fixed, so this tracks the
    // hero region rather than the canvas itself).
    if ('IntersectionObserver' in window) {
      const sentinel = document.createElement('div');
      sentinel.setAttribute('aria-hidden', 'true');
      sentinel.style.cssText =
        'position:absolute;top:0;left:0;width:1px;height:120vh;pointer-events:none;visibility:hidden;';
      document.body.appendChild(sentinel);
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView && !document.hidden) start();
          else stop();
        },
        { threshold: 0 }
      );
      observer.observe(sentinel);
      onScroll();
      frameId = requestAnimationFrame(tick);
    } else {
      start();
      frameId = requestAnimationFrame(tick);
    }
  };

  return {
    tier,
    settings,
    attach,
    start,
    stop,
    onScroll,
    /** Raise a ripple at a world-space point on the water plane. */
    rippleAt(x, y, strength = 1) {
      water.ripple(x, y, strength);
    },
    /** Burst every bubble near a world point; returns how many popped. */
    popBubblesAt(x, y) {
      const popped = bubbles.popAt(x, y);
      return popped ? 1 : 0;
    },
    get bubblePops() {
      return bubbles.pops;
    },
    /** Debug/AQA handle: introspection without touching internals at runtime. */
    debugState() {
      return { pointerSeen, px: pointer.x, py: pointer.y, pops: bubbles.pops, bubbles: bubbles.debug() };
    },
    /** Convert a viewport coordinate to the water plane's local coordinates. */
    projectToWater(clientX, clientY) {
      const ndc = new Vector2(
        (clientX / window.innerWidth) * 2 - 1,
        -((clientY / window.innerHeight) * 2 - 1)
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(water.mesh, false)[0];
      return hit ? hit.point : null;
    },
    get isRunning() {
      return running;
    },
    dispose() {
      stop();
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      if (onVisibility) document.removeEventListener('visibilitychange', onVisibility);
      if (observer) observer.disconnect();
      water.dispose();
      glass.dispose();
      particles.dispose();
      beams.dispose();
      bubbles.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}

export { palette };
