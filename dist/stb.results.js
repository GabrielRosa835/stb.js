export class Exception extends Error {
  code;
  innerError;
  constructor(message, inner, code) {
    super(message);
    this.code = code;
    this.innerError = inner;
  }
}

export class CompositeException extends Exception {
  static Code = "COMPOSITE";
  innerErrors;
  constructor(message, errors = []) {
    super(message, errors.length > 0 ? errors[0] : undefined, CompositeException.Code);
    this.innerErrors = errors;
  }
}
export var Maybe;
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
})(Maybe ||= {});
export var Attempt;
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
})(Attempt ||= {});
export var Results;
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
})(Results ||= {});
