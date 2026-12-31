# Codes and options

Every code rus-symbol accepts, and every option it takes. To see the symbols drawn, use the
[symbol reference](https://kineticlogic-io.github.io/rus-symbol/).

## Point symbols

### Codes

A code is `modern:<symbol>`, with a variant and a subunit where they apply. Case is ignored.

| Category | Codes after `modern:` |
|---|---|
| Command posts | `cp:front`, `cp:army`, `cp:corps`, `cp:division`, `cp:site`, `cp:brigade`, `cp:regiment`, `cp:battalion`, `base:division`, `base:brigade`, `cp:rocket-base`, `cp:rear-services`, `cp:operational-group`, `cp:nuclear-response` |
| Infantry weapons | `machine-gun:light`, `machine-gun:company`, `grenade-launcher:handheld`, `grenade-launcher:automatic`, `grenade-launcher:recoilless`, `flamethrower:light`, `flamethrower:heavy` |
| Vehicles | `tank`, `tank:amphibious`, `tank:mine-plow`, `ifv`, `apc`, `recon:brm`, `recon:brdm`, `truck`, `truck:ambulance`, `truck:trailer`, `recovery:heavy`, `recovery:tracked`, `recovery:truck`, `motorcycle` |
| Artillery and antitank | `gun`, `gun:122`, `gun:155`, `gun:over-155`, `gun:nuclear`, `sp-gun`, `sp-gun:122`, `sp-gun:155`, `sp-gun:over-155`, `at-gun`, `at-gun:85`, `at-gun:100`, `at-gun:over-100`, `at-gun:vehicle`, `atgm:portable`, `atgm:vehicle`, `mlrs`, `mlrs:medium`, `mlrs:large`, `mortar`, `mortar:medium`, `mortar:large`, `sp-mortar`, `sp-mortar:large`, `missile:tactical`, `missile:operational` |
| Air defense | `aa-gun`, `aa-gun:small`, `aa-gun:medium`, `aa-gun:sp`, `sam`, `sam:close`, `sam:short`, `sam:medium`, `sam:vehicle`, `sam:gun-missile` |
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
| `color` | | One color for the whole symbol. |
| `outlineWidth`, `outlineColor` | `0`, `'#FFFFFF'` | A contrasting outline under the symbol, for busy maps. |
| `direction` | as printed | Heading in degrees true. Flags, aircraft, radars, mine clearing, bunkers and similar do not turn. |
| `emplacement` | | `'battery'` rings the symbol, `'platoon'` boxes it, `'target'` marks a target. |
| `designation`, `time` | | Unit and time beside the symbol, such as `'5 мсд'` over `'10.00 05.07'`. |
| `inscription` | | Lettering inside a command post flag. |
| `branch` | | Letter on an equipment base: `'М'`, `'Т'`, `'А'`, `'З'` or `'Д'` (Cyrillic). |
| `fontFamily` | Arial, Helvetica, sans-serif | Font for letters inside symbols. |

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

Graphics take the shared options above (size, strokeWidth, side, colorMode, color, outlineWidth,
outlineColor, designation, time and fontFamily). The label uses the plate's italic serif face.
Use `designation` over `time` for a two-line caption, or either alone. A graphic on the enemy
side uses blue throughout in the default palette. Graphic-specific options follow.

| Option | Meaning |
|---|---|
| `flip` | Swap the enemy side from left to right along the route. Arrows pointing along a path still end at its last point. |
| `symbols` | Array of point codes. Supply one to repeat it, or give one per position in point order. Missing slots repeat the first. Unknown codes fall back to the illustrated equipment. |
| `inscription` | Lettering on a flag placed with `symbols` in an occupied area. |
| `numbers` | Strings replacing the printed box, segment or barrage numbers in order. Defaults start at 1, or 101 for successive concentrations. |

For firing battalions give ring centers. For other three-point minima give the perimeter in order.
Allow space for labels and fixed-size equipment. For the brigade group supply two weapons, upper
then lower. For a defense with tanks, on-order line, tank attack or deployment from tanks, the
two glyphs sit near the ends. Objectives take optional vehicles. Append `:platoon`, `:company` or
`:battalion` where the table permits ticks. Without a suffix the general attack has three ticks and
objectives have none. For tube and MLRS boxes give the two ends of a centerline. Barrage rails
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
