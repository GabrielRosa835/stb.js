const ListIndexing = {
  parse(prop) {
    if (typeof prop !== "string" || prop.length === 0) {
      return null;
    }
    const index = Number(prop);
    if (Number.isInteger(index) && String(index) === prop) {
      return index;
    }
    return null;
  },
  assert(index, upperBound, inclusive = false) {
    const outOfBounds = inclusive ? !Number.isInteger(index) || index < 0 || index > upperBound : !Number.isInteger(index) || index < 0 || index >= upperBound;
    if (outOfBounds) {
      throw new RangeError(`Index ${index} is out of bounds for List of length ${upperBound}.`);
    }
  }
};
function sequence_toArray() {
  return (seq) => {
    const result = [];
    for (const item of seq) {
      result.push(item);
    }
    return result;
  };
}
function sequence_toArrayDictionary(keySelector, valueSelector = (item) => item, comparer) {
  return (seq) => {
    const result = comparer ? ArrayDictionary(comparer) : ArrayDictionary();
    for (const item of seq) {
      result.set(keySelector(item), valueSelector(item));
    }
    return result;
  };
}
function sequence_toArrayList(comparer) {
  return (seq) => ArrayList(seq, comparer);
}
function sequence_toArraySet(comparer) {
  return (seq) => ArraySet(seq, comparer);
}
function sequence_toDictionary(keySelector, valueSelector = (item) => item, comparer) {
  return (seq) => {
    const result = comparer ? Dictionary(comparer) : Dictionary();
    for (const item of seq) {
      result.set(keySelector(item), valueSelector(item));
    }
    return result;
  };
}
function sequence_toHashDictionary(comparer, keySelector, valueSelector = (item) => item) {
  return (seq) => {
    const result = HashDictionary(comparer);
    for (const item of seq) {
      result.set(keySelector(item), valueSelector(item));
    }
    return result;
  };
}
function sequence_toHashSet(comparer) {
  return (seq) => HashSet(comparer, seq);
}
function sequence_toList(comparer) {
  return (seq) => List(seq, comparer);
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
function sequence_toNativeDictionary(keySelector, valueSelector = (item) => item) {
  return (seq) => {
    const result = NativeDictionary();
    for (const item of seq) {
      result.set(keySelector(item), valueSelector(item));
    }
    return result;
  };
}
function sequence_toNativeSet() {
  return (seq) => NativeSet(seq);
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
function sequence_toUniqueSet(comparer) {
  return (seq) => UniqueSet(seq, comparer);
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
    if (!predicate) {
      const knownSize = SequenceIterable.size(seq);
      if (knownSize !== undefined) {
        return knownSize;
      }
    }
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
function sequence_append(...values) {
  return (seq) => Sequence(function* () {
    yield* seq;
    yield* values;
  });
}
function sequence_chunk(size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Chunk size must be a positive integer, received ${size}.`);
  }
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
    yield* seq;
    yield* other;
  });
}
function sequence_distinct(comparer) {
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
    let index = 0;
    for (const item of seq) {
      if (predicate(item, index++)) {
        yield item;
      }
    }
  });
}
function sequence_flatMap(mapper) {
  return (seq) => Sequence(function* () {
    let index = 0;
    for (const item of seq) {
      yield* mapper(item, index++);
    }
  });
}
function sequence_flatten() {
  return (seq) => Sequence(function* () {
    for (const item of seq) {
      yield* SequenceIterable.values(item);
    }
  });
}
function sequence_map(mapper) {
  return (seq) => Sequence(function* () {
    let index = 0;
    for (const item of seq) {
      yield mapper(item, index++);
    }
  });
}
function sequence_orderBy(comparer = Comparer.default()) {
  return (seq) => Sequence(function* () {
    const items = seq.apply(sequence_toArray());
    items.sort(comparer);
    for (let i = 0;i < items.length; i++) {
      yield items[i];
    }
  });
}
function sequence_peek(action) {
  return (seq) => Sequence(function* () {
    let index = 0;
    for (const item of seq) {
      action(item, index++);
      yield item;
    }
  });
}
function sequence_reverse() {
  return (seq) => Sequence(function* () {
    const items = seq.apply(sequence_toArray());
    for (let i = items.length - 1;i >= 0; i--) {
      yield items[i];
    }
  });
}
function sequence_skip(count) {
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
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
  return (seq) => Sequence(function* () {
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
  const SequenceIterable_sizeSymbol = Symbol("SequenceIterable.size");
  function SequenceIterable_isBounded(iterable) {
    if (typeof iterable !== "object" || iterable === null || Symbol.iterator in iterable) {
      return false;
    }
    const candidate = iterable;
    const values = candidate.values;
    const size = candidate.size;
    return values !== null && (typeof values === "object" || typeof values === "function") && (typeof size === "number" || typeof size === "function");
  }
  function SequenceIterable_size(iterable) {
    if (Array.isArray(iterable)) {
      return iterable.length;
    }
    if (ArrayBuffer.isView(iterable) && "length" in iterable && typeof iterable.length === "number") {
      return iterable.length;
    }
    if (iterable instanceof Set || iterable instanceof Map) {
      return iterable.size;
    }
    if (SequenceIterable_isBounded(iterable)) {
      return typeof iterable.size === "function" ? iterable.size() : iterable.size;
    }
    if (typeof iterable === "object" && iterable !== null && SequenceIterable_sizeSymbol in iterable) {
      const sizeFn = iterable[SequenceIterable_sizeSymbol];
      if (typeof sizeFn === "function") {
        return sizeFn();
      }
    }
    if (typeof iterable === "object" && iterable !== null && Symbol.iterator in iterable && "count" in iterable) {
      const count = iterable.count;
      if (typeof count === "number") {
        return count;
      }
    }
    return;
  }
  function SequenceIterable_values(iterable) {
    if (SequenceIterable_isBounded(iterable)) {
      return SequenceIterable_values(iterable.values);
    }
    return typeof iterable === "function" ? iterable() : iterable;
  }
  function SequenceIterable_iterator(iterable) {
    return SequenceIterable_values(iterable)[Symbol.iterator]();
  }
  function SequenceIterable_collect(iterable) {
    if (Array.isArray(iterable)) {
      return Stb.ArraySequence([...iterable]);
    }
    const knownSize = SequenceIterable_size(iterable);
    const array = knownSize !== undefined && knownSize >= 0 ? new Array(knownSize) : [];
    let i = 0;
    for (const value of SequenceIterable_values(iterable)) {
      array[i++] = value;
    }
    if (i !== array.length) {
      array.length = i;
    }
    return Stb.ArraySequence(array);
  }
  Stb.SequenceIterable = {
    sizeSymbol: SequenceIterable_sizeSymbol,
    size: SequenceIterable_size,
    values: SequenceIterable_values,
    isBounded: SequenceIterable_isBounded,
    collect: SequenceIterable_collect,
    iterator: SequenceIterable_iterator
  };
  function ArraySequence_constructor(_source) {
    const _instance = _source;
    if (!Object.prototype.hasOwnProperty.call(_source, "apply")) {
      Object.defineProperty(_source, "apply", {
        value: (extension) => extension(_instance),
        enumerable: false,
        configurable: true,
        writable: false
      });
    }
    return _instance;
  }
  function ArraySequence_of(...items) {
    return ArraySequence_constructor(items);
  }
  function ArraySequence_from(source) {
    return Stb.SequenceIterable.collect(source);
  }
  Stb.ArraySequence = Object.assign(ArraySequence_constructor, {
    of: ArraySequence_of,
    from: ArraySequence_from
  });
  function Sequence_constructor(_source) {
    const _instance = {
      apply: (extension) => extension(_instance),
      [Symbol.iterator]: () => Stb.SequenceIterable.iterator(_source)
    };
    Object.defineProperty(_instance, Stb.SequenceIterable.sizeSymbol, {
      value: () => Stb.SequenceIterable.size(_source),
      enumerable: false
    });
    return _instance;
  }
  const Sequence_Empty = Sequence_constructor([]);
  function Sequence_empty() {
    return Sequence_Empty;
  }
  function Sequence_of(...items) {
    return Stb.Sequence(items);
  }
  function Sequence_range(start, count, step = 1) {
    const total = Math.max(0, count);
    return Stb.Sequence({
      size: total,
      values: function* () {
        for (let i = 0;i < total; i++) {
          yield start + i * step;
        }
      }
    });
  }
  function Sequence_repeat(value, count) {
    if (count === undefined) {
      return Stb.Sequence(function* () {
        while (true) {
          yield value;
        }
      });
    }
    const total = Math.max(0, count);
    return Stb.Sequence({
      size: total,
      values: function* () {
        for (let i = 0;i < total; i++) {
          yield value;
        }
      }
    });
  }
  const Sequence_EndGenerator = Symbol("Sequence.EndGenerator");
  function Sequence_generate(seed, next) {
    return Stb.Sequence(function* () {
      let current = seed;
      while (current !== Sequence_EndGenerator) {
        yield current;
        current = next(current);
      }
    });
  }
  Stb.Sequence = Object.assign(Sequence_constructor, {
    Empty: Sequence_Empty,
    EndGenerator: Sequence_EndGenerator,
    empty: Sequence_empty,
    of: Sequence_of,
    range: Sequence_range,
    repeat: Sequence_repeat,
    generate: Sequence_generate
  });
  function ArrayEnumerator_constructor(array) {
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
        return Stb.SequenceEnumerator.toIterator(enumerator);
      }
    };
    return enumerator;
  }
  Stb.ArrayEnumerator = Object.assign(ArrayEnumerator_constructor, {});
  function IterableEnumerator_constructor(iterable) {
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
        return Stb.SequenceEnumerator.toIterator(enumerator);
      }
    };
    return enumerator;
  }
  Stb.IterableEnumerator = Object.assign(IterableEnumerator_constructor, {});
  function SequenceEnumerator_isEnumerator(value) {
    return typeof value === "object" && value !== null && typeof value.moveNext === "function" && Disposable.canDispose(value);
  }
  function SequenceEnumerator_toIterator(enumerator) {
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
  function SequenceEnumerator_constructor(iterable) {
    const it = Stb.SequenceIterable.values(iterable);
    if (Stb.SequenceEnumerator.isEnumerator(it)) {
      return it;
    }
    if (Array.isArray(it)) {
      return Stb.ArrayEnumerator(it);
    }
    return Stb.IterableEnumerator(it);
  }
  Stb.SequenceEnumerator = Object.assign(SequenceEnumerator_constructor, {
    toIterator: SequenceEnumerator_toIterator,
    isEnumerator: SequenceEnumerator_isEnumerator
  });
  const Collection_comparer = Symbol("Collection.comparer");
  function Collection_getComparer(source) {
    if (typeof source === "object" && source !== null) {
      return source[Collection_comparer];
    }
    return;
  }
  function Collection_getEqualityComparer(source) {
    const comparer = Collection_getComparer(source);
    if (!comparer) {
      return;
    }
    return Stb.HashComparer.isHashComparer(comparer) ? comparer.equals : comparer;
  }
  Stb.Collection = {
    comparer: Collection_comparer,
    getComparer: Collection_getComparer,
    getEqualityComparer: Collection_getEqualityComparer
  };
  function ReadonlyCollection_constructor(values, comparer) {
    const _inheritedComparer = comparer ?? Stb.Collection.getEqualityComparer(values);
    const _comparer = _inheritedComparer ?? Stb.EqualityComparer.default();
    const _values = Stb.SequenceIterable.collect(values);
    const _instance = {
      apply: (extension) => extension(_instance),
      get count() {
        return _values.length;
      },
      contains(item) {
        for (let i = 0;i < _values.length; i++) {
          if (_comparer(_values[i], item)) {
            return true;
          }
        }
        return false;
      },
      [Symbol.iterator]() {
        return _values[Symbol.iterator]();
      }
    };
    if (_inheritedComparer !== undefined) {
      Object.defineProperty(_instance, Stb.Collection.comparer, {
        value: _inheritedComparer,
        enumerable: false
      });
    }
    return _instance;
  }
  function ReadonlyCollection_asView(_source, _count, _contains, _comparer) {
    if (_count === undefined || _contains === undefined) {
      const collection = _source;
      const inheritedComparer = Stb.Collection.getComparer(collection);
      const _instance = {
        apply: (extension) => extension(_instance),
        get count() {
          return collection.count;
        },
        contains(item) {
          return collection.contains(item);
        },
        [Symbol.iterator]() {
          return collection[Symbol.iterator]();
        }
      };
      if (inheritedComparer !== undefined) {
        Object.defineProperty(_instance, Stb.Collection.comparer, {
          value: inheritedComparer,
          enumerable: false
        });
      }
      return _instance;
    }
    const sourceIterable = _source;
    const countFn = _count;
    const containsFn = _contains;
    const _instance = {
      apply: (extension) => extension(_instance),
      get count() {
        return countFn();
      },
      contains(item) {
        return containsFn(item);
      },
      [Symbol.iterator]() {
        return Stb.SequenceIterable.iterator(sourceIterable);
      }
    };
    if (_comparer !== undefined) {
      Object.defineProperty(_instance, Stb.Collection.comparer, {
        value: _comparer,
        enumerable: false
      });
    }
    return _instance;
  }
  Stb.ReadonlyCollection = Object.assign(ReadonlyCollection_constructor, {
    asView: ReadonlyCollection_asView,
    of: (...items) => ReadonlyCollection_constructor(items),
    empty: (comparer) => ReadonlyCollection_constructor([], comparer)
  });
  function ArrayList_constructor(itemsOrComparer, maybeComparer) {
    let _items;
    let _customComparer;
    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0) {
      _items = [];
      _customComparer = itemsOrComparer;
    } else {
      _items = itemsOrComparer !== undefined ? Array.from(Stb.SequenceIterable.values(itemsOrComparer)) : [];
      _customComparer = maybeComparer;
    }
    const _comparer = _customComparer ?? Stb.EqualityComparer.default();
    let proxy;
    function indexOf(item) {
      for (let i = 0;i < _items.length; i++) {
        if (_comparer(_items[i], item)) {
          return i;
        }
      }
      return -1;
    }
    const target = {
      get count() {
        return _items.length;
      },
      add(item) {
        _items.push(item);
        return true;
      },
      remove(item) {
        const idx = indexOf(item);
        if (idx === -1) {
          return false;
        }
        _items.splice(idx, 1);
        return true;
      },
      clear() {
        _items.length = 0;
      },
      contains(item) {
        return indexOf(item) !== -1;
      },
      indexOf,
      insert(index, item) {
        ListIndexing.assert(index, _items.length, true);
        _items.splice(index, 0, item);
      },
      removeAt(index) {
        ListIndexing.assert(index, _items.length, false);
        _items.splice(index, 1);
      },
      [Symbol.iterator]() {
        return _items[Symbol.iterator]();
      },
      apply: (extension) => extension(proxy)
    };
    if (_customComparer !== undefined) {
      Object.defineProperty(target, Stb.Collection.comparer, {
        value: _customComparer,
        enumerable: false
      });
    }
    proxy = new Proxy(target, {
      get(obj, prop, receiver) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          ListIndexing.assert(index, _items.length, false);
          return _items[index];
        }
        return Reflect.get(obj, prop, receiver);
      },
      set(_obj, prop, value) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          ListIndexing.assert(index, _items.length, false);
          _items[index] = value;
          return true;
        }
        throw new TypeError(`Cannot assign to property "${String(prop)}" on ArrayList.`);
      },
      deleteProperty(_obj, prop) {
        throw new TypeError(`Cannot delete property "${String(prop)}" from ArrayList; use removeAt(index) instead.`);
      },
      has(obj, prop) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          return index >= 0 && index < _items.length;
        }
        return Reflect.has(obj, prop);
      }
    });
    return proxy;
  }
  Stb.ArrayList = Object.assign(ArrayList_constructor, {
    of: (...items) => ArrayList_constructor(items),
    empty: (comparer) => comparer ? ArrayList_constructor(comparer) : ArrayList_constructor()
  });
  function List_constructor(itemsOrComparer, maybeComparer) {
    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0) {
      return Stb.ArrayList(itemsOrComparer);
    }
    return Stb.ArrayList(itemsOrComparer, maybeComparer);
  }
  Stb.List = Object.assign(List_constructor, {
    of: (...items) => List_constructor(items),
    empty: (comparer) => comparer ? List_constructor(comparer) : List_constructor()
  });
  function ReadonlyList_constructor(values, comparer) {
    const _inheritedComparer = comparer ?? Stb.Collection.getEqualityComparer(values);
    const _comparer = _inheritedComparer ?? Stb.EqualityComparer.default();
    const _items = Stb.SequenceIterable.collect(values);
    let proxy;
    function indexOf(item) {
      for (let i = 0;i < _items.length; i++) {
        if (_comparer(_items[i], item)) {
          return i;
        }
      }
      return -1;
    }
    const target = {
      get count() {
        return _items.length;
      },
      contains(item) {
        return indexOf(item) !== -1;
      },
      indexOf,
      [Symbol.iterator]() {
        return _items[Symbol.iterator]();
      },
      apply: (extension) => extension(proxy)
    };
    if (_inheritedComparer !== undefined) {
      Object.defineProperty(target, Stb.Collection.comparer, {
        value: _inheritedComparer,
        enumerable: false
      });
    }
    proxy = new Proxy(target, {
      get(obj, prop, receiver) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          ListIndexing.assert(index, _items.length, false);
          return _items[index];
        }
        return Reflect.get(obj, prop, receiver);
      },
      set() {
        throw new TypeError("Cannot modify a ReadonlyList.");
      },
      deleteProperty() {
        throw new TypeError("Cannot delete elements from a ReadonlyList.");
      },
      has(obj, prop) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          return index >= 0 && index < _items.length;
        }
        return Reflect.has(obj, prop);
      }
    });
    return proxy;
  }
  function ReadonlyList_asView(source) {
    const inheritedComparer = Stb.Collection.getComparer(source);
    let proxy;
    const target = {
      get count() {
        return source.count;
      },
      contains(item) {
        return source.contains(item);
      },
      indexOf(item) {
        return source.indexOf(item);
      },
      [Symbol.iterator]() {
        return source[Symbol.iterator]();
      },
      apply: (extension) => extension(proxy)
    };
    if (inheritedComparer !== undefined) {
      Object.defineProperty(target, Stb.Collection.comparer, {
        value: inheritedComparer,
        enumerable: false
      });
    }
    proxy = new Proxy(target, {
      get(obj, prop, receiver) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          ListIndexing.assert(index, source.count, false);
          return source[index];
        }
        return Reflect.get(obj, prop, receiver);
      },
      set() {
        throw new TypeError("Cannot modify a ReadonlyList.");
      },
      deleteProperty() {
        throw new TypeError("Cannot delete elements from a ReadonlyList.");
      },
      has(obj, prop) {
        const index = ListIndexing.parse(prop);
        if (index !== null) {
          return index >= 0 && index < source.count;
        }
        return Reflect.has(obj, prop);
      }
    });
    return proxy;
  }
  Stb.ReadonlyList = Object.assign(ReadonlyList_constructor, {
    asView: ReadonlyList_asView,
    of: (...items) => ReadonlyList_constructor(items),
    empty: (comparer) => ReadonlyList_constructor([], comparer)
  });
  function NativeSet_constructor(initialItems) {
    const _set = initialItems !== undefined ? new Set(Stb.SequenceIterable.values(initialItems)) : new Set;
    const instance = {
      get count() {
        return _set.size;
      },
      add(item) {
        if (_set.has(item)) {
          return false;
        }
        _set.add(item);
        return true;
      },
      remove(item) {
        return _set.delete(item);
      },
      clear() {
        _set.clear();
      },
      contains(item) {
        return _set.has(item);
      },
      [Symbol.iterator]() {
        return _set[Symbol.iterator]();
      },
      apply: (extension) => extension(instance)
    };
    return instance;
  }
  Stb.NativeSet = Object.assign(NativeSet_constructor, {
    of: (...items) => NativeSet_constructor(items),
    empty: () => NativeSet_constructor()
  });
  function HashSet_constructor(comparer, initialItems) {
    const _buckets = new Map;
    let _size = 0;
    function add(item) {
      const hash = comparer.hash(item);
      const bucket = _buckets.get(hash);
      if (!bucket) {
        _buckets.set(hash, [item]);
        _size++;
        return true;
      }
      for (let i = 0;i < bucket.length; i++) {
        if (comparer.equals(bucket[i], item)) {
          return false;
        }
      }
      bucket.push(item);
      _size++;
      return true;
    }
    if (initialItems !== undefined) {
      for (const item of Stb.SequenceIterable.values(initialItems)) {
        add(item);
      }
    }
    const instance = {
      get count() {
        return _size;
      },
      add,
      remove(item) {
        const hash = comparer.hash(item);
        const bucket = _buckets.get(hash);
        if (!bucket) {
          return false;
        }
        for (let i = 0;i < bucket.length; i++) {
          if (comparer.equals(bucket[i], item)) {
            bucket.splice(i, 1);
            _size--;
            if (bucket.length === 0) {
              _buckets.delete(hash);
            }
            return true;
          }
        }
        return false;
      },
      clear() {
        _buckets.clear();
        _size = 0;
      },
      contains(item) {
        const bucket = _buckets.get(comparer.hash(item));
        if (!bucket) {
          return false;
        }
        for (let i = 0;i < bucket.length; i++) {
          if (comparer.equals(bucket[i], item)) {
            return true;
          }
        }
        return false;
      },
      [Symbol.iterator]() {
        return function* () {
          for (const bucket of _buckets.values()) {
            for (let i = 0;i < bucket.length; i++) {
              yield bucket[i];
            }
          }
        }();
      },
      apply: (extension) => extension(instance)
    };
    Object.defineProperty(instance, Stb.Collection.comparer, {
      value: comparer,
      enumerable: false
    });
    return instance;
  }
  Stb.HashSet = Object.assign(HashSet_constructor, {
    of: (comparer, ...items) => HashSet_constructor(comparer, items),
    empty: (comparer) => HashSet_constructor(comparer)
  });
  function ArraySet_constructor(itemsOrComparer, maybeComparer) {
    let initialItems;
    let customComparer;
    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0) {
      customComparer = itemsOrComparer;
    } else {
      initialItems = itemsOrComparer;
      customComparer = maybeComparer;
    }
    const _comparer = customComparer ?? Stb.EqualityComparer.default();
    const _items = [];
    function add(item) {
      for (let i = 0;i < _items.length; i++) {
        if (_comparer(_items[i], item)) {
          return false;
        }
      }
      _items.push(item);
      return true;
    }
    if (initialItems !== undefined) {
      for (const item of Stb.SequenceIterable.values(initialItems)) {
        add(item);
      }
    }
    const instance = {
      get count() {
        return _items.length;
      },
      add,
      remove(item) {
        for (let i = 0;i < _items.length; i++) {
          if (_comparer(_items[i], item)) {
            _items.splice(i, 1);
            return true;
          }
        }
        return false;
      },
      clear() {
        _items.length = 0;
      },
      contains(item) {
        for (let i = 0;i < _items.length; i++) {
          if (_comparer(_items[i], item)) {
            return true;
          }
        }
        return false;
      },
      [Symbol.iterator]() {
        return _items[Symbol.iterator]();
      },
      apply: (extension) => extension(instance)
    };
    if (customComparer !== undefined) {
      Object.defineProperty(instance, Stb.Collection.comparer, {
        value: customComparer,
        enumerable: false
      });
    }
    return instance;
  }
  Stb.ArraySet = Object.assign(ArraySet_constructor, {
    of: (...items) => ArraySet_constructor(items),
    empty: (comparer) => comparer ? ArraySet_constructor(comparer) : ArraySet_constructor()
  });
  function UniqueSet_constructor(itemsOrComparer, maybeComparer) {
    let initialItems;
    let comparer;
    const isComparerFirst = Stb.HashComparer.isHashComparer(itemsOrComparer) || typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0;
    if (isComparerFirst) {
      comparer = itemsOrComparer;
    } else {
      initialItems = itemsOrComparer;
      comparer = maybeComparer;
    }
    if (!comparer) {
      return Stb.NativeSet(initialItems);
    }
    if (Stb.HashComparer.isHashComparer(comparer)) {
      return Stb.HashSet(comparer, initialItems);
    }
    return Stb.ArraySet(initialItems, comparer);
  }
  Stb.UniqueSet = Object.assign(UniqueSet_constructor, {
    of: (...items) => UniqueSet_constructor(items),
    empty: (comparer) => comparer ? UniqueSet_constructor(comparer) : UniqueSet_constructor()
  });
  function ReadonlyUniqueSet_constructor(values, comparer) {
    const _resolvedComparer = comparer ?? Stb.Collection.getComparer(values);
    const _snapshot = Stb.UniqueSet(values, _resolvedComparer);
    const _instance = {
      get count() {
        return _snapshot.count;
      },
      contains(item) {
        return _snapshot.contains(item);
      },
      [Symbol.iterator]() {
        return _snapshot[Symbol.iterator]();
      },
      apply: (extension) => extension(_instance)
    };
    if (_resolvedComparer !== undefined) {
      Object.defineProperty(_instance, Stb.Collection.comparer, {
        value: _resolvedComparer,
        enumerable: false
      });
    }
    return _instance;
  }
  function ReadonlyUniqueSet_asView(source) {
    const inheritedComparer = Stb.Collection.getComparer(source);
    const _view = {
      get count() {
        return source.count;
      },
      contains(item) {
        return source.contains(item);
      },
      [Symbol.iterator]() {
        return source[Symbol.iterator]();
      },
      apply: (extension) => extension(_view)
    };
    if (inheritedComparer !== undefined) {
      Object.defineProperty(_view, Stb.Collection.comparer, {
        value: inheritedComparer,
        enumerable: false
      });
    }
    return _view;
  }
  Stb.ReadonlyUniqueSet = Object.assign(ReadonlyUniqueSet_constructor, {
    asView: ReadonlyUniqueSet_asView,
    of: (...items) => ReadonlyUniqueSet_constructor(items),
    empty: (comparer) => ReadonlyUniqueSet_constructor([], comparer)
  });
  function KeyValuePair_is(origin) {
    return Array.isArray(origin) && origin.length === 2;
  }
  Stb.KeyValuePair = {
    is: KeyValuePair_is
  };
  function NativeDictionary_constructor(initialEntries) {
    const _map = initialEntries !== undefined ? new Map(Stb.SequenceIterable.values(initialEntries)) : new Map;
    const _defaultValueComparer = Stb.EqualityComparer.default();
    function get(key) {
      return _map.has(key) ? Maybe.Some(_map.get(key)) : Maybe.None();
    }
    function containsKey(key) {
      return _map.has(key);
    }
    function containsValue(value, valueComparer = _defaultValueComparer) {
      for (const existing of _map.values()) {
        if (valueComparer(existing, value)) {
          return true;
        }
      }
      return false;
    }
    function add(keyOrPair, maybeValue) {
      let key;
      let value;
      if (arguments.length === 1 && Stb.KeyValuePair.is(keyOrPair)) {
        key = keyOrPair[0];
        value = keyOrPair[1];
      } else {
        key = keyOrPair;
        value = maybeValue;
      }
      if (_map.has(key)) {
        return false;
      }
      _map.set(key, value);
      return true;
    }
    function remove(keyOrPair) {
      if (Stb.KeyValuePair.is(keyOrPair)) {
        const [key, value] = keyOrPair;
        if (_map.has(key) && _defaultValueComparer(_map.get(key), value)) {
          return _map.delete(key);
        }
        return false;
      }
      return _map.delete(keyOrPair);
    }
    const _keys = Stb.ReadonlyCollection.asView(() => _map.keys(), () => _map.size, containsKey);
    const _values = Stb.ReadonlyCollection.asView(() => _map.values(), () => _map.size, (value) => containsValue(value));
    const instance = {
      get count() {
        return _map.size;
      },
      get keys() {
        return _keys;
      },
      get values() {
        return _values;
      },
      get,
      set(key, value) {
        _map.set(key, value);
      },
      add,
      remove,
      clear() {
        _map.clear();
      },
      contains(item) {
        return _map.has(item[0]) && _defaultValueComparer(_map.get(item[0]), item[1]);
      },
      containsKey,
      containsValue,
      [Symbol.iterator]() {
        return _map.entries();
      },
      apply: (extension) => extension(instance)
    };
    return instance;
  }
  Stb.NativeDictionary = Object.assign(NativeDictionary_constructor, {
    of: (...entries) => NativeDictionary_constructor(entries),
    fromRecord: (record) => NativeDictionary_constructor(Object.entries(record)),
    empty: () => NativeDictionary_constructor()
  });
  function HashDictionary_constructor(comparer, initialEntries) {
    const _buckets = new Map;
    const _valueComparer = Stb.EqualityComparer.default();
    let _size = 0;
    function get(key) {
      const bucket = _buckets.get(comparer.hash(key));
      if (!bucket) {
        return Maybe.None();
      }
      for (let i = 0;i < bucket.length; i++) {
        const entry = bucket[i];
        if (comparer.equals(entry.key, key)) {
          return Maybe.Some(entry.value);
        }
      }
      return Maybe.None();
    }
    function set(key, value) {
      const hash = comparer.hash(key);
      const bucket = _buckets.get(hash);
      if (!bucket) {
        _buckets.set(hash, [{ key, value }]);
        _size++;
        return;
      }
      for (let i = 0;i < bucket.length; i++) {
        const entry = bucket[i];
        if (comparer.equals(entry.key, key)) {
          entry.value = value;
          return;
        }
      }
      bucket.push({ key, value });
      _size++;
    }
    if (initialEntries !== undefined) {
      for (const [key, value] of Stb.SequenceIterable.values(initialEntries)) {
        set(key, value);
      }
    }
    function containsKey(key) {
      const bucket = _buckets.get(comparer.hash(key));
      if (!bucket) {
        return false;
      }
      for (let i = 0;i < bucket.length; i++) {
        if (comparer.equals(bucket[i].key, key)) {
          return true;
        }
      }
      return false;
    }
    function containsValue(value, valueComparer = _valueComparer) {
      for (const bucket of _buckets.values()) {
        for (let i = 0;i < bucket.length; i++) {
          if (valueComparer(bucket[i].value, value)) {
            return true;
          }
        }
      }
      return false;
    }
    function add(keyOrPair, maybeValue) {
      let key;
      let value;
      if (arguments.length === 1 && Stb.KeyValuePair.is(keyOrPair)) {
        key = keyOrPair[0];
        value = keyOrPair[1];
      } else {
        key = keyOrPair;
        value = maybeValue;
      }
      const hash = comparer.hash(key);
      const bucket = _buckets.get(hash);
      if (!bucket) {
        _buckets.set(hash, [{ key, value }]);
        _size++;
        return true;
      }
      for (let i = 0;i < bucket.length; i++) {
        if (comparer.equals(bucket[i].key, key)) {
          return false;
        }
      }
      bucket.push({ key, value });
      _size++;
      return true;
    }
    function remove(keyOrPair) {
      const isPair = Stb.KeyValuePair.is(keyOrPair);
      const key = isPair ? keyOrPair[0] : keyOrPair;
      const hash = comparer.hash(key);
      const bucket = _buckets.get(hash);
      if (!bucket) {
        return false;
      }
      for (let i = 0;i < bucket.length; i++) {
        const entry = bucket[i];
        if (comparer.equals(entry.key, key)) {
          if (isPair && !_valueComparer(entry.value, keyOrPair[1])) {
            return false;
          }
          bucket.splice(i, 1);
          _size--;
          if (bucket.length === 0) {
            _buckets.delete(hash);
          }
          return true;
        }
      }
      return false;
    }
    const _keys = Stb.ReadonlyCollection.asView(function* () {
      for (const bucket of _buckets.values()) {
        for (let i = 0;i < bucket.length; i++) {
          yield bucket[i].key;
        }
      }
    }, () => _size, containsKey, comparer);
    const _values = Stb.ReadonlyCollection.asView(function* () {
      for (const bucket of _buckets.values()) {
        for (let i = 0;i < bucket.length; i++) {
          yield bucket[i].value;
        }
      }
    }, () => _size, (value) => containsValue(value));
    const instance = {
      get count() {
        return _size;
      },
      get keys() {
        return _keys;
      },
      get values() {
        return _values;
      },
      get,
      set,
      add,
      remove,
      clear() {
        _buckets.clear();
        _size = 0;
      },
      contains(item) {
        const found = get(item[0]);
        return found.isPresent && _valueComparer(found.value, item[1]);
      },
      containsKey,
      containsValue,
      [Symbol.iterator]() {
        return function* () {
          for (const bucket of _buckets.values()) {
            for (let i = 0;i < bucket.length; i++) {
              const entry = bucket[i];
              yield [entry.key, entry.value];
            }
          }
        }();
      },
      apply: (extension) => extension(instance)
    };
    Object.defineProperty(instance, Stb.Collection.comparer, {
      value: comparer,
      enumerable: false
    });
    return instance;
  }
  Stb.HashDictionary = Object.assign(HashDictionary_constructor, {
    of: (comparer, ...entries) => HashDictionary_constructor(comparer, entries),
    fromRecord: (comparer, record) => HashDictionary_constructor(comparer, Object.entries(record)),
    empty: (comparer) => HashDictionary_constructor(comparer)
  });
  function ArrayDictionary_constructor(entriesOrComparer, maybeComparer) {
    let initialEntries;
    let customComparer;
    if (typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0) {
      customComparer = entriesOrComparer;
    } else {
      initialEntries = entriesOrComparer;
      customComparer = maybeComparer;
    }
    const _comparer = customComparer ?? Stb.EqualityComparer.default();
    const _entries = [];
    const _defaultValueComparer = Stb.EqualityComparer.default();
    function get(key) {
      for (let i = 0;i < _entries.length; i++) {
        const entry = _entries[i];
        if (_comparer(entry.key, key)) {
          return Maybe.Some(entry.value);
        }
      }
      return Maybe.None();
    }
    function set(key, value) {
      for (let i = 0;i < _entries.length; i++) {
        const entry = _entries[i];
        if (_comparer(entry.key, key)) {
          entry.value = value;
          return;
        }
      }
      _entries.push({ key, value });
    }
    if (initialEntries !== undefined) {
      for (const [key, value] of Stb.SequenceIterable.values(initialEntries)) {
        set(key, value);
      }
    }
    function containsKey(key) {
      for (let i = 0;i < _entries.length; i++) {
        if (_comparer(_entries[i].key, key)) {
          return true;
        }
      }
      return false;
    }
    function containsValue(value, valueComparer = _defaultValueComparer) {
      for (let i = 0;i < _entries.length; i++) {
        if (valueComparer(_entries[i].value, value)) {
          return true;
        }
      }
      return false;
    }
    function add(keyOrPair, maybeValue) {
      let key;
      let value;
      if (arguments.length === 1 && Stb.KeyValuePair.is(keyOrPair)) {
        key = keyOrPair[0];
        value = keyOrPair[1];
      } else {
        key = keyOrPair;
        value = maybeValue;
      }
      for (let i = 0;i < _entries.length; i++) {
        if (_comparer(_entries[i].key, key)) {
          return false;
        }
      }
      _entries.push({ key, value });
      return true;
    }
    function remove(keyOrPair) {
      const isPair = Stb.KeyValuePair.is(keyOrPair);
      const key = isPair ? keyOrPair[0] : keyOrPair;
      for (let i = 0;i < _entries.length; i++) {
        const entry = _entries[i];
        if (_comparer(entry.key, key)) {
          if (isPair && !_defaultValueComparer(entry.value, keyOrPair[1])) {
            return false;
          }
          _entries.splice(i, 1);
          return true;
        }
      }
      return false;
    }
    const _keys = Stb.ReadonlyCollection.asView(function* () {
      for (let i = 0;i < _entries.length; i++) {
        yield _entries[i].key;
      }
    }, () => _entries.length, containsKey, customComparer);
    const _values = Stb.ReadonlyCollection.asView(function* () {
      for (let i = 0;i < _entries.length; i++) {
        yield _entries[i].value;
      }
    }, () => _entries.length, (value) => containsValue(value));
    const instance = {
      get count() {
        return _entries.length;
      },
      get keys() {
        return _keys;
      },
      get values() {
        return _values;
      },
      get,
      set,
      add,
      remove,
      clear() {
        _entries.length = 0;
      },
      contains(item) {
        const found = get(item[0]);
        return found.isPresent && _defaultValueComparer(found.value, item[1]);
      },
      containsKey,
      containsValue,
      [Symbol.iterator]() {
        return function* () {
          for (let i = 0;i < _entries.length; i++) {
            const entry = _entries[i];
            yield [entry.key, entry.value];
          }
        }();
      },
      apply: (extension) => extension(instance)
    };
    if (customComparer !== undefined) {
      Object.defineProperty(instance, Stb.Collection.comparer, {
        value: customComparer,
        enumerable: false
      });
    }
    return instance;
  }
  Stb.ArrayDictionary = Object.assign(ArrayDictionary_constructor, {
    of: (...entries) => ArrayDictionary_constructor(entries),
    fromRecord: (record, comparer) => ArrayDictionary_constructor(Object.entries(record), comparer),
    empty: (comparer) => comparer ? ArrayDictionary_constructor(comparer) : ArrayDictionary_constructor()
  });
  function Dictionary_constructor(entriesOrComparer, maybeComparer) {
    let initialEntries;
    let comparer;
    const isComparerFirst = Stb.HashComparer.isHashComparer(entriesOrComparer) || typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0;
    if (isComparerFirst) {
      comparer = entriesOrComparer;
    } else {
      initialEntries = entriesOrComparer;
      comparer = maybeComparer;
    }
    if (!comparer) {
      return Stb.NativeDictionary(initialEntries);
    }
    if (Stb.HashComparer.isHashComparer(comparer)) {
      return Stb.HashDictionary(comparer, initialEntries);
    }
    return Stb.ArrayDictionary(initialEntries, comparer);
  }
  Stb.Dictionary = Object.assign(Dictionary_constructor, {
    of: (...entries) => Dictionary_constructor(entries),
    fromRecord: (record, comparer) => Dictionary_constructor(Object.entries(record), comparer),
    empty: (comparer) => comparer ? Dictionary_constructor(comparer) : Dictionary_constructor()
  });
  function ReadonlyDictionary_constructor(entries, comparer) {
    const _resolvedComparer = comparer ?? Stb.Collection.getComparer(entries);
    const _snapshot = Stb.Dictionary(entries, _resolvedComparer);
    const _instance = {
      get count() {
        return _snapshot.count;
      },
      get keys() {
        return _snapshot.keys;
      },
      get values() {
        return _snapshot.values;
      },
      get(key) {
        return _snapshot.get(key);
      },
      contains(item) {
        return _snapshot.contains(item);
      },
      containsKey(key) {
        return _snapshot.containsKey(key);
      },
      containsValue(value, valueComparer) {
        return _snapshot.containsValue(value, valueComparer);
      },
      [Symbol.iterator]() {
        return _snapshot[Symbol.iterator]();
      },
      apply: (extension) => extension(_instance)
    };
    if (_resolvedComparer !== undefined) {
      Object.defineProperty(_instance, Stb.Collection.comparer, {
        value: _resolvedComparer,
        enumerable: false
      });
    }
    return _instance;
  }
  function ReadonlyDictionary_asView(source) {
    const inheritedComparer = Stb.Collection.getComparer(source);
    const _view = {
      get count() {
        return source.count;
      },
      get keys() {
        return source.keys;
      },
      get values() {
        return source.values;
      },
      get(key) {
        return source.get(key);
      },
      contains(item) {
        return source.contains(item);
      },
      containsKey(key) {
        return source.containsKey(key);
      },
      containsValue(value, valueComparer) {
        return source.containsValue(value, valueComparer);
      },
      [Symbol.iterator]() {
        return source[Symbol.iterator]();
      },
      apply: (extension) => extension(_view)
    };
    if (inheritedComparer !== undefined) {
      Object.defineProperty(_view, Stb.Collection.comparer, {
        value: inheritedComparer,
        enumerable: false
      });
    }
    return _view;
  }
  Stb.ReadonlyDictionary = Object.assign(ReadonlyDictionary_constructor, {
    asView: ReadonlyDictionary_asView,
    of: (...entries) => ReadonlyDictionary_constructor(entries),
    fromRecord: (record, comparer) => ReadonlyDictionary_constructor(Object.entries(record), comparer),
    empty: (comparer) => ReadonlyDictionary_constructor([], comparer)
  });
  Stb.SequenceExtensions = {
    append: sequence_append,
    chunk: sequence_chunk,
    concat: sequence_concat,
    distinct: sequence_distinct,
    filter: sequence_filter,
    flatMap: sequence_flatMap,
    flatten: sequence_flatten,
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
    toArrayDictionary: sequence_toArrayDictionary,
    toArrayList: sequence_toArrayList,
    toArraySet: sequence_toArraySet,
    toDictionary: sequence_toDictionary,
    toHashDictionary: sequence_toHashDictionary,
    toHashSet: sequence_toHashSet,
    toList: sequence_toList,
    toMap: sequence_toMap,
    toNativeDictionary: sequence_toNativeDictionary,
    toNativeSet: sequence_toNativeSet,
    toSet: sequence_toSet,
    toUniqueSet: sequence_toUniqueSet
  };
  function collection_asReadonly(view = false, comparer) {
    return (collection) => view ? Stb.ReadonlyCollection.asView(collection) : Stb.ReadonlyCollection(collection, comparer);
  }
  Stb.CollectionExtensions = {
    asReadonly: collection_asReadonly
  };
  function list_asReadonly(view = false, comparer) {
    return (list) => view ? Stb.ReadonlyList.asView(list) : Stb.ReadonlyList(list, comparer);
  }
  Stb.ListExtensions = {
    asReadonly: list_asReadonly
  };
  function set_asReadonly(view = false, comparer) {
    return (set) => view ? Stb.ReadonlyUniqueSet.asView(set) : Stb.ReadonlyUniqueSet(set, comparer);
  }
  Stb.SetExtensions = {
    asReadonly: set_asReadonly
  };
  function dictionary_asReadonly(view = false, comparer) {
    return (dictionary) => view ? Stb.ReadonlyDictionary.asView(dictionary) : Stb.ReadonlyDictionary(dictionary, comparer);
  }
  Stb.DictionaryExtensions = {
    asReadonly: dictionary_asReadonly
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
export const SequenceIterable = Stb.SequenceIterable;
export const ArraySequence = Stb.ArraySequence;
export const Sequence = Stb.Sequence;
export const ArrayEnumerator = Stb.ArrayEnumerator;
export const IterableEnumerator = Stb.IterableEnumerator;
export const SequenceEnumerator = Stb.SequenceEnumerator;
export const Collection = Stb.Collection;
export const ReadonlyCollection = Stb.ReadonlyCollection;
export const ArrayList = Stb.ArrayList;
export const List = Stb.List;
export const ReadonlyList = Stb.ReadonlyList;
export const NativeSet = Stb.NativeSet;
export const HashSet = Stb.HashSet;
export const ArraySet = Stb.ArraySet;
export const UniqueSet = Stb.UniqueSet;
export const ReadonlyUniqueSet = Stb.ReadonlyUniqueSet;
export const KeyValuePair = Stb.KeyValuePair;
export const NativeDictionary = Stb.NativeDictionary;
export const HashDictionary = Stb.HashDictionary;
export const ArrayDictionary = Stb.ArrayDictionary;
export const Dictionary = Stb.Dictionary;
export const ReadonlyDictionary = Stb.ReadonlyDictionary;
export const SequenceExtensions = Stb.SequenceExtensions;
export const CollectionExtensions = Stb.CollectionExtensions;
export const ListExtensions = Stb.ListExtensions;
export const SetExtensions = Stb.SetExtensions;
export const DictionaryExtensions = Stb.DictionaryExtensions;
export const Disposable = Stb.Disposable;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export default Stb;
