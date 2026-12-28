# AGENTS.md — Project Bubble

Project rules for `tzpca/bubble`. Org-wide rules live in `tzpca/agent-config` (`AGENTS.md`, `roster.yaml`, `workflows/build-workflow.md`). If this file conflicts with a direct instruction from the Owner, the Owner's instruction wins.

## Project

- **Purpose:** Browser-based educational games for children.
- **Owner bot:** Project Manager for Project Bubble
- **Live site / preview:** none
- **Design:** `DESIGN.md`
- **Specs:** `specs/`

## Setup and commands

Placeholder until the stack is scaffolded:

```bash
npm install        # install dependencies
npm run build      # build
npm test           # unit tests
npm run test:e2e   # e2e tests
npm run dev        # local preview
```

## Layout

| Path | Purpose |
| --- | --- |
| `README.md` | Project overview |
| `AGENTS.md` | Project rules for agents |
| `DESIGN.md` | Living design document (owned by `@Code Planner`) |
| `specs/` | Per-feature implementation specs |
| `.github/workflows/ci.yml` | CI: build, tests, secret/PII scan |

## Rules for this project

- Follow the v2 build workflow: full features through `@Code Planner`, trivial edits on the fast path.
- Keep `DESIGN.md` current; add a decision-log row for each merged change.
- Commit as `tzpca <370948749+tzpca@users.noreply.github.com>`.
- No personal information or secrets in code, docs, data files or commits.
- The audience is children: content, copy and visuals must be age-appropriate, and copy is reviewed by `@Curator` and visuals by `@Graphic Designer` when needed.
- Standing rule from the Owner: because this is a kids' game, make extensive use of `@Graphic Designer` for sprites and visual assets, and of `@Procurement` for finding raw graphic sources and royalty-free sound effects and music. Record the source and licence of any sourced asset.
- Child privacy: no collection of personal information from players, no accounts or sign-ups, no third-party tracking, ads or analytics, and no external links or purchases aimed at children, unless the Owner explicitly approves otherwise.
- Games must work with keyboard and touch, be readable and accessible, and respect reduced-motion preferences.

## Release

- Merge requires CI pass, `@Code Planner` review and independent QA PASS from `@Test`.
- Production deploys and any change of repository visibility require the Owner's approval.
