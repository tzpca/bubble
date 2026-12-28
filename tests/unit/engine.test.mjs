import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  createRng,
  validateSettings,
  parseUrlOverrides,
  resolveEffectiveSettings,
  randomizeSettings
} from "../../js/engine/settings.js";
import { buildMixedItems, pickNextTarget } from "../../js/engine/deck.js";
import { computeMotionStep, clampX } from "../../js/engine/motion.js";
import {
  computeElementSize,
  chooseDistinctWords,
  ensureTargetPresent,
  createInitialSpawns
} from "../../js/engine/spawner.js";

function loadLocalRegistries() {
  const read = (p) => JSON.parse(fs.readFileSync(path.join(process.cwd(), p), "utf8"));
  const defaults = read("data/defaults.json");
  const themes = read("data/themes.json").themes;
  const backgrounds = read("data/backgrounds.json").backgrounds;
  const audio = read("data/audio.json");
  const decksIndex = read("data/decks/index.json");
  const decks = decksIndex.decks;
  return {
    defaults,
    themes,
    backgrounds,
    audio,
    decksIndex,
    decks,
    getTheme: (id) => themes.find((t) => t.id === id) || themes[0],
    getBackground: (id) => backgrounds.find((b) => b.id === id) || backgrounds[0],
    getDeckMeta: (id) => decks.find((d) => d.id === id) || null
  };
}

const registries = loadLocalRegistries();

test("settings validation clamps count and falls back on corrupt values", () => {
  const clean = validateSettings(
    {
      theme: "nonexistent",
      background: "invalid",
      speed: "turbo",
      count: 99,
      deck: "nope",
      promptMode: "telepathy",
      roundLength: 999,
      sfx: "yes",
      voice: false,
      music: true
    },
    registries
  );
  assert.equal(clean.theme, "pop-bubbles");
  assert.equal(clean.background, "theme");
  assert.equal(clean.speed, "slow");
  assert.equal(clean.count, 10);
  assert.equal(clean.deck, "cvc");
  assert.equal(clean.promptMode, "show-speak");
  assert.equal(clean.roundLength, 8);
  assert.equal(clean.sfx, true);
  assert.equal(clean.voice, false);
  assert.equal(clean.music, true);

  const lowCount = validateSettings({ count: 1 }, registries);
  assert.equal(lowCount.count, 3);
});

test("URL overrides support both prompt/mode and round/rounds plus seed", () => {
  const parsed = parseUrlOverrides(
    "?theme=scare-monsters&bg=starry-space&speed=fast&count=7&deck=colors&mode=speak-only&rounds=5&sfx=0&voice=1&music=0&seed=42",
    registries
  );
  assert.equal(parsed.seed, 42);
  assert.equal(parsed.overrides.theme, "scare-monsters");
  assert.equal(parsed.overrides.background, "starry-space");
  assert.equal(parsed.overrides.speed, "fast");
  assert.equal(parsed.overrides.count, 7);
  assert.equal(parsed.overrides.deck, "colors");
  assert.equal(parsed.overrides.promptMode, "speak-only");
  assert.equal(parsed.overrides.roundLength, 5);
  assert.equal(parsed.overrides.sfx, false);
  assert.equal(parsed.overrides.voice, true);
  assert.equal(parsed.overrides.music, false);

  const fakeStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const eff = resolveEffectiveSettings(registries, "?theme=squish-mosquitos&prompt=show-only&round=endless", fakeStorage);
  assert.equal(eff.settings.theme, "squish-mosquitos");
  assert.equal(eff.settings.promptMode, "show-only");
  assert.equal(eff.settings.roundLength, "endless");
});

test("Mixed deck builds deduplicated union of all five decks", () => {
  const deckObjs = registries.decks.map((m) => JSON.parse(fs.readFileSync(path.join(process.cwd(), m.src), "utf8")));
  const mixed = buildMixedItems(deckObjs);
  const ids = new Set(mixed.map((x) => x.id));
  assert.equal(mixed.length, ids.size);
  assert.ok(mixed.length > 40, "Mixed deck should combine all 5 decks");
});

test("pickNextTarget never immediately repeats previous target", () => {
  const cvc = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/decks/cvc.json"), "utf8"));
  const rng = createRng(123);
  let prev = null;
  for (let i = 0; i < 50; i++) {
    const next = pickNextTarget(cvc.items, prev, rng);
    assert.notEqual(next.id, prev);
    prev = next.id;
  }
});

test("spawner keeps distinct words, exact count, >=96px size, and guarantees target fairness", () => {
  const cvc = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/decks/cvc.json"), "utf8"));
  const rng = createRng(7);
  const target = cvc.items[0];
  const bounds = { width: 1024, height: 680 };

  assert.ok(computeElementSize(bounds, 5) >= 96);
  assert.ok(computeElementSize({ width: 390, height: 600 }, 10) >= 96);

  const words = chooseDistinctWords(cvc.items, target, 8, rng);
  assert.equal(words.length, 8);
  assert.equal(new Set(words.map((w) => w.id)).size, 8);
  assert.ok(words.some((w) => w.id === target.id));

  const spawns = createInitialSpawns(5, cvc.items, target, registries.themes[0], bounds, rng);
  assert.equal(spawns.length, 5);
  // Remove target artificially and verify ensureTargetPresent restores it immediately
  spawns.forEach((s) => {
    if (s.word.id === target.id) s.word = cvc.items[5];
  });
  const patched = ensureTargetPresent(spawns, target, rng);
  assert.ok(patched);
  assert.ok(spawns.some((s) => s.word.id === target.id));
});

test("motion patterns stay bounded and scale monotonically with speed", () => {
  const bounds = { width: 1024, height: 700 };
  const baseItem = {
    size: 140,
    x: 300,
    y: 400,
    baseX: 300,
    baseY: 350,
    dir: 1,
    phase: 0.5,
    age: 1.0,
    slotOffset: 0
  };

  for (const pattern of ["float-up", "zigzag-buzz", "hop-peek"]) {
    const slow = computeMotionStep(pattern, baseItem, 0.5, bounds, 42, false);
    const fast = computeMotionStep(pattern, baseItem, 0.5, bounds, 84, false);
    const slowDist = Math.hypot(slow.x - baseItem.x, slow.y - baseItem.y);
    const fastDist = Math.hypot(fast.x - baseItem.x, fast.y - baseItem.y);
    if (pattern !== "hop-peek") {
      assert.ok(fastDist > slowDist, `${pattern} should move faster at higher speed`);
    }
    assert.ok(clampX(slow.x, baseItem.size, bounds.width) >= 8);
  }
});

test("randomizeSettings produces varied valid values and preserves audio & promptMode", () => {
  const rng = createRng(99);
  const start = { ...registries.defaults.settings, promptMode: "speak-only", music: false };
  const seenThemes = new Set();
  const seenBgs = new Set();
  const seenSpeeds = new Set();
  const seenCounts = new Set();
  const seenDecks = new Set();
  const seenRounds = new Set();

  for (let i = 0; i < 30; i++) {
    const r = randomizeSettings(start, registries, rng);
    assert.equal(r.promptMode, "speak-only");
    assert.equal(r.music, false);
    assert.ok(r.count >= 3 && r.count <= 8);
    seenThemes.add(r.theme);
    seenBgs.add(r.background);
    seenSpeeds.add(r.speed);
    seenCounts.add(r.count);
    seenDecks.add(r.deck);
    seenRounds.add(r.roundLength);
  }
  assert.ok(seenThemes.size > 1);
  assert.ok(seenBgs.size > 1);
  assert.ok(seenSpeeds.size > 1);
  assert.ok(seenCounts.size > 1);
  assert.ok(seenDecks.size > 1);
  assert.ok(seenRounds.size > 1);
});
