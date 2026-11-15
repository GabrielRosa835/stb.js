# PEN_001: Submodule Bundling Strategy with Overlapping Internal Dependencies

**Last Updated**: 15/11/2026 17:21
**Status**: Resolved
**Impacted Areas**: `build/`, `dist/`, `lib/services`, `lib/disposing`, `lib/logging`, `lib/validation`, `lib/results`, `lib/aspects`, [`overview.md`](../../architecture/overview.md), [`DEC_002`](../../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](../../requisites/user/URQ_001-single-file-drop-in-consumption.md), [`URQ_002`](../../requisites/user/URQ_002-per-submodule-standalone-bundles.md)

### Context & Problem Statement
While the primary distribution of `stb.js` is a single all-in-one `.ts`/`.js` file ([`URQ_001`](../../requisites/user/URQ_001-single-file-drop-in-consumption.md)), distributing smaller standalone bundles for individual submodules—particularly larger ones like `logging`, `services`, `validation`, `results`, and `aspects` ([`URQ_002`](../../requisites/user/URQ_002-per-submodule-standalone-bundles.md))—is highly desirable.

However, adhering to the **Resourcefulness** principle ([`DEC_001`](../../decisions/DEC_001-core-design-principles-and-philosophy.md)) means submodules actively reuse other internal `stb.js` submodules (for example, `services` depends on `disposing` for `Disposable`/`AsyncDisposable` scope lifecycle management, and `aspects` depends on `results` and `common`). This creates a tension when generating per-submodule bundles:
1. If a submodule bundle inlines all of its transitive internal dependencies to stay 100% self-contained in a single file, importing two submodule bundles in the same project could duplicate shared types/functions or cause separate nominal/symbol identities.
2. If a submodule bundle expects sibling submodule files (e.g., `./disposing.ts`) to be downloaded alongside it, it is no longer a true single-file drop-in.

### Open Questions
- Should per-submodule bundles be strictly self-contained single files (inlining transitive internal dependencies like `disposing`), or should they import from a shared foundational `stb-core` / peer submodule file?
- If transitive dependencies are inlined into each submodule bundle, does ES module scoping prevent top-level symbol collisions when a consumer imports from two different submodule bundles, and are there any cross-bundle `instanceof` / `Symbol` / branded-type identity issues (e.g., `Dispose.symbol`)?
- Could the build pipeline emit both fully self-contained submodule bundles and allow composable custom subset builds without complex CLI flags?
- Which submodules warrant dedicated standalone bundles versus being included in the monolithic `stb` bundle?

### Candidate Approaches
- **Option A — Self-Contained Transitive Inlining per Submodule Bundle**: Each submodule bundle (`stb.services.ts`, `stb.logging.ts`, `stb.validation.ts`, `stb.results.ts`, `stb.aspects.ts`) automatically inlines its required internal dependencies (`disposing`, `common`, `results`) as module-private (non-exported) declarations, exporting only the target submodule's public API.
  - *Pros*: Preserves the true single-file drop-in experience for every submodule; ES module scope isolates internal duplicated helpers so multiple bundles can coexist in the same project without naming collisions.
  - *Cons*: Slight code duplication if a consumer drops in multiple standalone bundles instead of the full `stb.ts`; shared symbols (like disposal contracts) must rely on structural contracts (`Disposable` / `AsyncDisposable`) to interoperate across separate bundles.
- **Option B — Layered Core + Submodule Bundles**: Emit a lightweight `stb.core.ts` containing shared foundational primitives (`common`, `disposing`, `results`, `assertions`, `time`, `enum`, `toggle`) and have larger submodule bundles (`stb.services.ts`, `stb.logging.ts`, `stb.validation.ts`) import from `./stb.core`.
  - *Pros*: Zero code duplication and guaranteed identity sharing across submodules.
  - *Cons*: Requires downloading two files (`stb.core` + `stb.<module>`) instead of one when using a standalone submodule.
- **Option C — Composable Custom Subset Bundling**: Structure the build system so any subset of submodules can be combined into a single deduplicated bundle containing only those submodules and their transitive internal dependencies.
  - *Pros*: Produces a single file tailored to the exact subset needed with zero duplication.
  - *Cons*: Pre-built release artifacts still need a fixed set of default bundles.

### Resolution
Resolved by adopting **Option A + Option C** via a modular `build/` directory architecture replacing the legacy root `build.ts`:
1. **Core Bundler Engine (`build/Bundler.ts`)**: Accepts a declarative `BundleDefinition` (`name`, `dependencies`, `files`, `outDir`). It deduplicates files in topological order, strips all internal `import` statements, strips top-level `export` modifiers from `dependencies`-only files (inlining transitive dependencies as module-private declarations while keeping `namespace` member exports intact), and emits both `.ts` and `.js` (via `Bun.Transpiler`) flat into `dist/`.
2. **Dedicated Per-Submodule & Full-Library Build Scripts**: Individual scripts in `build/` define standalone builds for the major multi-file submodules (`build/logging.ts`, `build/services.ts`, `build/validation.ts`, `build/results.ts`, `build/aspects.ts`) as well as the full monolithic library (`build/stb.ts`). Consumers can also compose custom multi-module bundles by combining `BundleDefinition` file lists (where shared dependencies listed in `files` are automatically deduplicated and promoted to public exports).
3. **Single-Command Orchestration (`build/bundle.ts`)**: `bun run build/bundle.ts` sequentially executes all default builds (`dist/stb.{ts,js}`, `dist/stb.logging.{ts,js}`, `dist/stb.services.{ts,js}`, `dist/stb.validation.{ts,js}`, `dist/stb.results.{ts,js}`, `dist/stb.aspects.{ts,js}`) with zero CLI flags required.
