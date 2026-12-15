# Security Policy

## Supported versions

| Version | Supported          |
| ------- | ------------------ |
| 1.4.x   | :white_check_mark: |
| 1.3.x   | :white_check_mark: |
| < 1.3.0 | :x:                |

The package has **no runtime dependencies**, so most supply-chain issues cannot
reach it. CI also verifies that shipped source and build output contain no
dynamic code execution (`npm run check:eval`). Security-relevant changes are
release-blockers and are listed in `CHANGELOG.md`.

## Reporting a vulnerability

Please report vulnerabilities privately instead of opening a public issue:

1. Use GitHub's **Report a vulnerability** button on the repository's Security
   tab (preferred), or email `arkhachats@gmail.com` with the subject
   `SECURITY: masonry-snap-grid-layout`.
2. Include the affected version, a minimal reproduction, the impact, and any
   suggested fix.
3. Do not disclose the issue publicly until a fix has been released.

## What to expect

- **Acknowledgement:** within 7 days.
- **Assessment and fix:** within 30 days for confirmed issues; a timeline will be
  shared if more time is needed.
- **Disclosure:** a patched release and a GitHub Security Advisory crediting the
  reporter, unless anonymity is requested.

Reports about the demo apps under `examples/` are welcome too; they are not part
of the published package but are maintained in this repository.
