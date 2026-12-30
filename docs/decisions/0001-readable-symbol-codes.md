# 0001. Symbols are named by readable codes

- **Status:** accepted
- **Date:** 2026-12-30
- **Issue:** #1

## Context

MIL-STD-2525 names a symbol with a 15-letter or 20-digit code. The sources for Russian symbols define no
code at all, and a Russian symbol has no frame: side is a colour and direction is part of the drawing.

## Decision

- A code is `<set>:<symbol>[:<variant>][:<subunit>]`, in lower case: `modern:sp-gun:155:platoon`.
- The set names the era the drawing comes from. A symbol from another era is a new set, never a variant.
- Side, heading, emplacement and labels are options, not parts of the code.
- `from2525` is the bridge from MIL-STD-2525, and returns `null` where there is no counterpart.

## Alternatives considered

- Extending the MIL-STD-2525 numeric code: its frames, identities and entities do not fit, and an invented
  code that looks like the standard would mislead.
- milsymbol: supported and MIT licensed, but its engine composes an icon inside a frame, which Russian
  symbols do not have.

## Consequences

Codes can be read and typed by a person, and match ntds-symbol's. A released code cannot be renamed.
