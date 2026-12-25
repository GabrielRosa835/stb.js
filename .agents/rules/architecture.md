# Architecture & Module Map

## Vision & Inspiration

`stb.js` is inspired by Sean Barrett's [`stb`](https://github.com/nothings/stb) single-file header libraries for C. Just as `stb` lets C developers drop a single self-contained header directly into a project without dependency trees, `stb.js` provides practical utilities for both **TypeScript** and **pure JavaScript** bundled into self-contained `.ts` and `.js` files that can be downloaded and imported directly.

All modules adhere to the nine principles in [design-principles.md](./design-principles.md) and are distributed according to [bundling-and-distribution.md](./bundling-and-distribution.md).

## Repository Structure

- `lib/` — Modular TypeScript implementation organized by domain submodule and re-exported through [`lib/index.ts`](../../lib/index.ts) (23 submodules).
- `build/` — Declarative bundling engine ([`build/Bundler.ts`](../../build/Bundler.ts)), per-target bundle scripts, and the full build orchestrator ([`build/bundle.ts`](../../build/bundle.ts)).
- `dist/` — Generated single-file `.ts` and `.js` bundles in per-bundle subfolders (8 targets, 16 artifacts). Never hand-edited.
- `tests/` — Contract-driven integrated test suites mirroring `lib/` (see [testing-and-examples.md](./testing-and-examples.md)).
- `examples/` — Standalone consumer demonstrations grouped by submodule.

## Submodule Catalog

### Foundational & Lightweight Submodules
Focused primitives, protocols, and helpers that higher-level modules or consumers compose:

- **`common/`**: Cross-cutting contracts and branded primitives (`NonEmptyArray`, byte-backed `Guid` with `.NET` `N`/`D`/`B`/`P`/`X` formats, `Timestamp`).
- **`comparisons/`**: Symbol protocols (`Equatable`, `Comparable`, `Hashable`), comparers and hashers (`Comparer`, `EqualityComparer`, `Hasher`, `HashComparer`), and built-in presets (`StringComparer`, `DateComparer`, `NumberComparer`, `BytesComparer`). See [symbol-protocols-and-comparisons.md](./symbol-protocols-and-comparisons.md).
- **`disposing/`**: Symbol-based deterministic resource cleanup contracts and helpers (`Disposable.dispose`, `Disposable.tryDispose`, `AsyncDisposable.disposeAsync`, `AsyncDisposable.tryDisposeAsync`).
- **`extensions/`**: Generic fluent extensibility contracts (`Extensible<TSelf>`, `Extension<TSubject, TResult>`, `FluentExtension<TSubject, TResult>`) powering composable `.apply(...)` pipelines.
- **`formatting/`**: Symbol-based formatting protocol (`Formattable`), formatting options, `Format`, and `Formatter`.
- **`string-builder/`**: Factory-based `StringBuilder` with pluggable buffer backends (`DefaultStringBuffer`, `ArrayStringBuffer`, `Uint8StringBuffer`, `Uint16StringBuffer`).
- **`enum/`**: Type-safe enumeration utilities (`Enum`).
- **`time/`**: Time and duration abstractions (`Time`).
- **`toggle/`**: Boolean feature/state toggle utilities (`Toggle`).
- **`assertions/`**: Runtime assertions and invariant checks (`Assert`, `Check`, `assert`, `assertFalse`). Also dogfooded across `tests/`.
- **`observer/`**: Reactive pub/sub observation primitives (`Observer`).
- **`serialization/`**: Value serialization abstractions (`Serializable`, `Serialize`).

### Sophisticated & Infrastructure Submodules
Richer, extensible abstractions pairing clean contracts with sensible default implementations:

- **`logging/`**: Structured and formatted logging pipeline (`Log`, `LogLevel`, `loggers/`, `providers/`, `messages/`, `abstractions/`). Depends on `common/` (`NonEmptyArray`) and `formatting/` (private internal dependency).
- **`services/`**: Dependency injection container and lifetime management (`ServiceCollection`, `ServiceProvider`, `ServiceScope`, `ServiceScopeFactory`, `ServiceDescriptor`, `ServiceLifetime`, `ServiceKey`, `ServiceType`, `ServiceFactory`). Depends on `disposing/` (`Disposable`, `AsyncDisposable`).
- **`validation/`**: Composable validation rules, validators, and result aggregation (`Validation`, `Validate`, `Validators/`). Depends on `comparisons/` (`EqualityComparer`).
- **`results/`**: Functional error handling and optionality primitives (`Results`, `Maybe`, `Attempt`, `Exception`, `CompositeException`).
- **`collections/`**: `.NET`-inspired extensible collection contracts and factory implementations: `Sequence` / `SequenceBase`, `SequenceIterable` (`BoundedIterable`, O(1) size detection), in-place `ArraySequence`, standalone `Enumerator/` (`SequenceEnumerator`, `ArrayEnumerator`, `IterableEnumerator`), `Collection` (`Collection.comparer` symbol) & `ReadonlyCollection`, `List/` (`List`, Proxy-indexed `ArrayList`, `ReadonlyList`), `UniqueSet/` (`UniqueSet`, `NativeSet`, `HashSet`, `ArraySet`, `ReadonlyUniqueSet`), `Dictionary/` (`Dictionary`, `NativeDictionary`, `HashDictionary`, `ArrayDictionary`, `ReadonlyDictionary`, `KeyValuePair`), and `extensions/` (`SequenceExtensions`, `CollectionExtensions`, `ListExtensions`, `SetExtensions`, `DictionaryExtensions` with snapshot-first `asReadonly(view = false, comparer?)`). Every collection inherits from `SequenceBase` / `*Base` for zero-duplication covariant `.apply(...)` pipelines. Depends on `extensions/`, `disposing/`, `comparisons/`, and `results/`.
- **`aspects/`**: Type-level and runtime data shape aspects (`Brand`, `Nest`, `Plain`, `Ref`, `Schema`, `Template`). Depends on `common/` (`NonEmptyArray`) and `results/`.
- **`http/`**: Lightweight HTTP client abstraction (`HttpClient`).
- **`settings/`**: Configuration management and sources (`SettingsManager`, `StaticFetchSource`).
- **`resources/`**: Localized or keyed resource lookup (`ResourceManager`, `Resources`).
- **`identity/`**: Identity and authentication state management (`IdentityService`).
- **`storage/`**: Typed Web Storage wrapper (`StorageService`, `StorageKey`, `StorageKeys`, `StorageServiceOptions`) supporting any `Storage` provider.

## Bundling & Distribution Summary

- **Monolithic single-file bundle**: [`build/stb.ts`](../../build/stb.ts) aggregates all 23 submodules in topological order into `dist/stb/stb.ts` and `dist/stb/stb.js`.
- **Standalone per-submodule bundles**: Dedicated build scripts emit self-contained `.ts` and `.js` pairs for `stb.logging`, `stb.services`, `stb.validation`, `stb.functional`, `stb.collections`, `stb.aspects`, and `stb.formatting`.
- See [bundling-and-distribution.md](./bundling-and-distribution.md) for the exact bundler rules and authoring checklist.
