# Sources

| Document | Supplies |
|---|---|
| Lester W. Grau and Charles K. Bartles, *The Russian Way of War: Force Structure, Tactics, and Modernization of the Russian Ground Forces*, Foreign Military Studies Office, Fort Leavenworth, 2016 | Every symbol, from the appendix *Russian Military Symbology*, pp. 390-401 |
| MIL-STD-2525D, *Joint Military Symbology*, 10 June 2014 | The numeric codes `from2525` reads |
| MIL-STD-2525C, *Common Warfighting Symbology*, 17 November 2008 | The letter codes `from2525` reads |

The book is a U.S. Army publication. It states that graphics without an attribution are the authors'
own creations or translations. This library redraws the symbols as geometry and includes none of the
book's images.

## Page by page

| Page | Drawn |
|---|---|
| 391 | Six command posts, front to brigade |
| 392 | Regiment and battalion command posts; the march marks for platoon, company and battalion; the BMP squad (`ifv`) |
| 393 | Equipment bases, rocket maintenance base, rear services, operational groups |
| 394 | Machine guns, grenade launchers, tanks, vehicles, recovery vehicles, motorcycle, field guns, antitank guns, self-propelled gun |
| 395 | Antitank missiles, MLRS, mortars, rockets, anti-aircraft guns and missiles |
| 396 | Battery in firing position and the designation over time, as options. Boundaries; areas occupied by a unit; battalion and brigade artillery group firing areas |
| 397 | Mortar platoon in firing position, as an option; the antitank gun vehicle. Air assault landing areas; subunits in the defense; firing lines; repelled attack; withdrawal; opposing fronts; field of fire boundaries |
| 398 | Target, as an option. Ranges of fire; concentrated fire areas; grenade firing lines; successive concentrations; barrages |
| 399 | Lines of attack; objectives; directions of attack; breakout area; starting lines; lines of deployment |
| 400 | Mine clearing system, helicopters, unmanned aircraft, flamethrowers, flame vehicles, radars. Movement and time lines |
| 401 | Artillery reconnaissance vehicle and all fortifications |

## Library conventions

The source is a table of pictures with English labels. Where it is silent, the library chooses:

- **Russian names** are the library's own, in standard Russian usage. The source prints only English
  names, a few Russian abbreviations and the lettering inside symbols.
- **Proportions** are measured from the pages. The source gives no dimensions.
- **Colour.** A Russian symbol keeps the red or black it is printed in. An enemy symbol is entirely
  blue, following the enemy launcher in the target symbol (p. 398). Exact shades are the library's.
- **Heading.** Ground symbols are printed facing left and air defence symbols facing up. The library
  turns them from there.
- **Subunit marks** are shown in the source on an APC, a tank and a self-propelled gun (pp. 392, 394).
  The library allows them on every other vehicle whose nose is clear.
- **Emplacement** rings are allowed on any symbol. The source shows a self-propelled gun, a mortar and
  anti-aircraft missiles, and says the symbol inside depends on the system.
- **Anchor.** A flag marks the foot of its staff. The source does not say.
- **Formations from MIL-STD-2525.** A regiment or larger converts to its command post flag.

Symbols that go beyond or correct the source carry a `convention` note:

| Code | Note |
|---|---|
| `modern:sp-gun:122`, `modern:sp-gun:over-155` | The source shows the general and 155 mm symbols and says calibre decides the rest |
| `modern:sp-mortar:large` | As above, for mortars |
| `modern:at-gun:vehicle` | Drawn on p. 397 without a name |
| `modern:mlrs:large` | The source prints "BM-27 Smerch"; Smerch is the BM-30 |
| `modern:helicopter:medevac` | The mark in the circle is illegible in the source; drawn as a cross |
| `modern:position:apc` | Labeled "BTR" in the source, but drawn with the BMP symbol |

## Lines and areas

The [graphic code table](https://github.com/kineticlogic-io/rus-symbol/blob/main/docs/CODES.md#graphic-codes) gives the page for each drawing. These are
library conventions for interpreting the five plates. Russian translations, variant names and
screen dimensions are editorial. There are no ground distances or time intervals implied.

- All pages use smooth curves through projected points. Mark sizes, the gaps either side of a
  vehicle, label placement and line weights are estimates. The enemy side defaults to the left
  in point order. Marks spread out on extremely long lines. The printed captions are examples.
- **396**. The boundary points are the joins with the semicircles. The future outline uses short
  round dots following the caption, though the pictured division has a solid outline. Occupied
  areas centre the symbol and label together, with a flag above its caption. The black outline
  follows the missile battalion example. For firing battalions, points locate ring centres.
  Tangents join the outside rings. The library centres the label on their convex hull and uses
  the close-range missile and the general self-propelled gun, which match the page. The brigade group
  stacks a gun and launcher around the caption. Its interrupted interior curve is approximate.
- **397**. The plain defensive front has gaps at thirds. Rear depth scales with front length.
  Pairs of vehicles are centred 18% in from each end. Use the same on-order line for two BMPs,
  two tanks or one of each. The repulse and withdrawal loops are fitted at the midpoint. The
  second front is a parallel offset. A field-of-fire line starts at the dot.
- **398**. Small arms use a bar with a rear crosspiece. The row and grenade line have three
  equal sections. The centreline spans a 2-to-1 tube rectangle or an MLRS square. Successive
  concentrations start at 101 by default. Numbering follows input order. The two deeper barrages
  use three or four crossbars as pictured. Five fixed boxes approximate the artillery cluster
  around the centroid. Leave enough space inside the perimeter.
- **399**. The two plain mission arrows are objectives without ticks. A suffix requests one,
  two or three ticks using the column examples. The general attack defaults to the printed
  battalion, on a line broken into thirds. Vehicles are optional on objectives. Breakout points follow the blue front, with
  red flanks spreading from its middle half. The hachures are approximate.
- **400**. In order of increasing printed time the lines are single, double, dotted alongside
  and crossed alongside. The faint marks at 12.00 are interpreted as dots. These names describe
  appearance only. The time goes beyond the first point.

## Consulted, not used

- *Russian Battlefield Development Plan* (National Ground Intelligence Center, draft, 2015) is marked
  unclassified but carries no public release statement, so nothing here is taken from it.
- *Тактические условные знаки* (Quartermaster Academy of the Red Army, 1942) is the basis for a
  planned second set of symbols under the `1942:` prefix.
