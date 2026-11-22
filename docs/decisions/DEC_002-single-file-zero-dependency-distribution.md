# DEC_002: Single-File Zero-Dependency Distribution Inspired by C stb

**Last Updated**: 22/11/2026 11:56
**Status**: Active
**Related Docs**: [`overview.md`](../architecture/overview.md), [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md), [`SRQ_001`](../requisites/system/SRQ_001-pure-js-ts-zero-external-dependencies.md), [`URQ_001`](../requisites/user/URQ_001-single-file-drop-in-consumption.md), [`URQ_002`](../requisites/user/URQ_002-per-submodule-standalone-bundles.md), [`PEN_001`](../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md)

### Objective
Eliminate the friction of external dependency trees, version conflicts, and complex package manager setups when sharing common utilities across TypeScript and JavaScript projects.

### Proposal
Adopt the distribution philosophy of C's `stb` single-file header libraries:
- Develop `stb.js` internally as modular TypeScript files under `lib/` for maintainability, clear separation of concerns, and testability.
- Bundle the library via the modular `build/` pipeline (`build/Bundler.ts`, `build/stb.ts`, `build/bundle.ts`) into a single self-contained `.ts` file (`dist/stb/stb.ts`) and a single self-contained `.js` file (`dist/stb/stb.js`) that any consumer can directly download, vendor into their repository, and import from.
- Emit standalone single-file `.ts` and `.js` bundles inside dedicated per-bundle subfolders under `dist/` (`dist/logging/stb.logging.{ts,js}`, `dist/services/stb.services.{ts,js}`, `dist/validation/stb.validation.{ts,js}`, `dist/functional/stb.functional.{ts,js}`, `dist/aspects/stb.aspects.{ts,js}`) via dedicated target scripts under `build/`, wrapping every bundle's public API in a unified `Stb` namespace (while preserving top-level named exports), exporting any dependency surfaced in the bundle's public API, and inlining truly internal helpers as module-private declarations.
- Enforce zero external third-party dependencies (`Pureness`), relying exclusively on standard JS/TS runtime APIs, Bun's built-in transpiler (`Bun.Transpiler`) at build time, and internal `stb.js` modules.

### Observations
- Stripping internal module imports and concatenating files in topological dependency order allows all types and runtime declarations to live inside one file without module-resolution overhead.
- Supporting both `.ts` and `.js` single-file outputs ensures first-class support for both TypeScript codebases (preserving full static type definitions) and pure JavaScript environments.
- Inlining shared internal dependencies (`common`, `disposing`, `results`) with top-level `export` modifiers stripped inside standalone submodule bundles allows multiple standalone bundles to coexist in the same consumer project without symbol or export collisions (see [`PEN_001`](../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md)).
