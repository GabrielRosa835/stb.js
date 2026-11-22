export var Stb;
((Stb) => {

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
  const RAW_TARGET = Symbol("RAW_TARGET");
  function traverse(prop, target) {
    const parts = prop.split(".");
    let current = target;
    const traversed = [];
    for (let i = 0;i < parts.length; i++) {
      if (current == null || current == undefined) {
        const failedPath = traversed.join(".");
        throw new TypeError(`Nested-Proxy Error: Failed to resolve path '${prop}'. The property '${failedPath}' evaluated to ${String(current)}.`);
      }
      traversed.push(parts[i]);
      current = current[parts[i]];
    }
    return current;
  }
  let Nest;
  ((Nest) => {
    function of(obj) {
      return new Proxy(obj, {
        get(target, prop) {
          if (prop === RAW_TARGET) {
            return target;
          }
          if (typeof prop === "string" && prop.includes(".")) {
            return traverse(prop, target);
          }
          return Reflect.get(target, prop);
        }
      });
    }
    Nest.of = of;
    function unwrap(nestObj) {
      return nestObj[RAW_TARGET];
    }
    Nest.unwrap = unwrap;
  })(Nest = Stb.Nest ||= {});
  let Schema;
  ((Schema) => {
    function toSchema(validator) {
      return {
        validate: validator,
        isValid: (val) => validator(val).isSuccess
      };
    }
    Schema.string = () => toSchema(stringValidator);
    const stringValidator = (val, path = "") => typeof val === "string" ? Results.success(val) : Results.failure([new Error(`Expected string at '${path || "root"}', received ${typeof val}`)]);
    Schema.number = () => toSchema(numberValidator);
    const numberValidator = (val, path = "") => typeof val === "number" && !Number.isNaN(val) ? Results.success(val) : Results.failure([new Error(`Expected valid number at '${path || "root"}', received ${typeof val}`)]);
    Schema.boolean = () => toSchema(booleanValidator);
    const booleanValidator = (val, path = "") => typeof val === "boolean" ? Results.success(val) : Results.failure([new Error(`Expected boolean at '${path || "root"}', received ${typeof val}`)]);
    Schema.unknown = () => toSchema(unknownValidator);
    const unknownValidator = (val) => Results.success(val);
    Schema.literal = (expected) => toSchema(literalValidator(expected));
    const literalValidator = (expected) => (val, path = "") => val === expected ? Results.success(val) : Results.failure([new Error(`Expected literal '${String(expected)}' at '${path || "root"}', received '${String(val)}'`)]);
    Schema.optional = (inner) => toSchema(optionalValidator(inner));
    const optionalValidator = (inner) => (val, path = "") => {
      if (val === undefined)
        return Results.success(undefined);
      return inner.validate(val, path);
    };
    Schema.nullable = (inner) => toSchema(nullableValidator(inner));
    const nullableValidator = (inner) => (val, path = "") => {
      if (val === null)
        return Results.success(null);
      return inner.validate(val, path);
    };
    Schema.object = (shape) => toSchema(objectValidator(shape));
    const objectValidator = (shape) => (val, path = "") => {
      if (typeof val !== "object" || val === null || Array.isArray(val)) {
        return Results.failure([new Error(`Expected object at '${path || "root"}', received ${typeof val}`)]);
      }
      const record = val;
      const result = {};
      const failures = [];
      for (const [key, propSchema] of Object.entries(shape)) {
        const propPath = path ? `${path}.${key}` : key;
        const check = propSchema.validate(record[key], propPath);
        if (check.isFailure) {
          failures.push(...check.value);
        } else {
          result[key] = check.value;
        }
      }
      if (failures.length > 0) {
        return Results.failure(failures);
      }
      return Results.success(result);
    };
    Schema.array = (itemSchema) => toSchema(arrayValidator(itemSchema));
    const arrayValidator = (itemSchema) => (val, path = "") => {
      if (!Array.isArray(val)) {
        return Results.failure([new Error(`Expected array at '${path || "root"}', received ${typeof val}`)]);
      }
      const items = [];
      const failures = [];
      for (let i = 0;i < val.length; i++) {
        const check = itemSchema.validate(val[i], `${path}[${i}]`);
        if (check.isFailure) {
          failures.push(...check.value);
        } else {
          items.push(check.value);
        }
      }
      if (failures.length > 0) {
        return Results.failure(failures);
      }
      return Results.success(items);
    };
    Schema.either = (...schemas) => toSchema(eitherValidator(...schemas));
    const eitherValidator = (...schemas) => (val, path = "") => {
      const errors = [];
      for (let i = 0;i < schemas.length; i++) {
        const check = schemas[i].validate(val, path);
        if (check.isSuccess) {
          return check;
        }
        errors.push(...check.value);
      }
      const generalError = new Error(`Expected value at '${path || "root"}' to match one of the candidate schemas. Failures: [${errors.map((e) => e.message).join("; ")}]`);
      return Results.failure([generalError, ...errors]);
    };
  })(Schema = Stb.Schema ||= {});
  let Template;
  ((Template) => {
    Template.string = () => "string";
    Template.number = () => "number";
    Template.boolean = () => "boolean";
    Template.nullLiteral = () => "null";
    Template.unknown = () => "unknown";
    Template.literal = (val) => ({ literal: val });
    Template.optional = (inner) => ({ optional: inner });
    Template.nullable = (inner) => ({ nullable: inner });
    Template.either = (...members) => ({ either: members });
    Template.array = (item) => [item];
    Template.object = (shape) => shape;
    function serialize(template) {
      return JSON.stringify(template);
    }
    Template.serialize = serialize;
    function parse(raw) {
      try {
        const parsed = JSON.parse(raw);
        const validation = validateNode(parsed);
        return validation.isSuccess ? Results.success(parsed) : Results.failure(validation.value);
      } catch (err) {
        return Results.failure(err instanceof Error ? err : new Error(String(err)));
      }
    }
    Template.parse = parse;
    function validateNode(node, path = "root") {
      if (typeof node === "string") {
        const primitives = ["string", "number", "boolean", "null", "unknown"];
        if (primitives.includes(node))
          return Results.success(undefined);
        return Results.failure(new Error(`Invalid template primitive '${node}' at '${path}'`));
      }
      if (Array.isArray(node)) {
        if (node.length !== 1) {
          return Results.failure(new Error(`Array template at '${path}' must contain exactly one element`));
        }
        return validateNode(node[0], `${path}[0]`);
      }
      if (typeof node === "object" && node !== null) {
        if ("optional" in node) {
          return validateNode(node.optional, `${path}.optional`);
        }
        if ("nullable" in node) {
          return validateNode(node.nullable, `${path}.nullable`);
        }
        if ("either" in node) {
          const members = node.either;
          if (!Array.isArray(members) || members.length < 2) {
            return Results.failure(new Error(`Either template at '${path}.either' must contain an array of at least 2 templates`));
          }
          for (let i = 0;i < members.length; i++) {
            const check = validateNode(members[i], `${path}.either[${i}]`);
            if (check.isFailure)
              return check;
          }
          return Results.success(undefined);
        }
        if ("literal" in node) {
          const val = node.literal;
          if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
            return Results.success(undefined);
          }
          return Results.failure(new Error(`Literal value at '${path}.literal' must be primitive`));
        }
        for (const [key, val] of Object.entries(node)) {
          const check = validateNode(val, `${path}.${key}`);
          if (check.isFailure)
            return check;
        }
        return Results.success(undefined);
      }
      return Results.failure(new Error(`Invalid template node at '${path}'`));
    }
    function compile(template) {
      if (typeof template === "string") {
        switch (template) {
          case "string":
            return Schema.string();
          case "number":
            return Schema.number();
          case "boolean":
            return Schema.boolean();
          case "null":
            return Schema.literal(null);
          case "unknown":
            return Schema.unknown();
        }
      }
      if (Array.isArray(template)) {
        const itemSchema = compile(template[0]);
        return Schema.array(itemSchema);
      }
      if (typeof template === "object" && template !== null) {
        if ("optional" in template) {
          return Schema.optional(compile(template.optional));
        }
        if ("nullable" in template) {
          return Schema.nullable(compile(template.nullable));
        }
        if ("either" in template) {
          const memberSchemas = template.either.map((m) => compile(m));
          return Schema.either(...memberSchemas);
        }
        if ("literal" in template) {
          return Schema.literal(template.literal);
        }
        const shapeSchemas = {};
        for (const [key, val] of Object.entries(template)) {
          shapeSchemas[key] = compile(val);
        }
        return Schema.object(shapeSchemas);
      }
      throw new Error(`Unsupported template structure: ${JSON.stringify(template)}`);
    }
    Template.compile = compile;
  })(Template = Stb.Template ||= {});
})(Stb ||= {});
export const Exception = Stb.Exception;
export const CompositeException = Stb.CompositeException;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export const Nest = Stb.Nest;
export const Schema = Stb.Schema;
export const Template = Stb.Template;
export default Stb;
