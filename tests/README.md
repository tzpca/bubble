# Test Catalog

<!-- Starter template from tzpca/agent-config/templates/TESTS_README_TEMPLATE.md. Keep this file up to date in the same PR whenever permanent tests are added, changed, or removed. -->

Plain-English inventory of every permanent automated test that runs in GitHub Actions CI for this repository.

## Permanent automated tests

| Test file | Type | What it verifies (plain English) | Owner |
| --- | --- | --- | --- |
| `tests/unit/engine.test.mjs` | Unit | Bubble Pop engine logic: settings validation, URL overrides, mixed word decks, target selection, fair spawning, motion patterns, and randomization. | `@Code` |
| `tests/unit/hub-character.test.mjs` | Unit | The hub mascot starts idle, becomes surprised and counts taps when activated, and returns to idle while keeping the tap count, without changing the previous state (`specs/archive/002-hub-animated-character.md` AC-1). | `@Code` |
| `tests/e2e/bubble.spec.mjs` | E2E | Milestone 1 (`DESIGN.md`) hub and Bubble Pop game: loading, age selection, sound and settings, themes, backgrounds, word decks, prompts, rounds, keyboard and touch input, reduced motion, responsive layouts, privacy and static safety. | `@Code` |
| `tests/e2e/hub-character.spec.mjs` | E2E | The hub animated mascot renders idle inside the hero stage with the purple monster sprite, becomes surprised then returns to idle after click, keyboard, and touch, restarts the reaction on rapid taps, disables continuous idle animation under reduced motion while still swapping sprites, and stays in the viewport without covering the Play button on desktop, tablet, and mobile (`specs/archive/002-hub-animated-character.md` AC-2–AC-5). | `@Test` |

## Manual-only or intentionally not automated

- `specs/archive/002-hub-animated-character.md` AC-8: subjective visual charm and bounce timing of the hub mascot on a real touchscreen device.

## How to run

- Unit tests: `npm test`
- End-to-end tests: `npm run test:e2e`
- CI workflow: `.github/workflows/ci.yml`
