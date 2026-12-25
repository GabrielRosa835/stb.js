# Core Design Principles & System Constraints

Every module, contract, and public API in `stb.js`—from tiny foundational helpers to sophisticated infrastructure subsystems—is governed by nine core principles and strict zero-dependency architectural rules.

## The Nine Guiding Principles

1. **Composability**: Inject dependencies explicitly (function parameters, factory arguments, or DI registration) rather than hard-coding them, and maintain strict single-responsibility boundaries.
2. **Extensibility**: Expose open contracts (types, interfaces, Symbol protocols, higher-order functions) so consumers can write and substitute custom implementations seamlessly alongside built-in ones.
3. **Simplicity**: Make every public consumer API as simple as it can be, and no simpler.
4. **Minimalism**: Do not build all-powerful or infinitely configurable frameworks—keep each utility focused on solving its intended scope cleanly and effectively.
5. **Functional**: Favor functional programming idioms (pure functions, immutable data flows, function composition, factory closures) over procedural or class-heavy OOP designs unless a stateful/OOP construct is explicitly more viable for the domain (e.g., lifetime-scoped service containers or disposable resources).
6. **Pragmatism**: Ship sensible pre-defined implementations and default values so common use cases work out of the box without boilerplate setup.
7. **Resourcefulness**: Leverage built-in JS/TS language features, standard runtime APIs, and internal `stb.js` modules broadly instead of reinventing logic, constrained only by target runtime compatibility.
8. **Pureness**: Never introduce external third-party runtime dependencies; every implementation must be pure JS/TS or self-contained within `stb.js`.
9. **Cleanliness**: Prioritize readability, clarity, and ergonomic naming in public contracts so consumers can adopt any module intuitively.

### Balancing the Principles
- **Minimalism** and **Simplicity** guard against over-engineering, while **Extensibility** and **Pragmatism** ensure richer modules (`logging`, `services`, `validation`, `collections`) work immediately via defaults yet remain pluggable.
- **Resourcefulness** encourages internal cross-module reuse (e.g., `services` reusing `disposing`, `collections` reusing `comparisons` and `results`). When introducing a new cross-module dependency, always account for it in the affected `build/` target graphs (see [bundling-and-distribution.md](./bundling-and-distribution.md)).

## Zero External Runtime Dependencies

- `lib/` and all generated bundles under `dist/` must contain **zero** `import` or `require` statements referencing external npm packages or third-party modules.
- Build-time and test-time platform APIs (`node:fs`, `node:path`, `node:os`, `Bun.Transpiler`, `bun:test`) are strictly confined to `build/` and `tests/` and must never leak into `lib/` or `dist/`.
- Compatibility with target JavaScript environments (modern browsers, Node.js, and Bun) is the sole technical constraint when choosing built-in platform APIs.

## Module Architecture Criteria

- **Explicit DI & Boundaries**: Components receive collaborators explicitly and never reach into hidden global state.
- **Interoperable Abstractions**: Consumer-supplied implementations of public contracts must interoperate seamlessly with built-in utilities.
- **Right-Sized Scope**: Lightweight submodules (`toggle`, `time`, `enum`, `common`) should remain concise types and pure functions; larger submodules (`logging`, `services`, `validation`, `collections`) pair extensible contracts with ready-to-use defaults.
- **Idiomatic TypeScript Patterns**: Prefer the patterns defined in [type-and-factory-pattern.md](./type-and-factory-pattern.md) and [object-namespace-pattern.md](./object-namespace-pattern.md).
