# Project Bubble

Browser-based educational games for children. Zero build step, pure vanilla HTML/CSS/ES modules, self-hosted OFL fonts, zero third-party tracking or external requests.

## Milestone 1: Game Hub + Bubble Pop (Ages 5–6)

- **Landing Page (`index.html`):** Game Hub defaulting to **Ages 5–6** with whole words (`CAT`, `SUN`, `DOG`), interactive decorative hero bubbles, master Sound toggle, Customize dialog, and Coming Soon tiles.
- **Bubble Pop (`game.html`):** Modular, data-driven tap-the-word engine supporting:
  - **3 themes** (`Pop Bubbles`, `Squish Mosquitos`, `Scare Monsters`, plus `Random`), each with distinct sprites, motion patterns (`float-up`, `zigzag-buzz`, `hop-peek`), hit animations, hit effects, and SFX keys.
  - **5 calm backgrounds** (`Sunlit Meadow`, `Twilight Pond`, `Cozy Castle`, `Underwater Ocean`, `Starry Space`), selectable independently or as `Theme Default` / `Random`.
  - **5 whole-word decks** (3–6 uppercase letters, ≥10 words each: `CVC Words`, `Sight Words`, `Animals`, `Colors`, `Nature`) plus `Mixed / Random`.
  - **3 prompt modes** (`Show + Speak`, `Speak Only`, `Show Only`) with Web Speech API + replay button + gentle wrong-tap spoken hints.
  - **Independent audio channels** (Sound Effects, Voice Prompts, Music) with Web Audio synthesized SFX fallback.
  - **Persistence & URL overrides:** `localStorage["bubble.settings.v1"]` plus `?theme=`, `?bg=`, `?deck=`, `?speed=`, `?count=`, `?prompt=`/`?mode=`, `?round=`/`?rounds=`, `?sfx=`, `?voice=`, `?music=`, `?seed=`.

## Local development

```bash
# install Playwright test tooling
npm install

# validate data, assets, credits, and static constraints
npm run build

# start local static preview on http://localhost:4173/
npm run dev

# run Node unit tests
npm test

# run Playwright E2E QA suite
npm run test:e2e
```

## Project documents

- `DESIGN.md`: compact design guardrails (owned by `@Code Planner`)
- `CREDITS.md`: source and licence attribution for all shipped assets
- `AGENTS.md`: project rules for agents working in this repository
- `specs/`: active per-feature implementation specs and `specs/TEMPLATE.md`; merged specs are in `specs/archive/`
