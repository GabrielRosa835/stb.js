# PEN_002: Library Examples Review and Expansion

**Last Updated**: 06/11/2026 21:12
**Status**: Open
**Impacted Areas**: `examples/`, `lib/*`

### Context & Problem Statement
All existing `example.ts` scripts previously co-located inside `lib/<module>/` have been migrated into the top-level `examples/<module>/` directory with expressive filenames (`examples/aspects/character-event-schema-template.ts`, `examples/enum/primitive-and-complex-enums.ts`, `examples/http/hierarchical-api-client.ts`, `examples/resources/localized-resource-manager.ts`, `examples/services/scoped-di-container.ts`, `examples/settings/async-app-settings.ts`, `examples/toggle/theme-and-boolean-toggles.ts`, and `examples/validation/localized-onboarding-validation.ts`).

However, several core submodules (`assertions`, `common`, `disposing`, `identity`, `localStorage`, `logging`, `observer`, `results`, `serialization`, and `time`) do not yet have dedicated runnable examples in `examples/`, and some migrated examples (such as `settings/async-app-settings.ts` and `http/hierarchical-api-client.ts`) assume external endpoints or browser-only globals rather than self-contained runnable demonstrations.

### Open Questions
- Should every submodule in `lib/` have at least one self-contained, runnable example under `examples/<module>/`?
- For browser-oriented or network-oriented modules (`http`, `localStorage`, `identity`, `settings`), should examples use lightweight in-memory mocks/interceptors so they can be executed directly via Bun/Node without external servers?
- Should we also add cross-module integrated examples (e.g., combining `services`, `logging`, `results`, and `validation` in a realistic application slice)?

### Candidate Approaches
- **Option A (Self-Contained Per-Module + Integrated Showcase Examples)**: Review and update the 8 existing examples so each runs cleanly out of the box, add 1–2 focused examples for each of the 10 remaining submodules, and introduce a `examples/showcase/` folder demonstrating multi-module composition.
- **Option B (Strictly Per-Module Examples)**: Maintain a strict 1:1 mirror between `lib/<module>/` and `examples/<module>/`, embedding cross-module usage naturally within the higher-level module examples.

### Resolution
Pending resolution.

---

# PEN_003: Library-Wide Factory-Function Pattern Migration

**Last Updated**: 21/11/2026 22:10
**Status**: Open
**Impacted Areas**: `lib/` submodules (`time/`, `logging/`, `http/`, `services/`, `resources/`, `settings/`, `identity/`, `results/`, `observer/`, etc.), `tests/`, `examples/`, `docs/architecture/overview.md`

### Context & Problem Statement
[`DEC_004`](../decisions/DEC_004-type-and-factory-function-pattern.md) formalizes the **Type + Factory Function (+ Optional Merged Namespace)** pattern as the preferred idiom for `stb.js` abstractions, replacing JavaScript `class` declarations and `new` instantiation. While newer modules (`lib/string-builder/`, `lib/formatting/`) already follow this pattern, several earlier `lib/` submodules still export `class`es or `.create(...)` static factories.

A full-library audit is needed to identify every remaining `class`-based type, evaluate whether migrating it introduces breaking API changes (e.g., `instanceof` checks, subclassing, `Error` inheritance), and migrate eligible modules consistently.

### Open Questions
- Which `class`-based types (such as `Exception` / `CompositeException` extending `Error`, or `Time`) require special handling for `instanceof` or `Error` prototype chains if converted to factory functions?
- Should existing `.create(...)` factories (e.g., `StorageService.create`) remain as namespace helpers or also be unified under direct `TypeName(...)` factory invocation?
- Should migration happen in a single breaking release or incrementally per submodule?

### Candidate Approaches
- **Incremental Per-Submodule Migration**: Audit each `lib/<module>/` one at a time, convert eligible `class`es to `export type` + `export function` + `export namespace`, update corresponding `tests/` and `examples/`, and verify with `bun test`.
- **Single-Pass Breaking Refactor**: Convert all non-`Error` classes across `lib/` in one coordinated pass and update all tests, examples, and bundles simultaneously.

### Resolution
Pending resolution.

---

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
