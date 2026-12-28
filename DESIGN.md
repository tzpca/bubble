# Project Bubble — Design

This document describes the design of Project Bubble (browser-based educational games for children) as implemented. It is a living document owned by `@Code Planner`. Update it in the same pull request as any change that alters behaviour, structure or decisions.

**Status:** Milestone 1 design — Landing Page (Game Hub) + playable **Bubble Pop** tap-the-word prototype for **age 5** (whole words). Source spec: [`specs/001-bubble-pop-prototype.md`](specs/001-bubble-pop-prototype.md). Nothing is implemented yet; this document is the target design that `@Code` implements and that is updated to match what ships.

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-28 | Repository bootstrapped with starter files. No technical decisions made yet. |
| 2026-12-27 | Milestone 1 design: zero-build static site (vanilla JS ES modules + JSON registries), hub at `index.html`, game at `game.html`, data-driven themes/backgrounds/decks/audio, self-hosted fonts, pure DOM construction, `CREDITS.md` attribution. Spec 001. |

## 1. Goals

- Educational games for children that run in a modern web browser with no installation.
- Simple, age-appropriate interaction that works on desktop and touch devices.
- **Milestone 1:** a hub that matches the visual reference, and a modular, configurable **tap-the-word engine** for age 5 where theme, background, speed, element count, word deck, prompt mode, round length and audio can each be selected or randomized.
- Keep art, audio and content as swappable data + asset files so later ages (1–4: shapes, colours, letters, numbers; 6+: longer words, simple maths) and new themes plug in without engine changes.

## 2. Non-goals

- Games other than Bubble Pop (Feed the Critter, Lily Pad Hop, Firefly Jar stay "Soon" tiles).
- Playable content for ages 1–2 and 3–4 (the hub age picker shows them as coming soon).
- Accounts, progress tracking across devices, analytics, ads, external links, purchases.
- A build step, framework, canvas/WebGL renderer or game engine.
- Recorded human voice audio (spoken prompts use the browser Web Speech API).

## 3. Files

| Path | Purpose |
| --- | --- |
| `index.html` | Landing page / game hub |
| `game.html` | Bubble Pop game page (engine host) |
| `.nojekyll` | Empty file so GitHub Pages serves files as-is |
| `assets/css/tokens.css` | Design tokens (colours, radii, fonts) shared by hub and game |
| `assets/css/hub.css` | Hub layout and components (ported from the visual reference) |
| `assets/css/game.css` | Game layout, HUD, prompt banner, config panel, celebration screen |
| `assets/fonts/` | Self-hosted Fredoka (500/600/700), Nunito (700/800/900), Baloo 2 (700/800) woff2 + `OFL.txt` |
| `assets/img/project-bubble-logo.svg` | Hub logo (copy of the visual reference logo) |
| `assets/img/hub/` | Hub backdrop, hero-stage scene and the three "Soon" tile illustrations (SVG, extracted from the visual reference) |
| `assets/img/ui/` | UI icons (speaker, settings, home, pause, replay, star, shuffle, sound on/off) |
| `assets/sprites/<theme>/` | Theme sprite SVGs and their hit-state SVGs |
| `assets/fx/<theme>/` | Theme hit-effect SVGs |
| `assets/backgrounds/` | Full-bleed background scene SVGs |
| `assets/audio/` | Procured SFX and BGM files |
| `js/hub.js` | Hub behaviour |
| `js/engine/*.js` | Game engine modules (see §4) |
| `data/themes.json` | Theme registry |
| `data/backgrounds.json` | Background registry |
| `data/audio.json` | Audio registry |
| `data/decks/*.json` + `data/decks/index.json` | Word decks and deck list |
| `data/defaults.json` | Default settings, allowed values, speed table, fairness timings |
| `CREDITS.md` | Source and licence of every sourced asset (audio, fonts, art) |
| `scripts/check-data.mjs` | Node data/asset validator (no dependencies) |
| `tests/unit/` | Node unit tests (`node --test`) |
| `tests/e2e/` | Playwright tests (`@Test` owns independent AC tests) |
| `README.md`, `AGENTS.md`, `specs/` | Project docs |
| `.github/workflows/ci.yml` | Existing CI (build, tests, secret/PII scan). Not modified in Milestone 1. |

## 4. Architecture

### 4.1 Stack

- **Static, zero build step.** Plain HTML, CSS and native ES modules (`<script type="module">`). No bundler, no framework, no runtime dependencies. Works when served from any static server and from a GitHub Pages project subpath (`https://tzpca.github.io/bubble/`) because every URL is **relative** (`./assets/...`, `./data/...`, `game.html`).
- ES modules and `fetch()` of JSON do not work from `file://`, so local preview uses a static server: `npm run dev` → `python3 -m http.server 4173` (or any static server) from the repo root.
- `package.json` exists only for tooling: `"type": "module"`, scripts `dev`, `build` (no-op that runs `check:data`), `check:data`, `test` (unit), `test:e2e` (Playwright). Dev dependency: `@playwright/test` only.
- Rendering is **DOM + inline-free SVG images**: each moving element is an HTML `<button>` containing an `<img>` sprite and a word label `<span>`. Motion uses CSS `transform: translate3d()` updated by one `requestAnimationFrame` loop. No canvas.

### 4.2 Module map (`js/engine/`)

| Module | Responsibility |
| --- | --- |
| `main.js` | Boot: load registries, resolve settings, build the page, start the round. Handles load errors with a friendly on-screen message. |
| `dom.js` | `el(tag, attrs, children)` and `svgIcon(name)` helpers. The **only** place DOM nodes are created. Uses `textContent`, `setAttribute`, `createElement`; never `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write`. |
| `registry.js` | Fetches and validates `data/*.json`; resolves ids; exposes lookup helpers. |
| `settings.js` | Settings schema, defaults, validation/clamping, URL overrides, `localStorage` persistence, Randomize. |
| `deck.js` | Loads the chosen deck (or builds Mixed), picks round targets without immediate repeats. |
| `spawner.js` | Keeps the configured number of elements on the playfield, assigns words, guarantees the target word is present (fairness). |
| `motion.js` | Motion patterns (`float-up`, `zigzag-buzz`, `hop-peek`) as pure functions of time, speed and element seed. |
| `round.js` | Round state machine: prompt → playing → hit/miss feedback → next target → complete. Star count, endless mode. |
| `prompt.js` | Prompt banner rendering per prompt mode; Web Speech API wrapper (voice choice, cancel on new prompt, graceful no-voice fallback). |
| `audio.js` | Audio manager: unlock on first gesture, SFX playback from files, Web Audio synth fallback, BGM loop, independent channel mutes. |
| `theme.js` | Applies the resolved theme and background: sprite choice, CSS variables, background image, motion pattern binding. |
| `ui/config-panel.js` | Customize / Settings panel (dialog). |
| `ui/hud.js` | Top game bar: Home, stars/progress, prompt banner, replay speaker, pause, settings. |
| `ui/celebration.js` | Round-complete screen. |

Engine modules never hard-code a theme id, sprite path, background path, audio path or word. Everything comes from registries.

### 4.3 Data flow

1. `main.js` loads `defaults.json`, `themes.json`, `backgrounds.json`, `audio.json`, `decks/index.json` in parallel.
2. `settings.js` computes effective settings: `defaults` ← `localStorage` ← URL query overrides (query wins; used by QA and by parents to share a setup).
3. Resolve `Random` choices once per round (theme, background) with `crypto.getRandomValues`.
4. Load the deck file(s), build the round target list, start.
5. Settings changes in the panel are saved immediately; changes to theme, background, deck, count or round length restart the current round; speed and audio toggles apply live.

## 5. Data

### 5.1 `data/defaults.json`

```json
{
  "settings": {
    "theme": "pop-bubbles",
    "background": "theme",
    "speed": "slow",
    "count": 5,
    "deck": "cvc",
    "promptMode": "show-speak",
    "roundLength": 8,
    "sfx": true,
    "voice": true,
    "music": true,
    "ageBand": "5-6"
  },
  "speed": {
    "slow":   { "label": "Slow",   "multiplier": 0.7 },
    "medium": { "label": "Medium", "multiplier": 1.0 },
    "fast":   { "label": "Fast",   "multiplier": 1.4 }
  },
  "count": { "min": 3, "max": 10 },
  "roundLengths": [5, 8, 10, "endless"],
  "fairness": { "maxTargetGapMs": 2500, "minTargetOnScreen": 1 },
  "reducedMotionMultiplier": 0.5,
  "storageKey": "bubble.settings.v1"
}
```

Default speed is **Slow** (age-5 friendly). Speed multipliers scale each theme's base speed.

### 5.2 `data/themes.json`

```json
{
  "themes": [
    {
      "id": "pop-bubbles",
      "label": "Pop Bubbles",
      "sprites": [
        "assets/sprites/bubbles/bubble-blue.svg",
        "assets/sprites/bubbles/bubble-pink.svg",
        "assets/sprites/bubbles/bubble-mint.svg",
        "assets/sprites/bubbles/bubble-sunny.svg"
      ],
      "hitSprite": null,
      "hitEffects": ["assets/fx/bubbles/pop-burst.svg"],
      "motionPattern": "float-up",
      "hitAnimation": "pop-burst",
      "sfx": { "hit": "hit-bubble", "spawn": null },
      "defaultBackgroundId": "sunlit-meadow",
      "baseSpeed": 60,
      "elementAspect": 1.0,
      "wordLabel": { "x": 0.5, "y": 0.53, "w": 0.62, "h": 0.40, "color": "#1D3557", "badge": false },
      "cssVars": { "--element-shadow": "rgba(39, 174, 247, 0.25)" }
    },
    {
      "id": "squish-mosquitos",
      "label": "Squish Mosquitos",
      "sprites": [
        "assets/sprites/mosquitos/mosquito-left.svg",
        "assets/sprites/mosquitos/mosquito-right.svg"
      ],
      "hitSprite": "assets/sprites/mosquitos/mosquito-squished.svg",
      "hitEffects": ["assets/fx/mosquitos/splat.svg", "assets/fx/mosquitos/dizzy-stars.svg"],
      "motionPattern": "zigzag-buzz",
      "hitAnimation": "squish-splat",
      "sfx": { "hit": "hit-mosquito", "spawn": null },
      "defaultBackgroundId": "twilight-pond",
      "baseSpeed": 70,
      "elementAspect": 1.0,
      "wordLabel": { "x": 0.5, "y": 0.60, "w": 0.56, "h": 0.34, "color": "#1D3557", "badge": true },
      "cssVars": {}
    },
    {
      "id": "scare-monsters",
      "label": "Scare Monsters",
      "sprites": [
        "assets/sprites/monsters/monster-purple.svg",
        "assets/sprites/monsters/monster-teal.svg",
        "assets/sprites/monsters/monster-orange.svg"
      ],
      "hitSprite": "assets/sprites/monsters/monster-surprised.svg",
      "hitEffects": ["assets/fx/monsters/poof-cloud.svg", "assets/fx/monsters/confetti.svg"],
      "motionPattern": "hop-peek",
      "hitAnimation": "surprise-poof",
      "sfx": { "hit": "hit-monster", "spawn": null },
      "defaultBackgroundId": "cozy-castle",
      "baseSpeed": 55,
      "elementAspect": 1.0,
      "wordLabel": { "x": 0.5, "y": 0.66, "w": 0.56, "h": 0.30, "color": "#1D3557", "badge": true },
      "cssVars": {}
    }
  ]
}
```

Field contract:

| Field | Meaning |
| --- | --- |
| `id`, `label` | Stable id and kid/parent-facing name. |
| `sprites` | Idle sprite variants; the spawner cycles through them. |
| `hitSprite` | Optional sprite swapped in at the moment of a correct tap (before the effect finishes). |
| `hitEffects` | One or more effect SVGs shown at the tap point. |
| `motionPattern` | One of the patterns implemented in `motion.js`. A new pattern needs engine code; a new theme using an existing pattern does not. |
| `hitAnimation` | CSS animation class applied on a correct tap: `pop-burst`, `squish-splat`, `surprise-poof`. |
| `sfx.hit` | Key in `audio.json`. |
| `defaultBackgroundId` | Used when Background = "Theme Default". |
| `baseSpeed` | Pixels per second at Medium on a 900 px-tall playfield reference; scaled by viewport height and speed multiplier. |
| `wordLabel` | Word-label safe zone as fractions of the sprite box (`x`, `y` centre; `w`, `h` size), text colour, and whether to draw a white badge behind the word. |
| `cssVars` | Optional custom properties set on the playfield while the theme is active. |

Adding a theme = add assets + one registry entry (using an existing motion pattern and hit animation).

### 5.3 `data/backgrounds.json`

```json
{
  "backgrounds": [
    { "id": "sunlit-meadow",   "label": "Sunlit Meadow",  "src": "assets/backgrounds/bg-sunlit-meadow.svg",   "fallbackColor": "#DFF4FF", "tone": "light" },
    { "id": "twilight-pond",   "label": "Twilight Pond",  "src": "assets/backgrounds/bg-twilight-pond.svg",   "fallbackColor": "#3B4A7A", "tone": "dark" },
    { "id": "cozy-castle",     "label": "Cozy Castle",    "src": "assets/backgrounds/bg-cozy-castle.svg",     "fallbackColor": "#F3E6FF", "tone": "light" },
    { "id": "underwater-ocean","label": "Underwater Ocean","src": "assets/backgrounds/bg-underwater-ocean.svg","fallbackColor": "#BDEEFF", "tone": "light" },
    { "id": "starry-space",    "label": "Starry Space",   "src": "assets/backgrounds/bg-starry-space.svg",    "fallbackColor": "#1E2450", "tone": "dark" }
  ]
}
```

Backgrounds are independent of themes: any background can be paired with any theme. On `tone: "dark"` backgrounds the HUD panels stay opaque white/cream so controls remain legible.

### 5.4 `data/decks/`

`data/decks/index.json`:

```json
{
  "decks": [
    { "id": "cvc",     "label": "CVC Words",   "src": "data/decks/cvc.json" },
    { "id": "sight",   "label": "Sight Words", "src": "data/decks/sight.json" },
    { "id": "animals", "label": "Animals",     "src": "data/decks/animals.json" },
    { "id": "colors",  "label": "Colors",      "src": "data/decks/colors.json" },
    { "id": "nature",  "label": "Nature",      "src": "data/decks/nature.json" }
  ],
  "mixed": { "id": "mixed", "label": "Mixed / Random", "from": ["cvc", "sight", "animals", "colors", "nature"] }
}
```

Deck file shape (future-proof for other ages and content types):

```json
{
  "id": "cvc",
  "label": "CVC Words",
  "ageBand": "5-6",
  "kind": "word",
  "displayCase": "upper",
  "items": [
    { "id": "cat", "text": "CAT", "speak": "cat" }
  ]
}
```

- `text` is what is drawn on sprites and the banner. `speak` is what the speech synthesiser says (lowercase so voices read it as a word, not letters).
- `kind` is `"word"` in Milestone 1; later decks may use `"shape"`, `"letter"`, `"number"` or `"math"` with an extra `symbol`/`image` field. The engine only requires `id`, `text`, `speak`.
- Words are **whole words**, 3–6 letters, uppercase. No single letters or single characters.

Deck contents (Milestone 1):

| Deck | Words |
| --- | --- |
| CVC Words | CAT, DOG, SUN, BUG, HAT, PIG, CUP, BED, FOX, MAP, HEN, BUS, JAM, LOG, MOP, VAN |
| Sight Words | THE, AND, PLAY, JUMP, LOOK, BLUE, STAR, FISH, COME, GOOD, SEE, YOU, CAN, GO, MY, WE |
| Animals | CAT, DOG, PIG, FOX, HEN, COW, BEE, ANT, BEAR, FROG, DUCK, BIRD |
| Colors | RED, BLUE, GREEN, PINK, YELLOW, BLACK, WHITE, BROWN, ORANGE, PURPLE |
| Nature | SUN, MOON, STAR, TREE, RAIN, LEAF, ROCK, HILL, LAKE, SNOW, CLOUD, FLOWER |
| Mixed / Random | Union of all five decks, de-duplicated by `id` |

Each deck has at least 10 words so a 10-match round can avoid repeats. Copy may be adjusted by `@Curator`; words must stay age-5 appropriate and 3–6 letters.

### 5.5 `data/audio.json`

```json
{
  "sfx": {
    "hit-bubble":   { "src": "assets/audio/sfx-bubble-pop.mp3",     "volume": 0.8, "synth": "pop" },
    "hit-mosquito": { "src": "assets/audio/sfx-mosquito-squish.mp3","volume": 0.8, "synth": "splat" },
    "hit-monster":  { "src": "assets/audio/sfx-monster-giggle.mp3", "volume": 0.8, "synth": "boing-giggle" },
    "wrong":        { "src": "assets/audio/sfx-wrong-boop.mp3",     "volume": 0.6, "synth": "soft-boop" },
    "celebrate":    { "src": "assets/audio/sfx-celebrate.mp3",      "volume": 0.8, "synth": "fanfare" },
    "ui-tap":       { "src": "assets/audio/sfx-ui-tap.mp3",         "volume": 0.5, "synth": "click" }
  },
  "music": {
    "default": "bgm-cheerful",
    "tracks": {
      "bgm-cheerful": { "src": "assets/audio/bgm-cheerful-loop.mp3", "volume": 0.25, "loop": true, "synth": "none" },
      "bgm-gentle":   { "src": "assets/audio/bgm-gentle-loop.mp3",   "volume": 0.22, "loop": true, "synth": "none" }
    }
  }
}
```

- The procured file is always used when it loads and decodes. The named `synth` preset (Web Audio oscillator/noise) plays only if the file is missing, fails to load or fails to decode, or if the format is unsupported. `synth: "none"` means silence on failure (music).
- `.ogg` is acceptable instead of `.mp3`; if both exist, list the `.mp3` and the engine may add the alternate via an optional `srcAlt`.
- If `bgm-gentle` is not delivered, remove its entry; the engine uses `music.default`.

### 5.6 Stored settings

`localStorage["bubble.settings.v1"]` holds only the settings object from §5.1 (ids, numbers, booleans). No names, no identifiers, no timestamps tied to a child. Corrupt or unknown values fall back to defaults field by field. A **Reset to defaults** button in the panel clears it.

URL overrides (optional, any subset): `?theme=squish-mosquitos|random`, `&bg=theme|random|<id>`, `&speed=slow|medium|fast`, `&count=3..10`, `&deck=cvc|sight|animals|colors|nature|mixed`, `&prompt=show-speak|speak-only|show-only`, `&round=5|8|10|endless`, `&sfx=0|1`, `&voice=0|1`, `&music=0|1`, `&seed=<int>` (deterministic Random choices and spawns for QA). URL overrides do not overwrite saved settings unless the player changes something in the panel.

## 6. Behaviour

### 6.1 Landing page (Game Hub) — `index.html`

Visual parity with `/workspace/bubble-design/` (`index.html`, `project-bubble-logo.svg`, `bubble-hub-desktop.png` 1440×900, `bubble-hub-tablet.png` 1024×768):

- **Backdrop:** vertical gradient `#DFF4FF` → `#F3FBFF` (56%) → `#FFF8E6`, soft white clouds, pale green rolling hills at the bottom, five translucent ambient bubbles slowly floating.
- **Top bar:** logo left (256 px wide desktop, 214 px tablet); centre age picker pill (white 92% panel, 3 px `#CFEAF9` border, pill radius) with three buttons **★ 1–2**, **★★ 3–4**, **★★★ 5–6**; right chunky yellow **Sound On / Sound Off** toggle (`#FFE169`→`#FFD03B`, lip `#DDA016`).
- **Hero card:** white-to-cream card, 4 px `#7ED4FC` border, 10 px `#47B4E8` bottom lip, 32 px radius; two columns (stage ≈1.38fr, copy 1fr). Left: rounded sky stage with rainbow, clouds, glossy bubbles. Right: yellow badge pill, title **Bubble Pop** (Fredoka 700, 54 px desktop / 44 px tablet, `#1D3557`), subtitle (Nunito 800, `#486581`), big glossy green **▶ PLAY** button (`#42E084`→`#20C266`, lip `#15994E`, white text).
- **Upcoming row:** three cards — **Feed the Critter** (peach, border `#FFC28C`, lip `#F0984F`), **Lily Pad Hop** (mint, border `#8CE0AE`, lip `#4EC17D`), **Firefly Jar** (lavender, border `#B5BBFF`, lip `#828BE8`), each with a **✦ Soon** badge and a coloured plus dot. Tapping wiggles the card and shows "‹Game› — Coming soon!" in the stage toast.
- **Typography:** Fredoka (display), Nunito (body), Baloo 2 (fallback display). **Self-hosted** from `assets/fonts/` (SIL OFL, recorded in `CREDITS.md`); no Google Fonts request, because the project forbids third-party tracking for children. System rounded fallbacks keep layout intact if a font fails.
- **Logo:** `project-bubble-logo.svg` — bubble-cluster emblem with smiling hero bubble, coral "PROJECT" pill, chunky blue "Bubble" sticker wordmark.

Milestone 1 adaptations (the reference defaults to ages 3–4 and single letters; Spec 001 targets age 5 whole words):

- The age picker defaults to **5–6** (active green state). The hero stage shows whole words **CAT**, **SUN**, **DOG** (the reference's own 5–6 state), badge **First Words • Ages 5–6**, subtitle **"Pop the floating word bubbles to read and hear the words!"**.
- Choosing **1–2** or **3–4** previews that age's stage art and copy from the reference (shapes; letters A, B, C) but the badge gains "Soon", and PLAY is replaced by a disabled-looking **Coming soon** button that only shows the toast "Ages ‹band› — coming soon!". Choosing 5–6 restores PLAY.
- **PLAY** (and tapping the hero stage) navigates to `game.html`.
- A **⚙ Customize** button sits beside PLAY (same chunky style, sky-blue `#4BC4FF`→`#1FA3EE`, lip `#1282C4`) and opens the settings panel (§6.4). Settings saved there are used when the game starts.
- The hub Sound toggle controls the master sound (all channels) and is stored in the same settings object; the game's Music toggle is separate.
- Decorative hero bubbles remain tappable for fun (pop + burst + synth pop), as in the reference.

Responsive:

| Viewport | Layout |
| --- | --- |
| ≥ 1121 px (desktop, e.g. 1440×900) | As the desktop reference. |
| 821–1120 px (tablet landscape, e.g. 1024×768) | As the tablet reference (compact sizes above). |
| ≤ 820 px (tablet portrait / phones, e.g. 768×1024, 390×844) | Top bar wraps and centres; hero becomes one column (stage above copy, centred); upcoming cards stack in one column; page scrolls vertically. |
| Short landscape phones (e.g. 844×390) | Desktop/tablet structure scaled down; vertical scroll allowed. |

No horizontal overflow at any width from 320 px up.

### 6.2 Bubble Pop game — `game.html`

Layout (landscape-first, works in portrait):

- **Background:** resolved background SVG, `position: fixed; inset: 0; object-fit: cover`.
- **HUD bar (top, ~12–16% height):** Home button (house icon, returns to `index.html`), star progress (★ filled per match, plus "3 / 8" text; in Endless a star count), **prompt banner** in the centre, **🔊 Hear it again** replay button, Pause button, Settings button.
- **Prompt banner:** large rounded white pill, 4 px `#7ED4FC` border. Show modes: "Find" in small text + the target word in very large Fredoka 700 `#1D3557` (min 48 px desktop, min 36 px on small screens). Speak Only: shows a large speaker icon and the text **Listen!** instead of the word.
- **Playfield:** the remaining area. Elements are `<button class="game-element">` with a minimum hit box of **96×96 CSS px** (larger than the visible sprite if needed via padding), `touch-action: manipulation`, `aria-label` = the word.
- **Word label:** absolutely positioned inside the sprite's safe zone from `theme.wordLabel`, Fredoka 700, colour `#1D3557`, with a white halo made from layered `text-shadow` (e.g. 0 0 3px #FFF repeated) so it stays readable over tinted sprite areas. When `badge: true`, a white rounded badge (`rgba(255,255,255,0.92)`) is drawn behind the word. Font size scales with element size and word length so 6-letter words (YELLOW, ORANGE, PURPLE, FLOWER) fit the safe zone; minimum rendered size 22 px on phones, 28 px on tablets/desktop.
- **Element size:** chosen so `count` elements fit without heavy overlap: about 150–190 px on 1024×768 at count 5, minimum 96 px. Elements never overlap the HUD.

Round flow:

1. **Start:** audio unlocks on the first tap anywhere (browsers require a gesture). The first target is chosen; the banner shows it and, if voice is on and prompt mode speaks, the word is spoken automatically.
2. **Spawn:** `count` elements enter with distinct words from the deck; at least one carries the target. Words on screen are unique where the deck allows (decks have ≥ 10 words and count ≤ 10).
3. **Motion** by theme (see §6.3). Elements that leave the playfield are recycled with a new word, keeping the count constant.
4. **Correct tap:** theme hit animation + hit effect SVG(s) at the element, theme hit SFX, one star awarded, element removed and replaced, next target chosen (not the same as the previous target), new prompt spoken.
5. **Wrong tap:** no buzzer, no lost stars, no game over. The tapped element wobbles (gentle left-right rotation, ~450 ms), plays the soft wrong-tap boop, and, if voice is on, says **"That's DOG. Find CAT!"** (Speak Only still gives this hint). Then the target prompt is repeated after the hint. The element stays in play.
6. **Fairness:** the target word is on screen at round start and after every target change within 1 s; if the target element leaves or is otherwise absent, a target element is (re)introduced within `maxTargetGapMs` (2500 ms). Distractors never replace the last target element.
7. **Pause:** Pause freezes motion and timers and shows a panel with **Keep Playing**, **Customize**, **Home**. The settings panel also pauses.
8. **Round complete** (matches = round length): playfield stops, celebration overlay with confetti, the celebration fanfare, big stars, heading **"Great job!"**, and three big buttons: **Play Again**, **Randomize Theme**, **Home**. Play Again restarts with the same settings (Random choices re-rolled). Randomize Theme picks a different random theme (and re-rolls background only if Background = Random), then starts. Home returns to the hub.
9. **Endless:** never shows completion automatically; the HUD shows a **Finish** button (flag icon) that opens the celebration screen.

Input: Pointer Events cover mouse, touch and pen. Keyboard: every element and control is a native button, reachable with Tab, activated with Enter/Space; Escape closes panels; P toggles pause. No double-tap zoom (`touch-action: manipulation`, viewport without disabling user zoom entirely), no text selection or long-press callout on the playfield (`user-select: none`, `-webkit-touch-callout: none`), no tap highlight.

Reduced motion (`prefers-reduced-motion: reduce`): ambient hub bubbles stop; game motion speed is multiplied by 0.5 and wobble/zigzag/hop amplitudes are halved; hit effects cross-fade instead of flying particles; celebration confetti becomes a static star burst. The game stays fully playable.

Speech: `window.speechSynthesis`, prefer an `en-US`/`en-CA`/`en-GB` voice, rate ≈ 0.85, pitch ≈ 1.05. A new utterance cancels the previous one. If speech synthesis is unavailable or no voices exist, the game continues silently and Show modes still display the word; in Speak Only with no speech available, the banner temporarily shows the word so the child is not stuck.

### 6.3 Themes and motion patterns

| Theme | Motion pattern | Behaviour | Correct-tap animation |
| --- | --- | --- | --- |
| Pop Bubbles | `float-up` | Rise from below the bottom edge to above the top edge with a slow horizontal sine sway (amplitude ≈ 18 px), slight scale "breathing". Recycle at the top. | Bubble scales up ~1.35 and fades; `pop-burst` sparkle ring expands and fades (~500 ms). |
| Squish Mosquitos | `zigzag-buzz` | Fly horizontally across the playfield (alternating directions per element) while zigzagging up and down (triangle/sine wave, amplitude ≈ 40–70 px) with a fast tiny jitter (±3 px, ~12 Hz) for a buzz feel. Sprite faces travel direction (left/right variants). | Sprite swaps to squished frame, `splat` appears, `dizzy-stars` circle above (~600 ms). |
| Scare Monsters | `hop-peek` | Each monster owns a spot: rises ("peeks") from behind the bottom edge or a low band, bobs/hops in place for a few seconds, ducks down, then reappears at another spot. Always at least partly visible and tappable while "up"; label stays readable while up. | Monster jumps up with a surprised face (`monster-surprised`), then `poof-cloud` + `confetti` (~650 ms). |

Motion is time-based (not frame-count-based) so speed is identical across refresh rates. Elements are clamped so their hit box stays inside the playfield horizontally.

### 6.4 Customize / Settings panel

Reachable from the hub (**Customize**), the pre-game/pause bar and the Pause panel. Implemented as a modal `<dialog>`-style panel (native `<dialog>` with `showModal()`), large touch controls (min 56 px), chunky pill option groups with the selected option highlighted, same visual language as the hub.

| Control | Options | Default |
| --- | --- | --- |
| Theme | Pop Bubbles, Squish Mosquitos, Scare Monsters, **Random** | Pop Bubbles |
| Background | **Theme Default**, Sunlit Meadow, Twilight Pond, Cozy Castle, Underwater Ocean, Starry Space, **Random** | Theme Default |
| Speed | Slow, Medium, Fast | Slow |
| Bubbles on screen (label "How many?") | stepper − / + from 3 to 10 | 5 |
| Words | CVC Words, Sight Words, Animals, Colors, Nature, Mixed / Random | CVC Words |
| Prompt | Show + Speak, Speak Only, Show Only | Show + Speak |
| Round length | 5, 8, 10, Endless | 8 |
| Sound Effects | on/off | on |
| Voice Prompts | on/off | on |
| Music | on/off | on |

Buttons: **Randomize** (random theme, random background, random speed, random count 3–8, random deck, random round length; prompt mode and audio toggles unchanged), **Reset to defaults**, **Done** (closes; starts/restarts the round if needed). Changes persist to `localStorage`.

"Show Only" is added beyond Spec 001's two prompt modes because it is useful for quiet classrooms and matches the parent/teacher panel; it does not remove either spec mode.

### 6.5 Audio behaviour

- Three independent channels: SFX, Voice, Music. Muting a channel stops it immediately (music pauses; speech cancels).
- Music starts after the first user gesture, loops, and ducks to ~40% volume while a voice prompt plays.
- One `AudioContext` is created lazily on first gesture. Decoded buffers are cached.
- Missing/undecodable files fall back to synth presets (§5.5) without console errors that fail QA; a single `console.info` is allowed, `console.error` and uncaught exceptions are not.

### 6.6 Kid-safe and technical constraints

- No accounts, analytics, tracking, ads, cookies, external links or third-party network requests (fonts self-hosted; all assets same-origin).
- Both pages: `<meta name="robots" content="noindex, nofollow">`, `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `lang="en"`.
- `.nojekyll` at the repo root.
- Zero `innerHTML`/`outerHTML`/`insertAdjacentHTML`/`document.write` in shipped HTML/JS (checked by `scripts/check-data.mjs`). SVG assets are loaded via `<img>` or CSS `background-image`, never inlined from fetched text.
- Relative paths only; no leading-`/` asset URLs.
- No personal information or secrets. Commit identity `tzpca <370948749+tzpca@users.noreply.github.com>`.
- `CREDITS.md` lists every sourced asset: file, title, creator, source URL, licence name and URL, modifications.

## 7. Quality requirements

- **Accessibility:** keyboard and touch operable, visible focus ring (4 px `#FF9F1C`, as the reference), readable text, contrast ≥ 4.5:1 for words and UI text, `aria-pressed`/`aria-label` on toggles, live region announces the target word and feedback, respects reduced motion.
- **Performance:** first load under ~2.5 MB including audio; SVG art; BGM ≤ ~1.5 MB per track; 60 fps motion on typical tablets (transform-only animation, no layout thrash); DPR independent.
- **Privacy and security:** no personal information or secrets; no collection of children's personal information; no third-party tracking or ads.
- **Compatibility:** current Chrome/Edge, Safari/iPadOS Safari, Firefox. Tablet landscape and desktop are primary; portrait and phones must work.

## 8. Testing

- **Data check:** `npm run check:data` → `node scripts/check-data.mjs`: JSON parses; ids unique; every referenced asset path exists; deck words are 3–6 uppercase letters; theme references valid background/audio/motion ids; no absolute asset paths or Google Fonts URLs in HTML/CSS; no `innerHTML` family calls in shipped files; `.nojekyll` present; `CREDITS.md` mentions every file in `assets/audio/`.
- **Unit tests:** `npm test` → `node --test tests/unit/`: settings merge/validation/clamping, URL overrides, Mixed deck union, target selection without immediate repeats, fairness rule, motion functions bounds, Randomize output ranges.
- **E2E:** `npm run test:e2e` → Playwright (Chromium + WebKit) against `npm run dev` locally and `BASE_URL=https://tzpca.github.io/bubble/` live. `@Test` writes independent tests from AC-1..AC-40.
- **CI:** existing `.github/workflows/ci.yml` runs install, build, unit and e2e scripts when present, plus the secret/PII scan.

### 8.1 Acceptance criteria (Milestone 1)

- **AC-1:** `index.html` loads over HTTP locally and (once Pages is enabled) at the Pages URL with HTTP 200 for the page and every referenced CSS, JS, font, SVG and JSON file; no 404s.
- **AC-2:** The hub visually matches the reference at 1440×900 and 1024×768: gradient sky backdrop with clouds, hills and ambient bubbles; logo top-left; age picker pill centred with 1–2, 3–4, 5–6; yellow Sound toggle top-right; hero card with sky-blue border and bottom lip; three upcoming cards (Feed the Critter, Lily Pad Hop, Firefly Jar) each with a "Soon" badge. Verified by screenshot comparison against `bubble-hub-desktop.png` / `bubble-hub-tablet.png`.
- **AC-3:** The hub uses the `project-bubble-logo.svg` logo (bubble-cluster emblem, coral PROJECT pill, blue "Bubble" wordmark) and the rounded Fredoka/Nunito typography, served from the site itself (no request to `fonts.googleapis.com` or `fonts.gstatic.com`).
- **AC-4:** On first visit the hub age picker has **5–6** active, and the hero shows whole words (CAT, SUN, DOG), badge "First Words • Ages 5–6". No single letters are shown in the default state.
- **AC-5:** Selecting 1–2 or 3–4 previews that band and shows it as coming soon; PLAY does not start a game for those bands. Selecting 5–6 restores an enabled PLAY.
- **AC-6:** Pressing PLAY on the hub opens `game.html` and a Bubble Pop round starts.
- **AC-7:** Tapping a "Soon" card wiggles it and shows a "<Game> — Coming soon!" message; it does not navigate.
- **AC-8:** The hub Sound toggle switches between "Sound On" and "Sound Off", updates `aria-pressed`, and the choice persists after reload and is respected in the game.
- **AC-9:** The hub has a Customize button that opens the settings panel; settings saved there apply to the next game start.
- **AC-10:** The settings panel is reachable from the hub, the game bar and the pause panel, and offers: Theme (3 themes + Random), Background (Theme Default + 5 backgrounds + Random), Speed (Slow/Medium/Fast), element count 3–10, Words (CVC, Sight, Animals, Colors, Nature, Mixed / Random), Prompt (Show + Speak, Speak Only, Show Only), Round length (5, 8, 10, Endless), and separate Sound Effects, Voice Prompts and Music toggles.
- **AC-11:** Default settings on a fresh profile: Pop Bubbles, Theme Default background, Slow, 5 elements, CVC Words, Show + Speak, round length 8, all audio on.
- **AC-12:** Settings persist across reloads via `localStorage` and contain no personal information; Reset to defaults restores AC-11 values.
- **AC-13:** URL overrides (e.g. `game.html?theme=scare-monsters&deck=colors&count=7`) apply for that session.
- **AC-14:** Randomize in the panel changes theme/background/speed/count/deck/round length to valid random values; over 20 presses each randomizable control takes more than one value.
- **AC-15:** With Theme = Random, rounds use randomly chosen themes; over 12 restarts at least 2 different themes appear (deterministic with `seed`).
- **AC-16:** Each theme is visually distinct: Pop Bubbles shows glossy bubble sprites, Squish Mosquitos shows cartoon mosquito sprites, Scare Monsters shows friendly monster sprites.
- **AC-17:** Motion is distinct per theme: bubbles drift upward with gentle sway (`float-up`); mosquitos travel sideways in a zigzag with a buzz jitter (`zigzag-buzz`); monsters hop/peek up, bob, and duck down (`hop-peek`). Verified by sampling element positions over time.
- **AC-18:** A correct tap plays the theme's own hit effect: bubble pop burst/sparkles; mosquito splat with dizzy stars; monster surprised reaction with poof cloud and confetti. The three effects are different assets.
- **AC-19:** A correct tap plays the theme's own hit sound (different audio key/file per theme), awards one star, removes the element, and advances to a new target word different from the previous one.
- **AC-20:** Background = Theme Default shows Sunlit Meadow for Pop Bubbles, Twilight Pond for Squish Mosquitos, and Cozy Castle for Scare Monsters.
- **AC-21:** Any background can be selected with any theme (e.g. Starry Space with Pop Bubbles, Underwater Ocean with Scare Monsters), and Background = Random picks backgrounds independently of theme.
- **AC-22:** Speed changes movement speed monotonically: measured average element speed Slow < Medium < Fast for each theme.
- **AC-23:** The number of elements on the playfield equals the configured count (3–10) during play, and stays constant as elements are tapped or leave.
- **AC-24:** Every word shown on elements and in the banner is a whole word of 3–6 letters from the selected deck; the CVC, Sight, Animals, Colors and Nature decks contain the words listed in DESIGN.md §5.4 (or Curator-approved equivalents); Mixed draws from more than one deck.
- **AC-25:** Show + Speak shows the target word in the banner and speaks it automatically when a target appears (speech synthesis called with the word) when Voice is on.
- **AC-26:** Speak Only does not display the target word in the banner (shows a listening cue such as "Listen!") but speaks it when Voice is on; words on the moving elements remain visible.
- **AC-27:** Show Only displays the target word and never speaks automatically.
- **AC-28:** The "Hear it again" replay button speaks the current target word again (when Voice is on) in every prompt mode.
- **AC-29:** A wrong tap never ends the game or removes stars: the tapped element wobbles, a soft boop plays (not a harsh buzzer), the tapped word and target are spoken as a hint when Voice is on, the target is repeated, and the element remains playable.
- **AC-30:** Fairness: the current target word is present on at least one element at round start and after each target change, and is never absent for more than 2.5 s, for every theme and count 3–10.
- **AC-31:** Word labels are legible: label text contrast against its immediate backing is ≥ 4.5:1, labels stay within the sprite's safe zone including 6-letter words, and the hit area of each element is at least 96×96 CSS px.
- **AC-32:** Round length 5, 8 and 10 end after exactly that many correct taps with a celebration screen showing "Great job!", stars, and buttons Play Again, Randomize Theme and Home; Endless never ends automatically and offers Finish.
- **AC-33:** On the celebration screen, Play Again starts a new round with the same settings, Randomize Theme starts a new round with a different theme, and Home returns to `index.html`.
- **AC-34:** Sound Effects, Voice Prompts and Music toggles work independently: turning one off silences only that channel; Music loops while on.
- **AC-35:** When a procured audio file is present it is requested and played; when an audio file is missing the game still gives audible feedback via synthesized fallback for SFX and continues without errors.
- **AC-36:** Pause stops element motion; Keep Playing resumes; Home from pause returns to the hub.
- **AC-37:** Pointer, touch and mouse taps all register hits; keyboard Tab + Enter/Space can operate controls and elements; there is no text selection or zoom jump on rapid taps.
- **AC-38:** With `prefers-reduced-motion: reduce`, hub ambient animation stops and game motion is slower and gentler, while the game remains fully playable.
- **AC-39:** At 1440×900, 1024×768, 768×1024, 390×844 and 844×390, the hub and the game have no horizontal overflow (`scrollWidth <= clientWidth`), and HUD, banner, panel and celebration buttons are fully visible and usable.
- **AC-40:** Across hub load, game load, a full round in each theme, opening/closing settings, and all prompt modes, there are zero uncaught exceptions, zero `console.error` messages, and zero failed same-origin requests (except deliberately missing-audio fallback tests).
- **AC-41:** Shipped HTML/JS contains no `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write`; both pages include `noindex, nofollow`; `.nojekyll` exists; asset paths are relative.
- **AC-42:** `CREDITS.md` records, for every file in `assets/audio/` and `assets/fonts/` and any sourced art, the filename, title, creator, source URL, licence name and licence URL, and whether it was modified.
- **AC-43:** Adding a new theme, background, deck or sound requires only new asset/data files and registry entries, not edits to engine modules (except a brand-new motion pattern or hit animation). Review check on the data-driven structure.
- **AC-44:** No personal information or secrets are introduced in files, output or the deployed site; no third-party network requests are made by the hub or game.

### 8.2 Playwright QA plan for `@Test`

Run locally (`npm run dev`, `BASE_URL=http://localhost:4173/`) and, after Pages is enabled, live (`BASE_URL=https://tzpca.github.io/bubble/`).

1. **Load & network:** collect responses, console errors, page errors on `index.html` and `game.html` (AC-1, AC-3, AC-40, AC-44). Assert no third-party hosts.
2. **Hub visuals:** screenshots at 1440×900 and 1024×768 compared with the reference images; check default 5–6 state and whole words (AC-2, AC-4).
3. **Hub interactions:** age picker bands, PLAY navigation, Soon cards, Sound toggle persistence, Customize open/save (AC-5..AC-9).
4. **Settings matrix:** enumerate every option of every control via UI and via URL overrides; reload to check persistence; reset (AC-10..AC-13). Randomize 20× (AC-14); Theme Random with seeds (AC-15).
5. **Themes:** for each theme, screenshot sprites, sample positions every 100 ms for 5 s to classify motion, tap a correct element (use `aria-label` = target word) and check effect nodes/classes and audio key via a request log or `data-sfx` attribute on the effect (AC-16..AC-19).
6. **Backgrounds:** Theme Default per theme, cross-pairings, Random (AC-20, AC-21).
7. **Speed/count:** measure displacement per second per speed; count elements for 3, 5, 10 (AC-22, AC-23).
8. **Decks & prompts:** read element labels for each deck; stub `speechSynthesis.speak` with `addInitScript` to record utterances for prompt modes, replay, hints (AC-24..AC-28).
9. **Wrong tap & fairness:** tap a distractor; check stars unchanged, wobble class, hint utterance; poll for target presence every 250 ms for 30 s per theme (AC-29, AC-30).
10. **Legibility & targets:** bounding boxes ≥ 96 px; computed colours for contrast; 6-letter word decks (Colors) (AC-31).
11. **Rounds:** play 5, 8, 10 rounds to completion; Endless + Finish; celebration buttons (AC-32, AC-33). Use touch via `hasTouch: true` contexts and mouse.
12. **Audio:** toggle channels; route-block one audio file to test fallback (AC-34, AC-35).
13. **Pause, input, reduced motion:** (AC-36..AC-38).
14. **Responsive:** five viewports, overflow checks, screenshots (AC-39).
15. **Static checks:** grep shipped files, meta robots, `.nojekyll`, relative paths, `CREDITS.md` (AC-41, AC-42); review data-driven structure (AC-43).

## 9. Open questions

- **Hosting:** GitHub Pages is not enabled/visible for `tzpca/bubble` (Pages API and public URLs return 404; the repo appears private). Enabling Pages, and any visibility change, needs the Owner's approval via the Project Manager. Until then the preview is a local static server.
- Should the hub age picker stay visible in Milestone 1 (kept for visual parity, non-5–6 bands "coming soon")? Default: keep.
- Should default Music be on? Default: on, at low volume (0.25), starting after first tap.
- Which BGM tracks are delivered (one or two) depends on `@Procurement`.
