// Pure time-based motion patterns: float-up, zigzag-buzz, hop-peek.

export function clampX(x, size, width) {
  const margin = 8;
  const maxX = Math.max(margin, width - size - margin);
  return Math.max(margin, Math.min(maxX, x));
}

export function computeMotionStep(pattern, item, dtSec, bounds, speedPxPerSec, reducedMotion = false) {
  const { width, height } = bounds;
  const size = item.size;
  const ampScale = reducedMotion ? 0.5 : 1.0;
  const t = item.age + dtSec;
  let x = item.x;
  let y = item.y;
  let scale = 1;
  let dir = item.dir || 1;
  let recycled = false;

  if (pattern === "float-up") {
    y = item.y - speedPxPerSec * dtSec;
    const swayAmp = 18 * ampScale;
    x = clampX(item.baseX + Math.sin(t * 1.6 + item.phase) * swayAmp, size, width);
    scale = 1 + Math.sin(t * 2.1 + item.phase) * 0.025 * ampScale;
    if (y + size < -12) {
      recycled = true;
      y = height + 10 + item.slotOffset;
      x = clampX(item.baseX, size, width);
    }
  } else if (pattern === "zigzag-buzz") {
    const horizSpeed = speedPxPerSec * 1.08;
    x = item.x + dir * horizSpeed * dtSec;
    const zigAmp = Math.min(54, Math.max(24, height * 0.09)) * ampScale;
    const buzzAmp = 3 * ampScale;
    const wave = Math.sin(t * 2.4 + item.phase) * zigAmp;
    const buzz = Math.sin(t * 75.0 + item.phase * 3) * buzzAmp;
    const minY = 10;
    const maxY = Math.max(minY, height - size - 10);
    y = Math.max(minY, Math.min(maxY, item.baseY + wave + buzz));

    if (dir > 0 && x > width + 14) {
      recycled = true;
      dir = -1;
      x = width + 8;
    } else if (dir < 0 && x + size < -14) {
      recycled = true;
      dir = 1;
      x = -size - 8;
    }
  } else if (pattern === "hop-peek") {
    // Cycle: peek up (0..0.9s), bob in place (0.9..4.2s), duck down (4.2..5.1s), relocate
    const cycleLen = Math.max(3.6, 5.2 / Math.max(0.5, speedPxPerSec / 55));
    const localT = (t + item.phase) % cycleLen;
    const upY = Math.max(12, Math.min(height - size - 18, item.baseY));
    const lowY = Math.max(upY + size * 0.55, height - size * 0.45);
    const riseEnd = cycleLen * 0.18;
    const bobEnd = cycleLen * 0.82;

    if (localT < riseEnd) {
      const p = localT / riseEnd;
      const eased = 1 - Math.pow(1 - p, 2);
      y = lowY + (upY - lowY) * eased;
    } else if (localT < bobEnd) {
      const bobT = localT - riseEnd;
      const bobAmp = 14 * ampScale;
      y = upY - Math.abs(Math.sin(bobT * 3.1)) * bobAmp;
    } else {
      const p = (localT - bobEnd) / (cycleLen - bobEnd);
      y = upY + (lowY - upY) * (p * p);
    }
    x = clampX(item.baseX, size, width);

    const prevCycle = Math.floor((item.age + item.phase) / cycleLen);
    const nextCycle = Math.floor((t + item.phase) / cycleLen);
    if (nextCycle > prevCycle) {
      recycled = true;
    }
  } else {
    // Fallback gentle float-up
    y = item.y - speedPxPerSec * dtSec;
    if (y + size < -12) {
      recycled = true;
      y = height + 10;
    }
  }

  return { x, y, scale, dir, age: t, recycled };
}
