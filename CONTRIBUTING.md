# Contributing

A symbol belongs here when a published document shows it. Leave out anything restricted or marked for
limited distribution.

1. Add the document to `src/sources.ts` if it is new.
2. Draw the symbol in `src/glyphs.ts` in symbol units: a tank diamond is 48 units long, the origin is
   the plotted position, and y grows downward. Face ground symbols left and air defence symbols up.
3. Add the entry to `CATALOG` in `src/catalog.ts` with both names and the page. Set `heading` if the
   symbol turns, `nose` if it takes subunit ticks, and `convention` if you had to choose something the
   source does not show.
4. List it in `SOURCES.md` and `README.md`.
5. Run `npm run check`, then `npm run docs`, and compare the reference with the page.
6. If a dependency changed, run `npm run notice`.
