# Project Bubble — Design

This document describes the design of Project Bubble (browser-based educational games for children) as implemented. It is a living document owned by `@Code Planner`. Update it in the same pull request as any change that alters behaviour, structure or decisions.

**Status:** Initial placeholder. Nothing is implemented yet; `@Code Planner` will flesh this out once the Owner confirms scope.

## Decision log

| Date | Decision |
| --- | --- |
| 2026-12-28 | Repository bootstrapped with starter files. No technical decisions made yet. |

## 1. Goals

- Educational games for children that run in a modern web browser with no installation.
- Simple, age-appropriate interaction that works on desktop and touch devices.

## 2. Non-goals

- To be defined by the Owner and `@Code Planner`.

## 3. Files

| Path | Purpose |
| --- | --- |
| `README.md` | Project overview |
| `AGENTS.md` | Project rules for agents |
| `DESIGN.md` | This document |
| `specs/` | Per-feature implementation specs |
| `.github/workflows/ci.yml` | CI workflow |

## 4. Architecture

Not yet decided. To be defined by `@Code Planner`.

## 5. Data

Not yet decided. Default expectation: game progress, if stored at all, stays in the browser and contains no personal information.

## 6. Behaviour

Not yet defined. Game concepts and target age groups are pending Owner input.

## 7. Quality requirements

- **Accessibility:** keyboard and touch operable, readable text, sufficient contrast, respects reduced-motion preferences.
- **Performance:** fast load on typical home and school devices and connections.
- **Privacy and security:** no personal information or secrets; no collection of children's personal information, no third-party tracking or ads.

## 8. Testing

- Unit tests: to be defined (expected `npm test`).
- Functional / E2E tests: to be defined (expected `npm run test:e2e`).
- CI: `.github/workflows/ci.yml`

## 9. Open questions

- Target age range(s)?
- Which subjects and first game concepts?
- Technology stack (plain HTML/CSS/JS, a framework, or a game engine)?
- Hosting and preview target?
- Supported browsers and devices (desktop, tablet)?
