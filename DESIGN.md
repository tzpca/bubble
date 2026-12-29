# Project Bubble — Design

<!-- Guardrail document owned by @Code Planner, in the format of tzpca/agent-config/templates/DESIGN_TEMPLATE.md. -->

**Code and permanent tests are the sole source of truth for what the project does.** `DESIGN.md` is a compact guardrail document for what code alone cannot express: principles, goals and non-goals, module boundaries, hard constraints and hard-to-reverse decisions. Do not list features, files or user flows here. Update it in place only when architecture, module boundaries, constraints or hard-to-reverse decisions change—never as a per-PR changelog. Feature behaviour and content details live in `README.md`, `CREDITS.md` and the archived specs in `specs/archive/`.

## Design principles

- Kid-first and safe: simple, age-appropriate interaction for children, with nothing that collects data, tracks, advertises or links away.
- Content is data: themes, backgrounds, word decks, audio and defaults live in JSON registries and asset files, so new themes, decks and ages plug in without engine changes.
- Keep it simple and static: plain HTML, CSS and native ES modules, no framework, no build step, no backend.
- Pure DOM rendering: every node is created with DOM APIs and `textContent`, never by parsing HTML strings.
- Prefer safe, accessible defaults: keyboard and touch support, large targets, readable text, reduced-motion support and graceful fallbacks when audio or speech is unavailable.

## Goals & Non-goals

**Goals**

- Educational browser games for children that need no installation and work on desktop, tablet and touch devices.
- A game hub (`index.html`) and a modular, configurable tap-the-word engine (`game.html`, Bubble Pop) for ages 5–6.
- Art, audio and content as swappable data and assets so later ages (1–4: shapes, colours, letters, numbers; 6+: longer words, simple maths) and new games can be added without engine rewrites.

**Non-goals**

- Accounts, progress tracking across devices, analytics, ads, external links or purchases.
- A build step, framework, canvas/WebGL renderer or game engine.
- Third-party CDNs, Google Fonts or any third-party network request.
- Recorded human voice audio (spoken prompts use the browser Web Speech API).

## Architecture & Module Boundaries

- **Pages:** `index.html` (hub, driven by `js/hub.js` and `js/hub-character.js`) and `game.html` (engine host).
- **Engine (`js/engine/`):** `main.js` boots and loads registries; `dom.js` is the only place DOM nodes are created; `registry.js` fetches and validates `data/*.json`; `settings.js` resolves defaults, `localStorage` and URL overrides; `deck.js`, `spawner.js`, `motion.js`, `round.js`, `prompt.js`, `audio.js` and `theme.js` own one concern each; `ui/` holds the HUD, config panel and celebration screen. Engine modules never hard-code theme ids, asset paths or words; everything comes from registries.
- **Data (`data/`):** `defaults.json`, `themes.json`, `backgrounds.json`, `audio.json` and `decks/`. Data is fetched at runtime, so previews need a static server.
- **Assets (`assets/`):** self-hosted fonts, SVG sprites, backgrounds, effects and UI icons, and procured audio files. `CREDITS.md` records the source and licence of every sourced asset.
- **Tooling (development only):** `scripts/check-data.mjs`, `tests/unit/`, `tests/e2e/` and `.github/workflows/ci.yml`. None of it is loaded by any page.

## Hard Constraints & Invariants

- **Stack and dependencies:** static HTML, CSS and native ES modules only; no bundler, framework, runtime dependencies or canvas. The only dev dependency is `@playwright/test`.
- **Pure DOM:** zero `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write` in shipped HTML/JS (checked by `scripts/check-data.mjs`). SVG assets load via `<img>` or CSS `background-image`, never inlined from fetched text.
- **No third-party requests:** no CDNs, Google Fonts, tracking, analytics, ads or cookies. Fonts are self-hosted from `assets/fonts/` (SIL OFL); all assets are same-origin.
- **Paths:** relative URLs only (`./assets/...`, `./data/...`), so the site works under the GitHub Pages project path `/bubble/`. Keep `.nojekyll`.
- **Child privacy:** no collection of personal information, no accounts or sign-ups, no external links or purchases aimed at children. `localStorage["bubble.settings.v1"]` holds only settings (ids, numbers, booleans), never names or identifiers.
- **Search engines:** both pages keep `<meta name="robots" content="noindex, nofollow">`.
- **Assets and audio sourcing:** make extensive use of `@Graphic Designer` for sprites, backgrounds and effects, and of `@Procurement` for royalty-free sound effects and music. Record the source and licence of every sourced asset in `CREDITS.md`.
- **Content:** the audience is children; copy and visuals must be age-appropriate, reviewed by `@Curator` and `@Graphic Designer` when needed.
- **Accessibility:** keyboard and touch operable, visible focus, readable text with contrast ≥ 4.5:1 for words and UI text, accessible names and `aria-pressed` on toggles, and reduced-motion support.
- **Performance:** first load under ~2.5 MB including audio; transform-only animation for smooth motion on tablets.
- **Privacy and security:** no personal information, secrets, UUIDs or internal agent IDs in code, docs, data or commits. Commit as `tzpca <370948749+tzpca@users.noreply.github.com>`.
- **Repository settings:** do not change repository visibility or GitHub Pages settings without the Owner's approval.

## Testing & CI

- Data check: `npm run build` (= `npm run check:data`, `node scripts/check-data.mjs`) — JSON, asset paths, credits, relative paths, no Google Fonts, no `innerHTML` family calls, `.nojekyll`.
- Unit tests: `tests/unit/` — `npm test`
- E2E tests: `tests/e2e/` — `npm run test:e2e` (Playwright, Chromium)
- Test catalog: `tests/README.md`
- CI: `.github/workflows/ci.yml` runs `build-and-test` and `secret-and-pii-check` on pull requests and pushes to `main`.

## Active Decisions

| ID | Date | Decision | Alternatives rejected | Status |
| --- | --- | --- | --- | --- |
| D-001 | 2026-12-27 | Zero-build static site: vanilla HTML/CSS/ES modules with JSON registries, hub at `index.html`, game at `game.html`. | A framework, bundler or game engine; canvas rendering. | Active |
| D-002 | 2026-12-27 | Themes, backgrounds, decks and audio are data-driven registries, so new content plugs in without engine changes. | Hard-coding themes and words in engine modules. | Active |
| D-003 | 2026-12-27 | Pure DOM construction through `js/engine/dom.js`; no HTML-string sinks. | `innerHTML` templating (injection risk). | Active |
| D-004 | 2026-12-27 | Self-hosted OFL fonts and same-origin assets only; no third-party requests. | Google Fonts or CDN assets (third-party requests for children). | Active |
| D-005 | 2026-12-27 | Settings persist in `localStorage["bubble.settings.v1"]` with URL query overrides for QA and sharing a setup. | Server-side storage or accounts. | Active |
| D-006 | 2026-12-27 | Spoken prompts use the browser Web Speech API with a graceful no-voice fallback. | Recorded human voice audio. | Active |
| D-007 | 2026-12-27 | Every sourced asset is attributed in `CREDITS.md`; art from `@Graphic Designer`, audio via `@Procurement`. | Untracked asset sources. | Active |
| D-008 | 2026-12-28 | Tests: dependency-free `scripts/check-data.mjs`, Node unit tests and Playwright E2E, all run by GitHub Actions CI with a secret/PII scan. | Local-only or manual testing. | Active |

<details>
<summary>Archived decisions</summary>

Earlier decision log, kept for history. Feature changes are recorded in git history, merged PRs and `specs/archive/`.

| Date | Decision |
| --- | --- |
| 2026-12-28 | Repository bootstrapped with starter files. No technical decisions made yet. |
| 2026-12-27 | Milestone 1 design: zero-build static site (vanilla JS ES modules + JSON registries), hub at `index.html`, game at `game.html`, data-driven themes/backgrounds/decks/audio, self-hosted fonts, pure DOM construction, `CREDITS.md` attribution. Spec 001. |

</details>
