# Testing Strategy & Runnable Examples

All automated test suites in `stb.js` follow a **contract-driven integrated testing strategy** designed to verify observable public behavior and component composition without coupling tests to private implementation details or third-party assertion libraries.

## Five Testing Principles

1. **Integrated Workflows Over Fragmented Micro-Unit Tests**:
   - Favor cohesive, multi-step scenarios exercising realistic pipelines and state transitions end-to-end (e.g., chaining `Results.perhaps` -> `Maybe` transformations -> `toAttempt` -> `CompositeException` merging, or resolving multi-lifetime DI graphs across isolated `ServiceScope`s) rather than proliferating tiny isolated single-method tests.
2. **Contract Verification Over Implementation Coupling**:
   - Assert what a component promises to accept, produce, or reject via its public contract—never inspect internal fields or private helper functions. Refactoring internal mechanics must not break tests while the public contract holds.
3. **Self-Verification via Public Members & Dogfooding `lib/assertions`**:
   - Verify component state through public APIs (`Attempt.either`, `Maybe.unwrap`, `ServiceProvider.getAll`, `Disposable.dispose`, `LogLevel.compare`, etc.).
   - Use `stb.js`'s own [`lib/assertions/index.ts`](../../lib/assertions/index.ts) (`Assert`, `Check`, `assert`, `assertFalse`) instead of external assertion matchers, aligning with **Resourcefulness** and **Pureness** ([design-principles.md](./design-principles.md)).
4. **Top-Level `tests/` Mirroring `lib/` on Bun**:
   - Place test suites under `tests/<module>/<module>.test.ts` mirroring `lib/<module>/`.
   - Execute directly with Bun's built-in test runner (`bun test`, importing `describe` and `test` from `"bun:test"`).
5. **Explicit Boundary, Invariant & Failure-Mode Coverage**:
   - Always test negative contracts and invariants alongside happy paths, including:
     - Referential identity preservation (`peek*`, `filter`, `None`),
     - Deterministic LIFO teardown (`Disposable` / `AsyncDisposable`),
     - Circular dependency detection,
     - Scope and context isolation,
     - Custom comparer/equality/hashing edge cases (`NaN`, `-0`/`+0`, custom `EqualityComparer`/`HashComparer`).

## Build Verification Suite

[`tests/build/build.test.ts`](../../tests/build/build.test.ts) runs `bundleAll("./dist")` and verifies:
- All 8 bundle targets emit non-empty `.ts` and `.js` files with zero remaining `import` statements.
- Monolithic `dist/stb/stb.{ts,js}` runtime exports match `lib/index.ts` plus `Stb` and `default`.
- Standalone bundles expose their expected public API and `Stb` namespace while keeping internal-only helpers private.
- Multiple standalone bundles coexist cleanly and match monolithic bundle behavior.

## Runnable Examples (`examples/`)

- Keep consumer demonstrations under `examples/<module>/` with expressive filenames, strictly separated from automated tests in `tests/`.
- Examples serve as readable, consumer-facing usage demonstrations and should stay self-contained and directly runnable with Bun whenever practical (using lightweight in-memory mocks/interceptors for browser- or network-oriented modules such as `http`, `storage`, `identity`, and `settings`).
