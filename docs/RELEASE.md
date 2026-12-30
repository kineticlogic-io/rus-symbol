# Releasing rus-symbol

This repository is private, so a release is started by hand. A merge to `main` publishes nothing.

## Choose the version

rus-symbol follows Semantic Versioning (`X.Y.Z`, never a fourth part). The public API is `src/index.ts`
and the symbol codes. While the major version is `0`, a breaking change bumps the minor version and
anything else the patch. A minor or major version is always released.

## In the release PR

1. Bump `version` in `package.json` and run `npm install`, so `package-lock.json` carries it.
2. Update `CHANGELOG.md`, `README.md` and `SOURCES.md` for every change in the release.
3. Run `npm run docs` (the site shows the version) and commit the output.
4. If a dependency changed, run `npm run notice` and commit `NOTICE`.
5. Run the quality gate from `CLAUDE.md`.

## After the merge

Start the `publish` workflow from the Actions tab, on `main`. It publishes the version to the public npm
registry, so start it only once the package is meant to be public. It:

1. runs the supply-chain scan (`npm audit signatures`) and `npm run check`;
2. publishes with npm trusted publishing (OIDC), which has to be set up once on npmjs.com;
3. tags the commit `v<version>` and creates the GitHub release with its SBOMs (CycloneDX and SPDX);
4. waits until npm lists the version. `release-sync` then checks that npm and GitHub agree.
