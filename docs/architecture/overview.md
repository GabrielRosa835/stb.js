# Architecture Overview

**Last Updated**: 06/11/2026 19:22
**Related Docs**: [`DEC_001`](../decisions/DEC_001-core-design-principles-and-philosophy.md), [`DEC_002`](../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`SRQ_001`](../requisites/system/SRQ_001-pure-js-ts-zero-external-dependencies.md), [`SRQ_002`](../requisites/system/SRQ_002-composable-functional-module-design.md), [`URQ_001`](../requisites/user/URQ_001-single-file-drop-in-consumption.md), [`URQ_002`](../requisites/user/URQ_002-per-submodule-standalone-bundles.md), [`PEN_001`](../pending/PEN_001-submodule-bundling-and-shared-dependencies.md)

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

Source code lives under `lib/`, organized by domain submodule and re-exported through `lib/index.ts`, while `build.ts` produces the consolidated distribution under `dist/`.

### Lightweight & Foundational Submodules
These modules provide foundational types, primitives, and focused helpers that higher-level modules or consumers can build upon:
- **`common/`**: Foundational cross-cutting contracts (`EqualityComparer`, `Serializable`, `NonEmptyArray`).
- **`disposing/`**: Deterministic resource cleanup contracts and helpers (`Disposable`, `AsyncDisposable`, `Dispose`).
- **`enum/`**: Type-safe enumeration utilities (`Enums`).
- **`time/`**: Time and duration abstractions (`Time`).
- **`toggle/`**: Boolean feature/state toggle utilities (`Toggle`).
- **`assertions/`**: Runtime assertions and invariant checks (`Assert`, `Check`, `asserts`).
- **`observer/`**: Reactive pub/sub observation primitives (`Observer`).
- **`serialization/`**: Value serialization abstractions (`Serialize`).

### Sophisticated & Infrastructure Submodules
These modules provide richer, extensible abstractions with pre-defined default implementations and pluggable strategies:
- **`logging/`**: Structured and formatted logging pipeline (`Log`, `LogLevel`, `loggers/`, `providers/`, `messages/`, `abstractions/`).
- **`services/`**: Dependency injection container and lifetime management (`ServiceCollection`, `ServiceProvider`, `ServiceScope`, `ServiceScopeFactory`, `ServiceDescriptor`, `ServiceLifetime`, `ServiceKey`, `ServiceType`, `ServiceFactory`). Depends on `disposing/` for scope cleanup.
- **`validation/`**: Composable validation rules, validators, and result aggregation (`Validation`, `Validate`, `Validators/`).
- **`results/`**: Functional error handling and optionality primitives (`Results`, `Maybe`, `Attempt`, `Exception`, `CompositeException`).
- **`aspects/`**: Type-level and runtime data shape aspects (`Brand`, `Nest`, `Plain`, `Ref`, `Schema`, `Template`).
- **`http/`**: Lightweight HTTP client abstraction (`HttpClient`).
- **`settings/`**: Configuration management and sources (`SettingsManager`, `StaticFetchSource`).
- **`resources/`**: Localized or keyed resource lookup (`ResourceManager`).
- **`identity/`**: Identity and authentication state management (`IdentityService`).
- **`localStorage/`**: Typed browser local storage wrapper (`LocalStorageService`).

---

## 4. Bundling & Distribution Architecture

- **Monolithic Single-File Bundle**: The primary build target aggregates the library into a single self-contained `.ts` (and `.js`) artifact (`dist/stb.ts` / `dist/stb.js`) with internal module `import` statements stripped so all declarations coexist in one file ([`DEC_002`](../decisions/DEC_002-single-file-zero-dependency-distribution.md), [`URQ_001`](../requisites/user/URQ_001-single-file-drop-in-consumption.md)).
- **Per-Submodule Standalone Bundles (Planned)**: A major architectural goal is to also distribute smaller standalone bundles for individual submodules—especially larger ones such as `logging`, `services`, and `validation` ([`URQ_002`](../requisites/user/URQ_002-per-submodule-standalone-bundles.md)). Because several submodules share internal dependencies (for example, `services` depending on `disposing`), resolving cross-module dependency graphs and symbol deduplication across multiple standalone bundles is tracked in [`PEN_001`](../pending/PEN_001-submodule-bundling-and-shared-dependencies.md).
