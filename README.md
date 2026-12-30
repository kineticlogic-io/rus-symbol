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

The symbol reference in `docs/` draws every symbol live, with its code, Russian name and source page,
and has a playground for the options. Run `npm run docs:dev` to read it.

## Summary

- **98 symbols** from the appendix of *The Russian Way of War* (Grau and Bartles, 2016): command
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

This release draws point symbols. Lines and areas, such as boundaries, defensive positions and
barrages, are listed in [SOURCES.md](SOURCES.md) and are not drawn yet.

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
| Command posts | `cp:front`, `cp:army`, `cp:corps`, `cp:division`, `cp:site`, `cp:brigade`, `cp:regiment`, `cp:battalion`, `cp:rocket-base`, `cp:rear-services`, `cp:operational-group`, `cp:nuclear-response`, `base:division`, `base:brigade` |
| Infantry weapons | `machine-gun:light`, `:company`; `grenade-launcher:handheld`, `:automatic`, `:recoilless`; `flamethrower:light`, `:heavy` |
| Vehicles | `tank`, `tank:amphibious`, `tank:mine-plow`, `ifv`, `apc`, `recon:brm`, `recon:brdm`, `truck`, `truck:ambulance`, `truck:trailer`, `recovery:heavy`, `:tracked`, `:truck`, `motorcycle` |
| Artillery and antitank | `gun`, `sp-gun` with `:122`, `:155`, `:over-155`; `gun:nuclear`; `at-gun` with `:85`, `:100`, `:over-100`, `:vehicle`; `atgm:portable`, `:vehicle`; `mlrs`, `mlrs:medium`, `:large`; `mortar`, `mortar:medium`, `:large`; `sp-mortar`, `sp-mortar:large`; `missile:tactical`, `:operational` |
| Air defence | `aa-gun` with `:small`, `:medium`, `:sp`; `sam` with `:close`, `:short`, `:medium`, `:vehicle`, `:gun-missile` |
| Aviation | `helicopter` with `:combat`, `:ew`, `:asw`, `:recon`, `:transport`, `:medevac`, `:artillery-spotting`; `uav:short`, `:medium` |
| Flame, engineer and radar | `flame-vehicle:transport`, `:heavy`; `mine-clearing`; `radar:surveillance`, `:counter-battery`; `artillery-recon` |
| Fortifications | `position`, `position:tank`, `:apc`, `:mortar`; `shelter:vehicle`; `trench:communications`, `:covered`; `bunker`, `bunker:reinforced`, `:command`; `observation-post` |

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

## Sources

Every symbol cites its page. [SOURCES.md](SOURCES.md) lists what is drawn, what is not, and each
choice the library makes where the source is silent.

## Development

```sh
npm install
npm run check     # typecheck, lint, tests and build
npm run docs      # rebuilds the symbol reference in docs/
npm run docs:dev  # the symbol reference with live reload
npm run icons     # regenerates assets/icon/ (needs rsvg-convert)
```

The reference is built with [stareSDK](https://github.com/kineticlogic-io/stareSDK) components in an
army palette (`docs/src/army.ts`); its source is `docs/src/`.

Publishing to npm is started by hand (the `publish` workflow), never by a merge.

To add a symbol, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licensing

[MIT](LICENSE). © 2026 kineticlogic.io. For consulting or support, email
[admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Army, the Department of Defense or any other government.
