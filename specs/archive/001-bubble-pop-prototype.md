# Spec 001: Bubble Pop Prototype (Age 5 Words + Configurable Themes & Controls)

## Goal
Build the first playable browser prototype of **Project Bubble** (`tzpca/bubble`): the **Landing Page (Game Hub)** + a **Bubble Pop** tap-to-match word game tailored for **age 5** (whole words, not single characters), built on a modular, configurable engine so themes, backgrounds, sprites, audio, speed, and density can be selected or randomized.

## Visual Reference
- Landing page & logo prototype on the shared machine: `/workspace/bubble-design/` (`index.html`, `project-bubble-logo.svg`, `bubble-hub-desktop.png`, `bubble-hub-tablet.png`).
- Keep the clean, high-contrast, kid-safe look and modular asset separation so artwork and themes are easy to swap and upgrade later.

## Target Audience (Prototype v1)
- **Age 5 (early readers / kindergarten):** whole words rather than single letters.
- **Word decks (swappable data files):**
  - CVC phonics words (e.g., `CAT`, `DOG`, `SUN`, `BUG`, `HAT`, `PIG`, `CUP`, `BED`, `FOX`, `MAP`)
  - Kindergarten sight words (e.g., `THE`, `AND`, `PLAY`, `JUMP`, `LOOK`, `BLUE`, `STAR`, `FISH`, `COME`, `GOOD`)
  - Themed packs (e.g., Animals, Colors, Nature) + a `Mixed / Random` option
- Architecture should keep content decks decoupled from game logic so ages 1–4 (shapes, colors, letters, numbers) and age 6+ (longer words, simple math) plug in later without refactoring.

## Core Gameplay Loop
1. **Prompt:** A large, high-contrast target word banner shows the current target word and speaks it aloud automatically (with a big "Hear it again" replay button).
2. **Moving targets:** Elements carrying words move across the playfield according to the active theme's motion style (e.g., floating upward, buzzing around, bobbing/peeking).
3. **Guaranteed fairness:** The spawner guarantees the target word appears regularly so a child is never stuck waiting.
4. **Right tap:** Plays the theme-specific hit animation (pop / squish / scare-poof), plays the matching SFX, awards a star, and advances to the next target word.
5. **Wrong tap (gentle & educational):** No harsh buzzers or game-overs. The tapped element gives a gentle wobble + soft boop, and optionally speaks the tapped word (e.g., "That's DOG—find CAT!") so mistakes reinforce reading.
6. **Round completion:** After reaching the configured target count (or in Endless mode), show a joyful celebration screen with big buttons: **Play Again**, **Randomize Theme**, and **Home**.

## Configurability & Variations (Selectable or Random)
Provide a clean, accessible **Customize / Settings** panel (reachable from the landing page and pre-game/pause bar, with a one-tap **Randomize** option and `localStorage` persistence—zero accounts, zero PII):

### 1. Action / Sprite Themes (Selectable or `Random` per round)
Designed as pluggable theme configs (`id`, `label`, `spriteSet`, `motionPattern`, `hitEffect`, `sfxKey`, `defaultBackgroundId`):
- **Pop Bubbles:** Glossy floating soap bubbles drifting upward → sparkle pop burst.
- **Squish Mosquitos:** Silly cartoon mosquitos/bugs zipping and bobbing → comical splat + dizzy stars.
- **Scare Monsters:** Goofy friendly monsters bouncing or peeking → surprised jump + confetti poof.
- *(Extensible for future themes like Catch Fireflies, Pop Balloons, etc.)*

### 2. Backgrounds / Scenes (Selectable, `Match Theme`, or `Random`)
- **Sunlit Meadow / Rainbow Sky** (default for Pop Bubbles)
- **Twilight Pond / Swamp** (default for Squish Mosquitos)
- **Cozy Silly Castle / Bedroom** (default for Scare Monsters)
- Optional extra scenes (e.g., Underwater Ocean, Starry Space) selectable independently of the sprite theme.

### 3. Gameplay & Difficulty Controls
- **Speed:** Slow / Medium / Fast (or continuous slider controlling movement speed).
- **Number of elements on screen:** Configurable range (e.g., `3` to `10`, default `5`).
- **Word deck:** CVC Words, Sight Words, Animals, Colors, or Mixed/Random.
- **Prompt mode:** `Show + Speak` (default) or `Speak Only` (listening challenge with replay button).
- **Round length:** `5`, `8`, `10` matches, or `Endless` free-play.
- **Audio controls:** Independent toggles for **Sound Effects**, **Voice Prompts**, and **Background Music** (all clean mute).

## Specialist & Asset Rules (Owner Standing Requirement)
- Make extensive use of **@Graphic Designer** for sprites, characters, hit effects, and backgrounds (clean, modular SVG/sprite assets).
- Make extensive use of **@Procurement** for finding royalty-free sound effects (bubble pop, mosquito squish, monster scare/giggle, gentle wrong-tap boop, celebration fanfare) and cheerful loopable background music, recording exact sources and licences in the repository.

## Kid-Safe & Technical Constraints
- Browser-based, touch-first (tablet landscape & desktop), large forgiving hit targets, pointer events, no accidental text selection or zoom.
- Respect `prefers-reduced-motion`.
- Strictly kid-safe: no accounts, no analytics/tracking, no ads, no personal data collection.
- Follow `/workspace/agent-config/` standards (git identity `tzpca <370948749+tzpca@users.noreply.github.com>`, CI checks, independent QA by `@Test`).
