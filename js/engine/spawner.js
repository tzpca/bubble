// Spawner: maintains exact element count, unique words, and target fairness (<= 2.5s gap).

import { clampX } from "./motion.js";

export function computeElementSize(bounds, count) {
  const { width, height } = bounds;
  const minDim = Math.min(width, height);
  // ~150-185 px on 1024x768 at count 5; scales gracefully down to 96px minimum
  const areaBudget = Math.sqrt((width * height) / Math.max(count * 3.4, 10));
  const raw = Math.min(minDim * 0.34, areaBudget * 0.92, 188);
  return Math.max(96, Math.round(raw));
}

export function chooseDistinctWords(deckItems, targetItem, count, rng) {
  const result = [];
  if (targetItem) {
    result.push(targetItem);
  }
  const pool = deckItems.filter((it) => !targetItem || it.id !== targetItem.id);
  // Fisher-Yates shuffle copy
  const copy = pool.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  for (let i = 0; result.length < count && i < copy.length; i++) {
    result.push(copy[i]);
  }
  // If deck smaller than count (should not happen with >=10 words), wrap
  let k = 0;
  while (result.length < count && deckItems.length > 0) {
    result.push(deckItems[k % deckItems.length]);
    k++;
  }
  // Shuffle slot order so target isn't always slot 0
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function ensureTargetPresent(elements, targetItem, rng) {
  if (!targetItem || !elements.length) return null;
  const hasTarget = elements.some((e) => !e.isHit && e.word && e.word.id === targetItem.id);
  if (hasTarget) return null;
  const active = elements.filter((e) => !e.isHit);
  if (!active.length) return null;
  const idx = Math.floor(rng() * active.length);
  const chosen = active[Math.min(idx, active.length - 1)];
  chosen.word = targetItem;
  return chosen;
}

export function createInitialSpawns(count, deckItems, targetItem, theme, bounds, rng) {
  const size = computeElementSize(bounds, count);
  const words = chooseDistinctWords(deckItems, targetItem, count, rng);
  const laneW = Math.max(size, bounds.width / count);
  const usableH = Math.max(size + 20, bounds.height - size - 24);

  return words.map((word, i) => {
    const laneCenter = laneW * i + laneW * 0.5 - size * 0.5;
    const jitterX = (rng() - 0.5) * Math.min(36, laneW * 0.25);
    const baseX = clampX(laneCenter + jitterX, size, bounds.width);
    const dir = i % 2 === 0 ? 1 : -1;
    let x = baseX;
    let y;
    let baseY;

    if (theme.motionPattern === "float-up") {
      // Stagger nicely across visible playfield so round starts immediately playable
      const band = usableH / count;
      y = 14 + band * i + rng() * Math.max(10, band * 0.5);
      baseY = y;
    } else if (theme.motionPattern === "zigzag-buzz") {
      const band = usableH / count;
      baseY = 18 + band * i + rng() * Math.max(8, band * 0.35);
      y = baseY;
      x = clampX((bounds.width / (count + 1)) * (i + 1) - size * 0.5, size, bounds.width);
    } else {
      // hop-peek
      const bandTop = Math.max(24, bounds.height * 0.14);
      const bandBot = Math.max(bandTop + 20, bounds.height - size - 36);
      baseY = bandTop + rng() * (bandBot - bandTop);
      y = baseY;
    }

    return {
      slot: i,
      word,
      spriteIndex: i % theme.sprites.length,
      size,
      x,
      y,
      baseX,
      baseY,
      dir,
      phase: rng() * Math.PI * 2,
      age: rng() * 1.5,
      slotOffset: (i % 3) * 18,
      scale: 1,
      isHit: false
    };
  });
}

export function pickReplacementWord(elements, deckItems, targetItem, rng) {
  const targetPresent = elements.some((e) => !e.isHit && e.word && e.word.id === targetItem.id);
  if (!targetPresent && targetItem) {
    return targetItem;
  }
  const usedIds = new Set(elements.filter((e) => !e.isHit && e.word).map((e) => e.word.id));
  const unused = deckItems.filter((it) => !usedIds.has(it.id));
  const pool = unused.length ? unused : deckItems;
  return pool[Math.floor(rng() * pool.length)];
}
