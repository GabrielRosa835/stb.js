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
