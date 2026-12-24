# Architecture Overview

**Last Updated**: 23/12/2026 17:30
**Related Docs**: [`DEC_001`](../decisions/DEC_001-core-design-principles-and-philosophy.md), [`DEC_002`](../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`DEC_003`](../decisions/DEC_003-contract-driven-integrated-testing-strategy.md), [`SRQ_001`](../requisites/system/SRQ_001-pure-js-ts-zero-external-dependencies.md), [`SRQ_002`](../requisites/system/SRQ_002-composable-functional-module-design.md), [`URQ_001`](../requisites/user/URQ_001-single-file-drop-in-consumption.md), [`URQ_002`](../requisites/user/URQ_002-per-submodule-standalone-bundles.md), [`PEN_001`](../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md)

---

## 1. Vision & Inspiration

`stb.js` is inspired by Sean Barrett's [`stb`](https://github.com/nothings/stb) single-file header libraries for C. Just as `stb` allows C developers to drop a single self-contained header file directly into a project and immediately use it without complex package management or external dependency trees, `stb.js` aims to provide common, practical utilities for both **TypeScript** and **pure JavaScript** projects bundled into a single self-contained `.ts` or `.js` file that can be downloaded and imported directly.

---

## 2. Core Guiding Principles

Every module and public API in `stb.js` is governed by nine foundational principles (formalized in [`DEC_001`](../decisions/DEC_001-core-design-principles-and-philosophy.md)):

1. **Composability**: Dependencies are injected explicitly and adhere to strict responsibility boundaries.
2. **Extensibility**: Consumers can author and plug in their own custom implementations alongside built-in components.
3. **Simplicity**: The public consumer API must be as simple as possible, and no simpler.
4. **Minimalism**: Utilities are not meant to be all-powerful or infinitely configurable—only powerful and flexible enough for their intended scope.
5. **Functional**: Functional programming patterns and data transformations are favored over procedural or OOP designs unless OOP/stateful constructs are explicitly more viable.
6. **Pragmatism**: Sensible pre-defined implementations and default values are provided out of the box for common use cases.
7. **Resourcefulness**: Built-in JS/TS runtime features and internal `stb.js` components are leveraged broadly as needed, constrained only by target compatibility.
8. **Pureness**: Zero external third-party libraries are used; every implementation is pure JS/TS or self-contained within `stb.js`.
9. **Cleanliness**: Public contracts and APIs are ergonomic, readable, and straightforward to understand and consume.

---

## 3. Repository & Module Structure

Source code lives under `lib/`, organized by domain submodule and re-exported through `lib/index.ts`, while the modular `build/` pipeline (`build/Bundler.ts`, `build/bundle.ts`, `build/stb.ts`, and per-submodule build scripts) produces the consolidated `.ts` and `.js` distributions under `dist/`.

### Lightweight & Foundational Submodules
These modules provide foundational types, primitives, and focused helpers that higher-level modules or consumers can build upon:
- **`common/`**: Foundational cross-cutting contracts and branded primitives (`NonEmptyArray`, byte-backed `Guid` with `.NET` `N`/`D`/`B`/`P`/`X` formats, `Timestamp`).
- **`comparisons/`**: Ordering, equality, and hashing abstractions (`Comparer`, `EqualityComparer`, `HashComparer` with `create`/`byKey`/`isHashComparer`).
- **`disposing/`**: Symbol-based deterministic resource cleanup contracts and helpers (`Disposable.dispose`, `Disposable.tryDispose`, `AsyncDisposable.disposeAsync`, `AsyncDisposable.tryDisposeAsync`).
- **`extensions/`**: Generic fluent extensibility contracts (`Extensible<TSelf>`, `Extension<TSubject, TResult>`, `FluentExtension<TSubject, TResult>`) enabling composable `.apply(...)` pipelines on any extensible type.
- **`enum/`**: Type-safe enumeration utilities (`Enum`).
- **`time/`**: Time and duration abstractions (`Time`).
- **`toggle/`**: Boolean feature/state toggle utilities (`Toggle`).
- **`assertions/`**: Runtime assertions and invariant checks (`Assert`, `Check`, `assert`, `assertFalse`).
- **`observer/`**: Reactive pub/sub observation primitives (`Observer`).
- **`serialization/`**: Value serialization abstractions (`Serializer`, `Serialize`).

### Sophisticated & Infrastructure Submodules
These modules provide richer, extensible abstractions with pre-defined default implementations and pluggable strategies:
- **`logging/`**: Structured and formatted logging pipeline (`Log`, `LogLevel`, `loggers/`, `providers/`, `messages/`, `abstractions/`). Depends on `common/` (`NonEmptyArray`).
- **`services/`**: Dependency injection container and lifetime management (`ServiceCollection`, `ServiceProvider`, `ServiceScope`, `ServiceScopeFactory`, `ServiceDescriptor`, `ServiceLifetime`, `ServiceKey`, `ServiceType`, `ServiceFactory`). Depends on `disposing/` (`Disposable`, `AsyncDisposable`) for scope cleanup.
- **`validation/`**: Composable validation rules, validators, and result aggregation (`Validation`, `Validate`, `Validators/`). Depends on `common/` (`EqualityComparer`).
- **`results/`**: Functional error handling and optionality primitives (`Results`, `Maybe`, `Attempt`, `Exception`, `CompositeException`).
- **`collections/`**: `.NET`-inspired extensible collection contracts and factory implementations organized into domain subfolders (`Sequence` / `SequenceBase`, `SequenceIterable` with `BoundedIterable` and O(1) size detection, in-place `ArraySequence` bridge, standalone `Enumerator/` (`SequenceEnumerator`, `ArrayEnumerator`, `IterableEnumerator`), `Collection` (`Collection.comparer` symbol) & `ReadonlyCollection`, `List/` (`List`, Proxy-indexed `ArrayList`, `ReadonlyList`), `UniqueSet/` (`UniqueSet`, `NativeSet`, `HashSet`, `ArraySet`, `ReadonlyUniqueSet`), `Dictionary/` (`Dictionary`, `NativeDictionary`, `HashDictionary`, `ArrayDictionary`, `ReadonlyDictionary`, `KeyValuePair`), and `extensions/` (`SequenceExtensions` with 16 deferred and 27 terminal extensions including interface-level and concrete converters, plus `CollectionExtensions`, `ListExtensions`, `SetExtensions`, `DictionaryExtensions` with snapshot-first `asReadonly(view = false, comparer?)`)). Every collection inherits from `SequenceBase` / `*Base` for zero-duplication covariant `.apply(...)` pipelines. Depends on `extensions/`, `disposing/`, `comparisons/`, and `results/`.
- **`aspects/`**: Type-level and runtime data shape aspects (`Brand`, `Nest`, `Plain`, `Ref`, `Schema`, `Template`). Depends on `common/` (`NonEmptyArray`) and `results/`.
- **`http/`**: Lightweight HTTP client abstraction (`HttpClient`).
- **`settings/`**: Configuration management and sources (`SettingsManager`, `StaticFetchSource`).
- **`resources/`**: Localized or keyed resource lookup (`ResourceManager`, `Resources`).
- **`identity/`**: Identity and authentication state management (`IdentityService`).
- **`storage/`**: Typed Web Storage wrapper (`StorageService`, `StorageKey`) supporting any `Storage` provider.

---

## 4. Bundling & Distribution Architecture

- **Modular Build System (`build/`)**:
  - `build/Bundler.ts` implements the core bundler engine: it orders and deduplicates `dependencies` and target `files`, strips ES module `import` statements, strips top-level `export` modifiers from internal-only dependencies so they remain module-private, wraps each bundle's public API in a unified `Stb` namespace with top-level named re-exports, writes the `.ts` bundle into `<outDir>/<folder>/<name>.ts`, and transpiles it to clean ES module JavaScript (`.js`) via `Bun.Transpiler`.
  - Individual build scripts (`build/stb.ts`, `build/logging.ts`, `build/services.ts`, `build/validation.ts`, `build/functional.ts`, `build/collections.ts`, `build/aspects.ts`, `build/formatting.ts`) define each bundle's file graph and can be run standalone or composed into custom subset bundles.
  - `build/bundle.ts` executes the entire suite of builds in sequence (`bun run build/bundle.ts`) with no CLI flags required.
- **Monolithic Single-File Bundle**: `build/stb.ts` aggregates all submodules in topological order into `dist/stb/stb.ts` and `dist/stb/stb.js` ([`DEC_002`](../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](../requisites/user/URQ_001-single-file-drop-in-consumption.md)).
- **Per-Submodule Standalone Bundles**: Dedicated scripts under `build/` emit self-contained `.ts` and `.js` bundles in per-bundle subfolders under `dist/` for `stb.logging`, `stb.services`, `stb.validation`, `stb.functional` (combining `results` and `collections`), `stb.collections`, `stb.aspects`, and `stb.formatting`, exporting dependencies surfaced in public APIs while keeping internal helpers module-private ([`URQ_002`](../requisites/user/URQ_002-per-submodule-standalone-bundles.md), [`PEN_001`](../pending/resolved/PEN_001-submodule-bundling-and-shared-dependencies.md)).
