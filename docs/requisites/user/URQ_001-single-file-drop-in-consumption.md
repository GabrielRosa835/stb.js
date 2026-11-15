# URQ_001: Single-File Drop-In Consumption for TypeScript and JavaScript

**Last Updated**: 15/11/2026 17:21
**Category**: User Requirement
**Priority**: Required
**Related Docs**: [`overview.md`](../../architecture/overview.md), [`DEC_001`](../../decisions/DEC_001-core-design-principles-and-philosophy.md), [`DEC_002`](../../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`SRQ_001`](../system/SRQ_001-pure-js-ts-zero-external-dependencies.md), [`SRQ_002`](../system/SRQ_002-composable-functional-module-design.md)

### Objective & Statement
Users must be able to download a single self-contained `stb.ts` or `stb.js` file, place it directly into any TypeScript or pure JavaScript project, and immediately import and use its utilities without installing external dependencies or configuring complex build pipelines.

### Acceptance Criteria
- A single self-contained `.ts` bundle (`dist/stb.ts`) and a single self-contained `.js` bundle (`dist/stb.js`) are produced and ready for direct download and import.
- All public utilities across `stb.js` submodules are exported cleanly with an intuitive, easy-to-understand public API (`Simplicity`, `Cleanliness`).
- Both lightweight utilities and sophisticated modules work out of the box with sensible defaults (`Pragmatism`) while allowing users to pass custom implementations when needed (`Extensibility`).

### Observations & Constraints
- Inspired by the C `stb` header-only library experience, where acquiring the library is as simple as copying a single file into a project.
- Fulfilled via `build/Bundler.ts`, `build/stb.ts`, and `build/bundle.ts`, which concatenate all 18 submodules under `lib/` in topological order, strip internal imports, and emit both `dist/stb.ts` and `dist/stb.js`.
