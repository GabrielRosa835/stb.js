# DEC_005: Symbol Protocols and Explicit Composable Comparers

**Last Updated**: 24/12/2026 16:48
**Status**: Active
**Related Docs**: [`DEC_001`](./DEC_001-core-design-principles-and-philosophy.md), [`DEC_004`](./DEC_004-type-and-factory-function-pattern.md), [`overview.md`](../architecture/overview.md)

### Objective
Establish a simple, zero-magic, O(1) architecture for equality, ordering, and hashing in `lib/comparisons/` that works uniformly across JavaScript primitives, `DEC_004` bare factory objects, `Object.create(null)` objects, branded types (such as `Guid`), and classes—without requiring a runtime reflection type system or global prototype registries.

### Proposal
Adopt a two-part design consistent with existing `stb.js` Symbol protocols (`Formattable`, `Disposable`):

1. **Symbol-Based Protocols (`Equatable`, `Comparable`, `Hashable`)**:
   - Define `[Equatable.equals](other)`, `[Comparable.compare](other)`, and `[Hashable.hash]()` alongside type guards (`isEquatable`, `isComparable`, `isHashable`) and safe invokers (`tryEquals`, `tryCompare`, `tryHash`).
   - `default()` comparers and hashers (`EqualityComparer.default()`, `Comparer.default()`, `Hasher.default()`) handle all standard JS primitives (`undefined`, `null`, `boolean`, `number` including `NaN` and `-0`/`+0` normalization, `bigint`, `string`, `symbol`) and automatically delegate to these Symbol protocols on objects.
   - `Comparer.default()` establishes a total order aligned with ECMAScript `Array.prototype.sort` (`null < NaN < numbers < undefined`), ensuring `orderBy`, `min`, and `max` never contradict one another.
   - `Hasher.default()` falls back to a GC-safe `WeakMap` identity hash for untagged objects so the `equals(a, b) => hash(a) === hash(b)` invariant holds universally.

2. **Explicit Composable Comparers & Built-In Presets**:
   - Keep `EqualityComparer<T> = (left: T, right: T) => boolean` as a pure function and introduce `Hasher<T> = (value: T) => number`, `HashComparer<T> = { equals, hash }`, and `ValueComparer<T> = HashComparer<T> & { compare }`.
   - Provide ready-made, cross-realm-safe presets for common types and modes: `StringComparer` (`ordinal`, `ordinalIgnoreCase`, `locale`), `DateComparer` (`default`, `utcDate`, `localDate`, `within`), `NumberComparer` (`default`, `absolute`, `approximate`), and `BytesComparer` (`default`).
   - Provide functional combinators (`by`, `reverse`, `chain`, `combine`, `array`, `HashComparer.create`) for plain DTOs, projections, and third-party types.

### Observations
- **Why Prototype Registries Were Rejected**: `DEC_004` bare factory objects all share `Object.prototype`, null-prototype objects have no prototype, cross-realm built-ins (`iframe`, `vm`, workers) have distinct prototype objects, and prototype-chain walking creates silent Liskov violations when subclasses add fields.
- **Separation from Future Type Systems**: Any future reflection or runtime type-system module in `stb.js` must remain completely separate from `lib/comparisons/` and other Symbol-protocol modules (`Formattable`, `Disposable`).
- **Breaking Normalization**: `EqualityComparer.Default` and `Comparer.Default` were normalized to camelCase (`default`) to align with modern `stb.js` namespaces.
