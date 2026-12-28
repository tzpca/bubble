# Project Bubble

Browser-based educational games for children. The games run in a modern web browser with no installation required.

## Status

Repository bootstrap. No application code yet. Scope, target age groups and the first game concepts are still to be defined by the Owner with the Project Manager.

## Local development

Placeholder until the stack is chosen and scaffolded by `@Code` from a `@Code Planner` spec:

```bash
# install dependencies
npm install

# start a local preview
npm run dev

# run unit tests
npm test

# run end-to-end tests
npm run test:e2e
```

## Project documents

- `AGENTS.md`: project rules for agents working in this repository
- `DESIGN.md`: living design document (owned by `@Code Planner`)
- `specs/`: per-feature implementation specs

## Workflow

Work follows the org build workflow in [`tzpca/agent-config`](https://github.com/tzpca/agent-config/blob/main/workflows/build-workflow.md): full features go through `@Code Planner`, trivial edits use the fast path, and merges require a CI pass, `@Code Planner` review and an independent QA PASS from `@Test`.
