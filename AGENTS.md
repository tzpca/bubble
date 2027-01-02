# AGENTS.md — Project Bubble

<!-- From tzpca/agent-config/templates/AGENTS_TEMPLATE.md. -->

Project rules for `tzpca/bubble`. Org-wide rules live in `tzpca/agent-config` (`AGENTS.md`, `roster.yaml`, `workflows/build-workflow.md`). If this file conflicts with a direct instruction from the Owner, the Owner's instruction wins.

## Project

- **Purpose:** Browser-based educational games for children: a game hub and a modular, configurable tap-the-word engine (Bubble Pop) for ages 5–6.
- **Owner bot:** `project-bubble` (Project Manager for Project Bubble, listed in `tzpca/agent-config/roster.yaml`).
- **Live site / preview:** https://tzpca.github.io/bubble/ (GitHub Pages, deployed from `main`)
- **Design:** `DESIGN.md` (compact guardrails, owned by `@Code Planner`)
- **Specs:** `specs/` (active work only; merged specs go to `specs/archive/`)

## Setup and commands

```bash
npm ci                 # install dev dependencies (@playwright/test)
npm run build          # data, asset, credits and static-safety checks (scripts/check-data.mjs)
npm test               # Node unit tests (tests/unit/)
npm run test:e2e       # Playwright end-to-end tests (tests/e2e/, Chromium)
npm run dev            # local static preview on http://localhost:4173/ (ES modules and fetch need a server, not file://)
BASE_URL=https://tzpca.github.io/bubble/ npm run test:e2e   # run E2E against the live site
```

## Layout

| Path | Purpose |
| --- | --- |
| `index.html` | Game hub |
| `game.html` | Bubble Pop game page (engine host) |
| `js/hub.js`, `js/hub-character.js` | Hub behaviour and hub mascot |
| `js/engine/` | Game engine modules (`dom.js` is the only place DOM nodes are created) |
| `assets/` | Self-hosted fonts, SVG sprites, backgrounds, effects, UI icons and audio |
| `data/` | Defaults, theme, background, audio and word-deck registries |
| `CREDITS.md` | Source and licence of every sourced asset |
| `scripts/check-data.mjs` | Node data/asset/static-safety validator (no dependencies) |
| `tests/unit/`, `tests/e2e/`, `tests/README.md` | Node unit tests, Playwright E2E tests, test catalog |
| `.github/workflows/ci.yml` | CI: `build-and-test` and `secret-and-pii-check` |
| `DESIGN.md`, `README.md` | Guardrails; usage and feature documentation |
| `specs/`, `specs/TEMPLATE.md`, `specs/archive/` | Active specs, spec template, archived merged specs |

## Rules for this project

- Follow the v2 build workflow in `tzpca/agent-config/workflows/build-workflow.md`. The
  full path uses a frozen spec and independent QA by `@Test`. The fast path (copy/doc
  tweaks, CI/config tweaks, test-only fixes, small single-concern bugfixes) goes Project
  Manager → Code → Code Planner, with no spec and no `@Test`.
- Code and permanent tests are the source of truth for what this project does. Keep `DESIGN.md` a compact guardrail document; update it in place only when architecture, constraints or hard-to-reverse decisions change.
- `specs/` holds only active full-path work; archive merged specs to `specs/archive/` or delete
  them. Fast-path changes use the intake Issue and have no spec file.
- Track tasks, bugs and blockers in GitHub Issues; use the pointer handoffs in `tzpca/agent-config/standards/handoffs.md`.
- Commit as `tzpca <370948749+tzpca@users.noreply.github.com>`.
- No personal information, secrets, UUIDs or internal agent IDs in code, docs, data files or commits.
- Static HTML, CSS and native ES modules only: no framework, bundler, build step, backend or canvas.
- Pure DOM: never use `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write` in shipped HTML/JS.
- Child privacy: no collection of personal information from players, no accounts or sign-ups, no third-party tracking, ads, analytics, CDNs or Google Fonts, and no external links or purchases aimed at children, unless the Owner explicitly approves otherwise. Fonts stay self-hosted; all asset paths stay relative.
- The audience is children: content, copy and visuals must be age-appropriate, and copy is reviewed by `@Curator` and visuals by `@Graphic Designer` when needed.
- Standing rule from the Owner: because this is a kids' game, make extensive use of `@Graphic Designer` for sprites, backgrounds and visual effects, and of `@Procurement` for finding raw graphic sources and royalty-free sound effects and music. Record the source and licence of any sourced asset in `CREDITS.md`.
- Games must work with keyboard and touch, be readable and accessible, and respect reduced-motion preferences.
- Keep both pages' `noindex, nofollow` meta tags and `.nojekyll`.
- Do not change repository visibility or GitHub Pages settings without the Owner's approval.

## Release

- Merge requires CI pass (`build-and-test` and `secret-and-pii-check`) and `@Code Planner` review.
  The full path also requires independent QA PASS from `@Test`; the fast path does not. Verified
  pull requests may be merged automatically once green.
- On the full path, `@Test` must not re-run suites that CI already passed on the exact PR head SHA;
  its independent QA covers checks that CI does not cover.
- Merging to `main` publishes the site on GitHub Pages automatically. Production deploys that change repository visibility or Pages settings require the Owner's approval.
