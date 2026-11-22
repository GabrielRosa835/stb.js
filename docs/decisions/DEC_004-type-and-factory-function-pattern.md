# DEC_004: Type and Factory-Function Pattern

**Last Updated**: 21/11/2026 22:10
**Status**: Active
**Related Docs**: [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md), [`PEN_003`](../pending/PEN_003-library-wide-factory-function-migration.md), [`SRQ_002`](../requisites/system/SRQ_002-composable-functional-module-design.md)

### Objective
Establish a consistent, idiomatic pattern for stateful abstractions and builders across `stb.js` that eliminates `new` boilerplate, enforces true lexical encapsulation, and aligns with [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md) (**Functional**, **Simplicity**, **Cleanliness**).

### Proposal
Prefer the **Type + Factory Function (+ Optional Merged Namespace)** pattern over JavaScript `class` declarations for `stb.js` types:

1. **Contract Type (`export type Foo = { ... }`)**:
   - Define the public API shape as an explicit TypeScript object type with `readonly` properties/getters and method signatures.
2. **Factory Function (`export function Foo(...): Foo`)**:
   - Declare a same-named factory function that encapsulates private state (`_buffer`, `_inner`, etc.) and internal helper functions inside its lexical closure, returning a plain object literal satisfying `Foo`.
   - Consumers construct instances directly via `Foo(...)` without the `new` keyword (similar to Kotlin constructors, with type-precedence syntax coloring).
3. **Optional Merged Namespace (`export namespace Foo { ... }`)**:
   - Attach related sub-types, constants, or static helpers via TypeScript declaration merging.
   - When the namespace contains runtime members (`export const` / `export function`), it **must** be declared *after* `export function Foo` to satisfy TypeScript's declaration-merging order rules.

Reference implementations: [`lib/string-builder/StringBuilder.ts`](../../lib/string-builder/StringBuilder.ts), [`lib/string-builder/DefaultStringBuffer.ts`](../../lib/string-builder/DefaultStringBuffer.ts), [`lib/formatting/Formatter.ts`](../../lib/formatting/Formatter.ts).

### Observations
- **Lexical Privacy**: Closure-scoped state cannot be accidentally accessed or mutated at runtime, unlike TypeScript `private` fields which compile away to regular properties.
- **Performance Trade-off**: Because each factory invocation creates fresh function closures rather than sharing methods on a `prototype`, there is a modest per-instance memory/allocation overhead compared to JS `class`es. This trade-off is explicitly accepted across `stb.js` for API ergonomics and encapsulation, unless a hot-path benchmark demonstrates a critical bottleneck.
- **Migration**: Existing `class`-based modules in `lib/` will be reviewed and migrated incrementally under [`PEN_003`](../pending/PEN_003-library-wide-factory-function-migration.md).
