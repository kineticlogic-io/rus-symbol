<img src="assets/icon/rus-symbol-128.png" alt="" width="64" height="64" align="right">

# rus-symbol

rus-symbol is a small TypeScript library that draws Russian military map symbols: the flags, diamonds
and pointed hulls that Russian staffs put on their own maps. It does for them what
[milsymbol](https://github.com/spatialillusions/milsymbol) does for MIL-STD-2525 and APP-6, and what
[ntds-symbol](https://github.com/kineticlogic-io/ntds-symbol) does for NTDS.

```js
new rus.Symbol('modern:ifv:company', { direction: 90, designation: '2 мср' }).asSVG()
```

![Symbols drawn by rus-symbol](media/overview.png)

**[Symbol reference](https://kineticlogic-io.github.io/rus-symbol/)**: every symbol drawn live, with
its code, Russian name and source page, and a playground for the options. Run `npm run docs:dev` to
read it locally.

## Summary

- **98 point symbols** from the appendix of *The Russian Way of War* (Grau and Bartles, 2016): command
  posts, infantry weapons, vehicles, artillery, air defence, aviation, flame, engineer and radar
  equipment, and fortifications
- Platoon, company and battalion marks on every vehicle that can carry them
- Russian symbols in the red or black the source prints, enemy symbols in blue
- Turns symbols to a heading
- Batteries and platoons in firing position, targets, unit designations, times and flag lettering
- English and Russian names, and a page citation, for every symbol
- Converter from MIL-STD-2525B/C letter codes and 2525D/E numeric codes
- SVG, Canvas or a data URL, with the anchor and size that map icon layers need
- No dependencies

Use `Graphic` for the 51 lines and areas on pp. 396–400. See [Graphic codes](#graphic-codes).

## How Russian symbols work

Russian symbols have no frame. The colour tells the side, the shape tells the equipment, and the
symbol itself points where the unit is going. A line ahead of a vehicle carries one tick for a
platoon, two for a company and three for a battalion. Regiments and above appear as the flag of their
command post.

## Getting started

The package is not on npm yet. Build it from a checkout, then install that folder in your project:

```sh
npm install && npm run build
npm install /path/to/rus-symbol   # in your own project
```

```ts
import { Symbol } from '@kineticlogic/rus-symbol'

const symbol = new Symbol('modern:tank:battalion', { size: 40, direction: 45 })

symbol.asSVG()        // '<svg xmlns="http://www.w3.org/2000/svg" …>…</svg>'
symbol.asCanvas()     // HTMLCanvasElement (browser)
symbol.toDataURL()    // 'data:image/svg+xml;…', for <img> and map icon layers
symbol.getAnchor()    // { x, y }: the plotted position, in pixels from the top-left corner
symbol.getSize()      // { width, height }
symbol.isValid()      // false for an unknown code; a '?' is drawn instead
symbol.getMetadata()  // { name, nameRu, category, subunit, examples, sources, convention, … }
```

Without a build step, load `dist/rus-symbol.global.js` in a page. The library is then the global `rus`.

Place the image so its anchor falls on the unit's position. A flag is anchored at the foot of its
staff and everything else at the centre of its body, so ticks and labels never move it.

### Codes

A code is `modern:<symbol>`, with a variant and a subunit where they apply. Case is ignored.

| Category | Codes after `modern:` |
|---|---|
| Command posts | `cp:front`, `cp:army`, `cp:corps`, `cp:division`, `cp:site`, `cp:brigade`, `cp:regiment`, `cp:battalion`, `base:division`, `base:brigade`, `cp:rocket-base`, `cp:rear-services`, `cp:operational-group`, `cp:nuclear-response` |
| Infantry weapons | `machine-gun:light`, `machine-gun:company`, `grenade-launcher:handheld`, `grenade-launcher:automatic`, `grenade-launcher:recoilless`, `flamethrower:light`, `flamethrower:heavy` |
| Vehicles | `tank`, `tank:amphibious`, `tank:mine-plow`, `ifv`, `apc`, `recon:brm`, `recon:brdm`, `truck`, `truck:ambulance`, `truck:trailer`, `recovery:heavy`, `recovery:tracked`, `recovery:truck`, `motorcycle` |
| Artillery and antitank | `gun`, `gun:122`, `gun:155`, `gun:over-155`, `gun:nuclear`, `sp-gun`, `sp-gun:122`, `sp-gun:155`, `sp-gun:over-155`, `at-gun`, `at-gun:85`, `at-gun:100`, `at-gun:over-100`, `at-gun:vehicle`, `atgm:portable`, `atgm:vehicle`, `mlrs`, `mlrs:medium`, `mlrs:large`, `mortar`, `mortar:medium`, `mortar:large`, `sp-mortar`, `sp-mortar:large`, `missile:tactical`, `missile:operational` |
| Air defence | `aa-gun`, `aa-gun:small`, `aa-gun:medium`, `aa-gun:sp`, `sam`, `sam:close`, `sam:short`, `sam:medium`, `sam:vehicle`, `sam:gun-missile` |
| Aviation | `helicopter`, `helicopter:combat`, `helicopter:ew`, `helicopter:asw`, `helicopter:recon`, `helicopter:transport`, `helicopter:medevac`, `helicopter:artillery-spotting`, `uav:short`, `uav:medium` |
| Flame, engineer and radar | `flame-vehicle:transport`, `flame-vehicle:heavy`, `mine-clearing`, `radar:surveillance`, `radar:counter-battery`, `artillery-recon` |
| Fortifications | `position`, `position:tank`, `position:apc`, `position:mortar`, `shelter:vehicle`, `trench:communications`, `trench:covered`, `bunker`, `bunker:reinforced`, `bunker:command`, `observation-post` |

Add `:platoon`, `:company` or `:battalion` to a vehicle: `modern:tank:company`,
`modern:sp-gun:155:platoon`. `CATALOG` lists every symbol, and an entry with a `nose` takes a subunit.

### Options

| Option | Default | Meaning |
|---|---|---|
| `size` | `40` | Width in pixels of a tank diamond. Every symbol keeps its proportion to it. |
| `strokeWidth` | `2` | Line width in symbol units; the diamond is 48 units long. |
| `side` | `'own'` | `'own'` is Russian, as printed. `'enemy'` is blue. |
| `colorMode` | `'dark'` | `'dark'` ink for light backgrounds, `'light'` ink for dark ones, or `'mono'`. |
| `color` | | One colour for the whole symbol. |
| `outlineWidth`, `outlineColor` | `0`, `'#FFFFFF'` | A contrasting outline under the symbol, for busy maps. |
| `direction` | as printed | Heading in degrees true. Flags, aircraft, radars, mine clearing, bunkers and similar do not turn. |
| `emplacement` | | `'battery'` rings the symbol, `'platoon'` boxes it, `'target'` marks a target. |
| `designation`, `time` | | Unit and time beside the symbol, such as `'5 мсд'` over `'10.00 05.07'`. |
| `inscription` | | Lettering inside a command post flag. |
| `branch` | | Letter on an equipment base: `'М'`, `'Т'`, `'А'`, `'З'` or `'Д'` (Cyrillic). |
| `fontFamily` | Arial, Helvetica, sans-serif | Font for letters inside symbols. |

### From MIL-STD-2525

```ts
import { from2525 } from '@kineticlogic/rus-symbol'

from2525('SHGPUCA----E---')       // { code: 'modern:tank:company', side: 'own', exact: true }
from2525('10061000151205000000')  // the same company as a 2525D code
from2525('SHGPUCI----H---')       // { code: 'modern:cp:brigade', side: 'own', exact: false }
from2525('SHAPMF---------')       // null: no counterpart
```

Hostile tracks become the Russian side and friendly ones its enemy. Pass
`{ perspective: 'russian' }` for a feed kept the other way round. `exact` is `false` when the Russian
symbol says less than the original, for example when a formation becomes its command post flag or a
towed battery loses its echelon. Land units and equipment convert; neutral and unknown tracks do not.

### On a map

```ts
const s = new Symbol('modern:tank:company', { direction: 90 })
const { width, height } = s.getSize()
const { x, y } = s.getAnchor()
L.marker([lat, lon], { icon: L.icon({ iconUrl: s.toDataURL(), iconSize: [width, height], iconAnchor: [x, y] }) }).addTo(map)
```

deck.gl's `IconLayer` takes the same values as `url`, `width`, `height`, `anchorX` and `anchorY`.

## Lines and areas

```ts
import { Graphic } from '@kineticlogic/rus-symbol'

const objective = new Graphic('modern:objective:subsequent:battalion',
  [[180, 210], [176, 135], [180, 60]],
  { symbols: ['modern:ifv'], designation: '2 мсб' })
const { x, y } = objective.getAnchor()
// Position this image at (180 - x, 210 - y) in screen pixels.
const svg = objective.asSVG()
```

Project positions to screen pixels (x right, y down) and construct a new graphic after each view
change. The first point anchors the image. Only the route changes with map scale. The same methods
as `Symbol` are available, including `setOptions`, `asCanvas`, `getMetadata` and `isValid`.
Unknown codes, insufficient or repeated points, non-finite coordinates and collinear areas produce
an invalid drawing with a question mark. Supply each point once. Areas close automatically.

Use the shared `DrawingOptions` above (size, strokeWidth, side, colorMode, color, outlineWidth,
outlineColor, designation, time and fontFamily). The label uses the plate's italic serif face.
Use `designation` over `time` for a two-line caption, or either alone. A graphic on the enemy
side uses blue throughout in the default palette. Graphic-specific options follow.

| Option | Meaning |
|---|---|
| `flip` | Swap the enemy side from left to right along the route. Arrows pointing along a path still end at its last point. |
| `symbols` | Array of point codes. Supply one to repeat it, or give one per position in point order. Missing slots repeat the first. Unknown codes fall back to the illustrated equipment. |
| `inscription` | Lettering on a flag placed with `symbols` in an occupied area. |
| `numbers` | Strings replacing the printed box, segment or barrage numbers in order. Defaults start at 1, or 101 for successive concentrations. |

For firing battalions give ring centres. For other three-point minima give the perimeter in order.
Allow space for labels and fixed-size equipment. For the brigade group supply two weapons, upper
then lower. For a defense with tanks, on-order line, tank attack or deployment from tanks, the
two glyphs sit near the ends. Objectives take optional vehicles. Append `:platoon`, `:company` or
`:battalion` where the table permits ticks. Without a suffix the general attack has three ticks and
objectives have none. For tube and MLRS boxes give the two ends of a centreline. Barrage rails
follow the input line. For breakout trace the blue front. Start movement lines at the time label.

### Graphic codes

Filter `CATALOG` by `category === 'graphic'` for these entries. Point lookups stay point-only.

| Code | Name | Page | Minimum points | Subunit ticks |
|---|---|---|---|---|
| `modern:boundary:brigade` | The boundary line between Brigades | 396 | 2 | no |
| `modern:boundary:regiment` | The boundary line between Regiments | 396 | 2 | no |
| `modern:boundary:battalion` | The boundary line between Battalions | 396 | 2 | no |
| `modern:occupied` | Area occupied by a given unit | 396 | 3 | no |
| `modern:occupied:future` | Area occupied by a given unit (dotted line indicating future location) | 396 | 3 | no |
| `modern:occupied:air-defense` | Area occupied by a given unit (anti-aircraft missile battalion) | 396 | 3 | no |
| `modern:firing-position:air-defense` | Air Defense Artillery in firing position | 396 | 3 | no |
| `modern:firing-position:artillery` | Artillery in firing position (artillery battalion) | 396 | 3 | no |
| `modern:firing-position:group` | Artillery in firing position (Brigade Artillery Group) | 396 | 3 | no |
| `modern:landing` | Landing area for an air assault | 397 | 3 | no |
| `modern:landing:planned` | Planned landing area for an air assault | 397 | 3 | no |
| `modern:defense` | Subunits in the defense | 397 | 2 | no |
| `modern:defense:tanks` | Subunits in the defense (tanks) | 397 | 2 | no |
| `modern:firing-line` | On Order Firing lines (lines of counterattack) | 397 | 2 | no |
| `modern:firing-line:reserve` | On Order Firing lines (antitank reserve of a brigade) | 397 | 2 | no |
| `modern:firing-line:antitank` | On Order Firing lines (antitank platoon) | 397 | 2 | no |
| `modern:repelled` | Repelled attack | 397 | 2 | no |
| `modern:withdrawal` | Withdrawal | 397 | 2 | no |
| `modern:fronts` | Opposing fronts | 397 | 2 | no |
| `modern:field-of-fire` | Boundary of a field of fire | 397 | 2 | no |
| `modern:field-of-fire:additional` | Additional boundary of a field of fire | 397 | 2 | no |
| `modern:range:antitank` | Ranges of Fire (antitank weapons) | 398 | 2 | no |
| `modern:range:tanks` | Ranges of Fire (tanks) | 398 | 2 | no |
| `modern:range:bmp` | Ranges of Fire (BMPs) | 398 | 2 | no |
| `modern:range:small-arms` | Ranges of Fire (small arms) | 398 | 2 | no |
| `modern:concentrated:unit` | Concentrated Area of Fire (non artillery unit) | 398 | 2 | no |
| `modern:grenade-line` | Firing Lines for a Grenade Subunit | 398 | 2 | no |
| `modern:concentrated:tube` | Concentrated Fire Area (tube artillery) | 398 | 2 | no |
| `modern:concentrated:mlrs` | Concentrated Fire Area (MLRS artillery) | 398 | 2 | no |
| `modern:successive` | Successive Concentrations of Fire | 398 | 2 | no |
| `modern:barrage` | Standing Barrage Fire | 398 | 2 | no |
| `modern:barrage:deep` | Deep Standing Barrage | 398 | 2 | no |
| `modern:barrage:moving` | Double Moving Barrage | 398 | 2 | no |
| `modern:concentrated:artillery` | Concentrated fire area (artillery unit) | 398 | 3 | no |
| `modern:attack-line` | Lines of Attack (general) | 399 | 2 | yes |
| `modern:attack-line:tank` | Lines of Attack (tank battalion) | 399 | 2 | no |
| `modern:objective:immediate` | Immediate Objective | 399 | 2 | yes |
| `modern:objective:subsequent` | Subsequent Objective | 399 | 2 | yes |
| `modern:direction:further` | Direction of Further Attack | 399 | 2 | no |
| `modern:direction:attack` | Direction of Attack or Counterattack of a Unit or Subunit | 399 | 2 | no |
| `modern:breakout` | Area of a Breakout | 399 | 2 | no |
| `modern:starting-line` | The Starting Line, Starting Line for an Assault, Line of Regulation | 399 | 2 | no |
| `modern:deployment:platoon` | Lines of Deployment (platoon columns) | 399 | 2 | no |
| `modern:deployment:company` | Lines of Deployment (company columns) | 399 | 2 | no |
| `modern:deployment:battalion` | Lines of Deployment (battalion columns) | 399 | 2 | no |
| `modern:deployment:dismounted` | Lines of Deployment (dismounted motorized rifle troops) | 399 | 2 | no |
| `modern:deployment:riders` | Lines of Deployment (troops dismounted from tanks) | 399 | 2 | no |
| `modern:movement:single` | Description of Movement and Time (8.00) | 400 | 2 | no |
| `modern:movement:double` | Description of Movement and Time (10.00) | 400 | 2 | no |
| `modern:movement:dots` | Description of Movement and Time (12.00) | 400 | 2 | no |
| `modern:movement:crosses` | Description of Movement and Time (19.00) | 400 | 2 | no |

## Sources

Every symbol cites its page. [SOURCES.md](SOURCES.md) lists what is drawn, what is not, and each
choice the library makes where the source is silent.

## Development

```sh
npm install
npm run check     # licences, typecheck, lint, tests and build
npm run check:generated  # fails when the committed site is out of date
npm run docs      # rebuilds the symbol reference in docs/
npm run docs:dev  # the symbol reference with live reload
npm run icons     # regenerates assets/icon/ (needs rsvg-convert)
```

The reference is built with [stareSDK](https://github.com/kineticlogic-io/stareSDK) components in an
army palette (`docs/src/army.css`); its source is `docs/src/`.

Project rules are in [CLAUDE.md](CLAUDE.md) and [docs/CONVENTIONS.md](docs/CONVENTIONS.md), and releases
in [docs/RELEASE.md](docs/RELEASE.md). Third-party licences are in [NOTICE](NOTICE).

To add a symbol, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licensing

[MIT](LICENSE). © 2026 kineticlogic.io. For consulting or support, email
[admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Army, the Department of Defense or any other government.
