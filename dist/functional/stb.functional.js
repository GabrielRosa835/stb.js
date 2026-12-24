function sequence_toArray() {
  return (seq) => {
    const result = [];
    for (const item of seq) {
      result.push(item);
    }
    return result;
  };
}
function sequence_any(predicate) {
  return (seq) => {
    let index = 0;
    for (const item of seq) {
      if (!predicate || predicate(item, index++)) {
        return true;
      }
    }
    return false;
  };
}
function sequence_all(predicate) {
  return (seq) => {
    let index = 0;
    for (const item of seq) {
      if (!predicate(item, index++)) {
        return false;
      }
    }
    return true;
  };
}
function sequence_contains(target, comparer = EqualityComparer.default()) {
  return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}
function sequence_count(predicate) {
  return (seq) => {
    let total = 0;
    let index = 0;
    for (const item of seq) {
      if (!predicate || predicate(item, index++)) {
        total++;
      }
    }
    return total;
  };
}
function sequence_elementAt(targetIndex) {
  return (seq) => {
    if (!Number.isInteger(targetIndex) || targetIndex < 0) {
      return Maybe.None();
    }
    let index = 0;
    for (const item of seq) {
      if (index === targetIndex) {
        return Maybe.Some(item);
      }
      index++;
    }
    return Maybe.None();
  };
}
function sequence_first(predicate) {
  return (seq) => {
    let index = 0;
    for (const item of seq) {
      if (!predicate || predicate(item, index++)) {
        return Maybe.Some(item);
      }
    }
    return Maybe.None();
  };
}
function sequence_forEach(action) {
  return (seq) => {
    let index = 0;
    for (const item of seq) {
      action(item, index++);
    }
  };
}
function sequence_join(separator = ",") {
  return (seq) => seq.apply(sequence_toArray()).join(separator);
}
function sequence_last(predicate) {
  return (seq) => {
    let index = 0;
    let result = Maybe.None();
    for (const item of seq) {
      if (!predicate || predicate(item, index++)) {
        result = Maybe.Some(item);
      }
    }
    return result;
  };
}
function sequence_max(comparer = Comparer.default()) {
  return (seq) => {
    let hasBest = false;
    let best = undefined;
    for (const item of seq) {
      if (!hasBest || comparer(item, best) > 0) {
        best = item;
        hasBest = true;
      }
    }
    return hasBest ? Maybe.Some(best) : Maybe.None();
  };
}
function sequence_min(comparer = Comparer.default()) {
  return (seq) => {
    let hasBest = false;
    let best = undefined;
    for (const item of seq) {
      if (!hasBest || comparer(item, best) < 0) {
        best = item;
        hasBest = true;
      }
    }
    return hasBest ? Maybe.Some(best) : Maybe.None();
  };
}
function sequence_reduce(reducer, initialValue) {
  return (seq) => {
    let acc = initialValue;
    let index = 0;
    for (const item of seq) {
      acc = reducer(acc, item, index++);
    }
    return acc;
  };
}
function sequence_sequenceEqual(other, comparer = EqualityComparer.default()) {
  return (seq) => {
    const left = seq[Symbol.iterator]();
    const right = other[Symbol.iterator]();
    try {
      while (true) {
        const leftNext = left.next();
        const rightNext = right.next();
        if (leftNext.done !== rightNext.done) {
          return false;
        }
        if (leftNext.done) {
          return true;
        }
        if (!comparer(leftNext.value, rightNext.value)) {
          return false;
        }
      }
    } finally {
      left.return?.();
      right.return?.();
    }
  };
}
function sequence_single(predicate) {
  return (seq) => {
    let index = 0;
    let found = false;
    let match = undefined;
    for (const item of seq) {
      if (!predicate || predicate(item, index++)) {
        if (found) {
          throw new Error("Sequence contains more than one matching element.");
        }
        found = true;
        match = item;
      }
    }
    return found ? Maybe.Some(match) : Maybe.None();
  };
}
function sequence_toMap(keySelector, valueSelector = (item) => item) {
  return (seq) => {
    const result = new Map;
    for (const item of seq) {
      result.set(keySelector(item), valueSelector(item));
    }
    return result;
  };
}
function sequence_toSet() {
  return (seq) => {
    const result = new Set;
    for (const item of seq) {
      result.add(item);
    }
    return result;
  };
}
function sequence_append(...values) {
  return (seq) => Sequence.create(function* () {
    yield* seq;
    yield* values;
  });
}
function sequence_chunk(size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Chunk size must be a positive integer, received ${size}.`);
  }
  return (seq) => Sequence.create(function* () {
    let batch = [];
    for (const item of seq) {
      batch.push(item);
      if (batch.length === size) {
        yield batch;
        batch = [];
      }
    }
    if (batch.length > 0) {
      yield batch;
    }
  });
}
function sequence_concat(other) {
  return (seq) => Sequence.create(function* () {
    yield* seq;
    yield* other;
  });
}
function sequence_distinct(comparer) {
  return (seq) => Sequence.create(function* () {
    if (comparer === undefined || HashComparer.isHashComparer(comparer)) {
      const pair = comparer ?? HashComparer.default();
      const buckets = new Map;
      for (const item of seq) {
        const code = pair.hash(item);
        const bucket = buckets.get(code);
        if (bucket === undefined) {
          buckets.set(code, [item]);
          yield item;
        } else {
          let found = false;
          for (let i = 0;i < bucket.length; i++) {
            if (pair.equals(item, bucket[i])) {
              found = true;
              break;
            }
          }
          if (!found) {
            bucket.push(item);
            yield item;
          }
        }
      }
    } else {
      const seen = [];
      for (const item of seq) {
        let found = false;
        for (let i = 0;i < seen.length; i++) {
          if (comparer(item, seen[i])) {
            found = true;
            break;
          }
        }
        if (!found) {
          seen.push(item);
          yield item;
        }
      }
    }
  });
}
function sequence_filter(predicate) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    for (const item of seq) {
      if (predicate(item, index++)) {
        yield item;
      }
    }
  });
}
function sequence_flatMap(mapper) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    for (const item of seq) {
      yield* mapper(item, index++);
    }
  });
}
function sequence_map(mapper) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    for (const item of seq) {
      yield mapper(item, index++);
    }
  });
}
function sequence_orderBy(comparer = Comparer.default()) {
  return (seq) => Sequence.create(function* () {
    const items = seq.apply(sequence_toArray());
    items.sort(comparer);
    for (let i = 0;i < items.length; i++) {
      yield items[i];
    }
  });
}
function sequence_peek(action) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    for (const item of seq) {
      action(item, index++);
      yield item;
    }
  });
}
function sequence_reverse() {
  return (seq) => Sequence.create(function* () {
    const items = seq.apply(sequence_toArray());
    for (let i = items.length - 1;i >= 0; i--) {
      yield items[i];
    }
  });
}
function sequence_skip(count) {
  return (seq) => Sequence.create(function* () {
    let remaining = count;
    for (const item of seq) {
      if (remaining > 0) {
        remaining--;
        continue;
      }
      yield item;
    }
  });
}
function sequence_skipWhile(predicate) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    let skipping = true;
    for (const item of seq) {
      if (skipping) {
        if (predicate(item, index++)) {
          continue;
        }
        skipping = false;
      }
      yield item;
    }
  });
}
function sequence_take(count) {
  return (seq) => Sequence.create(function* () {
    if (count <= 0) {
      return;
    }
    let remaining = count;
    for (const item of seq) {
      yield item;
      remaining--;
      if (remaining <= 0) {
        break;
      }
    }
  });
}
function sequence_takeWhile(predicate) {
  return (seq) => Sequence.create(function* () {
    let index = 0;
    for (const item of seq) {
      if (!predicate(item, index++)) {
        break;
      }
      yield item;
    }
  });
}
function sequence_zip(other, combiner = (left, right) => [left, right]) {
  return (seq) => Sequence.create(function* () {
    const leftIter = seq[Symbol.iterator]();
    const rightIter = other[Symbol.iterator]();
    try {
      while (true) {
        const left = leftIter.next();
        const right = rightIter.next();
        if (left.done || right.done) {
          break;
        }
        yield combiner(left.value, right.value);
      }
    } finally {
      leftIter.return?.();
      rightIter.return?.();
    }
  });
}
export var Stb;
((Stb) => {
  let Disposable;
  ((Disposable) => {
    Disposable.dispose = Symbol("Disposable.dispose");
    function canDispose(value) {
      return typeof value === "object" && value !== null && typeof value[Disposable.dispose] === "function";
    }
    Disposable.canDispose = canDispose;
    function tryDispose(disposable) {
      if (canDispose(disposable)) {
        disposable[Disposable.dispose]();
      }
    }
    Disposable.tryDispose = tryDispose;
  })(Disposable = Stb.Disposable ||= {});
  const Equatable_equals = Symbol("Equatable.equals");
  function Equatable_isEquatable(value) {
    return value !== null && typeof value === "object" && typeof value[Stb.Equatable.equals] === "function";
  }
  function Equatable_tryEquals(left, right) {
    if (Equatable_isEquatable(left)) {
      return left[Stb.Equatable.equals](right);
    }
    if (Equatable_isEquatable(right)) {
      return right[Stb.Equatable.equals](left);
    }
    return;
  }
  Stb.Equatable = {
    equals: Equatable_equals,
    isEquatable: Equatable_isEquatable,
    tryEquals: Equatable_tryEquals
  };
  const Comparable_compare = Symbol("Comparable.compare");
  function Comparable_isComparable(value) {
    return value !== null && typeof value === "object" && typeof value[Stb.Comparable.compare] === "function";
  }
  function Comparable_tryCompare(left, right) {
    if (Comparable_isComparable(left)) {
      return left[Stb.Comparable.compare](right);
    }
    if (Comparable_isComparable(right)) {
      const reversed = right[Stb.Comparable.compare](left);
      return reversed === 0 ? 0 : -reversed;
    }
    return;
  }
  Stb.Comparable = {
    compare: Comparable_compare,
    isComparable: Comparable_isComparable,
    tryCompare: Comparable_tryCompare
  };
  const Hashable_hash = Symbol("Hashable.hash");
  function Hashable_isHashable(value) {
    return value !== null && typeof value === "object" && typeof value[Stb.Hashable.hash] === "function";
  }
  function Hashable_tryHash(value) {
    return Hashable_isHashable(value) ? value[Stb.Hashable.hash]() >>> 0 : undefined;
  }
  Stb.Hashable = {
    hash: Hashable_hash,
    isHashable: Hashable_isHashable,
    tryHash: Hashable_tryHash
  };
  const Comparer_default = (left, right) => {
    if (left === right) {
      return 0;
    }
    if (left === undefined) {
      return 1;
    }
    if (right === undefined) {
      return -1;
    }
    if (left === null) {
      return -1;
    }
    if (right === null) {
      return 1;
    }
    if (typeof left === "number" && typeof right === "number") {
      const leftNaN = Number.isNaN(left);
      const rightNaN = Number.isNaN(right);
      if (leftNaN) {
        return rightNaN ? 0 : -1;
      }
      if (rightNaN) {
        return 1;
      }
      return left < right ? -1 : left > right ? 1 : 0;
    }
    if (typeof left === "object" || typeof right === "object") {
      const protocolResult = Stb.Comparable.tryCompare(left, right);
      if (protocolResult !== undefined) {
        return protocolResult;
      }
    }
    return left < right ? -1 : left > right ? 1 : 0;
  };
  function Comparer_by(selector, comparer = Comparer_default) {
    return (left, right) => comparer(selector(left), selector(right));
  }
  function Comparer_reverse(comparer = Comparer_default) {
    return (left, right) => {
      const result = comparer(right, left);
      return result === 0 ? 0 : result;
    };
  }
  function Comparer_chain(...comparers) {
    return (left, right) => {
      for (let i = 0;i < comparers.length; i++) {
        const result = comparers[i](left, right);
        if (result !== 0) {
          return result;
        }
      }
      return 0;
    };
  }
  Stb.Comparer = {
    default: () => Comparer_default,
    compare: Comparer_default,
    by: Comparer_by,
    reverse: Comparer_reverse,
    chain: Comparer_chain
  };
  const EqualityComparer_strict = (left, right) => {
    return left === right || typeof left === "number" && typeof right === "number" && Number.isNaN(left) && Number.isNaN(right);
  };
  const EqualityComparer_default = (left, right) => {
    if (left === right) {
      return true;
    }
    if (typeof left === "number" && typeof right === "number") {
      return Number.isNaN(left) && Number.isNaN(right);
    }
    if (left === null || right === null || typeof left !== "object" || typeof right !== "object") {
      return false;
    }
    const protocolResult = Stb.Equatable.tryEquals(left, right);
    return protocolResult ?? false;
  };
  function EqualityComparer_by(selector, comparer = EqualityComparer_default) {
    return (left, right) => comparer(selector(left), selector(right));
  }
  function EqualityComparer_array(elementComparer = EqualityComparer_default) {
    return (left, right) => {
      if (left === right) {
        return true;
      }
      if (left.length !== right.length) {
        return false;
      }
      for (let i = 0;i < left.length; i++) {
        if (!elementComparer(left[i], right[i])) {
          return false;
        }
      }
      return true;
    };
  }
  Stb.EqualityComparer = {
    default: () => EqualityComparer_default,
    strict: () => EqualityComparer_strict,
    equals: EqualityComparer_default,
    by: EqualityComparer_by,
    array: EqualityComparer_array
  };
  const Hasher_floatBuffer = new ArrayBuffer(8);
  const Hasher_floatView = new Float64Array(Hasher_floatBuffer);
  const Hasher_uint32View = new Uint32Array(Hasher_floatBuffer);
  const Hasher_objectHashes = new WeakMap;
  const Hasher_symbolWeakHashes = new WeakMap;
  const Hasher_symbolFallbackHashes = new Map;
  let Hasher_nextIdentityId = 1;
  function Hasher_mix32(h) {
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  function Hasher_combine(...hashes) {
    let seed = 2654435769;
    for (let i = 0;i < hashes.length; i++) {
      let k = hashes[i] >>> 0;
      k = Math.imul(k, 3432918353);
      k = k << 15 | k >>> 17;
      k = Math.imul(k, 461845907);
      seed ^= k;
      seed = seed << 13 | seed >>> 19;
      seed = Math.imul(seed, 5) + 3864292196 >>> 0;
    }
    seed ^= hashes.length;
    return Hasher_mix32(seed);
  }
  function Hasher_hashString(value) {
    let h = 2166136261;
    for (let i = 0;i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function Hasher_hashNumber(value) {
    if (Number.isNaN(value)) {
      return 2146959360;
    }
    if (value === 0) {
      return 0;
    }
    if ((value | 0) === value) {
      return Hasher_mix32(value | 0);
    }
    Hasher_floatView[0] = value;
    return Hasher_combine(Hasher_uint32View[0], Hasher_uint32View[1]);
  }
  function Hasher_hashBigInt(value) {
    if (value === 0n) {
      return 0;
    }
    const negative = value < 0n;
    let remaining = negative ? -value : value;
    let seed = negative ? 668265261 : 374761393;
    while (remaining > 0n) {
      let k = Number(remaining & 0xffffffffn) >>> 0;
      k = Math.imul(k, 3432918353);
      k = k << 15 | k >>> 17;
      k = Math.imul(k, 461845907);
      seed ^= k;
      seed = seed << 13 | seed >>> 19;
      seed = Math.imul(seed, 5) + 3864292196 >>> 0;
      remaining >>= 32n;
    }
    return Hasher_mix32(seed);
  }
  function Hasher_hashSymbol(value) {
    const globalKey = Symbol.keyFor(value);
    if (globalKey !== undefined) {
      return Hasher_combine(1398361410, Hasher_hashString(globalKey));
    }
    try {
      const key = value;
      let id = Hasher_symbolWeakHashes.get(key);
      if (id === undefined) {
        id = Hasher_mix32(Hasher_nextIdentityId++);
        Hasher_symbolWeakHashes.set(key, id);
      }
      return id;
    } catch {
      let id = Hasher_symbolFallbackHashes.get(value);
      if (id === undefined) {
        id = Hasher_mix32(Hasher_nextIdentityId++);
        Hasher_symbolFallbackHashes.set(value, id);
      }
      return id;
    }
  }
  function Hasher_hashIdentity(target) {
    let id = Hasher_objectHashes.get(target);
    if (id === undefined) {
      id = Hasher_mix32(Hasher_nextIdentityId++);
      Hasher_objectHashes.set(target, id);
    }
    return id;
  }
  const Hasher_default = (value) => {
    if (value === undefined) {
      return 0;
    }
    if (value === null) {
      return 1;
    }
    switch (typeof value) {
      case "boolean":
        return value ? 1231 : 1237;
      case "number":
        return Hasher_hashNumber(value);
      case "string":
        return Hasher_hashString(value);
      case "bigint":
        return Hasher_hashBigInt(value);
      case "symbol":
        return Hasher_hashSymbol(value);
      case "function":
        return Hasher_hashIdentity(value);
      case "object": {
        const protocolHash = Stb.Hashable.tryHash(value);
        if (protocolHash !== undefined) {
          return protocolHash;
        }
        return Hasher_hashIdentity(value);
      }
      default:
        return 0;
    }
  };
  function Hasher_by(selector, hasher = Hasher_default) {
    return (value) => hasher(selector(value)) >>> 0;
  }
  function Hasher_array(elementHasher = Hasher_default) {
    return (values) => {
      let seed = 2654435769;
      for (let i = 0;i < values.length; i++) {
        let k = elementHasher(values[i]) >>> 0;
        k = Math.imul(k, 3432918353);
        k = k << 15 | k >>> 17;
        k = Math.imul(k, 461845907);
        seed ^= k;
        seed = seed << 13 | seed >>> 19;
        seed = Math.imul(seed, 5) + 3864292196 >>> 0;
      }
      seed ^= values.length;
      return Hasher_mix32(seed);
    };
  }
  Stb.Hasher = {
    default: () => Hasher_default,
    hash: Hasher_default,
    combine: Hasher_combine,
    by: Hasher_by,
    array: Hasher_array
  };
  const HashComparer_default = {
    equals: Stb.EqualityComparer.default(),
    hash: Stb.Hasher.default()
  };
  function HashComparer_create(equals, hash) {
    return { equals, hash };
  }
  function HashComparer_by(selector, inner = HashComparer_default) {
    return {
      equals: Stb.EqualityComparer.by(selector, inner.equals),
      hash: Stb.Hasher.by(selector, inner.hash)
    };
  }
  function HashComparer_array(elementComparer = HashComparer_default) {
    return {
      equals: Stb.EqualityComparer.array(elementComparer.equals),
      hash: Stb.Hasher.array(elementComparer.hash)
    };
  }
  function HashComparer_isHashComparer(value) {
    return value !== null && typeof value === "object" && typeof value.equals === "function" && typeof value.hash === "function";
  }
  Stb.HashComparer = {
    default: () => HashComparer_default,
    create: HashComparer_create,
    by: HashComparer_by,
    array: HashComparer_array,
    isHashComparer: HashComparer_isHashComparer
  };
  const StringComparer_defaultHash = Stb.Hasher.default();
  const StringComparer_ordinal = {
    equals: (left, right) => left === right,
    compare: (left, right) => left < right ? -1 : left > right ? 1 : 0,
    hash: StringComparer_defaultHash
  };
  const StringComparer_ordinalIgnoreCase = {
    equals: (left, right) => left === right || left.toLowerCase() === right.toLowerCase(),
    compare: (left, right) => {
      if (left === right) {
        return 0;
      }
      const a = left.toLowerCase();
      const b = right.toLowerCase();
      return a < b ? -1 : a > b ? 1 : 0;
    },
    hash: (value) => StringComparer_defaultHash(value.toLowerCase())
  };
  function StringComparer_locale(locales, options) {
    const collator = new Intl.Collator(locales, options);
    return {
      equals: (left, right) => collator.compare(left, right) === 0,
      compare: (left, right) => collator.compare(left, right)
    };
  }
  Stb.StringComparer = {
    ordinal: StringComparer_ordinal,
    ordinalIgnoreCase: StringComparer_ordinalIgnoreCase,
    locale: StringComparer_locale
  };
  function DateComparer_toTime(date) {
    return date.getTime();
  }
  function DateComparer_toUtcDay(date) {
    const time = date.getTime();
    if (Number.isNaN(time)) {
      return Number.NaN;
    }
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  }
  function DateComparer_toLocalDay(date) {
    const time = date.getTime();
    if (Number.isNaN(time)) {
      return Number.NaN;
    }
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  }
  const DateComparer_default = {
    equals: Stb.EqualityComparer.by(DateComparer_toTime),
    compare: Stb.Comparer.by(DateComparer_toTime),
    hash: Stb.Hasher.by(DateComparer_toTime)
  };
  const DateComparer_utcDate = {
    equals: Stb.EqualityComparer.by(DateComparer_toUtcDay),
    compare: Stb.Comparer.by(DateComparer_toUtcDay),
    hash: Stb.Hasher.by(DateComparer_toUtcDay)
  };
  const DateComparer_localDate = {
    equals: Stb.EqualityComparer.by(DateComparer_toLocalDay),
    compare: Stb.Comparer.by(DateComparer_toLocalDay),
    hash: Stb.Hasher.by(DateComparer_toLocalDay)
  };
  function DateComparer_within(toleranceMs) {
    if (!Number.isFinite(toleranceMs) || toleranceMs < 0) {
      throw new RangeError(`Invalid toleranceMs: ${toleranceMs}. Expected a non-negative finite number.`);
    }
    return (left, right) => {
      const lt = left.getTime();
      const rt = right.getTime();
      if (lt === rt) {
        return true;
      }
      if (Number.isNaN(lt) && Number.isNaN(rt)) {
        return true;
      }
      if (Number.isNaN(lt) || Number.isNaN(rt)) {
        return false;
      }
      return Math.abs(lt - rt) <= toleranceMs;
    };
  }
  Stb.DateComparer = {
    default: DateComparer_default,
    utcDate: DateComparer_utcDate,
    localDate: DateComparer_localDate,
    within: DateComparer_within
  };
  function NumberComparer_toAbs(n) {
    return Math.abs(n);
  }
  const NumberComparer_default = {
    equals: Stb.EqualityComparer.strict(),
    compare: Stb.Comparer.default(),
    hash: Stb.Hasher.default()
  };
  const NumberComparer_absolute = {
    equals: Stb.EqualityComparer.by(NumberComparer_toAbs),
    compare: Stb.Comparer.by(NumberComparer_toAbs),
    hash: Stb.Hasher.by(NumberComparer_toAbs)
  };
  function NumberComparer_approximate(epsilon) {
    if (!Number.isFinite(epsilon) || epsilon < 0) {
      throw new RangeError(`Invalid epsilon: ${epsilon}. Expected a non-negative finite number.`);
    }
    return (left, right) => {
      if (left === right) {
        return true;
      }
      if (Number.isNaN(left) && Number.isNaN(right)) {
        return true;
      }
      if (!Number.isFinite(left) || !Number.isFinite(right)) {
        return false;
      }
      return Math.abs(left - right) <= epsilon;
    };
  }
  Stb.NumberComparer = {
    default: NumberComparer_default,
    absolute: NumberComparer_absolute,
    approximate: NumberComparer_approximate
  };
  function BytesComparer_equals(left, right) {
    if (left === right) {
      return true;
    }
    if (left.length !== right.length) {
      return false;
    }
    for (let i = 0;i < left.length; i++) {
      if (left[i] !== right[i]) {
        return false;
      }
    }
    return true;
  }
  function BytesComparer_compare(left, right) {
    if (left === right) {
      return 0;
    }
    const minLen = left.length < right.length ? left.length : right.length;
    for (let i = 0;i < minLen; i++) {
      const a = left[i];
      const b = right[i];
      if (a !== b) {
        return a < b ? -1 : 1;
      }
    }
    return left.length < right.length ? -1 : left.length > right.length ? 1 : 0;
  }
  function BytesComparer_hash(bytes) {
    let h = 2166136261;
    for (let i = 0;i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  const BytesComparer_default = {
    equals: BytesComparer_equals,
    compare: BytesComparer_compare,
    hash: BytesComparer_hash
  };
  Stb.BytesComparer = {
    default: BytesComparer_default
  };

  class Exception extends Error {
    code;
    innerError;
    constructor(message, inner, code) {
      super(message);
      this.code = code;
      this.innerError = inner;
    }
  }
  Stb.Exception = Exception;

  class CompositeException extends Exception {
    static Code = "COMPOSITE";
    innerErrors;
    constructor(message, errors = []) {
      super(message, errors.length > 0 ? errors[0] : undefined, CompositeException.Code);
      this.innerErrors = errors;
    }
  }
  Stb.CompositeException = CompositeException;
  let Maybe;
  ((Maybe) => {
    function Some(value) {
      const some = {
        isPresent: true,
        isEmpty: false,
        value
      };
      return new ExtensionsImpl(some);
    }
    Maybe.Some = Some;
    function None() {
      return NONE;
    }
    Maybe.None = None;
    function either(maybe, onSome, onEmpty) {
      if (maybe.isPresent) {
        return onSome(maybe.value);
      } else {
        return onEmpty();
      }
    }
    Maybe.either = either;

    class ExtensionsImpl {
      instance;
      get isPresent() {
        return this.instance.isPresent;
      }
      get isEmpty() {
        return this.instance.isEmpty;
      }
      get value() {
        return this.instance.value;
      }
      constructor(maybe) {
        this.instance = maybe;
      }
      either(onSome, onEmpty) {
        return either(this.instance, onSome, onEmpty);
      }
      map(mapper) {
        return either(this.instance, (s) => Some(mapper(s)), () => None());
      }
      async mapAsync(mapper) {
        if (this.instance.isPresent) {
          return Some(await mapper(this.instance.value));
        }
        return None();
      }
      mapEmpty(mapper) {
        return either(this.instance, () => this, () => Some(mapper()));
      }
      async mapEmptyAsync(mapper) {
        if (this.instance.isPresent) {
          return this;
        }
        return Some(await mapper());
      }
      bind(mapper) {
        return either(this.instance, (s) => mapper(s), () => None());
      }
      async bindAsync(mapper) {
        if (this.instance.isPresent) {
          return await mapper(this.instance.value);
        }
        return None();
      }
      bindEmpty(mapper) {
        return either(this.instance, () => this, () => mapper());
      }
      async bindEmptyAsync(mapper) {
        if (this.instance.isPresent) {
          return this;
        }
        return await mapper();
      }
      merge(other, merger) {
        const candidate = typeof other === "function" ? other(this.instance.isPresent ? this.instance.value : undefined) : other;
        if (this.instance.isEmpty) {
          return candidate;
        }
        if (candidate.isPresent && merger) {
          return Some(merger(this.instance.value, candidate.value));
        }
        return this;
      }
      async mergeAsync(other, merger) {
        const candidate = typeof other === "function" ? await other(this.instance.isPresent ? this.instance.value : undefined) : await other;
        if (this.instance.isEmpty) {
          return candidate;
        }
        if (candidate.isPresent && merger) {
          return Some(await merger(this.instance.value, candidate.value));
        }
        return this;
      }
      mergeEmpty(other) {
        const candidate = typeof other === "function" ? other() : other;
        if (this.instance.isPresent) {
          return candidate.isEmpty ? candidate : this;
        }
        return this;
      }
      async mergeEmptyAsync(other) {
        const candidate = typeof other === "function" ? await other() : await other;
        if (this.instance.isPresent) {
          return candidate.isEmpty ? candidate : this;
        }
        return this;
      }
      peek(peeker) {
        if (this.instance.isPresent) {
          peeker(this.instance.value);
        }
        return this;
      }
      async peekAsync(peeker) {
        if (this.instance.isPresent) {
          await peeker(this.instance.value);
        }
        return this;
      }
      peekEmpty(peeker) {
        if (this.instance.isEmpty) {
          peeker();
        }
        return this;
      }
      async peekEmptyAsync(peeker) {
        if (this.instance.isEmpty) {
          await peeker();
        }
        return this;
      }
      unwrap() {
        return either(this.instance, (s) => s, () => {
          throw new Error("Cannot retrieve value of Maybe. It's empty");
        });
      }
      unwrapOr(_fallback) {
        return either(this.instance, (s) => s, () => typeof _fallback === "function" ? _fallback() : _fallback);
      }
      filter(predicate) {
        return either(this.instance, (s) => predicate(s) ? this : None(), () => None());
      }
      toAttempt(_fallback) {
        return either(this.instance, (s) => Attempt.Success(s), () => Attempt.Failure(typeof _fallback === "function" ? _fallback() : _fallback));
      }
      async toAttemptAsync(fallbackProvider) {
        if (this.instance.isPresent) {
          return Attempt.Success(this.instance.value);
        }
        return Attempt.Failure(await fallbackProvider());
      }
    }
    const NONE = new ExtensionsImpl({
      isEmpty: true,
      isPresent: false
    });
  })(Maybe = Stb.Maybe ||= {});
  let Attempt;
  ((Attempt) => {
    function Success(value) {
      const success = {
        isSuccess: true,
        isFailure: false,
        value
      };
      return new ExtensionsImpl(success);
    }
    Attempt.Success = Success;
    function Failure(value) {
      const failure = {
        isSuccess: false,
        isFailure: true,
        value
      };
      return new ExtensionsImpl(failure);
    }
    Attempt.Failure = Failure;
    function either(attempt, onSuccess, onFailure) {
      if (attempt.isSuccess) {
        return onSuccess(attempt.value);
      } else {
        return onFailure(attempt.value);
      }
    }
    Attempt.either = either;
    function defaultMergeFailures(originalAttempt, f1, f2) {
      if (f1 instanceof Error && f2 instanceof Error) {
        const errors = [
          ...f1 instanceof CompositeException ? f1.innerErrors : [f1],
          ...f2 instanceof CompositeException ? f2.innerErrors : [f2]
        ];
        return Failure(new CompositeException("Multiple errors occurred while merging attempts.", errors));
      }
      return originalAttempt;
    }

    class ExtensionsImpl {
      instance;
      constructor(attempt) {
        this.instance = attempt;
      }
      get isSuccess() {
        return this.instance.isSuccess;
      }
      get isFailure() {
        return this.instance.isFailure;
      }
      get value() {
        return this.instance.value;
      }
      either(onSuccess, onFailure) {
        return either(this.instance, onSuccess, onFailure);
      }
      unwrap() {
        return either(this.instance, (s) => s, (f) => {
          throw f;
        });
      }
      unwrapOr(_fallback) {
        return either(this.instance, (s) => s, () => typeof _fallback === "function" ? _fallback() : _fallback);
      }
      unwrapFailure() {
        return either(this.instance, () => {
          throw new Error("Cannot retrieve failure of Attempt. It's a success");
        }, (f) => f);
      }
      unwrapFailureOr(_fallback) {
        return either(this.instance, () => typeof _fallback === "function" ? _fallback() : _fallback, (f) => f);
      }
      map(mapper) {
        return either(this.instance, (s) => Success(mapper(s)), (f) => Failure(f));
      }
      async mapAsync(mapper) {
        if (this.instance.isSuccess) {
          return Success(await mapper(this.instance.value));
        }
        return Failure(this.instance.value);
      }
      mapFailure(mapper) {
        return either(this.instance, (s) => Success(s), (f) => Failure(mapper(f)));
      }
      async mapFailureAsync(mapper) {
        if (this.instance.isFailure) {
          return Failure(await mapper(this.instance.value));
        }
        return Success(this.instance.value);
      }
      bind(mapper) {
        return either(this.instance, (s) => mapper(s), (f) => Failure(f));
      }
      async bindAsync(mapper) {
        if (this.instance.isSuccess) {
          return await mapper(this.instance.value);
        }
        return Failure(this.instance.value);
      }
      bindFailure(mapper) {
        return either(this.instance, (s) => Success(s), (f) => mapper(f));
      }
      async bindFailureAsync(mapper) {
        if (this.instance.isFailure) {
          return await mapper(this.instance.value);
        }
        return Success(this.instance.value);
      }
      merge(other, merger) {
        const candidate = typeof other === "function" ? other(this.instance.isSuccess ? this.instance.value : undefined) : other;
        if (this.instance.isFailure) {
          if (candidate.isSuccess) {
            return candidate;
          }
          return defaultMergeFailures(this, this.instance.value, candidate.value);
        }
        if (candidate.isSuccess && merger) {
          return Success(merger(this.instance.value, candidate.value));
        }
        return this;
      }
      async mergeAsync(other, merger) {
        const candidate = typeof other === "function" ? await other(this.instance.isSuccess ? this.instance.value : undefined) : await other;
        if (this.instance.isFailure) {
          if (candidate.isSuccess) {
            return candidate;
          }
          return defaultMergeFailures(this, this.instance.value, candidate.value);
        }
        if (candidate.isSuccess && merger) {
          return Success(await merger(this.instance.value, candidate.value));
        }
        return this;
      }
      mergeFailure(other, merger) {
        const candidate = typeof other === "function" ? other(this.instance.isFailure ? this.instance.value : undefined) : other;
        if (this.instance.isSuccess) {
          if (candidate.isFailure) {
            return candidate;
          }
          return this;
        }
        if (candidate.isFailure) {
          if (merger) {
            return Failure(merger(this.instance.value, candidate.value));
          }
          return defaultMergeFailures(this, this.instance.value, candidate.value);
        }
        return this;
      }
      async mergeFailureAsync(other, merger) {
        const candidate = typeof other === "function" ? await other(this.instance.isFailure ? this.instance.value : undefined) : await other;
        if (this.instance.isSuccess) {
          if (candidate.isFailure) {
            return candidate;
          }
          return this;
        }
        if (candidate.isFailure) {
          if (merger) {
            return Failure(await merger(this.instance.value, candidate.value));
          }
          return defaultMergeFailures(this, this.instance.value, candidate.value);
        }
        return this;
      }
      peek(peeker) {
        if (this.instance.isSuccess) {
          peeker(this.instance.value);
        }
        return this;
      }
      async peekAsync(peeker) {
        if (this.instance.isSuccess) {
          await peeker(this.instance.value);
        }
        return this;
      }
      peekFailure(peeker) {
        if (this.instance.isFailure) {
          peeker(this.instance.value);
        }
        return this;
      }
      async peekFailureAsync(peeker) {
        if (this.instance.isFailure) {
          await peeker(this.instance.value);
        }
        return this;
      }
      toMaybe() {
        return either(this.instance, (s) => Maybe.Some(s), () => Maybe.None());
      }
      toMaybeFailure() {
        return either(this.instance, () => Maybe.None(), (f) => Maybe.Some(f));
      }
    }
  })(Attempt = Stb.Attempt ||= {});
  let Results;
  ((Results) => {
    function success(value) {
      return Attempt.Success(value);
    }
    Results.success = success;
    function failure(value) {
      return Attempt.Failure(value);
    }
    Results.failure = failure;
    function some(value) {
      return Maybe.Some(value);
    }
    Results.some = some;
    function empty() {
      return Maybe.None();
    }
    Results.empty = empty;
    function perhaps(value) {
      return value !== null && value !== undefined ? some(value) : empty();
    }
    Results.perhaps = perhaps;
  })(Results = Stb.Results ||= {});
  function toNativeIterator(enumerator) {
    return {
      next() {
        if (enumerator.moveNext()) {
          return { value: enumerator.current, done: false };
        }
        Disposable.tryDispose(enumerator);
        return { value: undefined, done: true };
      },
      return() {
        Disposable.tryDispose(enumerator);
        return { value: undefined, done: true };
      }
    };
  }
  let Enumerators;
  ((Enumerators) => {
    function ArrayEnumerator(array) {
      let index = -1;
      let disposed = false;
      let currentValue = undefined;
      const enumerator = {
        moveNext() {
          if (disposed) {
            return false;
          }
          index++;
          if (index < array.length) {
            currentValue = array[index];
            return true;
          }
          disposed = true;
          return false;
        },
        get current() {
          return currentValue;
        },
        [Disposable.dispose]() {
          disposed = true;
        },
        [Symbol.iterator]() {
          return toNativeIterator(enumerator);
        }
      };
      return enumerator;
    }
    Enumerators.ArrayEnumerator = ArrayEnumerator;
    function IterableEnumerator(iterable) {
      const jsIterator = iterable[Symbol.iterator]();
      let disposed = false;
      let currentValue = undefined;
      const dispose = () => {
        if (!disposed) {
          disposed = true;
          jsIterator.return?.();
        }
      };
      const enumerator = {
        moveNext() {
          if (disposed) {
            return false;
          }
          const next = jsIterator.next();
          if (next.done) {
            disposed = true;
            return false;
          }
          currentValue = next.value;
          return true;
        },
        get current() {
          return currentValue;
        },
        [Disposable.dispose]: dispose,
        [Symbol.iterator]() {
          return toNativeIterator(enumerator);
        }
      };
      return enumerator;
    }
    Enumerators.IterableEnumerator = IterableEnumerator;
  })(Enumerators = Stb.Enumerators ||= {});
  function isEnumerator(value) {
    return typeof value === "object" && value !== null && typeof value.moveNext === "function" && Disposable.canDispose(value);
  }
  function Enumerator(iterable) {
    if (isEnumerator(iterable)) {
      return iterable;
    }
    if (Array.isArray(iterable)) {
      return Enumerators.ArrayEnumerator(iterable);
    }
    return Enumerators.IterableEnumerator(iterable);
  }
  Stb.Enumerator = Enumerator;
  function create(source) {
    const seq = {
      apply: (extension) => extension(seq),
      [Symbol.iterator]: () => {
        const iterable = typeof source === "function" ? source() : source;
        return iterable[Symbol.iterator]();
      }
    };
    return seq;
  }
  const EMPTY = create([]);
  function empty() {
    return EMPTY;
  }
  function of(...items) {
    return create(items);
  }
  function range(start, count, step = 1) {
    return create(function* () {
      for (let i = 0;i < count; i++) {
        yield start + i * step;
      }
    });
  }
  function repeat(value, count) {
    return create(function* () {
      if (count === undefined) {
        while (true) {
          yield value;
        }
      } else {
        for (let i = 0;i < count; i++) {
          yield value;
        }
      }
    });
  }
  const SEQUENCE_GENERATOR_END = Symbol("Sequence.EndGenerator");
  function generate(seed, next) {
    return create(function* () {
      let current = seed;
      while (current !== SEQUENCE_GENERATOR_END) {
        yield current;
        current = next(current);
      }
    });
  }
  Stb.Sequence = {
    Empty: EMPTY,
    EndGenerator: SEQUENCE_GENERATOR_END,
    create,
    empty,
    of,
    range,
    repeat,
    generate
  };
  Stb.SequenceExtensions = {
    append: sequence_append,
    chunk: sequence_chunk,
    concat: sequence_concat,
    distinct: sequence_distinct,
    filter: sequence_filter,
    flatMap: sequence_flatMap,
    map: sequence_map,
    orderBy: sequence_orderBy,
    peek: sequence_peek,
    reverse: sequence_reverse,
    skip: sequence_skip,
    skipWhile: sequence_skipWhile,
    take: sequence_take,
    takeWhile: sequence_takeWhile,
    zip: sequence_zip,
    all: sequence_all,
    any: sequence_any,
    contains: sequence_contains,
    count: sequence_count,
    elementAt: sequence_elementAt,
    first: sequence_first,
    forEach: sequence_forEach,
    join: sequence_join,
    last: sequence_last,
    max: sequence_max,
    min: sequence_min,
    reduce: sequence_reduce,
    sequenceEqual: sequence_sequenceEqual,
    single: sequence_single,
    toArray: sequence_toArray,
    toMap: sequence_toMap,
    toSet: sequence_toSet
  };
})(Stb ||= {});
export const Equatable = Stb.Equatable;
export const Comparable = Stb.Comparable;
export const Hashable = Stb.Hashable;
export const Comparer = Stb.Comparer;
export const EqualityComparer = Stb.EqualityComparer;
export const Hasher = Stb.Hasher;
export const HashComparer = Stb.HashComparer;
export const StringComparer = Stb.StringComparer;
export const DateComparer = Stb.DateComparer;
export const NumberComparer = Stb.NumberComparer;
export const BytesComparer = Stb.BytesComparer;
export const Exception = Stb.Exception;
export const CompositeException = Stb.CompositeException;
export const Enumerator = Stb.Enumerator;
export const Sequence = Stb.Sequence;
export const SequenceExtensions = Stb.SequenceExtensions;
export const Disposable = Stb.Disposable;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export const Enumerators = Stb.Enumerators;
export default Stb;
