# 0002. Map colours are the same in every theme

- **Status:** accepted
- **Date:** 2026-12-30
- **Issue:** #1

## Context

On a Russian map red and black mark Russian troops and blue the enemy. The Kinetic Logic standard says map
colours carry meaning and stay the same in every theme. Black ink cannot be read on a dark page.

## Decision

- The symbol reference draws every symbol and map in dark ink on map paper, in both themes.
- Site chrome takes its colours from stareSDK tokens, set in `docs/src/army.css`.
- Symbol colours are written once, in `PALETTES` in `src/symbol.ts`, and exempt from the colour-literal
  lint there with a reason.

## Alternatives considered

- Lighter ink on the dark theme: the same symbol then looks different on two screens.

## Consequences

Symbols on the dark theme sit on light tiles. `colorMode: 'light'` stays in the library for apps whose own
map is dark.
