# Hub Animated Character — implementation spec

<!-- Template from tzpca/agent-config/templates/SPEC_TEMPLATE.md. Author: @Code Planner. Save as specs/002-hub-animated-character.md in the project repo. -->

- **Repository:** `tzpca/bubble`, base `main` = `6f6b45a4260de8bae0c71587c744085f94e6648d`
- **Suggested branch:** `feat/hub-animated-character`
- **Requested by:** `@Project Bubble` (`ask-2fsx3k`, full-path testing workflow trial per `tzpca/agent-config` @ `9a08a7e`)
- **Status:** ready for Code

## 1. Goal & Non-Goals

**Goal**

- Add a lightweight, friendly animated mascot character to the Project Bubble hub (`index.html`) reusing existing SVG sprites (`monster-purple.svg` and `monster-surprised.svg`) with a gentle idle bounce and a tap/click surprised reaction.
- Exercise the full-path testing workflow (`@Code Planner` → `@Code` → GitHub Actions CI → `@Test` → `@Code Planner` merge gate) with permanent unit tests (`tests/unit/`), permanent black-box E2E tests (`tests/e2e/`), and a plain-English Test Catalog (`tests/README.md`).

**Non-goals**

- Do not create new artwork, modify existing SVG files, or run Blender.
- Do not change `game.html`, game engine mechanics, word decks, or repo visibility / GitHub Pages settings.
- Do not add any external libraries, CDNs, or third-party tracking.

## 2. Behavior, Copy & Assets

- **Behaviour:**
  - Inside `.hero-stage` on `index.html`, render an interactive button `[data-testid="hub-mascot"]` (`#hubMascot`, `type="button"`, `data-mood="idle"`) positioned cleanly in the lower-right area of the hero stage so it never overlaps or blocks the main Bubble Pop Play CTA.
  - Default idle state displays `assets/sprites/monsters/monster-purple.svg` with a gentle looping CSS idle bounce animation (`hub-mascot-idle`).
  - Clicking, tapping, or activating via keyboard (`Enter` / `Space`) switches `data-mood="surprised"`, swaps the image to `assets/sprites/monsters/monster-surprised.svg`, and triggers a brief hop reaction class (`.is-reacting`) for `900 ms`, then returns to `data-mood="idle"` and `assets/sprites/monsters/monster-purple.svg`. Repeated rapid taps restart the `900 ms` timer cleanly without getting stuck in `surprised`.
  - Under `@media (prefers-reduced-motion: reduce)`, continuous idle and hop CSS animations are disabled (`animation: none`), while tap/click still swaps the sprite (`idle` ↔ `surprised`) and resets after `900 ms`.
- **Copy:** Accessible label only: `aria-label="Say hi to the purple bubble monster"` (image inside has `alt=""` to avoid redundant announcement).
- **Assets:** Reuse existing tracked SVGs unchanged:
  - `assets/sprites/monsters/monster-purple.svg` (idle)
  - `assets/sprites/monsters/monster-surprised.svg` (surprised reaction)

## 3. Technical Contract

- **Files allowed to change:**

  | File | Change |
  | --- | --- |
  | `specs/002-hub-animated-character.md` | Commit this spec on the PR branch |
  | `index.html` | Add `<button type="button" class="hub-mascot" id="hubMascot" data-testid="hub-mascot" data-mood="idle" aria-label="Say hi to the purple bubble monster">` with `<img>` inside `.hero-stage` |
  | `assets/css/hub.css` | Style `.hub-mascot`, `.hub-mascot-img`, idle bounce & reaction hop keyframes, responsive sizing, and `prefers-reduced-motion: reduce` override |
  | `js/hub-character.js` | Pure ES module exporting `IDLE_SPRITE`, `REACT_SPRITE`, `REACT_DURATION_MS`, `createHubCharacterState`, `triggerReaction`, `resetReaction` |
  | `js/hub.js` | Wire `#hubMascot` pointer/keyboard activation using `js/hub-character.js` with pure DOM APIs (zero `innerHTML`) |
  | `tests/unit/hub-character.test.mjs` | Permanent Node unit tests (`node --test`) owned by `@Code` covering `AC-1` |
  | `tests/e2e/hub-character.spec.mjs` | Permanent black-box Playwright E2E tests owned and committed by `@Test` covering `AC-2`–`AC-5` |
  | `tests/README.md` | Plain-English Test Catalog from `/workspace/agent-config/templates/TESTS_README_TEMPLATE.md` (created by `@Code`, updated by `@Test`) |
  | `.github/workflows/ci.yml` | Exclude `*.svg` (and binary media/font files) from the `secret-and-pii-check` text scan so existing SVG sprites do not false-positive on the phone-number regex |

- **Files that must stay unchanged:** `game.html`, `js/engine/*`, `assets/sprites/*`, `data/*`.
- **Interfaces:**
  - `js/hub-character.js` exports:
    - `IDLE_SPRITE = "assets/sprites/monsters/monster-purple.svg"`
    - `REACT_SPRITE = "assets/sprites/monsters/monster-surprised.svg"`
    - `REACT_DURATION_MS = 900`
    - `createHubCharacterState()` → `{ mood: "idle", sprite: IDLE_SPRITE, taps: 0 }`
    - `triggerReaction(state)` → `{ mood: "surprised", sprite: REACT_SPRITE, taps: state.taps + 1 }`
    - `resetReaction(state)` → `{ mood: "idle", sprite: IDLE_SPRITE, taps: state.taps }`
- **Dependencies:** None (zero external libraries or CDNs).
- **Compatibility:** Modern desktop & mobile browsers (Chrome, Safari, Firefox); pure static ES modules.

## 4. Acceptance Criteria

Each criterion is checkable as pass or fail from outside the code and tagged with its required verification type: `[unit]`, `[e2e]`, `[ci]`, or `[manual-only: <reason>]`. Criteria tagged `[unit]` or `[e2e]` must become permanent tests committed to the repository and run in GitHub Actions CI.

- **AC-1 `[unit]`:** `js/hub-character.js` state helpers start in `mood: "idle"` with `assets/sprites/monsters/monster-purple.svg` and `taps: 0`; `triggerReaction(state)` returns `mood: "surprised"` with `assets/sprites/monsters/monster-surprised.svg` and increments `taps` without mutating the input state; `resetReaction(state)` returns `mood: "idle"` with `assets/sprites/monsters/monster-purple.svg` while preserving `taps`.
- **AC-2 `[e2e]`:** Loading `index.html` visibly renders `[data-testid="hub-mascot"]` inside `.hero-stage` with `data-mood="idle"` and `monster-purple.svg` loaded (`naturalWidth > 0`), with zero console/page errors and zero third-party network requests.
- **AC-3 `[e2e]`:** Clicking or keyboard-activating (`Enter` / `Space`) `[data-testid="hub-mascot"]` switches it to `data-mood="surprised"` with `monster-surprised.svg` loaded (`naturalWidth > 0`), and automatically returns it to `data-mood="idle"` and `monster-purple.svg` after ~`900 ms`, including after repeated rapid taps.
- **AC-4 `[e2e]`:** With `prefers-reduced-motion: reduce`, the character's continuous idle CSS animation is disabled (`animationName === "none"`), while activating `[data-testid="hub-mascot"]` still swaps to `data-mood="surprised"` and returns to `data-mood="idle"`.
- **AC-5 `[e2e]`:** Across desktop (`1440×900`), tablet (`1024×768`), and mobile (`390×844`) viewports, `[data-testid="hub-mascot"]` remains within the viewport with zero horizontal overflow (`scrollWidth <= innerWidth`) and does not obstruct the main Bubble Pop Play CTA (activating Play still navigates to `game.html`).
- **AC-6 `[e2e]`:** Existing Bubble Pop E2E tests (`tests/e2e/bubble.spec.mjs`) continue to pass with zero regressions.
- **AC-7 `[ci]`:** GitHub Actions CI (`.github/workflows/ci.yml`) passes both `build-and-test` (data check, unit tests, and Playwright E2E) and `secret-and-pii-check` with zero secrets/PII, zero SVG false positives, and noreply commit identity.
- **AC-8 `[manual-only: subjective animation feel on physical touchscreen]`:** Subjective visual charm and bounce timing feel on a real touchscreen device.

## 5. Guardrails & Release Gate

- **Guardrails:** Pure DOM (zero `innerHTML`), zero third-party tracking/CDNs/Google Fonts, commit identity `tzpca <370948749+tzpca@users.noreply.github.com>`, do not change repo visibility or Pages settings.
- **Tests:** Permanent unit tests in `tests/unit/hub-character.test.mjs` by `@Code`; permanent black-box E2E tests in `tests/e2e/hub-character.spec.mjs` by `@Test`; `tests/README.md` kept up to date by both; CI must pass.
- **Release gate:** Merge only after green GitHub Actions CI on the PR, `@Code Planner` review (verifying permanent unit + E2E tests and `tests/README.md`), and independent QA PASS from `@Test`.
- **Approval:** None beyond the merge gate (auto-merge allowed once verified).
- **Retry cap:** 3 fix cycles, then escalate to `@Code Planner`.
