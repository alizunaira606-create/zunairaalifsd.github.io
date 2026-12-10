import {
  AdditiveBlending,
  BufferGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  Group,
  LinearFilter,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';

/**
 * Bubbles you can touch.
 *
 * A bubble is a small body of air in the water volume: it rises, sways, carries
 * a bright specular highlight, and pops on pointer contact — releasing a ring
 * of coloured droplets, a short-lived shell of light, and a ripple on the water
 * surface (the scene subscribes to that through `setPopCallback`).
 *
 * Rendering: every visible particle — bubble bodies, highlights, droplets and
 * shells — lives in ONE interleaved buffer drawn by one shader material. That
 * keeps the whole system at a single draw call and lets each particle carry its
 * own size and opacity, which a stock `PointsMaterial` cannot do.
 *
 * Everything is pre-allocated. Nothing allocates inside the frame loop.
 */

const MAX_BUBBLES = 26;
const DROPS_PER_BURST = 16;
const SEGMENTS = 4; // bodies + highlights + shells + (droplets)

const TINTS = [
  new Color('#52E5D0'),
  new Color('#48C9E8'),
  new Color('#548BFF'),
  new Color('#9675FF'),
  new Color('#7FE3F0'),
  new Color('#B27CFF'),
];

const rand = (min, max) => min + Math.random() * (max - min);

/** One procedurally drawn sprite: soft glassy orb with a luminous rim. */
function makeOrbTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);

  // Watery interior, then a bright rim, then nothing. Values are tuned so the
  // sprite reads as a hollow bubble rather than a glowing ball.
  g.addColorStop(0.0, 'rgba(255,255,255,0.10)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.82, 'rgba(255,255,255,0.42)');
  g.addColorStop(0.93, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.985, 'rgba(255,255,255,0.35)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.fill();

  // Small specular flare, upper-left, so each bubble catches the key light.
  const s = ctx.createRadialGradient(r * 0.66, r * 0.6, 0, r * 0.66, r * 0.6, r * 0.3);
  s.addColorStop(0, 'rgba(255,255,255,0.95)');
  s.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, size, size);

  const tex = new CanvasTexture(canvas);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** A thin shockwave ring, used for the shell a popped bubble leaves behind. */
function makeRingTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, r * 0.55, r, r, r);
  g.addColorStop(0.0, 'rgba(255,255,255,0)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.06)');
  g.addColorStop(0.86, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.94, 'rgba(255,255,255,0.55)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(r, r, r, 0, Math.PI * 2);
  ctx.fill();
  const tex = new CanvasTexture(canvas);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createBubbles({ count = 14 } = {}) {
  const n = Math.max(1, Math.min(count, MAX_BUBBLES));
  const drops = n * DROPS_PER_BURST;
  const total = n * 3 + drops;

  const bodies = [];
  for (let i = 0; i < n; i += 1) {
    bodies.push({
      alive: true,
      x: rand(-3.1, 3.1),
      y: rand(-1.95, 1.95),
      z: rand(-2.4, 0.8),
      r: rand(0.045, 0.15),
      vy: rand(0.07, 0.17),
      sway: rand(0.5, 1.5),
      phase: rand(0, Math.PI * 2),
      tint: TINTS[i % TINTS.length],
      alpha: 0,
      born: 0,
      popAt: -1,
    });
  }

  const droplets = [];
  for (let i = 0; i < drops; i += 1) {
    droplets.push({ live: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, life: 0, max: 1, c: TINTS[0] });
  }

  const shells = bodies.map(() => ({ live: false, life: 0, max: 1, x: 0, y: 0, z: 0, r: 0.2, c: TINTS[0] }));

  /* ── Buffers ───────────────────────────────────────────────────────────── */
  const position = new Float32Array(total * 3);
  const color = new Float32Array(total * 3);
  const size = new Float32Array(total);
  const alpha = new Float32Array(total);
  // 0 = soft orb sprite, 1 = shockwave ring. Lets one draw call cover both.
  const ringness = new Float32Array(total);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aColor', new BufferAttribute(color, 3));
  geometry.setAttribute('aSize', new BufferAttribute(size, 1));
  geometry.setAttribute('aAlpha', new BufferAttribute(alpha, 1));
  geometry.setAttribute('aRing', new BufferAttribute(ringness, 1));

  const material = new ShaderMaterial({
    uniforms: {
      uMap: { value: makeOrbTexture() },
      uRingMap: { value: makeRingTexture() },
      uScale: { value: 600 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aRing;
      uniform float uScale;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vRing;
      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vRing = aRing;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / max(-mv.z, 0.001);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform sampler2D uRingMap;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vRing;
      void main() {
        vec4 orb = texture2D(uMap, gl_PointCoord);
        vec4 ring = texture2D(uRingMap, gl_PointCoord);
        float mask = mix(orb.a, ring.a, vRing);
        float lum = mix(orb.r, ring.r, vRing);
        float a = mask * vAlpha;
        // Additive blending: colour carries the energy, so the orb reads as light
        // in water and the ring reads as a shockwave rather than a grey circle.
        if (a < 0.003) discard;
        gl_FragColor = vec4(vColor * lum * a * 1.9, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: AdditiveBlending,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;

  const group = new Group();
  group.add(points);

  /* ── Indices ───────────────────────────────────────────────────────────── */
  const BODY = 0;
  const HILIGHT = n;
  const SHELL = n * 2;
  const DROP = n * 3;

  /* ── Interaction state ─────────────────────────────────────────────────── */
  const pointer = new Vector3(0, 0, 0);
  let pointerActive = false;
  let cooldown = 0;
  let pops = 0;
  let onPop = null;

  const setPopCallback = (fn) => {
    onPop = fn;
  };

  const burst = (bubble, index) => {
    bubble.alive = false;
    bubble.popAt = 0;
    bubble.alpha = 0;

    for (let d = 0; d < DROPS_PER_BURST; d += 1) {
      const drop = droplets[index * DROPS_PER_BURST + d];
      const angle = (d / DROPS_PER_BURST) * Math.PI * 2 + rand(-0.18, 0.18);
      const speed = rand(0.55, 1.5) * (bubble.r / 0.2);
      drop.live = true;
      drop.x = bubble.x;
      drop.y = bubble.y;
      drop.z = bubble.z + rand(-0.03, 0.03);
      drop.vx = Math.cos(angle) * speed;
      drop.vy = Math.sin(angle) * speed * 0.84 + 0.14;
      drop.life = 0;
      drop.max = rand(0.45, 0.95);
      // Two tints blended per droplet gives the dispersion read.
      drop.c = bubble.tint.clone().lerp(TINTS[(index + d) % TINTS.length], rand(0.2, 0.55));
    }

    const shell = shells[index];
    shell.live = true;
    shell.life = 0;
    shell.max = 0.7 + bubble.r * 2.2;
    shell.x = bubble.x;
    shell.y = bubble.y;
    shell.z = bubble.z;
    shell.r = bubble.r;
    shell.c = bubble.tint;

    pops += 1;
    onPop?.(bubble.x, bubble.y, bubble.r);
  };

  const respawn = (bubble) => {
    bubble.alive = true;
    bubble.popAt = -1;
    bubble.x = rand(-3.2, 3.2);
    bubble.y = rand(-2.2, -1.7);
    bubble.z = rand(-2.4, 0.8);
    bubble.r = rand(0.045, 0.15);
    bubble.vy = rand(0.07, 0.17);
    bubble.alpha = 0;
    bubble.tint = TINTS[Math.floor(rand(0, TINTS.length)) % TINTS.length];
  };

  /* ── Frame ─────────────────────────────────────────────────────────────── */
  const tmp = new Color();
  const WHITE = new Color('#ffffff');

  const write = (index, x, y, z, c, s, a, ring = 0) => {
    const o = index * 3;
    position[o] = x;
    position[o + 1] = y;
    position[o + 2] = z;
    color[o] = c.r;
    color[o + 1] = c.g;
    color[o + 2] = c.b;
    size[index] = s;
    alpha[index] = a;
    ringness[index] = ring;
  };

  const update = (elapsed, dt = 1 / 60) => {
    cooldown = Math.max(0, cooldown - dt);

    for (let i = 0; i < n; i += 1) {
      const b = bodies[i];

      if (b.alive) {
        b.born += dt;
        b.alpha = Math.min(b.alpha + dt * 1.8, 1) * (1 - Math.exp(-b.born * 2.4));
        b.y += b.vy * dt;
        b.x += Math.sin(elapsed * b.sway + b.phase) * 0.0015 * dt * 60;

        if (pointerActive && cooldown <= 0) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          // A slightly generous contact radius: it should feel magnetic, not
          // fussy, but still require deliberate aim.
          if (dx * dx + dy * dy < (b.r + 0.26) * (b.r + 0.26)) {
            burst(b, i);
            cooldown = 0.055;
          }
        }

        if (b.y > 2.35) respawn(b);
      } else {
        b.popAt += dt;
        if (b.popAt > 2.2 + (i % 5) * 0.45) respawn(b);
      }

      if (b.alive) {
        // body — a translucent glass orb
        write(BODY + i, b.x, b.y, b.z, b.tint, b.r * 3.4, b.alpha * 1.0);
        // specular highlight riding the upper-left rim
        tmp.copy(b.tint).lerp(WHITE, 0.72);
        write(HILIGHT + i, b.x - b.r * 0.5, b.y + b.r * 0.5, b.z + 0.02, tmp, b.r * 0.9, b.alpha * 0.9);
      } else {
        write(BODY + i, 0, 0, -99, b.tint, 0, 0);
        write(HILIGHT + i, 0, 0, -99, b.tint, 0, 0);
      }

      // shell — the bubble's last light, expanding out
      const shell = shells[i];
      if (shell.live) {
        shell.life += dt;
        const t = shell.life / shell.max;
        if (t >= 1) {
          shell.live = false;
          write(SHELL + i, 0, 0, -99, shell.c, 0, 0);
        } else {
          const grow = 1 + t * 3.4;
          write(
            SHELL + i,
            shell.x,
            shell.y,
            shell.z,
            shell.c,
            shell.r * 4.6 * grow,
            Math.pow(1 - t, 1.5) * 0.85,
            1
          );
        }
      } else {
        write(SHELL + i, 0, 0, -99, shell.c, 0, 0);
      }
    }

    for (let i = 0; i < droplets.length; i += 1) {
      const d = droplets[i];
      const idx = DROP + i;
      if (!d.live) {
        size[idx] = 0;
        alpha[idx] = 0;
        continue;
      }
      d.life += dt;
      if (d.life >= d.max) {
        d.live = false;
        size[idx] = 0;
        alpha[idx] = 0;
        continue;
      }
      d.vy -= 0.42 * dt; // gentle gravity: droplets arc, they do not rocket
      d.vx *= 0.986;
      d.vy *= 0.99;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const fade = Math.pow(1 - d.life / d.max, 1.4);
      write(idx, d.x, d.y, d.z, d.c, 0.085, fade * 1.0);
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aColor.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aAlpha.needsUpdate = true;
    geometry.attributes.aRing.needsUpdate = true;
  };

  return {
    group,
    update,

    /** Called once per resize/viewport change: keeps point sizes perspective-true. */
    setViewport(heightPx, fovDeg) {
      const fov = (fovDeg * Math.PI) / 180;
      material.uniforms.uScale.value = heightPx / (2 * Math.tan(fov / 2));
    },

    /** Feed it normalised device coordinates; `active:false` disengages. */
    setPointer(ndcX, ndcY, active = true) {
      pointerActive = active;
      if (!active) {
        pointer.set(0, 0, 0);
        return;
      }
      // Map NDC onto the bubble field. This is a deliberate approximation of the
      // camera projection — much cheaper than raycasting a plane each frame and
      // visually indistinguishable at this depth.
      pointer.set(ndcX * 3.6, ndcY * 2.3, 0);
    },

    /** Pop the nearest bubble to a world point. */
    popAt(x, y) {
      let best = -1;
      let bestD = 0.6 * 0.6;
      for (let i = 0; i < n; i += 1) {
        const b = bodies[i];
        if (!b.alive) continue;
        const dx = b.x - x;
        const dy = b.y - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best >= 0) burst(bodies[best], best);
      return best >= 0;
    },

    setPopCallback,

    /** Read-only snapshot used by the automated visual tests. */
    debug() {
      return {
        pointerActive,
        pointer: [pointer.x, pointer.y],
        cooldown,
        pops,
        bodies: bodies.map((b) => ({ alive: b.alive, x: +b.x.toFixed(2), y: +b.y.toFixed(2), r: +b.r.toFixed(2), a: +b.alpha.toFixed(2) })),
      };
    },

    get pops() {
      return pops;
    },

    dispose() {
      geometry.dispose();
      material.uniforms.uMap.value?.dispose();
      material.uniforms.uRingMap.value?.dispose();
      material.dispose();
    },
  };
}
