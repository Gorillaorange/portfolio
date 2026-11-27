import { EFFECT_LIMITS, clamp, effectBudget, hoverPose, createMote, stepMote, createBurst, advanceSparks, appendBounded } from './effects-model.js';

const SURFACE = '.project-card, .anime-card, .lab-panel, .hero-art';
const MAGNET = '.hero-buttons .button, .social-links button';
const FORM = 'input, textarea, select, label, [contenteditable], .motion-toggle, dialog';

/** Progressive enhancement only: removing this module never hides or disables content. */
export function initEffects() {
  const root = document.documentElement;
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const scene = document.createElement('div');
  scene.className = 'ambient-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = '<div class="ambient-nebula"></div><canvas class="ambient-particles"></canvas>';
  const overlay = document.createElement('canvas');
  overlay.className = 'interaction-particles';
  overlay.setAttribute('aria-hidden', 'true');
  const cursor = document.createElement('div');
  cursor.className = 'magic-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<i></i><b></b>';
  document.body.prepend(scene);
  document.body.append(overlay, cursor);

  const canvas = scene.querySelector('canvas');
  const background = canvas.getContext('2d');
  const foreground = overlay.getContext('2d');
  if (!background || !foreground) {
    scene.remove(); overlay.remove(); cursor.remove();
    return { destroy() {} };
  }

  let width = 0, height = 0, budget, raf = 0, lastFrame = 0, elapsed = 0;
  let enabled = false, running = false, destroyed = false, layoutDirty = true;
  let motes = [], sparks = [], rings = [], activeSurface = null, activeMagnet = null;
  let surfaceRect, magnetRect, pointerDirty = false, lastTrail = 0, lastClick = -Infinity;
  let hoverFreshUntil = 0, slowFrames = 0, frameSamples = 0;
  const pointer = { x: -1000, y: -1000, active: false };
  const follower = { x: 0, y: 0, ready: false };
  let trailPosition = { x: 0, y: 0 };
  const sprites = [makeGlow('255,112,72'), makeGlow('240,209,147')];

  function makeGlow(color) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 40;
    const context = sprite.getContext('2d');
    if (!context) return sprite;
    const glow = context.createRadialGradient(20, 20, 0, 20, 20, 20);
    glow.addColorStop(0, `rgba(${color},1)`);
    glow.addColorStop(0.16, `rgba(${color},0.7)`);
    glow.addColorStop(0.4, `rgba(${color},0.14)`);
    glow.addColorStop(1, `rgba(${color},0)`);
    context.fillStyle = glow;
    context.fillRect(0, 0, 40, 40);
    return sprite;
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    budget = effectBudget(width, height, !finePointer.matches);
    const dpr = Math.min(window.devicePixelRatio || 1, budget.dpr);
    for (const layer of [canvas, overlay]) {
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
    }
    background.setTransform(dpr, 0, 0, dpr, 0, 0);
    foreground.setTransform(dpr, 0, 0, dpr, 0, 0);
    motes = Array.from({ length: budget.particles }, () => createMote(width, height));
    scene.dataset.budget = String(budget.particles);
    scene.dataset.pointer = finePointer.matches ? 'fine' : 'coarse';
    slowFrames = frameSamples = 0;
    layoutDirty = false;
    resetHover();
  }

  function star(context, x, y, radius, alpha, gold) {
    context.globalAlpha = alpha;
    context.strokeStyle = gold ? '#f4d49a' : '#ff8664';
    context.lineWidth = 0.7;
    context.beginPath();
    context.moveTo(x - radius, y); context.lineTo(x + radius, y);
    context.moveTo(x, y - radius); context.lineTo(x, y + radius);
    context.stroke();
  }

  function drawMotes(dt) {
    background.clearRect(0, 0, width, height);
    for (const mote of motes) {
      stepMote(mote, dt, elapsed, width, height, pointer);
      const alpha = mote.alpha * (0.68 + 0.32 * Math.sin(elapsed * 0.7 + mote.phase));
      const size = mote.radius * 10;
      background.globalAlpha = alpha;
      background.drawImage(sprites[Number(mote.gold)], mote.x - size / 2, mote.y - size / 2, size, size);
      if (mote.star) star(background, mote.x, mote.y, mote.radius * 2.8, alpha * 0.6, mote.gold);
    }
    background.globalAlpha = 1;
  }

  function drawSparks(dt) {
    foreground.clearRect(0, 0, width, height);
    advanceSparks(sparks, dt);
    for (const spark of sparks) {
      const alpha = Math.pow(1 - spark.age / spark.life, 1.3);
      const size = spark.radius * 12;
      foreground.globalAlpha = alpha * 0.8;
      foreground.drawImage(sprites[Number(spark.gold)], spark.x - size / 2, spark.y - size / 2, size, size);
      if (spark.star) star(foreground, spark.x, spark.y, spark.radius * 3, alpha, spark.gold);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i];
      ring.age += dt;
      if (ring.age >= ring.life) { rings.splice(i, 1); continue; }
      const progress = ring.age / ring.life;
      const radius = 8 + (1 - Math.pow(1 - progress, 3)) * ring.radius;
      foreground.globalAlpha = Math.pow(1 - progress, 2) * 0.65;
      foreground.strokeStyle = '#efb17a';
      foreground.lineWidth = 0.8;
      foreground.beginPath(); foreground.arc(ring.x, ring.y, radius, 0, Math.PI * 2); foreground.stroke();
      foreground.setLineDash([2, 7]);
      foreground.beginPath(); foreground.arc(ring.x, ring.y, radius * 0.76, progress, Math.PI * 2 + progress); foreground.stroke();
      foreground.setLineDash([]);
      for (let n = 0; n < 4; n++) {
        const angle = n * Math.PI / 2 + progress * 0.4;
        star(foreground, ring.x + Math.cos(angle) * radius, ring.y + Math.sin(angle) * radius, 3, (1 - progress) * 0.7, true);
      }
    }
    foreground.globalAlpha = 1;
  }

  function resetSurface() {
    if (activeSurface) {
      activeSurface.removeAttribute('data-magic-hover');
      for (const property of ['--hover-x', '--hover-y', '--tilt-x', '--tilt-y', '--parallax-x', '--parallax-y']) activeSurface.style.removeProperty(property);
    }
    activeSurface = null; surfaceRect = null;
  }

  function resetMagnet() {
    if (activeMagnet) {
      activeMagnet.removeAttribute('data-magnet-active');
      activeMagnet.style.removeProperty('--magnet-x');
      activeMagnet.style.removeProperty('--magnet-y');
    }
    activeMagnet = null; magnetRect = null;
  }

  function resetHover() {
    resetSurface(); resetMagnet();
    pointer.active = false; follower.ready = false; pointerDirty = false;
    cursor.removeAttribute('data-visible');
    cursor.removeAttribute('data-interactive');
  }

  function updatePointer(timestamp, dt) {
    if (!pointer.active || !finePointer.matches) return;
    if (pointerDirty) {
      if (activeSurface?.isConnected && surfaceRect) {
        const pose = hoverPose(pointer.x, pointer.y, surfaceRect);
        activeSurface.style.setProperty('--hover-x', `${pose.x}%`);
        activeSurface.style.setProperty('--hover-y', `${pose.y}%`);
        activeSurface.style.setProperty('--tilt-x', `${pose.rx}deg`);
        activeSurface.style.setProperty('--tilt-y', `${pose.ry}deg`);
        activeSurface.style.setProperty('--parallax-x', `${pose.mx * 1.7}px`);
        activeSurface.style.setProperty('--parallax-y', `${pose.my * 1.7}px`);
        activeSurface.setAttribute('data-magic-hover', '');
      } else if (activeSurface) resetSurface();
      if (activeMagnet?.isConnected && magnetRect) {
        const pose = hoverPose(pointer.x, pointer.y, magnetRect);
        activeMagnet.style.setProperty('--magnet-x', `${pose.mx}px`);
        activeMagnet.style.setProperty('--magnet-y', `${pose.my}px`);
        activeMagnet.setAttribute('data-magnet-active', '');
      } else if (activeMagnet) resetMagnet();
      pointerDirty = false;
      if (!budget.mobile && timestamp - lastTrail > 32 && Math.hypot(pointer.x - trailPosition.x, pointer.y - trailPosition.y) > 10) {
        const trailing = createBurst(pointer.x, pointer.y, 1, 0.2)[0];
        trailing.life = 0.34; trailing.radius = 0.65; trailing.star = false;
        appendBounded(sparks, [trailing], EFFECT_LIMITS.sparks);
        lastTrail = timestamp;
        trailPosition = { x: pointer.x, y: pointer.y };
      }
    }
    if (!follower.ready) { follower.x = pointer.x; follower.y = pointer.y; follower.ready = true; }
    const ease = 1 - Math.exp(-18 * dt);
    follower.x += (pointer.x - follower.x) * ease;
    follower.y += (pointer.y - follower.y) * ease;
    cursor.style.transform = `translate3d(${follower.x.toFixed(2)}px,${follower.y.toFixed(2)}px,0)`;
    cursor.toggleAttribute('data-visible', timestamp < hoverFreshUntil + 1600);
  }

  function frame(timestamp) {
    raf = 0;
    if (!running || destroyed) return;
    if (layoutDirty) resize();
    const frameRate = pointer.active && timestamp < hoverFreshUntil && !budget.mobile ? 60 : budget.fps;
    const interval = 1000 / frameRate;
    const delta = lastFrame ? timestamp - lastFrame : interval;
    if (delta < interval - 1) { raf = requestAnimationFrame(frame); return; }
    lastFrame = timestamp;
    const dt = Math.min(delta / 1000, 0.05);
    elapsed += dt;
    updatePointer(timestamp, dt);
    drawMotes(dt);
    drawSparks(dt);
    // Sustained missed frames lower decorative density, without changing the UI.
    if (++frameSamples <= 100 && delta > 80) slowFrames++;
    if (frameSamples === 100 && slowFrames > 18) {
      motes = motes.slice(0, Math.max(10, Math.round(motes.length * 0.6)));
      scene.dataset.budget = String(motes.length);
      scene.dataset.quality = 'economy';
    }
    raf = requestAnimationFrame(frame);
  }

  function clearTransient() {
    sparks.length = 0; rings.length = 0;
    foreground.clearRect(0, 0, width, height);
    resetHover();
  }

  function syncPolicy() {
    if (destroyed) return;
    enabled = !reduced.matches && !root.classList.contains('reduce-motion');
    const shouldRun = enabled && !document.hidden && !document.querySelector('dialog[open]');
    root.classList.toggle('effects-enabled', enabled);
    scene.hidden = !enabled;
    overlay.hidden = !enabled;
    scene.dataset.state = !enabled ? 'reduced' : shouldRun ? 'running' : 'paused';
    root.classList.toggle('effects-paused', !shouldRun);
    if (!enabled) revealEverything();
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) { lastFrame = 0; raf = requestAnimationFrame(frame); }
    else {
      cancelAnimationFrame(raf); raf = 0;
      clearTransient();
      if (!enabled) background.clearRect(0, 0, width, height);
    }
  }

  function onPointerMove(event) {
    if (!running || event.pointerType !== 'mouse' || !finePointer.matches) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(FORM)) { resetHover(); return; }
    pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
    pointerDirty = true; hoverFreshUntil = performance.now() + 150;
    cursor.toggleAttribute('data-interactive', Boolean(target.closest('a, button')));
    const surface = target.closest(SURFACE);
    if (surface !== activeSurface) {
      resetSurface(); activeSurface = surface;
      if (surface) surfaceRect = surface.getBoundingClientRect();
    }
    const magnet = target.closest(MAGNET);
    if (magnet !== activeMagnet) {
      resetMagnet(); activeMagnet = magnet;
      if (magnet && !magnet.matches(':disabled')) magnetRect = magnet.getBoundingClientRect();
    }
  }

  function onClick(event) {
    if (!running || event.button > 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(FORM) || target.closest(':disabled') || window.getSelection()?.toString()) return;
    const control = target.closest('button, a');
    let x = event.clientX, y = event.clientY;
    if (event.detail === 0) {
      if (!control) return;
      const rect = control.getBoundingClientRect();
      x = rect.left + rect.width / 2; y = rect.top + rect.height / 2;
    }
    const now = performance.now();
    if (now - lastClick < 100) return;
    lastClick = now;
    const spell = control?.id === 'cast-spell';
    const count = spell ? (budget.mobile ? 22 : 40) : (budget.mobile ? 8 : 16);
    appendBounded(sparks, createBurst(x, y, count, spell ? 1.7 : 1), EFFECT_LIMITS.sparks);
    appendBounded(rings, [{ x, y, age: 0, life: spell ? 1 : 0.7, radius: spell ? 110 : 45 }], EFFECT_LIMITS.rings);
    // The flash is a local ring, never a full-screen white flash.
  }

  const revealNodes = [...document.querySelectorAll('.section-heading, .project-grid, .lab-panel, .anime-toolbar, .anime-grid, .about-section')];
  let revealObserver;
  function revealEverything() {
    revealNodes.forEach(node => node.setAttribute('data-revealed', ''));
    revealObserver?.disconnect();
  }
  function setupReveals() {
    if (!('IntersectionObserver' in window)) return;
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.setAttribute('data-revealed', '');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.06, rootMargin: '0px 0px -16px 0px' });
    revealNodes.forEach(node => {
      node.setAttribute('data-reveal', '');
      revealObserver.observe(node);
    });
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true, signal });
  // Capture checks the enabled state before the spell's click handler enters cooldown.
  document.addEventListener('click', onClick, { capture: true, passive: true, signal });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) resetHover(); }, { passive: true, signal });
  window.addEventListener('blur', resetHover, { signal });
  window.addEventListener('scroll', resetHover, { passive: true, signal });
  window.addEventListener('resize', () => { layoutDirty = true; }, { passive: true, signal });
  document.addEventListener('visibilitychange', syncPolicy, { signal });
  document.addEventListener('focusin', event => {
    event.target.closest?.('[data-reveal]')?.setAttribute('data-revealed', '');
  }, { signal });
  reduced.addEventListener('change', syncPolicy, { signal });
  finePointer.addEventListener('change', () => { layoutDirty = true; resetHover(); }, { signal });
  const policyObserver = new MutationObserver(syncPolicy);
  policyObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
  const dialogObserver = new MutationObserver(syncPolicy);
  document.querySelectorAll('dialog').forEach(dialog => dialogObserver.observe(dialog, { attributes: true, attributeFilter: ['open'] }));

  resize(); setupReveals(); syncPolicy();
  return {
    destroy() {
      destroyed = true; running = false;
      cancelAnimationFrame(raf); controller.abort();
      policyObserver.disconnect(); dialogObserver.disconnect(); revealObserver?.disconnect();
      clearTransient(); scene.remove(); overlay.remove(); cursor.remove();
      root.classList.remove('effects-enabled', 'effects-paused');
      revealNodes.forEach(node => { node.removeAttribute('data-reveal'); node.removeAttribute('data-revealed'); });
    },
  };
}
