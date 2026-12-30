# 0004. Draw graphics from projected screen points

- **Status:** proposed
- **Date:** 2026-12-30
- **Issue:** #3

## Context

Pages 396–400 mix map-sized shapes with fixed-size marks. A point icon alone cannot express
a curved boundary or a firing position shared by several batteries.

## Decision

Use a second class, `Graphic`, sharing `Drawing` and the point glyphs. Keep both kinds in
`CATALOG`. Narrow by category before drawing. Point lookups and the converter remain point-only.
The caller projects pixels on each view change. Subtract the first point, divide by the current
symbol scale and construct geometry in symbol units. The first point remains the anchor. Left
of travel faces the enemy unless flipped. Store conventions and citations with the entries.

## Alternatives considered

milsymbol does not draw control measures. mil-sym-ts implements different MIL-STD-2525 shapes.
Turf would add a runtime dependency for a small amount of planar geometry.

## Consequences

SVG and Canvas consume the same primitives. Repeated marks have a bounded count. The caller
must allow space for labels, reproject the geometry and limit the extent of raster canvases.
Clients iterating over the entire catalog must distinguish graphic entries from point symbols.
