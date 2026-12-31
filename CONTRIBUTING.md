# Contributing to rus-symbol

Corrections and new symbols are welcome. Open an issue before starting anything larger than one symbol.

## Setup

You need Node 22.

```sh
npm install
npm run docs:dev         # the symbol reference, with live reload
npm run docs             # rebuilds the symbol reference in docs/
npm run check            # licenses, types, lint, tests and build
npm run check:generated  # fails when the committed reference is out of date
```

Run the last two before opening a pull request. CI runs them too.

## Adding a symbol

A symbol belongs here when a published document shows it. Leave out anything restricted or marked for
limited distribution, even when a copy is easy to find.

1. Add the document to `src/sources.ts` if it is new.
2. Draw the symbol in `src/glyphs.ts` in symbol units: a tank diamond is 48 units long, the origin is
   the plotted position, and y grows downward. Face ground symbols left and air defense symbols up.
3. Add the entry to `CATALOG` in `src/catalog.ts` with both names and the page. Set `heading` if the
   symbol turns, `nose` if it takes subunit ticks, and `convention` if you had to choose something the
   source does not show.
4. List it in `SOURCES.md` and `docs/CODES.md`.
5. Run `npm run docs` and compare the reference with the page.

## Guidelines

- **Say what the source does not.** Where a source is silent, wrong or illegible, record the choice in the
  entry's `convention` and in `SOURCES.md`, so nobody takes it for Russian practice.
- **Codes are permanent.** Apps store them, so a released code never changes meaning.
- **Map colors are fixed.** Red, black and blue carry meaning, so symbols look the same in every theme.
- **Do not edit the built site.** Change `docs/src/`, run `npm run docs`, and commit the result.
- **Use permissive dependencies.** If a dependency changes, run `npm run notice` and commit `NOTICE`.

The reasons behind the main design choices are in [docs/decisions](docs/decisions/).

## Releasing

rus-symbol follows Semantic Versioning. While the major version is 0, a breaking change bumps the minor
version and anything else the patch.

1. Bump `version` in `package.json`, then run `npm install` and `npm run docs`.
2. Add the changes to `CHANGELOG.md`.
3. Merge to `main`, then start the `publish` workflow from the Actions tab. It publishes to npm, tags the
   commit and creates the GitHub release.
