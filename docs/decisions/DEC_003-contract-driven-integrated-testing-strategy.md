# DEC_003: Contract-Driven Integrated Testing Strategy

**Last Updated**: 13/11/2026 20:32
**Status**: Active
**Related Docs**: [`overview.md`](../architecture/overview.md), [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md), [`SRQ_001`](../requisites/system/SRQ_001-pure-js-ts-zero-external-dependencies.md), [`SRQ_002`](../requisites/system/SRQ_002-composable-functional-module-design.md), [`PEN_002`](../pending/PEN_002-library-examples-review-and-expansion.md)

### Objective
Define a consistent, high-signal automated testing strategy for `stb.js` modules that verifies public behavioral guarantees and cross-component composition without coupling tests to private implementation details or introducing external third-party assertion libraries.

### Proposal
All automated test suites in `stb.js` adhere to the following five core principles:

1. **Integrated Workflows Over Fragmented Micro-Unit Tests**:
   - Favor cohesive, multi-step scenarios that exercise realistic pipelines and state transitions end-to-end (e.g., chaining `Results.perhaps` -> `Maybe` transformations -> `toAttempt` -> `CompositeException` merging, or resolving multi-lifetime dependency graphs across isolated `ServiceScope`s) rather than proliferating tiny, isolated single-method unit tests.
2. **Contract Verification Over Implementation Coupling**:
   - Tests must validate observable public contracts—what a component promises to do or reject—rather than internal data structures or private helpers. Refactoring internal mechanics must never break tests as long as the public contract holds.
3. **Self-Verification via Public Members & Dogfooding `stb.js`**:
   - Verify component states primarily through their own public API surface (such as `Attempt.either`, `Maybe.unwrap`, `ServiceProvider.getAll`, `Disposal.dispose`, and `LogLevel.compare`) and use `stb.js`'s own [`lib/assertions`](../../lib/assertions/index.ts) (`Assert`, `Check`, `assert`, `assertFalse`) instead of external assertion matchers, aligning with **Resourcefulness** and **Pureness** ([`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md)).
4. **Top-Level `tests/` Mirroring `lib/` with Zero-Dependency Execution**:
   - Place test suites under a top-level `tests/<module>/<module>.test.ts` hierarchy mirroring `lib/<module>/`, executed directly via Bun's built-in test runner (`bun test` with `describe` and `test`) while keeping `examples/<module>/` dedicated to runnable consumer demonstrations (see [`PEN_002`](../pending/PEN_002-library-examples-review-and-expansion.md)).
5. **Explicit Boundary, Invariant & Failure-Mode Coverage**:
   - Every suite must explicitly verify negative contracts and invariants alongside happy paths—including referential identity preservation (`peek*`, `filter`, `None`), deterministic LIFO teardown (`Disposable` / `AsyncDisposable`), circular dependency detection, and context/scope isolation.

### Observations
- Writing integrated contract tests immediately proved its value during the implementation of the `services`, `logging`, and `validation` suites by exposing subtle contract regressions (such as an inverted `isValid` getter in `Validation`, missing context propagation in `forEach`, custom `EqualityComparer` fallthrough in `noneOf`/`oneOf`, and multi-provider threshold filtering in `GroupLogger`) that isolated unit mocks could easily mask.
- Dogfooding `lib/assertions` inside `tests/` simultaneously exercises the assertions module under real workloads while keeping the repository free of third-party assertion dependencies.
