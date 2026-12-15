# Release checklist

This repository publishes `masonry-snap-grid-layout` to npm from a git tag. The
tag-triggered workflow in `.github/workflows/release.yml` runs the full gate,
publishes with npm provenance, and creates a GitHub Release with generated notes.

## Before the release

1. Work on `main` with a clean tree: `git status --short` must be empty.
2. Decide the version. Breaking API changes require a major bump; new opt-in
   features are minor; fixes alone are a patch.
3. Update `CHANGELOG.md`: move entries from `[Unreleased]` into a dated version
   section and add a short summary of what changed.
4. Bump `version` in `package.json` and commit the updated `package-lock.json`.
5. If public behavior, options, adapter support or version text changed, update
   the source docs and run `npm run docs:ai`. Commit the generated
   `llms.txt`, `llms-full.txt`, `docs/ai/SKILL.md` and `docs/ai/catalog.json`
   alongside the source change.
6. Confirm README numbers: tests, bundle sizes and adapter matrix.

## Verify locally

```bash
npm ci
npm run verify
npm pack --dry-run
```

`npm run verify` runs lint, formatting, AI-doc freshness, architecture checks,
all four typechecks, tests with coverage thresholds, the build, the size gate, the
no-eval guard, packed-tarball export checks, `publint`, and ESM type-resolution
checks. `npm pack --dry-run` prints the exact published file list; the AI docs and
`src/angular` with its `src/core` dependencies must be present.

## Tag and publish

```bash
git add -A
git commit -m "chore: release v1.4.0"
git tag -a v1.4.0 -m "v1.4.0"
git push origin main --follow-tags
```

Pushing the `v*` tag starts the release workflow. It runs `npm run verify` again,
then `npm publish --provenance --access public` and creates the GitHub Release.

> Note: npm versions 1.3.0 and 1.3.1 were published without matching git tags.
> Tag `v1.4.0` at the commit that bumps the version; do not backfill old tags,
> as they would point at the wrong commits.

### One-time repository setup

- In npm, configure a **trusted publisher** for this repository and workflow
  (`.github/workflows/release.yml`, environment `npm`). This lets the workflow
  publish with provenance without a long-lived token.
- Alternatively, set an `NPM_TOKEN` repository secret for an account with
  publish rights; the workflow passes it as `NODE_AUTH_TOKEN`.
- The workflow needs `contents: write` for the GitHub Release and `id-token:
write` for provenance. Both are declared in the workflow.

## After publishing

- Confirm `npm view masonry-snap-grid-layout version` matches the tag.
- Confirm the GitHub Release notes and assets.
- Check the README badge links still resolve (`publish.yml` remains the CI badge
  workflow).
- If a release must be undone, use `npm deprecate <name>@<version> <reason>`
  rather than republishing the same version number.
