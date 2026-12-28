#!/usr/bin/env node
// Data, asset, privacy, and static-safety validator for Project Bubble (zero dependencies).
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function mustExist(relPath, context = "") {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) {
    fail(`Missing file: ${relPath}${context ? ` (referenced by ${context})` : ""}`);
    return false;
  }
  return true;
}

function readJson(relPath) {
  if (!mustExist(relPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(path.join(root, relPath), "utf8"));
  } catch (e) {
    fail(`Invalid JSON in ${relPath}: ${e.message}`);
    return null;
  }
}

// 1. .nojekyll & CREDITS.md
mustExist(".nojekyll");
mustExist("CREDITS.md");

// 2. Load & validate JSON registries
const defaults = readJson("data/defaults.json");
const themesData = readJson("data/themes.json");
const bgsData = readJson("data/backgrounds.json");
const audioData = readJson("data/audio.json");
const decksIndex = readJson("data/decks/index.json");

const validPatterns = new Set(["float-up", "zigzag-buzz", "hop-peek"]);
const validHitAnims = new Set(["pop-burst", "squish-splat", "surprise-poof"]);

const bgIds = new Set();
if (bgsData && Array.isArray(bgsData.backgrounds)) {
  for (const bg of bgsData.backgrounds) {
    if (bgIds.has(bg.id)) fail(`Duplicate background id: ${bg.id}`);
    bgIds.add(bg.id);
    mustExist(bg.src, `backgrounds.json:${bg.id}`);
  }
} else {
  fail("data/backgrounds.json missing backgrounds array");
}

const sfxKeys = new Set();
if (audioData && audioData.sfx && audioData.music && audioData.music.tracks) {
  for (const [k, v] of Object.entries(audioData.sfx)) {
    sfxKeys.add(k);
    mustExist(v.src, `audio.json:sfx.${k}`);
    if (v.srcAlt) mustExist(v.srcAlt, `audio.json:sfx.${k}.srcAlt`);
  }
  if (!audioData.music.tracks[audioData.music.default]) {
    fail(`audio.json music.default "${audioData.music.default}" not in tracks`);
  }
  for (const [k, v] of Object.entries(audioData.music.tracks)) {
    mustExist(v.src, `audio.json:music.${k}`);
    if (v.srcAlt) mustExist(v.srcAlt, `audio.json:music.${k}.srcAlt`);
  }
} else {
  fail("data/audio.json missing sfx or music.tracks");
}

const themeIds = new Set();
if (themesData && Array.isArray(themesData.themes)) {
  for (const t of themesData.themes) {
    if (themeIds.has(t.id)) fail(`Duplicate theme id: ${t.id}`);
    themeIds.add(t.id);
    if (!validPatterns.has(t.motionPattern)) {
      fail(`Theme ${t.id} invalid motionPattern: ${t.motionPattern}`);
    }
    if (!validHitAnims.has(t.hitAnimation)) {
      fail(`Theme ${t.id} invalid hitAnimation: ${t.hitAnimation}`);
    }
    if (!bgIds.has(t.defaultBackgroundId)) {
      fail(`Theme ${t.id} invalid defaultBackgroundId: ${t.defaultBackgroundId}`);
    }
    if (!sfxKeys.has(t.sfx && t.sfx.hit)) {
      fail(`Theme ${t.id} invalid sfx.hit: ${t.sfx && t.sfx.hit}`);
    }
    for (const sp of t.sprites || []) mustExist(sp, `themes.json:${t.id}.sprites`);
    if (t.hitSprite) mustExist(t.hitSprite, `themes.json:${t.id}.hitSprite`);
    for (const fx of t.hitEffects || []) mustExist(fx, `themes.json:${t.id}.hitEffects`);
  }
} else {
  fail("data/themes.json missing themes array");
}

// 3. Validate word decks
const deckIds = new Set();
if (decksIndex && Array.isArray(decksIndex.decks)) {
  for (const meta of decksIndex.decks) {
    if (deckIds.has(meta.id)) fail(`Duplicate deck id: ${meta.id}`);
    deckIds.add(meta.id);
    const deck = readJson(meta.src);
    if (!deck || !Array.isArray(deck.items)) {
      fail(`Deck ${meta.src} missing items array`);
      continue;
    }
    if (deck.items.length < 10) {
      fail(`Deck ${meta.id} has fewer than 10 words (${deck.items.length})`);
    }
    const wordIds = new Set();
    for (const it of deck.items) {
      if (wordIds.has(it.id)) fail(`Deck ${meta.id} duplicate item id: ${it.id}`);
      wordIds.add(it.id);
      if (!/^[A-Z]{3,6}$/.test(it.text || "")) {
        fail(`Deck ${meta.id} word "${it.text}" must be 3-6 uppercase letters`);
      }
      if (!it.speak || typeof it.speak !== "string") {
        fail(`Deck ${meta.id} word "${it.text}" missing speak field`);
      }
    }
  }
} else {
  fail("data/decks/index.json missing decks array");
}

if (defaults && defaults.settings) {
  if (!themeIds.has(defaults.settings.theme)) {
    fail(`defaults.json theme "${defaults.settings.theme}" not found in themes.json`);
  }
}

// 4. Static checks on shipped HTML, CSS, JS
function walkFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

const shippedHtml = ["index.html", "game.html"].map((f) => path.join(root, f));
const shippedJs = walkFiles(path.join(root, "js"), [".js", ".mjs"]);
const shippedCss = walkFiles(path.join(root, "assets/css"), [".css"]);

const forbiddenSinkRe = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
const thirdPartyFontRe = /(fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

for (const file of [...shippedHtml, ...shippedJs]) {
  if (!fs.existsSync(file)) {
    fail(`Missing shipped file: ${path.relative(root, file)}`);
    continue;
  }
  const src = fs.readFileSync(file, "utf8");
  if (forbiddenSinkRe.test(src)) {
    fail(`Forbidden DOM sink in ${path.relative(root, file)}`);
  }
  if (thirdPartyFontRe.test(src)) {
    fail(`Third-party font URL in ${path.relative(root, file)}`);
  }
}

for (const file of shippedHtml) {
  if (!fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, "utf8");
  if (!src.includes('content="noindex, nofollow"')) {
    fail(`Missing noindex, nofollow meta in ${path.relative(root, file)}`);
  }
  if (/(href|src)=["']\/(?!\/)/.test(src)) {
    fail(`Leading-slash absolute asset path in ${path.relative(root, file)}`);
  }
}

for (const file of shippedCss) {
  const src = fs.readFileSync(file, "utf8");
  if (thirdPartyFontRe.test(src)) {
    fail(`Third-party font URL in ${path.relative(root, file)}`);
  }
  if (/url\(["']?\//.test(src)) {
    fail(`Leading-slash absolute URL in ${path.relative(root, file)}`);
  }
}

// 5. CREDITS.md mentions every file in assets/audio/ and assets/fonts/
if (fs.existsSync(path.join(root, "CREDITS.md"))) {
  const credits = fs.readFileSync(path.join(root, "CREDITS.md"), "utf8");
  for (const dir of ["assets/audio", "assets/fonts"]) {
    const fullDir = path.join(root, dir);
    if (!fs.existsSync(fullDir)) continue;
    for (const name of fs.readdirSync(fullDir)) {
      if (!credits.includes(name)) {
        fail(`CREDITS.md does not mention ${dir}/${name}`);
      }
    }
  }
}

if (errors.length) {
  console.error("check-data FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log(`check-data OK: ${themeIds.size} themes, ${bgIds.size} backgrounds, ${deckIds.size} decks, ${sfxKeys.size} SFX keys verified.`);
