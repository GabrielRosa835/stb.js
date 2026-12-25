# Type and Factory-Function Pattern

Prefer the **Type + Factory Function (+ Optional Merged Namespace)** pattern over JavaScript `class` declarations for stateful abstractions, builders, and domain types across `stb.js`. This eliminates `new` boilerplate, enforces true runtime encapsulation, and aligns with [design-principles.md](./design-principles.md) (**Functional**, **Simplicity**, **Cleanliness**).

## Structure

1. **Contract Type (`export type Foo = { ... }`)**:
   - Define the public API shape as an explicit TypeScript object type with `readonly` properties/getters and method signatures.
2. **Factory Function (`export function Foo(...): Foo`)**:
   - Declare a same-named factory function that encapsulates private state (`_buffer`, `_inner`, etc.) and internal helper functions inside its lexical closure, returning a plain object literal satisfying `Foo`.
   - Consumers construct instances directly via `Foo(...)` without the `new` keyword.
3. **Optional Merged Namespace (`export namespace Foo { ... }`)**:
   - Attach related sub-types, constants, or static helpers via TypeScript declaration merging when needed.
   - **Ordering rule**: Whenever a merged `export namespace Foo` contains runtime members (`export const` / `export function`), it **must** be declared *after* `export function Foo` to satisfy TypeScript's declaration-merging order rules.
   - For pure utility modules, Symbol protocols, or static member containers without a constructor factory, prefer the JS-friendly object-namespace pattern in [object-namespace-pattern.md](./object-namespace-pattern.md).

## Reference Implementations

- [`lib/string-builder/StringBuilder.ts`](../../lib/string-builder/StringBuilder.ts)
- [`lib/string-builder/DefaultStringBuffer.ts`](../../lib/string-builder/DefaultStringBuffer.ts)
- [`lib/formatting/Formatter.ts`](../../lib/formatting/Formatter.ts)

## Trade-offs & Guardrails

- **Lexical Privacy**: Closure-scoped variables cannot be accidentally read or mutated at runtime, unlike TypeScript `private` fields which compile away to ordinary properties.
- **Per-Instance Allocation Trade-off**: Each factory invocation allocates fresh method closures rather than sharing prototype methods. This modest memory/allocation overhead is explicitly accepted across `stb.js` in favor of ergonomics and encapsulation, unless a hot-path benchmark demonstrates a critical bottleneck.
- **No `Object.prototype` Assumptions**: Because factory objects are plain object literals sharing `Object.prototype`, never rely on `instanceof` or prototype registries for polymorphism or comparisons; use Symbol protocols instead (see [symbol-protocols-and-comparisons.md](./symbol-protocols-and-comparisons.md)).
- **Special Case — `Error` Subclasses**: Types that must integrate with JS `Error` stacks or `instanceof` (such as `Exception` / `CompositeException`) require careful evaluation before deviating from `class extends Error`.
