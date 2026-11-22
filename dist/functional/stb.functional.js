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
function sequence_contains(target, comparer = EqualityComparer.Default()) {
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
function sequence_max(comparer = Comparer.Default()) {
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
function sequence_min(comparer = Comparer.Default()) {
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
function sequence_sequenceEqual(other, comparer = EqualityComparer.Default()) {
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
function sequence_concat(...others) {
  return (seq) => Sequence(function* () {
    yield* seq;
    for (let i = 0;i < others.length; i++) {
      yield* others[i];
    }
  });
}
function sequence_distinct(comparer) {
  return (seq) => Sequence(function* () {
    if (!comparer) {
      const seen = new Set;
      for (const item of seq) {
        if (!seen.has(item)) {
          seen.add(item);
          yield item;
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
function sequence_map(mapper) {
  return (seq) => Sequence(function* () {
    let index = 0;
    for (const item of seq) {
      yield mapper(item, index++);
    }
  });
}
function sequence_orderBy(comparer = Comparer.Default()) {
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
  let Comparer;
  ((Comparer) => {
    function Default() {
      return (left, right) => left < right ? -1 : left > right ? 1 : 0;
    }
    Comparer.Default = Default;
  })(Comparer = Stb.Comparer ||= {});
  let EqualityComparer;
  ((EqualityComparer) => {
    function Default() {
      return (left, right) => left === right || Number.isNaN(left) && Number.isNaN(right);
    }
    EqualityComparer.Default = Default;
  })(EqualityComparer = Stb.EqualityComparer ||= {});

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
  function Sequence(source) {
    const seq = {
      apply: (transformer) => transformer(seq),
      [Symbol.iterator]: () => {
        const iterable = typeof source === "function" ? source() : source;
        return iterable[Symbol.iterator]();
      }
    };
    return seq;
  }
  Stb.Sequence = Sequence;
  ((Sequence) => {
    const EMPTY = Sequence([]);
    function empty() {
      return EMPTY;
    }
    Sequence.empty = empty;
    function of(...items) {
      return Sequence(items);
    }
    Sequence.of = of;
    function range(start, count, step = 1) {
      return Sequence(function* () {
        for (let i = 0;i < count; i++) {
          yield start + i * step;
        }
      });
    }
    Sequence.range = range;
    function repeat(value, count) {
      return Sequence(function* () {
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
    Sequence.repeat = repeat;
    function generate(seed, next) {
      return Sequence(function* () {
        let current = seed;
        while (true) {
          yield current;
          current = next(current);
        }
      });
    }
    Sequence.generate = generate;
  })(Sequence = Stb.Sequence ||= {});
  let Seq;
  ((Seq) => {
    Seq.chunk = sequence_chunk;
    Seq.concat = sequence_concat;
    Seq.distinct = sequence_distinct;
    Seq.filter = sequence_filter;
    Seq.flatMap = sequence_flatMap;
    Seq.map = sequence_map;
    Seq.orderBy = sequence_orderBy;
    Seq.peek = sequence_peek;
    Seq.reverse = sequence_reverse;
    Seq.skip = sequence_skip;
    Seq.skipWhile = sequence_skipWhile;
    Seq.take = sequence_take;
    Seq.takeWhile = sequence_takeWhile;
    Seq.zip = sequence_zip;
    Seq.all = sequence_all;
    Seq.any = sequence_any;
    Seq.contains = sequence_contains;
    Seq.count = sequence_count;
    Seq.elementAt = sequence_elementAt;
    Seq.first = sequence_first;
    Seq.forEach = sequence_forEach;
    Seq.join = sequence_join;
    Seq.last = sequence_last;
    Seq.max = sequence_max;
    Seq.min = sequence_min;
    Seq.reduce = sequence_reduce;
    Seq.sequenceEqual = sequence_sequenceEqual;
    Seq.single = sequence_single;
    Seq.toArray = sequence_toArray;
    Seq.toMap = sequence_toMap;
    Seq.toSet = sequence_toSet;
  })(Seq = Stb.Seq ||= {});
})(Stb ||= {});
export const Exception = Stb.Exception;
export const CompositeException = Stb.CompositeException;
export const Enumerator = Stb.Enumerator;
export const Sequence = Stb.Sequence;
export const Disposable = Stb.Disposable;
export const Comparer = Stb.Comparer;
export const EqualityComparer = Stb.EqualityComparer;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export const Enumerators = Stb.Enumerators;
export const Seq = Stb.Seq;
export default Stb;
