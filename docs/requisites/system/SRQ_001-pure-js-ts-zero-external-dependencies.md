# SRQ_001: Pure JS/TS Implementation with Zero External Dependencies

**Last Updated**: 06/11/2026 19:22
**Category**: System Requirement
**Priority**: Required
**Related Docs**: [`overview.md`](../../architecture/overview.md), [`DEC_001`](../../decisions/DEC_001-core-design-principles-and-philosophy.md), [`DEC_002`](../../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](../user/URQ_001-single-file-drop-in-consumption.md)

### Objective & Statement
Every module and utility in `stb.js` must be implemented in pure TypeScript/JavaScript without relying on any external third-party runtime packages (`Pureness`), while making full, resourceful use of built-in JS/TS language features, standard runtime APIs, and internal `stb.js` components (`Resourcefulness`).

### Acceptance Criteria
- The runtime distribution (`dist/stb.ts` and `dist/stb.js`) contains zero `import` or `require` statements referencing external npm packages or third-party modules.
- Utilities reuse existing internal `stb.js` primitives (such as `disposing`, `common`, `results`, or `assertions`) where appropriate instead of duplicating logic or pulling in external libraries.
- Built-in JavaScript and TypeScript features are used wherever compatible with target JS/TS environments.

### Observations & Constraints
- Build-time or development tooling (such as Node's built-in `node:fs` and `node:path` in `build.ts`, or the TypeScript compiler) may be used to produce the distributable files, but no external dependency may leak into the distributed bundles.
- Compatibility with target JavaScript runtimes (browsers and Node.js) is the sole technical constraint when selecting built-in platform APIs.
