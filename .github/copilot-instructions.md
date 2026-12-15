# Copilot instructions

This is a zero-dependency TypeScript masonry layout library. One algorithm in
`src/core/` drives the Vanilla, React, Vue and Angular adapters.

- Fixes to shared behavior belong in `src/core/`, never in a single adapter.
- `core/model` is pure; `core/lib` holds browser primitives; `core/engine` writes
  DOM; adapters import only from the `src/core` barrel. `npm run check:arch`
  enforces this.
- Before changing docs, options, version or adapter details, edit the source and
  run `npm run docs:ai`; `llms.txt`, `llms-full.txt`, `docs/ai/SKILL.md` and
  `docs/ai/catalog.json` are generated.
- Run `npm run verify` before proposing a change. It covers lint, formatting, AI
  docs, architecture, all typechecks, tests, build, size and package integrity.
- Do not edit `dist/`; it is build output.
- See `AGENTS.md` for the full repository guide and `ARCHITECTURE.md` for the
  layout map.
