// Settings schema, validation, localStorage persistence, URL overrides, seeded PRNG, Randomize.

export function createRng(seed) {
  if (seed === null || seed === undefined || Number.isNaN(Number(seed))) {
    return () => {
      if (globalThis.crypto && globalThis.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        globalThis.crypto.getRandomValues(buf);
        return buf[0] / 4294967296;
      }
      return Math.random();
    };
  }
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickRandom(list, rng) {
  if (!list.length) return null;
  const idx = Math.floor(rng() * list.length);
  return list[Math.min(idx, list.length - 1)];
}

export function parseBoolParam(val, fallback) {
  if (val === "1" || val === "true") return true;
  if (val === "0" || val === "false") return false;
  return fallback;
}

export function validateSettings(raw, registries) {
  const def = registries.defaults.settings;
  const validThemes = new Set(["random", ...registries.themes.map((t) => t.id)]);
  const validBgs = new Set(["theme", "random", ...registries.backgrounds.map((b) => b.id)]);
  const validSpeeds = new Set(Object.keys(registries.defaults.speed));
  const validDecks = new Set([registries.decksIndex.mixed.id, ...registries.decks.map((d) => d.id)]);
  const validPrompts = new Set(["show-speak", "speak-only", "show-only"]);
  const validRounds = new Set(registries.defaults.roundLengths.map((r) => String(r)));
  const validAges = new Set(["1-2", "3-4", "5-6"]);
  const minCount = registries.defaults.count.min;
  const maxCount = registries.defaults.count.max;

  const src = raw && typeof raw === "object" ? raw : {};

  const theme = validThemes.has(src.theme) ? src.theme : def.theme;
  const background = validBgs.has(src.background) ? src.background : def.background;
  const speed = validSpeeds.has(src.speed) ? src.speed : def.speed;

  const parsedCount = Number(src.count);
  const count = Number.isFinite(parsedCount)
    ? Math.max(minCount, Math.min(maxCount, Math.round(parsedCount)))
    : def.count;

  const deck = validDecks.has(src.deck) ? src.deck : def.deck;
  const promptMode = validPrompts.has(src.promptMode) ? src.promptMode : def.promptMode;

  let roundLength = def.roundLength;
  if (src.roundLength !== undefined && validRounds.has(String(src.roundLength))) {
    roundLength = String(src.roundLength) === "endless" ? "endless" : Number(src.roundLength);
  }

  const sfx = typeof src.sfx === "boolean" ? src.sfx : def.sfx;
  const voice = typeof src.voice === "boolean" ? src.voice : def.voice;
  const music = typeof src.music === "boolean" ? src.music : def.music;
  const ageBand = validAges.has(src.ageBand) ? src.ageBand : def.ageBand;

  return {
    theme,
    background,
    speed,
    count,
    deck,
    promptMode,
    roundLength,
    sfx,
    voice,
    music,
    ageBand
  };
}

export function loadStoredSettings(registries, storage = globalThis.localStorage) {
  const key = registries.defaults.storageKey;
  try {
    const raw = storage ? storage.getItem(key) : null;
    if (!raw) return { ...registries.defaults.settings };
    const parsed = JSON.parse(raw);
    return validateSettings(parsed, registries);
  } catch {
    return { ...registries.defaults.settings };
  }
}

export function saveStoredSettings(settings, registries, storage = globalThis.localStorage) {
  const key = registries.defaults.storageKey;
  const clean = validateSettings(settings, registries);
  try {
    if (storage) {
      storage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
  return clean;
}

export function resetStoredSettings(registries, storage = globalThis.localStorage) {
  const key = registries.defaults.storageKey;
  try {
    if (storage) storage.removeItem(key);
  } catch {
    // Ignore
  }
  return { ...registries.defaults.settings };
}

export function parseUrlOverrides(search, registries) {
  const params = new URLSearchParams(search || "");
  const overrides = {};
  let seed = null;

  if (params.has("theme")) overrides.theme = params.get("theme");
  if (params.has("bg")) overrides.background = params.get("bg");
  if (params.has("speed")) overrides.speed = params.get("speed");
  if (params.has("count")) overrides.count = Number(params.get("count"));
  if (params.has("deck")) overrides.deck = params.get("deck");

  const promptParam = params.get("prompt") || params.get("mode");
  if (promptParam) overrides.promptMode = promptParam;

  const roundParam = params.get("round") || params.get("rounds");
  if (roundParam) {
    overrides.roundLength = roundParam === "endless" ? "endless" : Number(roundParam);
  }

  if (params.has("sfx")) overrides.sfx = parseBoolParam(params.get("sfx"), undefined);
  if (params.has("voice")) overrides.voice = parseBoolParam(params.get("voice"), undefined);
  if (params.has("music")) overrides.music = parseBoolParam(params.get("music"), undefined);
  if (params.has("seed")) {
    const n = Number(params.get("seed"));
    if (Number.isFinite(n)) seed = Math.trunc(n);
  }

  return { overrides, seed };
}

export function resolveEffectiveSettings(registries, search = "", storage = globalThis.localStorage) {
  const stored = loadStoredSettings(registries, storage);
  const { overrides, seed } = parseUrlOverrides(search, registries);
  const merged = validateSettings({ ...stored, ...overrides }, registries);
  return { settings: merged, stored, overrides, seed };
}

export function randomizeSettings(current, registries, rng = createRng()) {
  const themeIds = registries.themes.map((t) => t.id);
  const bgIds = ["theme", ...registries.backgrounds.map((b) => b.id)];
  const speedIds = Object.keys(registries.defaults.speed);
  const deckIds = [...registries.decks.map((d) => d.id), registries.decksIndex.mixed.id];
  const roundChoices = registries.defaults.roundLengths;
  const countMin = registries.defaults.count.min;
  const countMax = Math.min(8, registries.defaults.count.max);
  const countVal = countMin + Math.floor(rng() * (countMax - countMin + 1));

  return validateSettings(
    {
      ...current,
      theme: pickRandom(themeIds, rng),
      background: pickRandom(bgIds, rng),
      speed: pickRandom(speedIds, rng),
      count: countVal,
      deck: pickRandom(deckIds, rng),
      roundLength: pickRandom(roundChoices, rng)
    },
    registries
  );
}
