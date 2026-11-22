# PEN_004: Library-Wide Cross-Module Normalization & Integration

**Last Updated**: 22/11/2026 15:16
**Status**: Open
**Impacted Areas**: `lib/common`, `lib/aspects`, `lib/formatting`, `lib/time`, `lib/validation`, `build/`

### Context & Problem Statement
Early `stb.js` submodules were intentionally kept isolated from one another to simplify single-file bundling. Now that the modular `build/` pipeline (`Bundler.ts`) reliably handles transitive dependency inlining, topological ordering, and per-submodule bundles, that isolation creates unnecessary duplication and missed integration opportunities across the library:
- **Ad-hoc branded types**: Some types (such as `Timestamp`) still define `{ readonly __brand: unique symbol }` inline instead of reusing `Brand<T>` from `lib/aspects`.
- **`Formattable` protocol adoption**: `lib/formatting` now provides `Symbol.formattable` / `Formattable`, which is used by `Guid` but could also be adopted by other domain primitives (e.g., `Timestamp`, `Time`, etc.).
- **Validation & Aspects interoperability**: `lib/validation` could accept or interoperate with `Schema`, `Template`, and other `lib/aspects` contracts rather than duplicating structural/value checks.

### Open Questions
- Which submodules should adopt `Brand<T>` and `Formattable` without introducing unwanted runtime bundle bloat into lightweight targets?
- How should `lib/validation` integrate with `Schema` / `Template` while preserving clean dependency boundaries for `stb.validation`?
- Should cross-module normalization be executed incrementally per submodule or as a coordinated milestone alongside [`PEN_003`](./PEN_003-library-wide-factory-function-migration.md)?

### Candidate Approaches
- **Option A — Incremental Per-Module Normalization**: Audit and normalize one cross-cutting concern at a time (`Brand<T>`, `Formattable`, `Validation` + `Aspects`), updating bundle dependency graphs in `build/` as each is integrated.
- **Option B — Coordinated Normalization Pass**: Complete a full cross-module dependency map first and execute all normalizations together in a single breaking/minor release.

### Resolution
Pending resolution.
