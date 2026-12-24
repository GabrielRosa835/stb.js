# DEC_006: JS-Friendly Object-Namespace Pattern

**Last Updated**: 24/12/2026 18:38
**Status**: Active
**Related Docs**: [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md), [`DEC_002`](./DEC_002-single-file-zero-dependency-distribution.md), [`DEC_004`](./DEC_004-type-and-factory-function-pattern.md), [`DEC_005`](./DEC_005-symbol-protocols-and-explicit-comparers.md)

### Objective
Adopt a standard, JavaScript-native way to define module namespaces across `stb.js` that avoids TypeScript-specific runtime `export namespace` emit (and unnecessary IIFE closures), allows reserved keywords such as `default` as public member names, and prevents top-level identifier collisions when [`Bundler.ts`](../../build/Bundler.ts) concatenates source files into single-file bundles.

### Proposal
Define runtime namespaces using four ordered elements per module file:

1. **Optional Public Contract Type (`export type Foo = ...` / `export type Foo<T> = ...`)**:
   - Declares the data, function, or Symbol-protocol type associated with the namespace.
2. **Namespace-Prefixed File-Local Members (`Foo_<member>`)**:
   - Declare all internal constants, symbols, and helper functions at module scope prefixed with `<NamespaceName>_` (e.g., `Comparable_compare`, `Comparable_isComparable`, `EqualityComparer_default`, `Hasher_mix32`).
   - Prefixing guarantees zero identifier collisions when multiple files are concatenated into a single bundle inside `export namespace Stb { ... }` without wrapping implementations in an IIFE.
3. **Private Namespace Contract Type (`type <Name>Namespace = { ... }`)**:
   - Explicitly types and documents the public API surface, including `readonly` `unique symbol` keys (`typeof Foo_symbol`), generic call signatures, and JS reserved-word property names (such as `default`).
4. **Single Exported Object (`export const <Name>: <Name>Namespace = { ... }`)**:
   - Exports one plain JavaScript object assembling all public members.
   - Merges naturally with `export type <Name>` in TypeScript's type/value namespaces and is automatically surfaced as `export import <Name> = Stb.<Name>;` by `Bundler.ts`.

Reference implementations: [`lib/comparisons/Comparable.ts`](../../lib/comparisons/Comparable.ts), [`lib/comparisons/EqualityComparer.ts`](../../lib/comparisons/EqualityComparer.ts), [`lib/comparisons/Hasher.ts`](../../lib/comparisons/Hasher.ts), [`lib/comparisons/comparers/StringComparer.ts`](../../lib/comparisons/comparers/StringComparer.ts).

### Observations
- **Erasable TypeScript Compatibility**: Because the runtime output uses only standard ES `const`, `function`, and object literals (no TS `namespace` emit), source files remain compatible with type-stripping runtimes and strict `erasableSyntaxOnly` tooling.
- **Unique Symbol Protocols**: Typing symbol properties as `typeof Foo_symbol` on `FooNamespace` preserves `unique symbol` inference so `[Foo.symbol]` computed keys remain valid inside `export type Foo = { [Foo.symbol](...): ... }`.
- **Relationship with `DEC_004`**: Complements [`DEC_004`](./DEC_004-type-and-factory-function-pattern.md) for utility/protocol modules and static member containers; existing `export namespace` modules remain valid and can be migrated incrementally.
