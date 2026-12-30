# rus-symbol

`@kineticlogic/rus-symbol`: a TypeScript library that draws Russian military map symbols as SVG and
Canvas, with a milsymbol-style API, and the symbol reference site that documents it. It is a library,
not an app: it has no backend, no state and no runtime dependencies.

## This project

- **Stack:** TypeScript, built with tsup; Vitest; ESLint; Vite, React and stareSDK for the symbol
  reference only.
- **Layout:** `src/` the library (`glyphs.ts` shapes, `catalog.ts` every symbol, `symbol.ts` the public
  class, `convert.ts` the MIL-STD-2525 converter); `test/`; `docs/src/` the symbol reference's source and
  `docs/build/` its page build, built into `docs/*.html` and `docs/assets/`; `scripts/` build and
  release checks; `SOURCES.md` what is drawn and from which page.
- **Quality gate:** from the repo root, on any host with Node 22:
  `npm ci && npm run check && npm run check:generated`.
- **Releases:** follow `docs/RELEASE.md` exactly.
- **Installed base:** none.

Full text and rationale for every Kinetic Logic rule below: `STYLE-GUIDE.md` in
`kineticlogic-io/engineering-standards`. This project's own rules: `docs/CONVENTIONS.md`.

## How we work

- Anything beyond a trivial fix starts from a GitHub issue with goal and acceptance criteria.
- Plan before work that touches more than a few files or crosses a component boundary. A decision
  that constrains future work becomes an ADR in `docs/decisions/NNNN-title.md`.
- Run the quality gate before committing and again on the commit that merges. It may be the only
  check a change gets.
- Commits: `feat|fix|refactor|test|docs|chore(#issue): ...`. No docs-only status commits.
- Never redeploy while someone may be testing.

## Hard rules

- **Enterprise bar:** "would this ship in a paid enterprise product?" No placeholder copy, no dead
  controls, and every empty, error and loading state handled.
- **No unprompted UI controls:** never add a button, menu item, toggle or feature copy unless
  asked. Removing an unrequested control is always in scope.
- **Hardware neutral:** never assume one OS, CPU architecture or class of machine in code, defaults,
  docs or deployment. Published images are multi-arch (`linux/amd64,linux/arm64`).
- **Standards-based data:** handle every format through its published standard (STAC, NITF, MISB,
  GeoTIFF/COG, OGC…), never provider names, prefixes or filename conventions. Open choices go in
  admin-editable config. Cite the standard (document, version, URL) in code that implements it.
- **Licences:** only permissive dependencies (never GPL/LGPL/AGPL/SSPL/BUSL/Elastic/proprietary).
  `NOTICE` is generated (`npm run notice`), never hand-edited, and regenerated with any
  dependency change.
- **Contracts:** an API, index or wire format has one ICD, updated in the same change as its code.
  Generated artifacts (specs, types, lockfiles) are committed and regenerated with their source.
- **AI features:** OpenAI-compatible chat completions only, no provider-specific code, no assumed
  internet. Nothing volatile in the system prompt or tool definitions; per-turn values go with the
  latest user message.

## rus-symbol rules

- **Published sources only:** every symbol cites a page of a published document; nothing restricted or
  marked for limited distribution.
- **Say what the source does not:** a choice the source leaves open is a `convention` on the entry and a
  line in `SOURCES.md`.
- **One catalog:** a symbol is one entry in `CATALOG`; the site, search and tests read it from there.
- **Codes are the contract:** a released code never changes meaning. `README.md` lists every code.
- **Fixed map colours:** symbols and maps look the same in every theme, on map paper.

## Lean code

- **Open source first:** don't write custom code for a job a supported, permissively licensed
  component already does. Configure it, and name the alternatives ruled out in the issue.
- **Delete, don't suppress:** remove unused code. Never silence an unused or dead-code lint to keep
  it, and remove a function, method or route with its last caller.
- **Narrowest visibility:** nothing is public or exported beyond what its callers need.
- **One of each:** one test file per component, one doc per topic, one helper per job, one
  component per flow. Extend the existing one, never copy it. Variants are a `mode` or table entry.
- **Versions are tables:** a versioned format has one implementation reading a per-version table.
- **Short functions:** a short list of named steps, about 100 lines at most. Inputs that travel
  together are one type.
- **Handle every error:** propagate it, log what failed, or give a one-line reason nothing is lost.
- **Comments say what the code does now:** no dates, ticket ids, "previously" or review history.
- **No scaffolding:** no one-shot scripts, backups or "for reference" files. No compatibility path
  for older versions of our own code or data unless "Installed base" names one.
- **Tests check behaviour, never source text.** A ban a linter can express is a lint rule.
- **Lint exceptions are per-site with a written reason,** never a wider allowlist. New lint rules
  go in at error level.

## This file

Rules only: no status, history or rationale. A rule's full text lives once, under the same name,
in the style guide or `docs/CONVENTIONS.md`. A change that alters a pattern updates both.
