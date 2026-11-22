function sequence_toArray() {
  return (seq) => {
    const result = [];
    const iterator = seq.iterate();
    try {
      while (iterator.moveNext()) {
        result.push(iterator.current);
      }
    } finally {
      iterator.dispose();
    }
    return result;
  };
}
function sequence_any(predicate) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (!predicate || predicate(iterator.current, index++)) {
          return true;
        }
      }
      return false;
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_all(predicate) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (!predicate(iterator.current, index++)) {
          return false;
        }
      }
      return true;
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_contains(target, comparer = EqualityComparer.Default()) {
  return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}
function sequence_count(predicate) {
  return (seq) => {
    let total = 0;
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (!predicate || predicate(iterator.current, index++)) {
          total++;
        }
      }
    } finally {
      iterator.dispose();
    }
    return total;
  };
}
function sequence_elementAt(targetIndex) {
  return (seq) => {
    if (!Number.isInteger(targetIndex) || targetIndex < 0) {
      return Maybe.None();
    }
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (index === targetIndex) {
          return Maybe.Some(iterator.current);
        }
        index++;
      }
      return Maybe.None();
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_first(predicate) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (!predicate || predicate(iterator.current, index++)) {
          return Maybe.Some(iterator.current);
        }
      }
      return Maybe.None();
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_forEach(action) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        action(iterator.current, index++);
      }
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_join(separator = ",") {
  return (seq) => seq.apply(sequence_toArray()).join(separator);
}
function sequence_last(predicate) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    let result = Maybe.None();
    try {
      while (iterator.moveNext()) {
        if (!predicate || predicate(iterator.current, index++)) {
          result = Maybe.Some(iterator.current);
        }
      }
      return result;
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_max(comparer = Comparer.Default()) {
  return (seq) => {
    const iterator = seq.iterate();
    try {
      if (!iterator.moveNext()) {
        return Maybe.None();
      }
      let best = iterator.current;
      while (iterator.moveNext()) {
        if (comparer(iterator.current, best) > 0) {
          best = iterator.current;
        }
      }
      return Maybe.Some(best);
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_min(comparer = Comparer.Default()) {
  return (seq) => {
    const iterator = seq.iterate();
    try {
      if (!iterator.moveNext()) {
        return Maybe.None();
      }
      let best = iterator.current;
      while (iterator.moveNext()) {
        if (comparer(iterator.current, best) < 0) {
          best = iterator.current;
        }
      }
      return Maybe.Some(best);
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_reduce(reducer, initialValue) {
  return (seq) => {
    let acc = initialValue;
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        acc = reducer(acc, iterator.current, index++);
      }
    } finally {
      iterator.dispose();
    }
    return acc;
  };
}
function sequence_sequenceEqual(other, comparer = EqualityComparer.Default()) {
  return (seq) => {
    const left = seq.iterate();
    const right = SequenceIterator(other);
    try {
      while (true) {
        const hasLeft = left.moveNext();
        const hasRight = right.moveNext();
        if (hasLeft !== hasRight) {
          return false;
        }
        if (!hasLeft) {
          return true;
        }
        if (!comparer(left.current, right.current)) {
          return false;
        }
      }
    } finally {
      left.dispose();
      right.dispose();
    }
  };
}
function sequence_single(predicate) {
  return (seq) => {
    const iterator = seq.iterate();
    let index = 0;
    let found = false;
    let match = undefined;
    try {
      while (iterator.moveNext()) {
        if (!predicate || predicate(iterator.current, index++)) {
          if (found) {
            throw new Error("Sequence contains more than one matching element.");
          }
          found = true;
          match = iterator.current;
        }
      }
      return found ? Maybe.Some(match) : Maybe.None();
    } finally {
      iterator.dispose();
    }
  };
}
function sequence_toMap(keySelector, valueSelector = (item) => item) {
  return (seq) => {
    const result = new Map;
    const iterator = seq.iterate();
    try {
      while (iterator.moveNext()) {
        const item = iterator.current;
        result.set(keySelector(item), valueSelector(item));
      }
    } finally {
      iterator.dispose();
    }
    return result;
  };
}
function sequence_toSet() {
  return (seq) => {
    const result = new Set;
    const iterator = seq.iterate();
    try {
      while (iterator.moveNext()) {
        result.add(iterator.current);
      }
    } finally {
      iterator.dispose();
    }
    return result;
  };
}
function sequence_chunk(size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Chunk size must be a positive integer, received ${size}.`);
  }
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    let batch = [];
    try {
      while (iterator.moveNext()) {
        batch.push(iterator.current);
        if (batch.length === size) {
          yield batch;
          batch = [];
        }
      }
      if (batch.length > 0) {
        yield batch;
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_concat(...others) {
  return (seq) => Sequence(function* () {
    const sources = [seq, ...others];
    for (let i = 0;i < sources.length; i++) {
      const iterator = SequenceIterator(sources[i]);
      try {
        while (iterator.moveNext()) {
          yield iterator.current;
        }
      } finally {
        iterator.dispose();
      }
    }
  });
}
function sequence_distinct(comparer) {
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    try {
      if (!comparer) {
        const seen = new Set;
        while (iterator.moveNext()) {
          if (!seen.has(iterator.current)) {
            seen.add(iterator.current);
            yield iterator.current;
          }
        }
      } else {
        const seen = [];
        while (iterator.moveNext()) {
          const item = iterator.current;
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
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_filter(predicate) {
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        if (predicate(iterator.current, index++)) {
          yield iterator.current;
        }
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_flatMap(mapper) {
  return (seq) => Sequence(function* () {
    const outer = seq.iterate();
    let index = 0;
    try {
      while (outer.moveNext()) {
        const inner = SequenceIterator(mapper(outer.current, index++));
        try {
          while (inner.moveNext()) {
            yield inner.current;
          }
        } finally {
          inner.dispose();
        }
      }
    } finally {
      outer.dispose();
    }
  });
}
function sequence_map(mapper) {
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        yield mapper(iterator.current, index++);
      }
    } finally {
      iterator.dispose();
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
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext()) {
        action(iterator.current, index++);
        yield iterator.current;
      }
    } finally {
      iterator.dispose();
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
    const iterator = seq.iterate();
    let remaining = count;
    try {
      while (remaining > 0 && iterator.moveNext()) {
        remaining--;
      }
      while (iterator.moveNext()) {
        yield iterator.current;
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_skipWhile(predicate) {
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    let index = 0;
    let skipping = true;
    try {
      while (iterator.moveNext()) {
        if (skipping) {
          if (predicate(iterator.current, index++)) {
            continue;
          }
          skipping = false;
        }
        yield iterator.current;
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_take(count) {
  return (seq) => Sequence(function* () {
    if (count <= 0) {
      return;
    }
    const iterator = seq.iterate();
    let remaining = count;
    try {
      while (remaining > 0 && iterator.moveNext()) {
        yield iterator.current;
        remaining--;
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_takeWhile(predicate) {
  return (seq) => Sequence(function* () {
    const iterator = seq.iterate();
    let index = 0;
    try {
      while (iterator.moveNext() && predicate(iterator.current, index++)) {
        yield iterator.current;
      }
    } finally {
      iterator.dispose();
    }
  });
}
function sequence_zip(other, combiner = (left, right) => [left, right]) {
  return (seq) => Sequence(function* () {
    const leftIter = seq.iterate();
    const rightIter = SequenceIterator(other);
    try {
      while (leftIter.moveNext() && rightIter.moveNext()) {
        yield combiner(leftIter.current, rightIter.current);
      }
    } finally {
      leftIter.dispose();
      rightIter.dispose();
    }
  });
}
export var Stb;
((Stb) => {
  let Disposable;
  ((Disposable) => {
    function canDispose(value) {
      return typeof value === "object" && value !== null && typeof value.dispose === "function";
    }
    Disposable.canDispose = canDispose;
    function dispose(disposable) {
      if (canDispose(disposable)) {
        disposable.dispose();
      }
    }
    Disposable.dispose = dispose;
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
  let SequenceIterators;
  ((SequenceIterators) => {
    function ArrayIterator(array) {
      let index = -1;
      let disposed = false;
      let currentValue = undefined;
      return {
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
        dispose() {
          disposed = true;
        }
      };
    }
    SequenceIterators.ArrayIterator = ArrayIterator;
    function IterableIterator(iterable) {
      const jsIterator = iterable[Symbol.iterator]();
      let disposed = false;
      let currentValue = undefined;
      const dispose = () => {
        if (!disposed) {
          disposed = true;
          jsIterator.return?.();
        }
      };
      return {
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
        dispose
      };
    }
    SequenceIterators.IterableIterator = IterableIterator;
  })(SequenceIterators = Stb.SequenceIterators ||= {});
  function isSequenceIterator(value) {
    return typeof value === "object" && value !== null && typeof value.moveNext === "function" && typeof value.dispose === "function";
  }
  function isSequence(value) {
    return typeof value === "object" && value !== null && typeof value.iterate === "function";
  }
  function SequenceIterator(iterable) {
    if (isSequenceIterator(iterable)) {
      return iterable;
    }
    if (isSequence(iterable)) {
      return iterable.iterate();
    }
    if (Array.isArray(iterable)) {
      return SequenceIterators.ArrayIterator(iterable);
    }
    return SequenceIterators.IterableIterator(iterable);
  }
  Stb.SequenceIterator = SequenceIterator;
  function Sequence(source) {
    const iterate = () => {
      const iterable = typeof source === "function" ? source() : source;
      return SequenceIterator(iterable);
    };
    const seq = {
      iterate,
      apply: (transformer) => transformer(seq),
      [Symbol.iterator]: () => {
        const iterator = iterate();
        return {
          next() {
            if (iterator.moveNext()) {
              return { value: iterator.current, done: false };
            }
            iterator.dispose();
            return { value: undefined, done: true };
          },
          return() {
            iterator.dispose();
            return { value: undefined, done: true };
          }
        };
      }
    };
    return seq;
  }
  Stb.Sequence = Sequence;
  ((Sequence) => {
    Sequence.Iterator = SequenceIterator;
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
export const SequenceIterator = Stb.SequenceIterator;
export const Sequence = Stb.Sequence;
export const Disposable = Stb.Disposable;
export const Comparer = Stb.Comparer;
export const EqualityComparer = Stb.EqualityComparer;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export const SequenceIterators = Stb.SequenceIterators;
export const Seq = Stb.Seq;
export default Stb;
