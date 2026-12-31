# rus-symbol conventions

The full text of rus-symbol's own rules. Each has the same name as its short form in `CLAUDE.md`. The
rules every Kinetic Logic project follows are in `STYLE-GUIDE.md` in `kineticlogic-io/engineering-standards`.
When a rule here and its short form differ, fix both in the same change.

## rus-symbol rules

- **Published sources only.** Every catalog entry cites a page of a document in `src/sources.ts`, so a
  reader can check the drawing. A document that is restricted, marked for limited distribution or has no
  sign of public release is not used, even when a copy is easy to find. `SOURCES.md` names the documents
  that were consulted and left out.
- **Say what the source does not.** The sources are tables of pictures. Where one is silent, wrong or
  illegible, the library chooses, and the choice is written on the entry's `convention` and in
  `SOURCES.md`, so nobody takes our decision for Russian practice.
- **One catalog.** `CATALOG` in `src/catalog.ts` is the only list of symbols. The symbol reference, its
  search index and the tests read it, so a new entry appears everywhere without a second edit.
- **Codes are the contract.** Apps store codes such as `modern:tank:company`, so a released code never
  changes meaning. `README.md` is the interface document for codes and options, and
  `test/contract.test.ts` checks that it names every code. See ADR 0001.
- **Fixed map colours.** Red, black and blue carry meaning on a Russian map, so symbols and maps look the
  same in the light and dark themes, drawn on map paper. The `light` colour mode is for an app whose own
  map is dark. See ADR 0002.
- **Generated site.** `docs/*.html` and `docs/assets/` are built from `docs/src/` by `npm run docs` and
  committed. Edit the source and rebuild in the same change. `npm run check:generated` rebuilds them and
  fails on a difference; CI runs it on every pull request.
  GitHub Pages serves `docs/` from `main`. `docs/.nojekyll` makes it serve files whose names start with
  an underscore, which the build produces.
- **Licences.** `scripts/licenses.mjs` checks every package in `package-lock.json` against the allowlist
  and checks that `NOTICE` is current. `npm run notice` regenerates it. See ADR 0003.
