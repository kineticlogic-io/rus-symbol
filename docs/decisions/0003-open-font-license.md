# 0003. The Open Font License is allowed for the site's fonts

- **Status:** proposed; merging this file accepts it
- **Date:** 2026-12-30
- **Issue:** #1

## Context

The symbol reference uses PT Sans, PT Mono and Russo One, under the SIL Open Font License 1.1. The Kinetic
Logic standard allows only permissive, MIT-compatible licences and does not mention fonts. The OFL lets
anyone use, bundle and change a font, but a changed font must stay under the OFL and the font may not be
sold by itself.

## Decision

- OFL-1.1 is on the allowlist for build-only packages, which means fonts bundled into the site.
- An OFL-1.1 package among the library's own dependencies is not allowed.
- The fonts are used as published and never modified.

## Alternatives considered

- System fonts only: no extra licence, but Cyrillic would look different on every machine.
- Fonts under Apache-2.0 or MIT: few cover Cyrillic with a matching display face.

## Consequences

The published package holds no fonts, so apps that install it are not affected.
