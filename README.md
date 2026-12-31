<img src="assets/icon/rus-symbol-128.png" alt="" width="64" height="64" align="right">

# rus-symbol

[![npm](https://img.shields.io/npm/v/@kineticlogic/rus-symbol)](https://www.npmjs.com/package/@kineticlogic/rus-symbol)
[![CI](https://github.com/kineticlogic-io/rus-symbol/actions/workflows/ci.yml/badge.svg)](https://github.com/kineticlogic-io/rus-symbol/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Draw Russian military map symbols in JavaScript: the flags, diamonds and pointed hulls that Russian
staffs put on their own maps. It is made for analysts, wargamers, trainers and anyone building a map
that shows the Russian side the way Russians draw it.

![Russian map symbols for command posts, vehicles, artillery and aircraft](media/overview.png)

**[Symbol reference and playground](https://kineticlogic-io.github.io/rus-symbol/)** ·
**[Codes and options](docs/CODES.md)** ·
**[Sources](SOURCES.md)**

## Why rus-symbol

- **Broad coverage.** 98 point symbols and 51 lines and areas, from command posts to barrage fire.
- **Traceable.** Every symbol has its English and Russian names and the page it came from.
- **Works with your data.** It converts MIL-STD-2525B/C and 2525D/E codes.
- **Fits any map.** Get SVG, Canvas or a data URL, with the size and anchor that map icons need.
- **Small.** It has no dependencies.

## Install

```sh
npm install @kineticlogic/rus-symbol
```

Or load it from a CDN, where the library is the global `rus`:

```html
<script src="https://unpkg.com/@kineticlogic/rus-symbol"></script>
```

## Quick start

```ts
import { Symbol } from '@kineticlogic/rus-symbol'

// A tank battalion heading northeast
const symbol = new Symbol('modern:tank:battalion', { size: 40, direction: 45 })

symbol.asSVG()      // SVG markup
symbol.asCanvas()   // a canvas element, in the browser
symbol.toDataURL()  // for <img> and map icons
```

### On a map

Place the image so that its anchor falls on the unit's position. With Leaflet:

```ts
const { width, height } = symbol.getSize()
const { x, y } = symbol.getAnchor()

L.marker([lat, lon], {
  icon: L.icon({ iconUrl: symbol.toDataURL(), iconSize: [width, height], iconAnchor: [x, y] }),
}).addTo(map)
```

deck.gl's `IconLayer` takes the same values as `url`, `width`, `height`, `anchorX` and `anchorY`.

### Lines and areas

`Graphic` draws boundaries, objectives, lines of attack and fire areas through points in screen pixels:

```ts
import { Graphic } from '@kineticlogic/rus-symbol'

const objective = new Graphic(
  'modern:objective:subsequent:battalion',
  [[180, 210], [176, 135], [180, 60]],
  { symbols: ['modern:ifv'], designation: '2 мсб' },
)
```

Build a new graphic when the map view changes. [Codes and options](docs/CODES.md#lines-and-areas) has
the details.

### From MIL-STD-2525

```ts
import { from2525 } from '@kineticlogic/rus-symbol'

from2525('SHGPUCA----E---')  // { code: 'modern:tank:company', side: 'own', exact: true }
from2525('SHAPMF---------')  // null: no Russian counterpart
```

By default, hostile tracks become the Russian side and friendly ones its enemy; pass
`{ perspective: 'russian' }` for data kept the other way round. `exact` is `false` when the Russian
symbol says less than the original. Neutral and unknown tracks are not converted.

## Reading the symbols

Russian symbols have no frame. Color shows the side: Russian forces are red or black, and the enemy is
blue. Shape shows the equipment, and the symbol points where the unit is going. A line ahead of a
vehicle carries one tick for a platoon, two for a company and three for a battalion. Larger units appear
as the flag of their command post.

## Sources

The symbols come from *The Russian Way of War* by Lester W. Grau and Charles K. Bartles (2016).
[SOURCES.md](SOURCES.md) lists what is drawn, what is not, and each choice made where the book is silent.

For other symbol sets, see [milsymbol](https://github.com/spatialillusions/milsymbol) for MIL-STD-2525
and APP-6, and [ntds-symbol](https://github.com/kineticlogic-io/ntds-symbol) for NTDS.

## Contributing

Corrections and new symbols are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add one.

## License and support

[MIT](LICENSE) © 2026 [Kinetic Logic](https://github.com/kineticlogic-io). For consulting or support,
email [admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Army, the Department of Defense or any other government.
