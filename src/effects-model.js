/** Bounded, time-based particle math; independent of the DOM for deterministic tests. */
export const EFFECT_LIMITS = Object.freeze({ desktopParticles: 56, mobileParticles: 20, sparks: 110, rings: 5, dpr: 1.5 });
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function effectBudget(width, height, coarse = false) {
  const mobile = coarse || width <= 640;
  const maximum = mobile ? EFFECT_LIMITS.mobileParticles : EFFECT_LIMITS.desktopParticles;
  return { mobile, particles: clamp(Math.round(width * height / 21000), mobile ? 12 : 22, maximum), fps: 30, dpr: mobile ? 1 : EFFECT_LIMITS.dpr };
}

export function hoverPose(x, y, rect) {
  const u = clamp((x - rect.left) / Math.max(1, rect.width), 0, 1);
  const v = clamp((y - rect.top) / Math.max(1, rect.height), 0, 1);
  return { x: u * 100, y: v * 100, rx: (0.5 - v) * 5, ry: (u - 0.5) * 5, mx: (u - 0.5) * 5, my: (v - 0.5) * 5 };
}

export function createMote(width, height, random = Math.random) {
  return {
    x: random() * width, y: random() * height,
    radius: 0.6 + random() * 1.6, speed: 6 + random() * 15,
    drift: 3 + random() * 8, phase: random() * Math.PI * 2,
    alpha: 0.18 + random() * 0.32, gold: random() > 0.45,
    star: random() > 0.88,
  };
}

export function stepMote(mote, seconds, elapsed, width, height, pointer) {
  const dt = clamp(seconds, 0, 0.05);
  mote.y -= mote.speed * dt;
  mote.x += Math.sin(elapsed * 0.35 + mote.phase) * mote.drift * dt;
  // Gentle repulsion: the pointer stirs embers without pulling them over the text.
  if (pointer?.active) {
    const dx = mote.x - pointer.x, dy = mote.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance < 110) {
      const push = (1 - distance / 110) * dt * 35;
      mote.x += dx / distance * push;
      mote.y += dy / distance * push;
    }
  }
  if (mote.y < -15) mote.y = height + 15;
  if (mote.x < -15) mote.x = width + 15;
  if (mote.x > width + 15) mote.x = -15;
  return mote;
}

export function createBurst(x, y, count = 14, power = 1, random = Math.random) {
  const total = clamp(Math.floor(count), 0, EFFECT_LIMITS.sparks);
  return Array.from({ length: total }, (_, index) => {
    const angle = Math.PI * 2 * index / Math.max(1, total) + (random() - 0.5) * 0.4;
    const speed = (35 + random() * 100) * clamp(power, 0.2, 2);
    const life = 0.45 + random() * 0.55;
    return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 12,
      age: 0, life, radius: 0.8 + random() * 1.5, gold: random() > 0.35, star: index % 4 === 0 };
  });
}

export function advanceSparks(sparks, seconds) {
  const dt = clamp(seconds, 0, 0.05);
  for (let i = sparks.length - 1; i >= 0; i--) {
    const spark = sparks[i];
    spark.age += dt;
    if (spark.age >= spark.life) { sparks.splice(i, 1); continue; }
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vx *= Math.exp(-1.8 * dt);
    spark.vy = spark.vy * Math.exp(-1.1 * dt) + 35 * dt;
  }
  return sparks;
}

export function appendBounded(target, incoming, limit) {
  target.push(...incoming.slice(-limit));
  if (target.length > limit) target.splice(0, target.length - limit);
  return target;
}
