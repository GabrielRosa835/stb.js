# Symbol Protocols & Explicit Composable Comparers

Equality, ordering, and hashing in `lib/comparisons/` follow a zero-magic, O(1) architecture that works uniformly across JavaScript primitives, bare factory objects ([type-and-factory-pattern.md](./type-and-factory-pattern.md)), `Object.create(null)` objects, branded types (such as `Guid`), and classes—without global prototype registries or runtime reflection.

## 1. Symbol-Based Protocols

Consistent with existing `stb.js` Symbol protocols (`Disposable`, `AsyncDisposable`, `Formattable`):

- Define `[Equatable.equals](other)`, `[Comparable.compare](other)`, and `[Hashable.hash]()` alongside:
  - Type guards: `isEquatable`, `isComparable`, `isHashable`.
  - Safe invokers: `tryEquals`, `tryCompare`, `tryHash`.
- Implement these modules using the JS-friendly object-namespace pattern ([object-namespace-pattern.md](./object-namespace-pattern.md)) so `unique symbol` keys retain exact type inference.

## 2. Default Comparers & Hashers (`default()`)

All default accessors use **camelCase `default()`** (never PascalCase `Default`):

- **`EqualityComparer.default()`**, **`Comparer.default()`**, and **`Hasher.default()`** handle all standard JS primitives (`undefined`, `null`, `boolean`, `number` including `NaN` equality and `-0`/`+0` normalization, `bigint`, `string`, `symbol`) and automatically delegate to the corresponding Symbol protocol on objects.
- **Total Ordering (`Comparer.default()`)**: Follows ECMAScript `Array.prototype.sort` ordering (`null < NaN < numbers < undefined`), ensuring `orderBy`, `min`, and `max` never contradict one another.
- **Deterministic Hashing (`Hasher.default()`)**: Produces deterministic 32-bit hashes and falls back to a GC-safe `WeakMap` identity hash for untagged objects so the fundamental contract `equals(a, b) => hash(a) === hash(b)` holds universally.

## 3. Explicit Composable Comparers & Built-In Presets

- **Core Contracts**:
  - `EqualityComparer<T> = (left: T, right: T) => boolean` (pure function)
  - `Hasher<T> = (value: T) => number` (pure function)
  - `HashComparer<T> = { equals, hash }` (paired equality + hashing contract)
  - `ValueComparer<T> = HashComparer<T> & { compare }` (full comparison contract)
- **Built-In Cross-Realm-Safe Presets**:
  - `StringComparer`: `ordinal`, `ordinalIgnoreCase`, `locale`
  - `DateComparer`: `default`, `utcDate`, `localDate`, `within`
  - `NumberComparer`: `default`, `absolute`, `approximate`
  - `BytesComparer`: `default`
- **Functional Combinators**: Provide composable combinators (`by`, `reverse`, `chain`, `combine`, `array`, `HashComparer.create`) for plain DTOs, key projections, and third-party types.

## Architectural Guardrails

- **Never use prototype registries**: Factory objects all share `Object.prototype`, null-prototype objects have no prototype, cross-realm built-ins (`iframe`, `vm`, workers) have distinct prototypes, and walking prototype chains causes silent Liskov violations when subclasses add fields.
- **Decoupled from future type systems**: Any future reflection or runtime type-system module in `stb.js` must remain completely separate from `lib/comparisons/` and other Symbol-protocol modules (`Formattable`, `Disposable`).
