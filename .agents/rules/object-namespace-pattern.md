# JS-Friendly Object-Namespace Pattern

Use the **JS-Friendly Object-Namespace Pattern** for utility namespaces, Symbol protocol modules, and static member containers instead of TypeScript runtime `export namespace` blocks. This avoids TypeScript-specific IIFE emit, allows JavaScript reserved words (such as `default`) as public member names, and prevents top-level identifier collisions when [`build/Bundler.ts`](../../build/Bundler.ts) concatenates source files into single-file bundles.

## Four Ordered Elements per Module File

1. **Optional Public Contract Type (`export type Foo = ...` / `export type Foo<T> = ...`)**:
   - Declares the data, function, or Symbol-protocol type associated with the namespace.
2. **Namespace-Prefixed File-Local Members (`Foo_<member>`)**:
   - Declare all internal constants, symbols, and helper functions at module scope prefixed with `<NamespaceName>_` (e.g., `Comparable_compare`, `Comparable_isComparable`, `EqualityComparer_default`, `Hasher_mix32`).
   - Prefixing guarantees zero identifier collisions when multiple files are concatenated inside `export namespace Stb { ... }` without wrapping implementations in an IIFE.
3. **Private Namespace Contract Type (`type <Name>Namespace = { ... }`)**:
   - Explicitly types and documents the public API surface, including:
     - `readonly` `unique symbol` keys typed as `typeof Foo_symbol`,
     - generic call signatures,
     - JavaScript reserved-word property names such as `default`.
4. **Single Exported Object (`export const <Name>: <Name>Namespace = { ... }`)**:
   - Exports one plain JavaScript object assembling all public members.
   - Merges naturally with `export type <Name>` in TypeScript's type/value namespaces and is automatically surfaced as `export import <Name> = Stb.<Name>;` by `Bundler.ts`.

## Reference Implementations

- [`lib/comparisons/Comparable.ts`](../../lib/comparisons/Comparable.ts)
- [`lib/comparisons/EqualityComparer.ts`](../../lib/comparisons/EqualityComparer.ts)
- [`lib/comparisons/Hasher.ts`](../../lib/comparisons/Hasher.ts)
- [`lib/comparisons/comparers/StringComparer.ts`](../../lib/comparisons/comparers/StringComparer.ts)

## Key Technical Guarantees

- **Erasable TypeScript Compatibility**: Because the runtime output uses only standard ES `const`, `function`, and object literals (zero TS `namespace` runtime emit), source files stay compatible with type-stripping runtimes and strict `erasableSyntaxOnly` tooling.
- **Unique Symbol Protocols**: Typing symbol properties as `typeof Foo_symbol` on `FooNamespace` preserves `unique symbol` inference so computed keys like `[Foo.symbol]` remain valid inside `export type Foo = { [Foo.symbol](...): ... }`.
- **Complements Factory Functions**: Pair this rule with [type-and-factory-pattern.md](./type-and-factory-pattern.md)—use factory functions for instantiable stateful types/builders, and object namespaces for protocols, comparers, and static utility modules.
