var ServiceTypeMetadata;
((ServiceTypeMetadata) => {
  const _registry = new Map;
  function register(meta) {
    _registry.set(meta.typeId, {
      typeId: meta.typeId,
      name: meta.name,
      description: meta.description,
      module: meta.module
    });
  }
  ServiceTypeMetadata.register = register;
  function get(type) {
    return _registry.get(type) ?? null;
  }
  ServiceTypeMetadata.get = get;
  function all() {
    return Array.from(_registry.values());
  }
  ServiceTypeMetadata.all = all;
})(ServiceTypeMetadata ||= {});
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
function validation_all(...validators) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const errors = [];
    for (const validate of validators) {
      const result = validate(entry, ctx);
      if (!result.isValid) {
        errors.push(...result.errors);
      }
    }
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const EMAIL_REGEX = /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/i;
const EMAIL_VALIDATION_ERROR_CODE = "VALIDATION_EMAIL";
function validation_email() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    if (EMAIL_REGEX.test(entry)) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: EMAIL_VALIDATION_ERROR_CODE
    });
  };
}
function validation_field(field, validator) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const propertyValue = entry[field];
    const result = validator(propertyValue, ctx);
    if (result.isValid) {
      return result;
    }
    const mappedErrors = result.errors.map((err) => ({
      ...err,
      property: err.property ? `${String(field)}.${err.property}` : String(field),
      attempted: err.attempted !== undefined ? err.attempted : propertyValue
    }));
    return ctx.failure(mappedErrors);
  };
}
function validation_filter(predicate, ...validators) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const errors = [];
    for (const validate of validators) {
      const result = validate(entry, ctx);
      if (!result.isValid) {
        const filteredErrors = result.errors.filter(predicate);
        errors.push(...filteredErrors);
      }
    }
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const validation_first = (...validations) => (entry, entryContext) => {
  const ctx = entryContext ?? Validation;
  if (entry === null || entry === undefined) {
    return ctx.success();
  }
  for (const validate of validations) {
    const result = validate(entry, ctx);
    if (!result.isValid) {
      return ctx.failure(result.errors[0]);
    }
  }
  return ctx.success();
};
function validation_forEach(validator) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined || !Array.isArray(entry)) {
      return ctx.success();
    }
    const errors = [];
    entry.forEach((item, index) => {
      const result = validator(item, ctx);
      if (!result.isValid) {
        const mappedErrors = result.errors.map((err) => ({
          ...err,
          property: err.property ? `[${index}].${err.property}` : `[${index}]`,
          attempted: err.attempted !== undefined ? err.attempted : item
        }));
        errors.push(...mappedErrors);
      }
    });
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const IN_RANGE_VALIDATION_ERROR_CODE = "VALIDATION_IN_RANGE";
function validation_inRange({ min, max }) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined || Number.isNaN(entry)) {
      return ctx.success();
    }
    const tooSmall = min !== undefined && entry < min;
    const tooLarge = max !== undefined && entry > max;
    if (!tooSmall && !tooLarge) {
      return ctx.success();
    }
    let defaultMsg = "Valor fora do limite permitido.";
    if (min !== undefined && max !== undefined) {
      defaultMsg = `O valor deve estar entre ${min} e ${max}.`;
    } else if (min !== undefined) {
      defaultMsg = `O valor deve ser no mínimo ${min}.`;
    } else if (max !== undefined) {
      defaultMsg = `O valor deve ser no máximo ${max}.`;
    }
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: IN_RANGE_VALIDATION_ERROR_CODE
    });
  };
}
const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(([0-9a-fA-F]{1,4}:){1,7}:)|(([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})|(([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})|(([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3})|(([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4})|(([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5})|([0-9a-fA-F]{1,4}:)((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const IP_ADDRESS_VALIDATION_ERROR_CODE = "VALIDATION_IP_ADDRESS";
function validation_ipAddress() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    if (IPV4_REGEX.test(entry) || IPV6_REGEX.test(entry)) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: IP_ADDRESS_VALIDATION_ERROR_CODE
    });
  };
}
const LENGTH_VALIDATION_ERROR_CODE = "VALIDATION_LENGTH";
function validation_length({ min, max }) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const len = entry.length;
    const tooShort = min !== undefined && len < min;
    const tooLong = max !== undefined && len > max;
    if (!tooShort && !tooLong) {
      return ctx.success();
    }
    let defaultMsg = "Tamanho inválido.";
    if (min !== undefined && max !== undefined) {
      defaultMsg = `O tamanho deve estar entre ${min} e ${max}.`;
    } else if (min !== undefined) {
      defaultMsg = `O tamanho mínimo é ${min}.`;
    } else if (max !== undefined) {
      defaultMsg = `O tamanho máximo é ${max}.`;
    }
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: LENGTH_VALIDATION_ERROR_CODE
    });
  };
}
const NONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_NONE_OF";
function validation_noneOf(forbiddenValues, comparer) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const isForbidden = comparer ? forbiddenValues.some((t) => comparer(entry, t)) : forbiddenValues.includes(entry);
    if (!isForbidden) {
      return ctx.success();
    }
    const defaultMsg = `O valor não pode ser um dos seguintes: ${forbiddenValues.join(", ")}.`;
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: NONE_OF_VALIDATION_ERROR_CODE
    });
  };
}
const NOT_EMTPY_VALIDATION_ERROR_CODE = "VALIDATION_NOT_EMPTY";
function validation_notEmpty() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    let isEmpty = false;
    if (typeof entry === "string") {
      isEmpty = entry.trim() === "";
    } else if (Array.isArray(entry)) {
      isEmpty = entry.length === 0;
    }
    if (!isEmpty) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: NOT_EMTPY_VALIDATION_ERROR_CODE
    });
  };
}
const ONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_ONE_OF";
function validation_oneOf(allowedValues, comparer) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const isAllowed = comparer ? allowedValues.some((t) => comparer(entry, t)) : allowedValues.includes(entry);
    if (isAllowed) {
      return ctx.success();
    }
    const defaultMsg = `O valor deve ser um dos seguintes: ${allowedValues.join(", ")}.`;
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: ONE_OF_VALIDATION_ERROR_CODE
    });
  };
}
const REQUIRED_VALIDATION_ERROR_CODE = "VALIDATION_REQUIRED";
const validation_required = () => (entry, entryContext) => {
  const ctx = entryContext ?? Validation;
  if (entry !== null && entry !== undefined) {
    return ctx.success();
  }
  return ctx.failure({
    message: "",
    attempted: entry,
    code: REQUIRED_VALIDATION_ERROR_CODE
  });
};
function validation_select(accessor, validator, pathName) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const selectedValue = accessor(entry);
    const result = validator(selectedValue, ctx);
    if (result.isValid) {
      return result;
    }
    const errors = result.errors.map((err) => ({
      ...err,
      property: pathName ? err.property ? `${pathName}.${err.property}` : pathName : undefined,
      attempted: err.attempted !== undefined ? err.attempted : selectedValue
    }));
    return ctx.failure(errors);
  };
}
export var Stb;
((Stb) => {
  const TypeMetadata_nodes = new Map;
  const TypeMetadata_implicitSupertype = new WeakMap;
  function TypeMetadata_getOrAdd(type, name) {
    let node = TypeMetadata_nodes.get(type);
    if (node === undefined) {
      node = {
        type,
        name: name ?? type.description ?? "[no-name]",
        tag: undefined,
        supertypes: new Set,
        subtypes: new Set
      };
      TypeMetadata_nodes.set(type, node);
    }
    return node;
  }
  function TypeMetadata_isAssignableTo(sub, target) {
    if (sub === target) {
      return true;
    }
    const start = TypeMetadata_nodes.get(sub);
    if (start === undefined) {
      return false;
    }
    const visited = new Set([sub]);
    const queue = [start];
    for (let i = 0;i < queue.length; i++) {
      const current = queue[i];
      for (const parent of current.supertypes) {
        if (parent.type === target) {
          return true;
        }
        if (!visited.has(parent.type)) {
          visited.add(parent.type);
          queue.push(parent);
        }
      }
    }
    return false;
  }
  function TypeMetadata_isAssignableFrom(base, candidate) {
    return TypeMetadata_isAssignableTo(candidate, base);
  }
  function TypeMetadata_extend(sub, ...supertypes) {
    if (supertypes.length === 0) {
      return;
    }
    const subNode = TypeMetadata_getOrAdd(sub);
    for (let i = 0;i < supertypes.length; i++) {
      const parent = supertypes[i];
      if (parent === sub || TypeMetadata_isAssignableTo(parent, sub)) {
        const parentName = TypeMetadata_nodes.get(parent)?.name ?? String(parent);
        throw new Error(`Circular type hierarchy detected: cannot extend '${subNode.name}' with '${parentName}'.`);
      }
      const parentNode = TypeMetadata_getOrAdd(parent);
      const implicit = TypeMetadata_implicitSupertype.get(subNode);
      if (implicit !== undefined && parentNode !== implicit && TypeMetadata_isAssignableTo(parent, implicit.type)) {
        subNode.supertypes.delete(implicit);
        implicit.subtypes.delete(subNode);
        TypeMetadata_implicitSupertype.delete(subNode);
      }
      subNode.supertypes.add(parentNode);
      parentNode.subtypes.add(subNode);
    }
  }
  function TypeMetadata_register(type, options) {
    let node = TypeMetadata_nodes.get(type);
    if (node === undefined) {
      node = {
        type,
        name: options?.name ?? "[no-name]",
        tag: options?.tag,
        supertypes: new Set,
        subtypes: new Set
      };
      TypeMetadata_nodes.set(type, node);
    } else if (options !== undefined && "tag" in options) {
      node.tag = options.tag;
    }
    if (options?.extends !== undefined && options.extends.length > 0) {
      TypeMetadata_extend(type, ...options.extends);
    } else if (options?.defaultSupertype !== undefined && options.defaultSupertype !== type && node.supertypes.size === 0) {
      const defaultParent = TypeMetadata_getOrAdd(options.defaultSupertype);
      node.supertypes.add(defaultParent);
      defaultParent.subtypes.add(node);
      TypeMetadata_implicitSupertype.set(node, defaultParent);
    }
    return node;
  }
  function TypeMetadata_get(type) {
    return TypeMetadata_nodes.get(type);
  }
  function TypeMetadata_all() {
    return Array.from(TypeMetadata_nodes.values());
  }
  function TypeMetadata_setTag(type, tag) {
    const node = TypeMetadata_getOrAdd(type);
    node.tag = tag;
  }
  function TypeMetadata_supertypes(type) {
    const node = TypeMetadata_nodes.get(type);
    if (node === undefined) {
      return [];
    }
    const result = [];
    for (const parent of node.supertypes) {
      result.push(parent.type);
    }
    return result;
  }
  function TypeMetadata_subtypes(type) {
    const node = TypeMetadata_nodes.get(type);
    if (node === undefined) {
      return [];
    }
    const result = [];
    for (const child of node.subtypes) {
      result.push(child.type);
    }
    return result;
  }
  function TypeMetadata_ancestors(type) {
    const start = TypeMetadata_nodes.get(type);
    if (start === undefined) {
      return [type];
    }
    const result = [type];
    const visited = new Set([type]);
    const queue = [start];
    for (let i = 0;i < queue.length; i++) {
      const current = queue[i];
      for (const parent of current.supertypes) {
        if (!visited.has(parent.type)) {
          visited.add(parent.type);
          result.push(parent.type);
          queue.push(parent);
        }
      }
    }
    return result;
  }
  function TypeMetadata_descendants(type) {
    const start = TypeMetadata_nodes.get(type);
    if (start === undefined) {
      return [type];
    }
    const result = [type];
    const visited = new Set([type]);
    const queue = [start];
    for (let i = 0;i < queue.length; i++) {
      const current = queue[i];
      for (const child of current.subtypes) {
        if (!visited.has(child.type)) {
          visited.add(child.type);
          result.push(child.type);
          queue.push(child);
        }
      }
    }
    return result;
  }
  Stb.TypeMetadata = {
    register: TypeMetadata_register,
    get: TypeMetadata_get,
    all: TypeMetadata_all,
    extend: TypeMetadata_extend,
    setTag: TypeMetadata_setTag,
    supertypes: TypeMetadata_supertypes,
    subtypes: TypeMetadata_subtypes,
    ancestors: TypeMetadata_ancestors,
    descendants: TypeMetadata_descendants,
    isAssignableTo: TypeMetadata_isAssignableTo,
    isAssignableFrom: TypeMetadata_isAssignableFrom
  };
  const Type_get = Symbol.for("stb.Type.get");
  const Type_prototypes = new WeakMap;
  function Type_constructor(options) {
    const token = Symbol(`Type.${options?.name ?? "[no-name]"}`);
    Stb.TypeMetadata.register(token, {
      name: options?.name,
      tag: options?.tag,
      extends: options?.extends,
      defaultSupertype: Type_unknown
    });
    return token;
  }
  function Type_isPrimitive(value) {
    switch (typeof value) {
      case "number":
      case "bigint":
      case "string":
      case "boolean":
      case "symbol":
      case "undefined":
        return true;
    }
    return value === null;
  }
  function Type_getPrimitive(value) {
    switch (typeof value) {
      case "number":
        return Type_number;
      case "bigint":
        return Type_bigint;
      case "string":
        return Type_string;
      case "boolean":
        return Type_boolean;
      case "symbol":
        return Type_symbol;
      case "undefined":
        return Type_undefined;
    }
    if (value === null) {
      return Type_null;
    }
    throw new TypeError("Value is not a primitive.");
  }
  function Type_isTyped(value) {
    if (value === null || typeof value !== "object" && typeof value !== "function") {
      return false;
    }
    return typeof value[Type_get] === "function";
  }
  function Type_hasPrototype(value) {
    if (value === null || typeof value !== "object" && typeof value !== "function") {
      return false;
    }
    const prototype = value.prototype;
    return prototype !== null && (typeof prototype === "object" || typeof prototype === "function");
  }
  function Type_getType(target) {
    if (Object.hasOwn(target, Type_get)) {
      const getter = target[Type_get];
      if (typeof getter === "function") {
        return getter();
      }
    }
    return;
  }
  function Type_of(value) {
    if (Type_isPrimitive(value)) {
      return Type_getPrimitive(value);
    }
    if (typeof value === "function") {
      const ownTag = Type_getType(value);
      return ownTag !== undefined ? ownTag : Type_function;
    }
    if (typeof value === "object" && value !== null) {
      const ownTag = Type_getType(value);
      if (ownTag !== undefined) {
        return ownTag;
      }
      let proto = Object.getPrototypeOf(value);
      while (proto !== null && proto !== Object.prototype) {
        const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
        if (protoType !== undefined) {
          return protoType;
        }
        proto = Object.getPrototypeOf(proto);
      }
      return Type_object;
    }
    return Type_unknown;
  }
  function Type_ofPrototype(target) {
    if (!Type_hasPrototype(target)) {
      return;
    }
    const startProto = target.prototype;
    if (startProto === Object.prototype) {
      return Type_object;
    }
    if (startProto === Function.prototype) {
      return Type_function;
    }
    let proto = startProto;
    while (proto !== null && proto !== Object.prototype) {
      const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
      if (protoType !== undefined) {
        return protoType;
      }
      proto = Object.getPrototypeOf(proto);
    }
    return;
  }
  function Type_assign(value, type) {
    if (Type_isPrimitive(value)) {
      throw new TypeError("Cannot assign a type to a primitive value.");
    }
    const target = value;
    if (target === Object.prototype || target === Function.prototype) {
      throw new TypeError("Cannot assign a type directly to Object.prototype or Function.prototype.");
    }
    const result = Object.defineProperty(value, Type_get, {
      configurable: true,
      enumerable: false,
      writable: false,
      value: typeof type === "function" ? type : () => type
    });
    return result;
  }
  function Type_bindPrototype(target, type) {
    if (!Type_hasPrototype(target)) {
      throw new TypeError("Target must be a constructor or object with a prototype.");
    }
    const proto = target.prototype;
    if (proto === Object.prototype || proto === Function.prototype) {
      throw new TypeError("Cannot bind a type directly to Object.prototype or Function.prototype.");
    }
    Type_prototypes.set(proto, type);
  }
  function Type_defineBuiltIn(name, supertypes) {
    const token = Symbol(`Type.${name}`);
    Stb.TypeMetadata.register(token, { name, extends: supertypes });
    return token;
  }
  const Type_any = Type_defineBuiltIn("any", []);
  const Type_unknown = Type_defineBuiltIn("unknown", [Type_any]);
  const Type_number = Type_defineBuiltIn("number", [Type_unknown]);
  const Type_bigint = Type_defineBuiltIn("bigint", [Type_unknown]);
  const Type_symbol = Type_defineBuiltIn("symbol", [Type_unknown]);
  const Type_boolean = Type_defineBuiltIn("boolean", [Type_unknown]);
  const Type_string = Type_defineBuiltIn("string", [Type_unknown]);
  const Type_undefined = Type_defineBuiltIn("undefined", [Type_unknown]);
  const Type_null = Type_defineBuiltIn("null", [Type_unknown]);
  const Type_object = Type_defineBuiltIn("object", [Type_unknown]);
  const Type_function = Type_defineBuiltIn("Function", [Type_object]);
  const Type_array = Type_defineBuiltIn("Array", [Type_object]);
  const Type_date = Type_defineBuiltIn("Date", [Type_object]);
  const Type_regExp = Type_defineBuiltIn("RegExp", [Type_object]);
  const Type_map = Type_defineBuiltIn("Map", [Type_object]);
  const Type_set = Type_defineBuiltIn("Set", [Type_object]);
  const Type_weakMap = Type_defineBuiltIn("WeakMap", [Type_object]);
  const Type_weakSet = Type_defineBuiltIn("WeakSet", [Type_object]);
  const Type_error = Type_defineBuiltIn("Error", [Type_object]);
  const Type_promise = Type_defineBuiltIn("Promise", [Type_object]);
  const Type_arrayBuffer = Type_defineBuiltIn("ArrayBuffer", [Type_object]);
  const Type_uint8Array = Type_defineBuiltIn("Uint8Array", [Type_object]);
  Type_prototypes.set(Number.prototype, Type_number);
  Type_prototypes.set(BigInt.prototype, Type_bigint);
  Type_prototypes.set(Symbol.prototype, Type_symbol);
  Type_prototypes.set(Boolean.prototype, Type_boolean);
  Type_prototypes.set(String.prototype, Type_string);
  Type_prototypes.set(Array.prototype, Type_array);
  Type_prototypes.set(Date.prototype, Type_date);
  Type_prototypes.set(RegExp.prototype, Type_regExp);
  Type_prototypes.set(Map.prototype, Type_map);
  Type_prototypes.set(Set.prototype, Type_set);
  Type_prototypes.set(WeakMap.prototype, Type_weakMap);
  Type_prototypes.set(WeakSet.prototype, Type_weakSet);
  Type_prototypes.set(Error.prototype, Type_error);
  Type_prototypes.set(Promise.prototype, Type_promise);
  Type_prototypes.set(ArrayBuffer.prototype, Type_arrayBuffer);
  Type_prototypes.set(Uint8Array.prototype, Type_uint8Array);
  Stb.Type = Object.assign(Type_constructor, {
    get: Type_get,
    Metadata: Stb.TypeMetadata,
    any: Type_any,
    unknown: Type_unknown,
    number: Type_number,
    bigint: Type_bigint,
    symbol: Type_symbol,
    boolean: Type_boolean,
    string: Type_string,
    undefined: Type_undefined,
    null: Type_null,
    object: Type_object,
    function: Type_function,
    array: Type_array,
    date: Type_date,
    regExp: Type_regExp,
    map: Type_map,
    set: Type_set,
    weakMap: Type_weakMap,
    weakSet: Type_weakSet,
    error: Type_error,
    promise: Type_promise,
    arrayBuffer: Type_arrayBuffer,
    uint8Array: Type_uint8Array,
    isPrimitive: Type_isPrimitive,
    getPrimitive: Type_getPrimitive,
    isTyped: Type_isTyped,
    of: Type_of,
    hasPrototype: Type_hasPrototype,
    ofPrototype: Type_ofPrototype,
    assign: Type_assign,
    bindPrototype: Type_bindPrototype,
    extend: Stb.TypeMetadata.extend,
    isAssignableTo: Stb.TypeMetadata.isAssignableTo,
    isAssignableFrom: Stb.TypeMetadata.isAssignableFrom
  });
  const TypeRegistry_tombstone = Symbol("TypeRegistry.tombstone");
  const TypeRegistry_lookups = new WeakMap;
  function TypeRegistry_constructor(parent) {
    const entries = new Map;
    const parentLookup = function() {
      if (parent === undefined)
        return;
      const fallback = function() {
        return (type) => parent.has(type) ? { found: true, value: parent.get(type) } : { found: false };
      };
      const lookup = TypeRegistry_lookups.get(parent);
      return lookup ?? fallback();
    }();
    function lookupExact(type) {
      if (entries.has(type)) {
        return { found: true, value: entries.get(type) };
      }
      return parentLookup !== undefined ? parentLookup(type) : { found: false };
    }
    const registry = {
      register(type, value) {
        entries.set(type, value);
        return () => {
          if (entries.has(type) && entries.get(type) === value) {
            entries.delete(type);
          }
        };
      },
      unregister(type) {
        if (parentLookup === undefined) {
          return entries.delete(type);
        }
        const current = lookupExact(type);
        if (!current.found || current.value === TypeRegistry_tombstone) {
          return false;
        }
        const inherited = parentLookup(type);
        if (inherited.found && inherited.value !== TypeRegistry_tombstone) {
          entries.set(type, TypeRegistry_tombstone);
        } else {
          entries.delete(type);
        }
        return true;
      },
      has(type) {
        const hit = lookupExact(type);
        return hit.found && hit.value !== TypeRegistry_tombstone;
      },
      get(type) {
        const hit = lookupExact(type);
        if (hit.found && hit.value !== TypeRegistry_tombstone) {
          return hit.value;
        }
        return;
      },
      resolve(value, options) {
        const exactType = Stb.Type.of(value);
        if (options?.exact) {
          const hit = lookupExact(exactType);
          if (hit.found && hit.value !== TypeRegistry_tombstone) {
            return { type: exactType, value: hit.value };
          }
          return;
        }
        const candidates = Stb.TypeMetadata.ancestors(exactType);
        for (let i = 0;i < candidates.length; i++) {
          const candidate = candidates[i];
          const hit = lookupExact(candidate);
          if (hit.found && hit.value !== TypeRegistry_tombstone) {
            return { type: candidate, value: hit.value };
          }
        }
        return;
      },
      fork() {
        return TypeRegistry_constructor(registry);
      }
    };
    TypeRegistry_lookups.set(registry, lookupExact);
    return registry;
  }
  Stb.TypeRegistry = TypeRegistry_constructor;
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
  let AsyncDisposable;
  ((AsyncDisposable) => {
    AsyncDisposable.disposeAsync = Symbol("AsyncDisposable.disposeAsync");
    function canDispose(value) {
      return typeof value === "object" && value !== null && typeof value[AsyncDisposable.disposeAsync] === "function";
    }
    AsyncDisposable.canDispose = canDispose;
    async function tryDisposeAsync(disposable) {
      if (canDispose(disposable)) {
        await disposable[AsyncDisposable.disposeAsync]();
      } else if (Disposable.canDispose(disposable)) {
        Disposable.tryDispose(disposable);
      }
    }
    AsyncDisposable.tryDisposeAsync = tryDisposeAsync;
  })(AsyncDisposable = Stb.AsyncDisposable ||= {});
  function npTransform(value, name, key) {
    const valor = value;
    valor.__name = name;
    valor.__type = key;
    return valor;
  }
  function npDisplayFactory() {
    return function(e) {
      return e.__name;
    };
  }
  function npParseFactory(values, key, comparer) {
    return function(value) {
      const entry = Object.entries(values).find(([k, v]) => comparer(value, v));
      if (!entry) {
        throw new Error("Cannot parse value");
      }
      return npTransform(value, entry[0], key);
    };
  }
  function npSpreadFactory(values, key) {
    const obj = {};
    Object.entries(values).forEach(([k, v]) => obj[k] = npTransform(v, k, key));
    return obj;
  }
  function npValuesFactory(values, key) {
    return Object.entries(values).map(([k, v]) => npTransform(v, k, key));
  }
  function npDefine(values, key, comparer, customDisplay) {
    const display = customDisplay ?? npDisplayFactory();
    return {
      ...npSpreadFactory(values, key),
      values: npValuesFactory(values, key),
      parse: npParseFactory(values, key, comparer),
      display
    };
  }
  function pCast(value) {
    return value;
  }
  function pDisplayFactory(values) {
    return function(e) {
      return Object.entries(values).find(([k, v]) => pCast(e) === v)[0];
    };
  }
  function pParseFactory(values) {
    return function(value) {
      const entry = Object.entries(values).find(([k, v]) => value === v);
      if (!entry) {
        throw new Error("Cannot parse value");
      }
      return pCast(entry[1]);
    };
  }
  function pSpreadFactory(values) {
    const obj = {};
    Object.entries(values).forEach(([k, v]) => obj[k] = pCast(v));
    return obj;
  }
  function pValuesFactory(values) {
    return Object.values(values).map(pCast);
  }
  function pDefine(values, customDisplay) {
    const display = customDisplay ?? pDisplayFactory(values);
    return {
      ...pSpreadFactory(values),
      values: pValuesFactory(values),
      parse: pParseFactory(values),
      display
    };
  }
  const PrimitiveEnum = { define: pDefine };
  const NonPrimitiveEnum = { define: npDefine };
  let Enum;
  ((Enum) => {
    Enum.Primitive = PrimitiveEnum;
    Enum.NonPrimitive = NonPrimitiveEnum;
  })(Enum = Stb.Enum ||= {});
  const HOURS_TO_MILLIS = 3600000;
  const MINS_TO_MILLIS = 60000;
  const SECS_TO_MILLIS = 1000;

  class Time {
    _totalMilliseconds;
    constructor(milliseconds) {
      this._totalMilliseconds = milliseconds;
    }
    get hours() {
      return Math.floor(this._totalMilliseconds / HOURS_TO_MILLIS);
    }
    get totalHours() {
      return this._totalMilliseconds * HOURS_TO_MILLIS;
    }
    get minutes() {
      return Math.floor(this._totalMilliseconds % HOURS_TO_MILLIS / MINS_TO_MILLIS);
    }
    get totalMinutes() {
      return this._totalMilliseconds * MINS_TO_MILLIS;
    }
    get seconds() {
      return Math.floor(this._totalMilliseconds % MINS_TO_MILLIS / SECS_TO_MILLIS);
    }
    get totalSeconds() {
      return this._totalMilliseconds * SECS_TO_MILLIS;
    }
    get milliseconds() {
      return this._totalMilliseconds % SECS_TO_MILLIS;
    }
    get totalMilliseconds() {
      return this._totalMilliseconds;
    }
    add(ts) {
      return new Time(this._totalMilliseconds + ts.totalMilliseconds);
    }
    addHours(value) {
      return new Time(this._totalMilliseconds + value * HOURS_TO_MILLIS);
    }
    addMinutes(value) {
      return new Time(this._totalMilliseconds + value * MINS_TO_MILLIS);
    }
    addSeconds(value) {
      return new Time(this._totalMilliseconds + value * SECS_TO_MILLIS);
    }
    addMilliseconds(value) {
      return new Time(this._totalMilliseconds + value);
    }
    negate() {
      return new Time(-this._totalMilliseconds);
    }
    compareTo(other) {
      if (this._totalMilliseconds < other.totalMilliseconds)
        return -1;
      if (this._totalMilliseconds > other.totalMilliseconds)
        return 1;
      return 0;
    }
    equals(other) {
      return other !== null && other !== undefined && this._totalMilliseconds === other.totalMilliseconds;
    }
    get isZero() {
      return this._totalMilliseconds === 0;
    }
    get isNegative() {
      return this._totalMilliseconds < 0;
    }
    get isPositive() {
      return this._totalMilliseconds > 0;
    }
    merge(date) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate(), this.hours, this.minutes, this.seconds, this.milliseconds);
    }
    static create(hours, minutes = 0, seconds = 0, milliseconds = 0) {
      const total = hours * HOURS_TO_MILLIS + minutes * MINS_TO_MILLIS + seconds * SECS_TO_MILLIS + milliseconds;
      return new Time(total);
    }
    static clone(original) {
      return new Time(original._totalMilliseconds);
    }
    static of(date) {
      return Time.create(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
    }
    static parse(timeString) {
      if (timeString === undefined || timeString === null || timeString.trim() === "")
        return new Time(0);
      const parts = timeString.split(":");
      const hours = Number(parts[0]) || 0;
      const minutes = Number(parts[1]) || 0;
      const secondsParts = (parts[2] || "0").split(".");
      const seconds = Number(secondsParts[0]) || 0;
      let milliseconds = 0;
      if (secondsParts[1]) {
        milliseconds = Math.round(parseFloat(`0.${secondsParts[1]}`) * 1000);
      }
      return Time.create(hours, minutes, seconds, milliseconds);
    }
    static sequence(step, min, max) {
      const start = min ?? Time.create(0, 0);
      const end = max ?? Time.create(23, 59, 59);
      const tempValues = [];
      let current = Time.clone(start);
      while (current.compareTo(end) !== 1) {
        tempValues.push(current);
        current = current.add(step);
      }
      return tempValues;
    }
    format(pattern = "HH:mm:ss") {
      const absHours = Math.abs(this.hours);
      const absMinutes = Math.abs(this.minutes);
      const absSeconds = Math.abs(this.seconds);
      const absMilliseconds = Math.abs(this.milliseconds);
      const pad = (n, length = 2) => n.toString().padStart(length, "0");
      const result = pattern.replace(/HH/g, pad(absHours)).replace(/H/g, absHours.toString()).replace(/mm/g, pad(absMinutes)).replace(/m/g, absMinutes.toString()).replace(/ss/g, pad(absSeconds)).replace(/s/g, absSeconds.toString()).replace(/f/g, absMilliseconds.toString()).replace(/ff/g, pad(absMilliseconds, 2)).replace(/fff/g, pad(absMilliseconds, 3));
      return this.isNegative ? `-${result}` : result;
    }
    toString() {
      const isNegative = this._totalMilliseconds < 0;
      const absHours = Math.abs(this.hours);
      const absMinutes = Math.abs(this.minutes);
      const absSeconds = Math.abs(this.seconds);
      const absMilliseconds = Math.abs(this.milliseconds);
      const pad = (n) => n.toString().padStart(2, "0");
      let result = `${isNegative ? "-" : ""}${pad(absHours)}:${pad(absMinutes)}:${pad(absSeconds)}`;
      if (absMilliseconds > 0) {
        const msPad = (n) => n.toString().padStart(3, "0");
        result += `.${msPad(absMilliseconds)}`;
      }
      return result;
    }
    toJSON() {
      return this.toString();
    }
  }
  Stb.Time = Time;
  function listFactory(first, ...rest) {
    let _values;
    let _onChange;
    let _currentIndex = 0;
    if (Array.isArray(first)) {
      _values = [...first];
      _onChange = typeof rest[0] === "function" ? rest[0] : undefined;
    } else {
      _values = [first, ...rest];
    }
    if (_values.length === 0) {
      throw new Error("Trying to create an empty Toggle object");
    }
    function next() {
      _currentIndex = (_currentIndex + 1) % _values.length;
      const val = _values[_currentIndex];
      if (_onChange)
        _onChange(val);
      return val;
    }
    function previous() {
      _currentIndex = (_currentIndex - 1 + _values.length) % _values.length;
      const val = _values[_currentIndex];
      if (_onChange)
        _onChange(val);
      return val;
    }
    return {
      get value() {
        return _values[_currentIndex];
      },
      next,
      previous
    };
  }
  function switchFactory(initial = false, onChange) {
    let _current = initial;
    function flip() {
      _current = !_current;
      if (onChange)
        onChange(_current);
      return _current;
    }
    return {
      get value() {
        return _current;
      },
      flip,
      next: flip,
      previous: flip
    };
  }
  Stb.Toggle = {
    list: listFactory,
    switch: switchFactory
  };
  function assert(condition, message) {
    const result = typeof condition === "function" ? condition() : condition;
    if (!result) {
      let error;
      if (message instanceof Error) {
        error = message;
      } else if (typeof message === "string") {
        error = new Error(message);
      } else {
        error = new Error("Assertion failed");
      }
      console.error(error);
      throw error;
    }
  }
  Stb.assert = assert;
  function assertFalse(condition, message) {
    const result = typeof condition === "function" ? condition() : condition;
    assert(!result, message ?? "Assertion failed: expected false");
  }
  Stb.assertFalse = assertFalse;
  let Check;
  ((Check) => {
    function isNull(subject) {
      return subject === null || subject === undefined;
    }
    Check.isNull = isNull;
    function isNotNull(subject) {
      return subject !== null && subject !== undefined;
    }
    Check.isNotNull = isNotNull;
    function isNullOrEmpty(subject) {
      return isNull(subject) || subject.length === 0;
    }
    Check.isNullOrEmpty = isNullOrEmpty;
    function isNotNullOrEmpty(subject) {
      return !isNullOrEmpty(subject);
    }
    Check.isNotNullOrEmpty = isNotNullOrEmpty;
    function isGreaterThan(subject, min) {
      return subject > min;
    }
    Check.isGreaterThan = isGreaterThan;
    function isSmallerThan(subject, max) {
      return subject < max;
    }
    Check.isSmallerThan = isSmallerThan;
    function isGreaterThanOrEquals(subject, min) {
      return subject >= min;
    }
    Check.isGreaterThanOrEquals = isGreaterThanOrEquals;
    function isSmallerThanOrEquals(subject, max) {
      return subject <= max;
    }
    Check.isSmallerThanOrEquals = isSmallerThanOrEquals;
    function isBetween(subject, limit1, limit2) {
      const lowerLimit = limit1 <= limit2 ? limit1 : limit2;
      const upperLimit = limit1 >= limit2 ? limit1 : limit2;
      return lowerLimit < subject && subject < upperLimit;
    }
    Check.isBetween = isBetween;
    function isBetweenInclusive(subject, limit1, limit2) {
      const lowerLimit = limit1 <= limit2 ? limit1 : limit2;
      const upperLimit = limit1 >= limit2 ? limit1 : limit2;
      return lowerLimit <= subject && subject <= upperLimit;
    }
    Check.isBetweenInclusive = isBetweenInclusive;
    function equals(subject, other, comparer) {
      if (comparer) {
        return comparer(subject, other);
      }
      return subject === other;
    }
    Check.equals = equals;
    function notEquals(subject, other, comparer) {
      return !equals(subject, other, comparer);
    }
    Check.notEquals = notEquals;
    function looseEquals(subject, other) {
      return subject == other;
    }
    Check.looseEquals = looseEquals;
    function looseNotEquals(subject, other) {
      return subject != other;
    }
    Check.looseNotEquals = looseNotEquals;
  })(Check = Stb.Check ||= {});
  let Assert;
  ((Assert) => {
    function isNull(subject, message) {
      assert(Check.isNull(subject), message ?? "Expected subject to be null or undefined");
      return subject;
    }
    Assert.isNull = isNull;
    function isNotNull(subject, message) {
      assert(Check.isNotNull(subject), message ?? "Expected subject to not be null or undefined");
      return subject;
    }
    Assert.isNotNull = isNotNull;
    function isNullOrEmpty(subject, message) {
      assert(Check.isNullOrEmpty(subject), message ?? "Expected subject to be null or empty");
      return subject;
    }
    Assert.isNullOrEmpty = isNullOrEmpty;
    function isNotNullOrEmpty(subject, message) {
      assert(Check.isNotNullOrEmpty(subject), message ?? "Expected subject to not be null or empty");
      return subject;
    }
    Assert.isNotNullOrEmpty = isNotNullOrEmpty;
    function isGreaterThan(subject, min, message) {
      assert(Check.isGreaterThan(subject, min), message ?? `Expected ${String(subject)} to be greater than ${min}`);
      return subject;
    }
    Assert.isGreaterThan = isGreaterThan;
    function isSmallerThan(subject, max, message) {
      assert(Check.isSmallerThan(subject, max), message ?? `Expected ${String(subject)} to be smaller than ${max}`);
      return subject;
    }
    Assert.isSmallerThan = isSmallerThan;
    function isGreaterThanOrEquals(subject, min, message) {
      assert(Check.isGreaterThanOrEquals(subject, min), message ?? `Expected ${String(subject)} to be greater than or equal to ${min}`);
      return subject;
    }
    Assert.isGreaterThanOrEquals = isGreaterThanOrEquals;
    function isSmallerThanOrEquals(subject, max, message) {
      assert(Check.isSmallerThanOrEquals(subject, max), message ?? `Expected ${String(subject)} to be smaller than or equal to ${max}`);
      return subject;
    }
    Assert.isSmallerThanOrEquals = isSmallerThanOrEquals;
    function isBetween(subject, limit1, limit2, message) {
      assert(Check.isBetween(subject, limit1, limit2), message ?? `Expected ${String(subject)} to be strictly between ${limit1} and ${limit2}`);
      return subject;
    }
    Assert.isBetween = isBetween;
    function isBetweenInclusive(subject, limit1, limit2, message) {
      assert(Check.isBetweenInclusive(subject, limit1, limit2), message ?? `Expected ${String(subject)} to be between ${limit1} and ${limit2}`);
      return subject;
    }
    Assert.isBetweenInclusive = isBetweenInclusive;
    function equals(subject, other, comparer, message) {
      assert(Check.equals(subject, other, comparer), message ?? `Expected ${String(subject)} to equal ${String(other)}`);
      return subject;
    }
    Assert.equals = equals;
    function notEquals(subject, other, comparer, message) {
      assert(Check.notEquals(subject, other, comparer), message ?? `Expected ${String(subject)} to not equal ${String(other)}`);
      return subject;
    }
    Assert.notEquals = notEquals;
    function looseEquals(subject, other, message) {
      assert(Check.looseEquals(subject, other), message ?? `Expected ${String(subject)} to loosely equal ${String(other)}`);
      return subject;
    }
    Assert.looseEquals = looseEquals;
    function looseNotEquals(subject, other, message) {
      assert(Check.looseNotEquals(subject, other), message ?? `Expected ${String(subject)} to not loosely equal ${String(other)}`);
      return subject;
    }
    Assert.looseNotEquals = looseNotEquals;
  })(Assert = Stb.Assert ||= {});
  function createObserver(options) {
    const _listeners = new Set;
    let _currentValue = options?.initialValue;
    const comparer = options?.comparer ?? Object.is;
    const subscribe = (listener) => {
      _listeners.add(listener);
      if (options?.emitLastValueOnSubscribe && _currentValue !== undefined) {
        listener(_currentValue);
      }
      return () => _listeners.delete(listener);
    };
    const notify = (data) => {
      if (options?.notifyOnlyIfDistinct && comparer(_currentValue, data)) {
        return;
      }
      _currentValue = data;
      _listeners.forEach((listener) => listener(data));
    };
    const clear = () => _listeners.clear();
    return {
      subscribe,
      notify,
      clear,
      get currentValue() {
        return _currentValue;
      },
      get subscriberCount() {
        return _listeners.size;
      }
    };
  }
  Stb.Observer = {
    create: createObserver
  };
  let Serializer;
  ((Serializer) => {
    function set(value, serializer) {
      value.toJSON = serializer;
      return value;
    }
    Serializer.set = set;
  })(Serializer = Stb.Serializer ||= {});
  let Serialize;
  ((Serialize) => {
    Serialize.Date = {
      useTimeAsISO: function() {
        const pad = (n, length = 2) => n.toString().padStart(length, "0");
        const year = this.getFullYear().toString();
        const month = pad(this.getMonth() + 1);
        const day = pad(this.getDate());
        const hours = pad(this.getHours());
        const minutes = pad(this.getMinutes());
        const seconds = pad(this.getSeconds());
        const milliseconds = this.getMilliseconds() > 0 ? `.${pad(this.getMilliseconds(), 3)}` : "";
        const result = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${milliseconds}`;
        return result;
      }
    };
  })(Serialize = Stb.Serialize ||= {});
  let Formattable;
  ((Formattable) => {
    Formattable.format = Symbol("Formattable.format");
    function canFormat(value) {
      return value !== null && typeof value === "object" && typeof value[Formattable.format] === "function";
    }
    Formattable.canFormat = canFormat;
    function tryFormat(formattable, formatSpec) {
      return canFormat(formattable) ? formattable[Formattable.format](formatSpec) : undefined;
    }
    Formattable.tryFormat = tryFormat;
  })(Formattable = Stb.Formattable ||= {});
  const FORMAT_TOKEN_REGEX = /\{\{|\}\}|\{([^}]+)\}/g;
  const NUMERIC_PLACEHOLDER_REGEX = /^\d+$/;
  const INTEGER_REGEX = /^-?\d+$/;
  function parsePlaceholder(rawKey) {
    const colonIndex = rawKey.indexOf(":");
    const left = colonIndex >= 0 ? rawKey.slice(0, colonIndex) : rawKey;
    const rawFormat = colonIndex >= 0 ? rawKey.slice(colonIndex + 1).trim() : undefined;
    const format = rawFormat && rawFormat.length > 0 ? rawFormat : undefined;
    const commaIndex = left.lastIndexOf(",");
    if (commaIndex >= 0) {
      const alignRaw = left.slice(commaIndex + 1).trim();
      if (INTEGER_REGEX.test(alignRaw)) {
        return {
          name: left.slice(0, commaIndex).trim(),
          alignment: Number(alignRaw),
          format
        };
      }
    }
    return {
      name: left.trim(),
      format
    };
  }
  function formatDecimal(value, precision) {
    const truncated = Math.trunc(value);
    const sign = truncated < 0 ? "-" : "";
    const digits = String(Math.abs(truncated));
    return sign + (precision !== undefined ? digits.padStart(precision, "0") : digits);
  }
  function formatFixedPoint(value, precision = 2) {
    return value.toFixed(precision);
  }
  function formatGroupedNumber(value, precision = 2, locale) {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision
    }).format(value);
  }
  function formatPercent(value, precision = 2, locale) {
    return new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: precision,
      maximumFractionDigits: precision
    }).format(value);
  }
  function formatHex(value, precision, uppercase = true) {
    const truncated = Math.trunc(value);
    const hex = (truncated < 0 ? truncated >>> 0 : truncated).toString(16);
    const cased = uppercase ? hex.toUpperCase() : hex.toLowerCase();
    return precision !== undefined ? cased.padStart(precision, "0") : cased;
  }
  function formatCurrency(value, precision, locale, currency = "USD") {
    const intlOptions = {
      style: "currency",
      currency
    };
    if (precision !== undefined) {
      intlOptions.minimumFractionDigits = precision;
      intlOptions.maximumFractionDigits = precision;
    }
    return new Intl.NumberFormat(locale, intlOptions).format(value);
  }
  function createDefaultFormatProvider(options) {
    return (value, format) => {
      if (Formattable.canFormat(value)) {
        return Formattable.tryFormat(value, format);
      }
      if (typeof value !== "number" || !Number.isFinite(value) || format.length === 0) {
        return;
      }
      const specifier = format[0];
      const precisionRaw = format.slice(1);
      let precision;
      if (precisionRaw.length > 0) {
        if (!NUMERIC_PLACEHOLDER_REGEX.test(precisionRaw)) {
          return;
        }
        precision = Number(precisionRaw);
      }
      switch (specifier) {
        case "D":
        case "d":
          return formatDecimal(value, precision);
        case "F":
        case "f":
          return formatFixedPoint(value, precision);
        case "N":
        case "n":
          return formatGroupedNumber(value, precision, options?.locale);
        case "P":
        case "p":
          return formatPercent(value, precision, options?.locale);
        case "X":
          return formatHex(value, precision, true);
        case "x":
          return formatHex(value, precision, false);
        case "C":
        case "c":
          return formatCurrency(value, precision, options?.locale, options?.currency);
        default:
          return;
      }
    };
  }
  function applyAlignment(value, alignment) {
    if (alignment === undefined || alignment === 0) {
      return value;
    }
    return alignment > 0 ? value.padStart(alignment, " ") : value.padEnd(-alignment, " ");
  }
  function defaultStringify(value) {
    if (value === null) {
      return "null";
    }
    if (value === undefined) {
      return "";
    }
    const formatted = Formattable.tryFormat(value);
    if (formatted !== undefined) {
      return formatted;
    }
    if (typeof value === "object") {
      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }
    }
    return String(value);
  }
  function resolveMissing(match, rawKey, onMissing) {
    switch (onMissing) {
      case "preserve":
        return match;
      case "empty":
        return "";
      case "throw":
        throw new Error(`Missing format argument for placeholder "{${rawKey}}"`);
    }
  }
  function interpolateTemplate(template, resolve, options) {
    const onMissing = options?.onMissing ?? "preserve";
    const stringify = options?.stringify ?? defaultStringify;
    const defaultProvider = createDefaultFormatProvider(options);
    const provider = options?.formatProvider ? options.formatProvider(defaultProvider) : defaultProvider;
    return template.replace(FORMAT_TOKEN_REGEX, (match, rawKey) => {
      if (match === "{{") {
        return "{";
      }
      if (match === "}}") {
        return "}";
      }
      const spec = parsePlaceholder(rawKey);
      const resolved = resolve(spec.name);
      if (!resolved.found || resolved.value === undefined) {
        return resolveMissing(match, rawKey, onMissing);
      }
      const formatted = spec.format !== undefined ? provider(resolved.value, spec.format) ?? stringify(resolved.value) : stringify(resolved.value);
      return applyAlignment(formatted, spec.alignment);
    });
  }
  function hasOnlyNumericPlaceholders(template) {
    let sawPlaceholder = false;
    let allNumeric = true;
    template.replace(FORMAT_TOKEN_REGEX, (match, rawKey) => {
      if (match !== "{{" && match !== "}}") {
        sawPlaceholder = true;
        if (!NUMERIC_PLACEHOLDER_REGEX.test(parsePlaceholder(rawKey).name)) {
          allNumeric = false;
        }
      }
      return match;
    });
    return sawPlaceholder && allNumeric;
  }
  function formatIndexed(template, args, options) {
    return interpolateTemplate(template, (name) => {
      if (!NUMERIC_PLACEHOLDER_REGEX.test(name)) {
        return { found: false, value: undefined };
      }
      const index = Number(name);
      if (index < 0 || index >= args.length) {
        return { found: false, value: undefined };
      }
      return { found: true, value: args[index] };
    }, options);
  }
  function formatPositional(template, args, options) {
    let arrayIndex = 0;
    return interpolateTemplate(template, () => {
      if (arrayIndex >= args.length) {
        return { found: false, value: undefined };
      }
      return { found: true, value: args[arrayIndex++] };
    }, options);
  }
  function formatNamed(template, values, options) {
    const caseSensitive = options?.caseSensitive ?? true;
    let lowerCaseMap;
    return interpolateTemplate(template, (name) => {
      if (!values || typeof values !== "object") {
        return { found: false, value: undefined };
      }
      if (Object.prototype.hasOwnProperty.call(values, name)) {
        return { found: true, value: values[name] };
      }
      if (caseSensitive) {
        return { found: false, value: undefined };
      }
      if (!lowerCaseMap) {
        lowerCaseMap = new Map;
        for (const key of Object.keys(values)) {
          const lower = key.toLowerCase();
          if (!lowerCaseMap.has(lower)) {
            lowerCaseMap.set(lower, values[key]);
          }
        }
      }
      const lowerName = name.toLowerCase();
      if (!lowerCaseMap.has(lowerName)) {
        return { found: false, value: undefined };
      }
      return { found: true, value: lowerCaseMap.get(lowerName) };
    }, options);
  }
  function formatWithOptions(template, args, options) {
    const isNamed = args.length === 1 && args[0] !== null && typeof args[0] === "object" && !Array.isArray(args[0]) && !(args[0] instanceof Uint8Array) && !Formattable.canFormat(args[0]) && !hasOnlyNumericPlaceholders(template);
    if (isNamed) {
      return formatNamed(template, args[0], options);
    }
    if (hasOnlyNumericPlaceholders(template)) {
      return formatIndexed(template, args, options);
    }
    return formatPositional(template, args, options);
  }
  function format(template, ...args) {
    return formatWithOptions(template, args);
  }
  let Format;
  ((Format) => {
    Format.text = format;
    Format.withOptions = formatWithOptions;
    Format.indexed = formatIndexed;
    Format.positional = formatPositional;
    Format.named = formatNamed;
  })(Format = Stb.Format ||= {});
  function Formatter(options) {
    return {
      text: (template, ...args) => Format.withOptions(template, args, options),
      indexed: (template, ...args) => Format.indexed(template, args, options),
      positional: (template, ...args) => Format.positional(template, args, options),
      named: (template, values) => Format.named(template, values, options)
    };
  }
  Stb.Formatter = Formatter;
  function DefaultStringBuffer() {
    let _inner = "";
    function append(value) {
      if (value.length > 0) {
        _inner += value;
      }
    }
    function insert(index, value) {
      _inner = _inner.slice(0, index) + value + _inner.slice(index);
    }
    function remove(startIndex, length) {
      _inner = _inner.slice(0, startIndex) + _inner.slice(startIndex + length);
    }
    function clear() {
      _inner = "";
    }
    function charAt(index) {
      return _inner.charAt(index);
    }
    function toString(startIndex, length) {
      return StringBuffer.sliceRange(_inner, startIndex, length);
    }
    return {
      get length() {
        return _inner.length;
      },
      get capacity() {
        return _inner.length;
      },
      append,
      charAt,
      clear,
      toString,
      insert,
      remove
    };
  }
  Stb.DefaultStringBuffer = DefaultStringBuffer;
  function ArrayStringBuffer() {
    const _buffer = [];
    let _length = 0;
    function append(value) {
      if (value.length > 0) {
        _buffer.push(value);
        _length += value.length;
      }
    }
    function clear() {
      _buffer.length = 0;
      _length = 0;
    }
    function charAt(index) {
      if (index < 0 || index >= _length) {
        return "";
      }
      let offset = 0;
      for (let i = 0;i < _buffer.length; i++) {
        const chunk = _buffer[i];
        if (index < offset + chunk.length) {
          return chunk.charAt(index - offset);
        }
        offset += chunk.length;
      }
      return "";
    }
    function toString(startIndex, length) {
      const joined = _buffer.join("");
      return StringBuffer.sliceRange(joined, startIndex, length);
    }
    return {
      get length() {
        return _length;
      },
      get capacity() {
        return _length;
      },
      append,
      clear,
      charAt,
      toString
    };
  }
  Stb.ArrayStringBuffer = ArrayStringBuffer;
  const sharedTextEncoder = new TextEncoder;
  const sharedTextDecoder = new TextDecoder;
  function Uint8StringBuffer(initialCapacity) {
    let _buffer = new Uint8Array(initialCapacity);
    let _bytePosition = 0;
    let _length = 0;
    function ensureCapacity(requiredBytes) {
      if (requiredBytes <= _buffer.length) {
        return;
      }
      const nextCapacity = Math.max(_buffer.length * 2, requiredBytes);
      const nextBuffer = new Uint8Array(nextCapacity);
      nextBuffer.set(_buffer.subarray(0, _bytePosition));
      _buffer = nextBuffer;
    }
    function append(value) {
      if (value.length === 0) {
        return;
      }
      ensureCapacity(_bytePosition + value.length * 3);
      const { written } = sharedTextEncoder.encodeInto(value, _buffer.subarray(_bytePosition));
      _bytePosition += written;
      _length += value.length;
    }
    function clear() {
      _bytePosition = 0;
      _length = 0;
    }
    function charAt(index) {
      if (index < 0 || index >= _length) {
        return "";
      }
      return toString().charAt(index);
    }
    function toString(startIndex, length) {
      if (_bytePosition === 0) {
        return "";
      }
      const decoded = sharedTextDecoder.decode(_buffer.subarray(0, _bytePosition));
      return StringBuffer.sliceRange(decoded, startIndex, length);
    }
    return {
      get length() {
        return _length;
      },
      get capacity() {
        return _buffer.length;
      },
      append,
      clear,
      charAt,
      toString
    };
  }
  Stb.Uint8StringBuffer = Uint8StringBuffer;
  const STRING_BUILDER_CHUNK_SIZE = 16384;
  function Uint16StringBuffer(initialCapacity) {
    let _buffer = new Uint16Array(initialCapacity);
    let _position = 0;
    function ensureCapacity(requiredUnits) {
      if (requiredUnits <= _buffer.length) {
        return;
      }
      const nextCapacity = Math.max(_buffer.length * 2, requiredUnits);
      const nextBuffer = new Uint16Array(nextCapacity);
      nextBuffer.set(_buffer.subarray(0, _position));
      _buffer = nextBuffer;
    }
    function append(value) {
      if (value.length === 0) {
        return;
      }
      ensureCapacity(_position + value.length);
      for (let i = 0;i < value.length; i++) {
        _buffer[_position++] = value.charCodeAt(i);
      }
    }
    function insert(index, value) {
      if (value.length === 0) {
        return;
      }
      ensureCapacity(_position + value.length);
      _buffer.copyWithin(index + value.length, index, _position);
      for (let i = 0;i < value.length; i++) {
        _buffer[index + i] = value.charCodeAt(i);
      }
      _position += value.length;
    }
    function remove(startIndex, length) {
      if (length === 0) {
        return;
      }
      _buffer.copyWithin(startIndex, startIndex + length, _position);
      _position -= length;
    }
    function clear() {
      _position = 0;
    }
    function charAt(index) {
      if (index < 0 || index >= _position) {
        return "";
      }
      return String.fromCharCode(_buffer[index]);
    }
    function toString(startIndex = 0, length = _position - startIndex) {
      if (length === 0) {
        return "";
      }
      const end = startIndex + length;
      if (length <= STRING_BUILDER_CHUNK_SIZE) {
        return String.fromCharCode(..._buffer.subarray(startIndex, end));
      }
      const parts = [];
      for (let offset = startIndex;offset < end; offset += STRING_BUILDER_CHUNK_SIZE) {
        const chunkEnd = Math.min(offset + STRING_BUILDER_CHUNK_SIZE, end);
        parts.push(String.fromCharCode(..._buffer.subarray(offset, chunkEnd)));
      }
      return parts.join("");
    }
    return {
      get length() {
        return _position;
      },
      get capacity() {
        return _buffer.length;
      },
      append,
      insert,
      remove,
      clear,
      charAt,
      toString
    };
  }
  Stb.Uint16StringBuffer = Uint16StringBuffer;
  function StringBuffer(bufferType, initialCapacity) {
    switch (bufferType) {
      case "default":
        return DefaultStringBuffer();
      case "array":
        return ArrayStringBuffer();
      case "uint8":
        return Uint8StringBuffer(initialCapacity);
      case "uint16":
        return Uint16StringBuffer(initialCapacity);
      default:
        throw new RangeError(`Unsupported StringBuilder bufferType: "${String(bufferType)}"`);
    }
  }
  Stb.StringBuffer = StringBuffer;
  ((StringBuffer) => {
    function sliceRange(source, startIndex, length) {
      if (startIndex === undefined && length === undefined) {
        return source;
      }
      const start = startIndex ?? 0;
      const end = length === undefined ? source.length : start + length;
      return source.slice(start, end);
    }
    StringBuffer.sliceRange = sliceRange;
  })(StringBuffer = Stb.StringBuffer ||= {});
  const STRING_BUILDER_DEFAULT_CAPACITY = 1024;
  function StringBuilder(valueOrOptions, options) {
    const initialValue = typeof valueOrOptions === "string" ? valueOrOptions : undefined;
    const resolvedOptions = typeof valueOrOptions === "string" ? options : valueOrOptions;
    const _initialCapacity = resolvedOptions?.initialCapacity ?? STRING_BUILDER_DEFAULT_CAPACITY;
    if (!Number.isInteger(_initialCapacity) || _initialCapacity < 0) {
      throw new RangeError(`initialCapacity must be a non-negative integer, received ${_initialCapacity}`);
    }
    const _bufferType = resolvedOptions?.bufferType ?? "default";
    const _newLine = resolvedOptions?.newLine ?? `
`;
    const _buffer = StringBuffer(_bufferType, _initialCapacity);
    function assertRange(startIndex, length, operation) {
      if (!Number.isInteger(startIndex) || startIndex < 0) {
        throw new RangeError(`${operation} startIndex ${startIndex} must be a non-negative integer`);
      }
      if (!Number.isInteger(length) || length < 0) {
        throw new RangeError(`${operation} length ${length} must be a non-negative integer`);
      }
      if (startIndex + length > _buffer.length) {
        throw new RangeError(`${operation} range [${startIndex}, ${startIndex + length}) exceeds builder length ${_buffer.length}`);
      }
    }
    function append(value) {
      if (value === null || value === undefined) {
        return builder;
      }
      const str = typeof value === "string" ? value : String(value);
      _buffer.append(str);
      return builder;
    }
    function appendLine(value) {
      if (value !== undefined && value !== null) {
        append(value);
      }
      _buffer.append(_newLine);
      return builder;
    }
    function appendJoin(separator, values) {
      let first = true;
      for (const value of values) {
        if (!first) {
          _buffer.append(separator);
        }
        first = false;
        append(value);
      }
      return builder;
    }
    function appendRepeat(value, count) {
      if (!Number.isInteger(count) || count < 0) {
        throw new RangeError(`count must be a non-negative integer, received ${count}`);
      }
      if (count === 0 || value.length === 0) {
        return builder;
      }
      _buffer.append(value.repeat(count));
      return builder;
    }
    function appendFormat(template, ...args) {
      const formatted = Format.indexed(template, args, {
        onMissing: "throw",
        stringify: (value) => value === null || value === undefined ? "" : String(value)
      });
      _buffer.append(formatted);
      return builder;
    }
    function insert(index, value) {
      if (!Number.isInteger(index) || index < 0 || index > _buffer.length) {
        throw new RangeError(`insert index ${index} is out of bounds for length ${_buffer.length}`);
      }
      if (value === null || value === undefined) {
        return builder;
      }
      const str = typeof value === "string" ? value : String(value);
      if (str.length === 0) {
        return builder;
      }
      if (index === _buffer.length) {
        _buffer.append(str);
        return builder;
      }
      if (_buffer.insert) {
        _buffer.insert(index, str);
      } else {
        const current = _buffer.toString();
        _buffer.clear();
        _buffer.append(current.slice(0, index) + str + current.slice(index));
      }
      return builder;
    }
    function remove(startIndex, length) {
      assertRange(startIndex, length, "remove");
      if (length === 0) {
        return builder;
      }
      if (_buffer.remove) {
        _buffer.remove(startIndex, length);
      } else {
        const current = _buffer.toString();
        _buffer.clear();
        _buffer.append(current.slice(0, startIndex) + current.slice(startIndex + length));
      }
      return builder;
    }
    function replace(searchValue, replaceValue, startIndex = 0, count) {
      if (searchValue.length === 0) {
        throw new RangeError("searchValue cannot be empty");
      }
      const rangeLength = count ?? _buffer.length - startIndex;
      assertRange(startIndex, rangeLength, "replace");
      if (rangeLength === 0) {
        return builder;
      }
      const current = _buffer.toString();
      const end = startIndex + rangeLength;
      const replaced = current.slice(0, startIndex) + current.slice(startIndex, end).replaceAll(searchValue, replaceValue) + current.slice(end);
      _buffer.clear();
      _buffer.append(replaced);
      return builder;
    }
    function clear() {
      _buffer.clear();
      return builder;
    }
    function charAt(index) {
      return _buffer.charAt(index);
    }
    function equals(other) {
      const otherStr = typeof other === "string" ? other : other.toString();
      if (_buffer.length !== otherStr.length) {
        return false;
      }
      return _buffer.toString() === otherStr;
    }
    function clone() {
      return StringBuilder(_buffer.toString(), {
        bufferType: _bufferType,
        initialCapacity: _initialCapacity,
        newLine: _newLine
      });
    }
    function toString(startIndex, length) {
      if (startIndex === undefined && length === undefined) {
        return _buffer.toString();
      }
      const start = startIndex ?? 0;
      const len = length ?? _buffer.length - start;
      assertRange(start, len, "toString");
      return _buffer.toString(start, len);
    }
    const builder = {
      get length() {
        return _buffer.length;
      },
      get isEmpty() {
        return _buffer.length === 0;
      },
      get capacity() {
        return _buffer.capacity;
      },
      get bufferType() {
        return _bufferType;
      },
      append,
      appendLine,
      appendJoin,
      appendRepeat,
      appendFormat,
      insert,
      remove,
      replace,
      clear,
      charAt,
      equals,
      clone,
      toString
    };
    if (initialValue !== undefined) {
      append(initialValue);
    }
    return builder;
  }
  Stb.StringBuilder = StringBuilder;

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
  let Guid;
  ((Guid) => {
    const GUID_MARKER = Symbol("Guid.marker");
    const FORMAT_N = /^([0-9a-f]{32})$/i;
    const FORMAT_D = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/i;
    const FORMAT_B = /^\{([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\}$/i;
    const FORMAT_P = /^\(([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\)$/i;
    const FORMAT_X = /^\{0x([0-9a-f]{8}),0x([0-9a-f]{4}),0x([0-9a-f]{4}),\{((?:0x[0-9a-f]{2},){7}0x[0-9a-f]{2})\}\}$/i;
    Guid.requireCrypto = true;
    Guid.byteGeneratorFallback = (length) => {
      const bytes = new Uint8Array(length);
      for (let i = 0;i < length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
      return bytes;
    };
    function isNormalizedFormat(upper) {
      return upper === "N" || upper === "D" || upper === "B" || upper === "P" || upper === "X";
    }
    function bytesToHex(bytes) {
      let hex = "";
      for (let i = 0;i < 16; i++) {
        hex += bytes[i].toString(16).padStart(2, "0");
      }
      return hex;
    }
    function hexToBytes(hex) {
      const bytes = new Uint8Array(16);
      for (let i = 0;i < 16; i++) {
        bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      }
      return bytes;
    }
    function isGuid(value) {
      return value instanceof Uint8Array && value.length === 16 && value[GUID_MARKER] === true;
    }
    function brandBytes(bytes) {
      Object.defineProperties(bytes, {
        [GUID_MARKER]: {
          value: true,
          writable: false,
          enumerable: false,
          configurable: false
        },
        [Formattable.format]: {
          value(format) {
            if (format === undefined) {
              return Guid.toString(this, "D");
            }
            const upper = format.toUpperCase();
            if (!isNormalizedFormat(upper)) {
              return;
            }
            return Guid.toString(this, upper);
          },
          writable: false,
          enumerable: false,
          configurable: false
        },
        [Stb.Equatable.equals]: {
          value(other) {
            return isGuid(other) && Guid.equals(this, other);
          },
          writable: false,
          enumerable: false,
          configurable: false
        },
        [Stb.Comparable.compare]: {
          value(other) {
            if (!isGuid(other)) {
              throw new TypeError("Cannot compare Guid with a non-Guid value.");
            }
            return Guid.compare(this, other);
          },
          writable: false,
          enumerable: false,
          configurable: false
        },
        [Stb.Hashable.hash]: {
          value() {
            return Guid.hash(this);
          },
          writable: false,
          enumerable: false,
          configurable: false
        }
      });
      return bytes;
    }
    function extractHexForFormat(value, format) {
      switch (format) {
        case "N": {
          const match = FORMAT_N.exec(value);
          return match ? match[1] : null;
        }
        case "D": {
          const match = FORMAT_D.exec(value);
          return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
        }
        case "B": {
          const match = FORMAT_B.exec(value);
          return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
        }
        case "P": {
          const match = FORMAT_P.exec(value);
          return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
        }
        case "X": {
          const match = FORMAT_X.exec(value);
          if (!match) {
            return null;
          }
          const tail = match[4].split(",").map((part) => part.slice(2)).join("");
          return `${match[1]}${match[2]}${match[3]}${tail}`;
        }
      }
    }
    Guid.Empty = brandBytes(new Uint8Array(16));
    function generate() {
      let bytes;
      if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        const randomBytes = new Uint8Array(16);
        crypto.getRandomValues(randomBytes);
        bytes = randomBytes;
      } else if (Guid.requireCrypto) {
        throw new Error("Cryptographically secure random generation (crypto.getRandomValues) is unavailable.");
      } else {
        const fallbackBytes = Guid.byteGeneratorFallback(16);
        if (!(fallbackBytes instanceof Uint8Array) || fallbackBytes.length !== 16) {
          throw new Error(`Invalid Guid byteGeneratorFallback output: expected 16-byte Uint8Array, got length ${fallbackBytes?.length}.`);
        }
        bytes = new Uint8Array(fallbackBytes);
      }
      bytes[6] = bytes[6] & 15 | 64;
      bytes[8] = bytes[8] & 63 | 128;
      return brandBytes(bytes);
    }
    Guid.generate = generate;
    function fromBytes(bytes) {
      if (bytes.length !== 16) {
        return Results.failure(new Error(`Invalid Guid byte length: ${bytes.length}. Expected 16 bytes.`));
      }
      return Results.success(brandBytes(new Uint8Array(bytes)));
    }
    Guid.fromBytes = fromBytes;
    function toBytes(guid) {
      return new Uint8Array(guid);
    }
    Guid.toBytes = toBytes;
    function isValid(value) {
      return FORMAT_D.test(value) || FORMAT_N.test(value) || FORMAT_B.test(value) || FORMAT_P.test(value) || FORMAT_X.test(value);
    }
    Guid.isValid = isValid;
    function parse(value) {
      const formats = ["D", "N", "B", "P", "X"];
      for (const format of formats) {
        const hex = extractHexForFormat(value, format);
        if (hex !== null) {
          return Results.success(brandBytes(hexToBytes(hex)));
        }
      }
      return Results.failure(new Error(`Invalid Guid format: "${value}"`));
    }
    Guid.parse = parse;
    function parseExact(value, format) {
      const upper = format.toUpperCase();
      if (!isNormalizedFormat(upper)) {
        return Results.failure(new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`));
      }
      const hex = extractHexForFormat(value, upper);
      if (hex === null) {
        return Results.failure(new Error(`Input "${value}" does not match exact Guid format "${upper}".`));
      }
      return Results.success(brandBytes(hexToBytes(hex)));
    }
    Guid.parseExact = parseExact;
    function equals(left, right) {
      return Stb.BytesComparer.default.equals(left, right);
    }
    Guid.equals = equals;
    function compare(left, right) {
      return Stb.BytesComparer.default.compare(left, right);
    }
    Guid.compare = compare;
    function hash(guid) {
      return Stb.BytesComparer.default.hash(guid);
    }
    Guid.hash = hash;
    function toString(guid, format = "D") {
      const upper = format.toUpperCase();
      if (!isNormalizedFormat(upper)) {
        throw new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`);
      }
      const hex = bytesToHex(guid);
      if (upper === "N") {
        return hex;
      }
      const hyphenated = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      switch (upper) {
        case "D":
          return hyphenated;
        case "B":
          return `{${hyphenated}}`;
        case "P":
          return `(${hyphenated})`;
        case "X": {
          const tail = [];
          for (let i = 8;i < 16; i++) {
            tail.push(`0x${guid[i].toString(16).padStart(2, "0")}`);
          }
          return `{0x${hex.slice(0, 8)},0x${hex.slice(8, 12)},0x${hex.slice(12, 16)},{${tail.join(",")}}}`;
        }
      }
    }
    Guid.toString = toString;
  })(Guid = Stb.Guid ||= {});
  let Timestamp;
  ((Timestamp) => {
    Timestamp.Epoch = 0;
    function now() {
      return Date.now();
    }
    Timestamp.now = now;
    function fromMilliseconds(ms) {
      if (!Number.isFinite(ms) || !Number.isInteger(ms) || ms < 0) {
        return Results.failure(new Error(`Invalid Timestamp milliseconds: ${ms}. Expected a non-negative integer.`));
      }
      return Results.success(ms);
    }
    Timestamp.fromMilliseconds = fromMilliseconds;
    function fromDate(date) {
      return fromMilliseconds(date.getTime());
    }
    Timestamp.fromDate = fromDate;
    function toDate(timestamp) {
      return new Date(timestamp);
    }
    Timestamp.toDate = toDate;
    function compare(left, right) {
      if (left < right)
        return -1;
      if (left > right)
        return 1;
      return 0;
    }
    Timestamp.compare = compare;
  })(Timestamp = Stb.Timestamp ||= {});
  function configureHttpClient(configurationOptions) {
    if (configurationOptions.baseUrl || configurationOptions.baseUrl.trim() === "") {
      throw new Error("A baseUrl is required to send requests.");
    }
    async function defaultResponseHandler(response) {
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    }
    const mergeOptions = (appConfig) => (ctxConfig) => ({
      requestInterceptor: ctxConfig?.requestInterceptor ?? appConfig?.requestInterceptor,
      responseInterceptor: ctxConfig?.responseInterceptor ?? appConfig?.responseInterceptor,
      responseHandler: ctxConfig?.responseHandler ?? appConfig?.responseHandler,
      requestOptions: {
        ...appConfig?.init,
        ...ctxConfig?.init,
        headers: {
          ...appConfig?.init?.headers,
          ...ctxConfig?.init?.headers
        }
      }
    });
    const resolveConfig = (ctxConfig) => (reqOptions) => {
      return {
        requestInterceptor: reqOptions?.requestInterceptor ?? ctxConfig?.requestInterceptor,
        responseInterceptor: reqOptions?.responseInterceptor ?? ctxConfig?.responseInterceptor,
        responseHandler: reqOptions?.responseHandler ?? ctxConfig?.responseHandler ?? defaultResponseHandler,
        requestOptions: {
          ...ctxConfig?.init,
          ...reqOptions?.init,
          headers: {
            ...ctxConfig?.init?.headers,
            ...reqOptions?.init?.headers
          }
        }
      };
    };
    return function createClient(clientOptions) {
      const mergedOptions = mergeOptions(configurationOptions)(clientOptions);
      async function request(method, endpoint, body, reqOptions) {
        const config = resolveConfig(mergedOptions)(reqOptions);
        const baseUrl = configurationOptions.baseUrl?.replace(/\/$/, "") ?? "";
        const controller = clientOptions?.urlSuffix ? `/${clientOptions.urlSuffix.replace(/^\/|\/$/g, "")}` : "";
        const path = endpoint ? `/${endpoint.replace(/^\//, "")}` : "";
        const url = `${baseUrl}${controller}${path}`;
        const headers = new Headers(config.requestOptions?.headers);
        if (body && !headers.has("Content-Type")) {
          headers.set("Content-Type", "application/json");
        }
        let fetchOptions = {
          method,
          ...config.requestOptions,
          headers,
          body: body ? JSON.stringify(body) : undefined
        };
        if (config.requestInterceptor) {
          fetchOptions = await config.requestInterceptor(url, fetchOptions);
        }
        let response = await fetch(url, fetchOptions);
        if (config.responseInterceptor) {
          response = await config.responseInterceptor(response);
        }
        return await config.responseHandler(response);
      }
      return {
        get: (endpoint, options) => request("GET", endpoint, undefined, options),
        post: (endpoint, body, options) => request("POST", endpoint, body, options),
        put: (endpoint, body, options) => request("PUT", endpoint, body, options),
        delete: (endpoint, body, options) => request("DELETE", endpoint, body, options),
        patch: (endpoint, body, options) => request("PATCH", endpoint, body, options)
      };
    };
  }
  Stb.HttpClient = {
    configure: configureHttpClient
  };
  const TIMEOUT_LIMIT = 2147483647;
  function configureIdentityService(configurationOptions) {
    if (!configurationOptions.parser && !configurationOptions.hydrator) {
      throw new Error("At least one of 'parser' or 'hydrator' must be defined");
    }
    let user = null;
    let timeoutId = null;
    function parseClaims(jwtToken) {
      if (jwtToken === null)
        return null;
      try {
        if (configurationOptions.parser) {
          return configurationOptions.parser(jwtToken);
        }
        let tokenBody = jwtToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const pad = tokenBody.length % 4;
        if (pad)
          tokenBody += "=".repeat(4 - pad);
        const bytes = Uint8Array.from(atob(tokenBody), (m) => m.codePointAt(0));
        const jsonString = new TextDecoder().decode(bytes);
        const jsonObj = jsonString ? JSON.parse(jsonString) : jsonString;
        if (configurationOptions.hydrator) {
          return configurationOptions.hydrator(jsonObj);
        }
        throw new Error("Invalid state. Either tokenParser or userHydrator must be defined");
      } catch (error) {
        if (configurationOptions.onFailedParsing) {
          configurationOptions.onFailedParsing(error);
        }
        return null;
      }
    }
    return function createService(serviceOptions) {
      function internalSetToken(token, expiration) {
        if (token === user?.token) {
          return;
        }
        const claims = parseClaims(token);
        if (!token || !claims) {
          user = null;
          setExpiration(undefined);
          configurationOptions.storage.clear();
        } else {
          user = { token, claims };
          let finalExpiration = expiration;
          if (configurationOptions.useStandardJwtExp && !finalExpiration && typeof claims.exp === "number") {
            finalExpiration = new Date(claims.exp * 1000);
          }
          setExpiration(finalExpiration);
          configurationOptions.storage.put(token);
        }
        if (serviceOptions?.onUserChange) {
          serviceOptions.onUserChange(user);
        }
        if (configurationOptions.onUserChange) {
          configurationOptions.onUserChange(user);
        }
      }
      function setExpiration(expiration) {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        if (!expiration) {
          timeoutId = null;
          return;
        }
        const expirationMillis = expiration.getTime();
        const now = Date.now();
        if (expirationMillis < now) {
          internalSetToken(null);
          return;
        }
        let timeout = expirationMillis - now;
        if (timeout > TIMEOUT_LIMIT) {
          timeoutId = setTimeout(() => setExpiration(expiration), TIMEOUT_LIMIT);
          return;
        }
        if (user) {
          user.expiration = new Date(now + timeout);
        }
        timeoutId = setTimeout(() => internalSetToken(null), timeout);
      }
      return {
        get user() {
          return user;
        },
        setToken: internalSetToken,
        clearToken: () => internalSetToken(null)
      };
    };
  }
  Stb.IdentityService = {
    configure: configureIdentityService
  };
  function StorageKey(value) {
    return value;
  }
  Stb.StorageKey = StorageKey;
  function StorageService(options) {
    const _storage = options.storageProvider;
    const _prefix = options.keyPrefix ?? "";
    const _keys = options.keys ?? {};
    const _key = (key) => _prefix + key;
    function get(key) {
      try {
        const value = _storage.getItem(_key(key));
        return value !== null ? JSON.parse(value) : null;
      } catch {
        return null;
      }
    }
    function put(key, value) {
      _storage.setItem(_key(key), JSON.stringify(value));
    }
    function remove(key) {
      const fullKey = _key(key);
      if (_storage.getItem(fullKey) === null) {
        return false;
      }
      _storage.removeItem(fullKey);
      return true;
    }
    function tryPut(key, value) {
      const fullKey = _key(key);
      if (_storage.getItem(fullKey) !== null) {
        return false;
      }
      _storage.setItem(fullKey, JSON.stringify(value));
      return true;
    }
    function acquire(key) {
      const value = get(key);
      remove(key);
      return value;
    }
    function putUntil(key, value, removeAtMillis) {
      put(key, value);
      setTimeout(() => remove(key), removeAtMillis);
    }
    return {
      get,
      put,
      remove,
      tryPut,
      acquire,
      putUntil,
      keys: _keys
    };
  }
  Stb.StorageService = StorageService;
  Stb.ResourceEntry = {
    getKey: function(entry) {
      return Object.keys(entry)[0];
    }
  };
  function configureResourceManager(configurationOptions) {
    let currentNamespace = Stb.ResourceEntry.getKey(configurationOptions.default);
    return function useResourceManager(contextOptions) {
      return {
        get: (key) => {
          const currentValue = configurationOptions.others ? configurationOptions.others[currentNamespace][key] : undefined;
          if (currentValue !== undefined) {
            return currentValue;
          }
          const fallbackValue = configurationOptions.fallback ? configurationOptions.fallback[Stb.ResourceEntry.getKey(configurationOptions.fallback)][key] : undefined;
          if (fallbackValue !== undefined) {
            return fallbackValue;
          }
          return configurationOptions.default[Stb.ResourceEntry.getKey(configurationOptions.default)][key];
        },
        setNamespace: (namespace) => {
          if (currentNamespace === namespace) {
            return;
          }
          currentNamespace = namespace;
          contextOptions?.onNamespaceChange?.(namespace);
          configurationOptions.onNamespaceChange?.(namespace);
        },
        get currentNamespace() {
          return currentNamespace;
        }
      };
    };
  }
  Stb.ResourceManager = {
    configure: configureResourceManager
  };
  function defineSchema() {
    return function inferNamespaces(config) {
      return config;
    };
  }
  function defineResources(config) {
    return config;
  }
  Stb.Resources = {
    define: defineResources,
    defineSchema
  };
  let SettingsKey;
  ((SettingsKey) => {
    function of(value) {
      return value;
    }
    SettingsKey.of = of;
  })(SettingsKey = Stb.SettingsKey ||= {});
  Stb.SettingsManager = {
    create() {
      const _syncSources = {};
      const _asyncSources = {};
      const _cache = {};
      function value(key) {
        const cache = _cache[key];
        if (cache === undefined) {
          throw new Error(`No settings was registered for key '${key}'`);
        }
        if (cache.loaded)
          return cache.value;
        const source = _syncSources[key];
        if (source === undefined) {
          throw new Error(`No synchronous source was configured for settings with key '${key}'`);
        }
        const value = source.load();
        if (source.validator !== undefined) {
          source.validator(value);
        }
        cache.value = value;
        cache.loaded = true;
        return cache.value;
      }
      async function asyncValue(key) {
        const cache = _cache[key];
        if (cache === undefined) {
          throw new Error(`No settings was registered for key '${key}'`);
        }
        if (cache.loaded)
          return Promise.resolve(cache.value);
        const source = _asyncSources[key];
        if (source === undefined) {
          throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
        }
        if (cache.promise !== undefined)
          return cache.promise;
        cache.promise = source.load();
        const value = await cache.promise;
        if (source.validator !== undefined) {
          source.validator(value);
        }
        cache.value = value;
        cache.loaded = true;
        return cache.value;
      }
      function provider(key) {
        const _source = _syncSources[key];
        if (_source === undefined) {
          throw new Error(`No synchronous source was configured for settings with key '${key}'`);
        }
        function valueGetter(name) {
          const value = _source.load(name);
          if (_source.validator !== undefined) {
            _source.validator(value);
          }
          return value;
        }
        return {
          get value() {
            return valueGetter();
          },
          getValue(name) {
            return valueGetter(name);
          }
        };
      }
      function snapshot(key) {
        const _source = _syncSources[key];
        if (_source === undefined) {
          throw new Error(`No synchronous source was configured for settings with key '${key}'`);
        }
        let _loaded = false;
        let _value = undefined;
        return {
          get value() {
            if (_loaded)
              return _value;
            _value = _source.load();
            if (_source.validator !== undefined) {
              _source.validator(_value);
            }
            _loaded = true;
            return _value;
          }
        };
      }
      function register(key, source) {
        if (_syncSources[key] !== undefined || _asyncSources[key] !== undefined) {
          console.warn(`Settings for key '${key}' is being overwritten.`);
        }
        _syncSources[key] = source;
        _cache[key] = { value: undefined, loaded: false, promise: undefined };
        return {
          get value() {
            return value(key);
          },
          provider: () => provider(key),
          snapshot: () => snapshot(key)
        };
      }
      function asyncProvider(key) {
        const _source = _asyncSources[key];
        if (_source === undefined) {
          throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
        }
        async function valueGetter(name) {
          const value = await _source.load(name);
          if (_source.validator !== undefined) {
            _source.validator(value);
          }
          return value;
        }
        return {
          get value() {
            return valueGetter();
          },
          getValue(name) {
            return valueGetter(name);
          }
        };
      }
      function asyncSnapshot(key) {
        const _source = _asyncSources[key];
        if (_source === undefined) {
          throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
        }
        let _promise = undefined;
        let _loaded = false;
        let _value = undefined;
        async function valueGetter() {
          _value = await _source.load();
          if (_source.validator !== undefined) {
            _source.validator(_value);
          }
          _loaded = true;
          return _value;
        }
        return {
          get value() {
            if (_loaded)
              return Promise.resolve(_value);
            if (_promise !== undefined)
              return _promise;
            _promise = valueGetter();
            return _promise;
          }
        };
      }
      function asyncRegister(key, source) {
        _asyncSources[key] = source;
        _cache[key] = { value: undefined, loaded: false, promise: undefined };
        if (_asyncSources[key]) {
          console.warn(`Settings for key '${key}' is being overwritten.`);
        }
        return {
          get value() {
            return asyncValue(key);
          },
          provider: () => asyncProvider(key),
          snapshot: () => asyncSnapshot(key)
        };
      }
      async function forceLoad(key) {
        const cache = _cache[key];
        if (cache === undefined) {
          throw new Error(`No settings was registered for key '${key}'`);
        }
        const syncSource = _syncSources[key];
        if (syncSource !== undefined) {
          const value = syncSource.load();
          if (syncSource.validator !== undefined) {
            syncSource.validator(value);
          }
          cache.value = value;
          cache.loaded = true;
          return cache.value;
        }
        const asyncSource = _asyncSources[key];
        if (asyncSource !== undefined) {
          cache.promise = cache.promise ?? asyncSource.load();
          const value = await cache.promise;
          if (asyncSource.validator !== undefined) {
            asyncSource.validator(value);
          }
          cache.value = value;
          cache.loaded = true;
          return cache.value;
        }
        throw new Error(`No source was configured for settings with key '${key}'`);
      }
      return {
        register,
        asyncRegister,
        value,
        asyncValue,
        provider,
        asyncProvider,
        snapshot,
        asyncSnapshot,
        forceLoad
      };
    }
  };
  Stb.StaticFetchSource = {
    create(options) {
      const _options = options;
      let _fixedFilePath = null;
      async function load() {
        try {
          const response = await fetch(_fixedFilePath ?? _options.filePath, {
            cache: "no-store"
          });
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const settings = await response.json();
          if (!settings) {
            throw new Error("Initialization Error: Response returned with an empty body.");
          }
          if (!_fixedFilePath) {
            _fixedFilePath = new URL(_options.filePath, window.location.origin).href;
          }
          return settings;
        } catch (error) {
          console.error("Failed to load configuration at: ", _fixedFilePath ?? _options.filePath);
          throw error;
        }
      }
      return {
        load,
        validator: _options.validator
      };
    }
  };
  let LogLevel;
  ((LogLevel) => {
    LogLevel.Trace = "trace";
    LogLevel.Debug = "debug";
    LogLevel.Info = "info";
    LogLevel.Warning = "warning";
    LogLevel.Error = "error";
    LogLevel.Fatal = "fatal";
    function display(level) {
      switch (level) {
        case LogLevel.Trace:
          return "TRC";
        case LogLevel.Debug:
          return "DBG";
        case LogLevel.Info:
          return "INF";
        case LogLevel.Warning:
          return "WAR";
        case LogLevel.Error:
          return "ERR";
        case LogLevel.Fatal:
          return "FTL";
        default:
          const _exhaustiveCheck = level;
          return _exhaustiveCheck;
      }
    }
    LogLevel.display = display;
    function value(level) {
      switch (level) {
        case LogLevel.Trace:
          return 0;
        case LogLevel.Debug:
          return 1;
        case LogLevel.Info:
          return 2;
        case LogLevel.Warning:
          return 3;
        case LogLevel.Error:
          return 4;
        case LogLevel.Fatal:
          return 5;
        default:
          const _exhaustiveCheck = level;
          return _exhaustiveCheck;
      }
    }
    LogLevel.value = value;
    function compare(left, right) {
      return value(left) - value(right);
    }
    LogLevel.compare = compare;
  })(LogLevel = Stb.LogLevel ||= {});
  let MessageFormatter;
  ((MessageFormatter) => {
    function Default(state, error) {
      const parameters = state.arguments;
      let message;
      if (Array.isArray(parameters)) {
        message = Format.positional(state.message, parameters);
      } else if (parameters && typeof parameters === "object") {
        message = Format.named(state.message, parameters);
      } else {
        message = Format.positional(state.message, []);
      }
      return error ? `${message}
${error.stack ?? error.message}` : message;
    }
    MessageFormatter.Default = Default;
    function Generic(state, error) {
      if (error) {
        return JSON.stringify(error);
      }
      return typeof state === "object" ? JSON.stringify(state) : String(state);
    }
    MessageFormatter.Generic = Generic;
  })(MessageFormatter = Stb.MessageFormatter ||= {});

  class GroupLogger {
    category;
    loggers;
    constructor(category, loggers) {
      this.category = category;
      this.loggers = loggers;
    }
    beginScope(state) {
      const scopes = this.loggers.map((l) => l.beginScope(state));
      return () => scopes.forEach((endScope) => endScope());
    }
    log(logLevel, state, error, formatter) {
      for (const logger of this.loggers) {
        if (logger.isEnabled(logLevel)) {
          logger.log(logLevel, state, error, formatter);
        }
      }
    }
    isEnabled(logLevel) {
      return this.loggers.some((l) => l.isEnabled(logLevel));
    }
  }
  Stb.GroupLogger = GroupLogger;

  class ExtendedLogger {
    core;
    constructor(core) {
      this.core = core;
    }
    get category() {
      return this.core.category;
    }
    beginScope(state) {
      return this.core.beginScope(state);
    }
    isEnabled(logLevel) {
      return this.core.isEnabled(logLevel);
    }
    log(level, stateOrMessage, ...args) {
      if (typeof stateOrMessage === "string") {
        this.logMessage(level, { message: stateOrMessage, arguments: this.parseArgs(args) }, null);
      } else {
        const error = args[0] instanceof Error ? args[0] : null;
        const formatter = args[1] ? args[1] : MessageFormatter.Generic;
        this.core.log(level, stateOrMessage, error, formatter);
      }
    }
    logMessage(level, message, error) {
      if (this.core.isEnabled(level)) {
        const endScope = this.core.beginScope(message);
        this.core.log(level, message, error, MessageFormatter.Default);
        endScope();
      }
    }
    parseArgs(args) {
      if (args.length === 0)
        return;
      if (args.length === 1 && typeof args[0] === "object" && args[0] !== null && !Array.isArray(args[0])) {
        return args[0];
      }
      return args;
    }
    logTrace(message, ...args) {
      this.logMessage("trace", { message, arguments: this.parseArgs(args) }, null);
    }
    logDebug(message, ...args) {
      this.logMessage("debug", { message, arguments: this.parseArgs(args) }, null);
    }
    logInfo(message, ...args) {
      this.logMessage("info", { message, arguments: this.parseArgs(args) }, null);
    }
    logWarning(message, ...args) {
      this.logMessage("warning", { message, arguments: this.parseArgs(args) }, null);
    }
    logError(...args) {
      if (args[0] instanceof Error) {
        const [error, message, ...rest] = args;
        this.logMessage("error", { message, arguments: this.parseArgs(rest) }, error);
      } else {
        const [message, ...rest] = args;
        this.logMessage("error", { message, arguments: this.parseArgs(rest) }, null);
      }
    }
    logFatal(...args) {
      if (args[0] instanceof Error) {
        const [error, message, ...rest] = args;
        this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, error);
      } else {
        const [message, ...rest] = args;
        this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, null);
      }
    }
  }
  Stb.ExtendedLogger = ExtendedLogger;

  class NoOpLogger {
    category;
    constructor(category) {
      this.category = category;
    }
    beginScope(_state) {
      return () => {};
    }
    isEnabled(_logLevel) {
      return false;
    }
    log(_level, _stateOrMessage, ..._args) {}
    logTrace(_message, ..._args) {}
    logDebug(_message, ..._args) {}
    logInfo(_message, ..._args) {}
    logWarning(_message, ..._args) {}
    logError(..._args) {}
    logFatal(..._args) {}
  }
  Stb.NoOpLogger = NoOpLogger;
  let LoggerFactory;
  ((LoggerFactory) => {
    LoggerFactory.Default = (categoryName, providers) => {
      const loggers = providers.map((provider) => provider(categoryName));
      const groupLogger = new GroupLogger(categoryName, loggers);
      return new ExtendedLogger(groupLogger);
    };
  })(LoggerFactory = Stb.LoggerFactory ||= {});

  class ConsoleLogger {
    category;
    minLevel;
    constructor(category, minLevel = LogLevel.Trace) {
      this.category = category;
      this.minLevel = minLevel;
    }
    beginScope(_state) {
      return () => {};
    }
    isEnabled(logLevel) {
      return LogLevel.compare(logLevel, this.minLevel) >= 0;
    }
    getTimestamp() {
      const now = new Date;
      const hh = now.getHours().toString().padStart(2, "0");
      const mm = now.getMinutes().toString().padStart(2, "0");
      const ss = now.getSeconds().toString().padStart(2, "0");
      const ms = now.getMilliseconds().toString().padStart(3, "0");
      return `${hh}:${mm}:${ss}.${ms}`;
    }
    log(logLevel, state, error, formatter) {
      if (!this.isEnabled(logLevel)) {
        return;
      }
      const message = formatter(state, error);
      const prefix = `[${this.getTimestamp()}][${LogLevel.display(logLevel)}][${this.category}]`;
      switch (logLevel) {
        case LogLevel.Trace:
        case LogLevel.Debug:
          console.debug(`${prefix} ${message}`);
          break;
        case LogLevel.Info:
          console.info(`${prefix} ${message}`);
          break;
        case LogLevel.Warning:
          console.warn(`${prefix} ${message}`);
          break;
        case LogLevel.Error:
        case LogLevel.Fatal:
          console.error(`${prefix} ${message}`);
          break;
      }
    }
  }
  Stb.ConsoleLogger = ConsoleLogger;
  let LogTo;
  ((LogTo) => {
    function Console(minLevel = LogLevel.Trace) {
      return (categoryName) => new ConsoleLogger(categoryName, minLevel);
    }
    LogTo.Console = Console;
  })(LogTo = Stb.LogTo ||= {});
  let Log;
  ((Log) => {
    Log.logger = new NoOpLogger("Global");
    function message(level, message, ...args) {
      Log.logger.log(level, message, ...args);
    }
    Log.message = message;
    function trace(message, ...args) {
      Log.logger.logTrace(message, ...args);
    }
    Log.trace = trace;
    function debug(message, ...args) {
      Log.logger.logDebug(message, ...args);
    }
    Log.debug = debug;
    function info(message, ...args) {
      Log.logger.logInfo(message, ...args);
    }
    Log.info = info;
    function warning(message, ...args) {
      Log.logger.logWarning(message, ...args);
    }
    Log.warning = warning;
    function error(...args) {
      Log.logger.logError(...args);
    }
    Log.error = error;
    function fatal(...args) {
      Log.logger.logFatal(...args);
    }
    Log.fatal = fatal;
  })(Log = Stb.Log ||= {});
  function ServiceType(optionsOrName) {
    const options = typeof optionsOrName === "string" ? { name: optionsOrName } : optionsOrName;
    const type = Symbol(options?.name);
    ServiceTypeMetadata.register({ typeId: type, ...options });
    return type;
  }
  Stb.ServiceType = ServiceType;
  ((ServiceType) => {
    ServiceType.Metadata = ServiceTypeMetadata;
  })(ServiceType = Stb.ServiceType ||= {});
  let ServiceDescriptor;
  ((ServiceDescriptor) => {
    function create(type, lifetime, factory) {
      return {
        type,
        key: null,
        lifetime,
        factory,
        instance: null
      };
    }
    ServiceDescriptor.create = create;
    function singleton(type, instanceOrFactory) {
      const [factory, instance] = typeof instanceOrFactory === "function" ? [instanceOrFactory, null] : [() => instanceOrFactory, instanceOrFactory];
      return {
        type,
        key: null,
        lifetime: "singleton",
        factory,
        instance
      };
    }
    ServiceDescriptor.singleton = singleton;
    function scoped(type, factory) {
      return {
        type,
        key: null,
        lifetime: "scoped",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.scoped = scoped;
    function transient(type, factory) {
      return {
        type,
        key: null,
        lifetime: "transient",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.transient = transient;
    function createKeyed(type, key, lifetime, factory) {
      return {
        type,
        key,
        lifetime,
        factory,
        instance: null
      };
    }
    ServiceDescriptor.createKeyed = createKeyed;
    function keyedSingleton(type, key, instanceOrFactory) {
      const [factory, instance] = typeof instanceOrFactory === "function" ? [instanceOrFactory, null] : [() => instanceOrFactory, instanceOrFactory];
      return {
        type,
        key,
        lifetime: "singleton",
        factory,
        instance
      };
    }
    ServiceDescriptor.keyedSingleton = keyedSingleton;
    function keyedScoped(type, key, factory) {
      return {
        type,
        key,
        lifetime: "scoped",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.keyedScoped = keyedScoped;
    function keyedTransient(type, key, factory) {
      return {
        type,
        key,
        lifetime: "transient",
        factory,
        instance: null
      };
    }
    ServiceDescriptor.keyedTransient = keyedTransient;
  })(ServiceDescriptor = Stb.ServiceDescriptor ||= {});
  let ServiceScope;
  ((ServiceScope) => {
    ServiceScope.Type = ServiceType({
      name: "ServiceScope",
      description: "Current lifetime scope for scoped dependencies",
      module: "DependencyInjection"
    });
  })(ServiceScope = Stb.ServiceScope ||= {});
  let ServiceScopeFactory;
  ((ServiceScopeFactory) => {
    ServiceScopeFactory.Type = ServiceType({
      name: "ServiceScopeFactory",
      description: "Factory used to create new ServiceScopes",
      module: "DependencyInjection"
    });
  })(ServiceScopeFactory = Stb.ServiceScopeFactory ||= {});
  function formatService(type, key) {
    const meta = ServiceType.Metadata.get(type);
    const name = meta?.name ?? type.description ?? "UnknownService";
    const mod = meta?.module ? ` in [${meta.module}]` : "";
    const keyStr = key ? ` (keyed: '${key}')` : "";
    return `'${name}'${keyStr}${mod}`;
  }
  function createProvider(descriptors) {
    function createScope(isRoot) {
      const _descriptors = descriptors;
      const _resolutionStack = new Set;
      const _scopedCache = new Map;
      const _scopedInstances = [];
      let scopeInstance;
      const _serviceScopeFactoryInstance = {
        createScope: () => createScope(false)
      };
      function findDescriptor(typeId, key) {
        if (key !== undefined && key !== null) {
          for (let i = _descriptors.length - 1;i >= 0; i--) {
            const d = _descriptors[i];
            if (d.type === typeId && d.key === key) {
              return d;
            }
          }
          return null;
        }
        let fallbackKeyed = null;
        for (let i = _descriptors.length - 1;i >= 0; i--) {
          const d = _descriptors[i];
          if (d.type === typeId) {
            if (d.key === null) {
              return d;
            }
            if (fallbackKeyed === null) {
              fallbackKeyed = d;
            }
          }
        }
        return fallbackKeyed;
      }
      function findAllDescriptors(typeId, key) {
        const matches = [];
        for (let i = 0;i < _descriptors.length; i++) {
          const d = _descriptors[i];
          if (key !== undefined && key !== null) {
            if (d.type === typeId && d.key === key) {
              matches.push(d);
            }
          } else {
            if (d.type === typeId) {
              matches.push(d);
            }
          }
        }
        return matches;
      }
      function instantiateDescriptor(descriptor, currentProvider) {
        const resolutionKey = descriptor.key !== null ? `${String(descriptor.type)}#${descriptor.key}` : String(descriptor.type);
        if (_resolutionStack.has(resolutionKey)) {
          const chain = Array.from(_resolutionStack).join(" -> ");
          throw new Error(`Circular dependency detected: ${chain} -> ${resolutionKey}`);
        }
        function instantiate(trackInScoped) {
          _resolutionStack.add(resolutionKey);
          let created;
          if (descriptor.key === null) {
            created = descriptor.factory(currentProvider);
          } else {
            created = descriptor.factory(currentProvider, descriptor.key);
          }
          _resolutionStack.delete(resolutionKey);
          if (trackInScoped) {
            _scopedInstances.push(created);
          }
          return created;
        }
        if (descriptor.lifetime === "singleton") {
          if (descriptor.instance !== null)
            return descriptor.instance;
          descriptor.instance = instantiate(false);
          return descriptor.instance;
        }
        if (descriptor.lifetime === "scoped") {
          if (isRoot) {
            throw new Error(`Cannot resolve scoped service ${formatService(descriptor.type, descriptor.key)} from the root ServiceProvider.`);
          }
          if (_scopedCache.has(descriptor)) {
            return _scopedCache.get(descriptor);
          }
          const created = instantiate(true);
          _scopedCache.set(descriptor, created);
          return created;
        }
        return instantiate(false);
      }
      function getService(typeId, currentProvider, key) {
        if (typeId === ServiceScopeFactory.Type) {
          return _serviceScopeFactoryInstance;
        }
        if (typeId === ServiceScope.Type) {
          return isRoot ? null : scopeInstance;
        }
        if (typeId === ServiceProvider.Type) {
          return currentProvider;
        }
        const descriptor = findDescriptor(typeId, key);
        if (!descriptor)
          return null;
        return instantiateDescriptor(descriptor, currentProvider);
      }
      function getAllServices(typeId, currentProvider, key) {
        const matchedDescriptors = findAllDescriptors(typeId, key);
        return matchedDescriptors.map((d) => instantiateDescriptor(d, currentProvider));
      }
      function createProviderView(fixedKey) {
        const view = {
          find: (...types) => {
            if (types.length === 1) {
              return getService(types[0], view, fixedKey);
            }
            return types.map((t) => getService(t, view, fixedKey));
          },
          findKeyed: (type, key) => {
            return getService(type, view, key);
          },
          get: (...types) => {
            const resolveSingle = (t, key) => {
              const service = getService(t, view, key);
              if (!service) {
                throw new Error(`Service ${formatService(t, key)} not registered.`);
              }
              return service;
            };
            if (types.length === 1) {
              return resolveSingle(types[0], fixedKey);
            }
            return types.map((t) => resolveSingle(t, fixedKey));
          },
          getKeyed: (type, key) => {
            const service = getService(type, view, key);
            if (!service) {
              throw new Error(`Service ${formatService(type, key)} not registered.`);
            }
            return service;
          },
          getAll: (type) => {
            return getAllServices(type, view, fixedKey);
          },
          withKey: (key) => {
            return createProviderView(key);
          }
        };
        return view;
      }
      const provider = createProviderView(null);
      const dispose = () => {
        for (let i = _scopedInstances.length - 1;i >= 0; i--) {
          Disposable.tryDispose(_scopedInstances[i]);
        }
      };
      const disposeAsync = async () => {
        for (let i = _scopedInstances.length - 1;i >= 0; i--) {
          await AsyncDisposable.tryDisposeAsync(_scopedInstances[i]);
        }
      };
      scopeInstance = {
        provider,
        [Disposable.dispose]: dispose,
        [AsyncDisposable.disposeAsync]: disposeAsync
      };
      return scopeInstance;
    }
    return createScope(true).provider;
  }
  let ServiceProvider;
  ((ServiceProvider) => {
    ServiceProvider.create = createProvider;
    ServiceProvider.Type = ServiceType({
      name: "ServiceProvider",
      description: "The active dependency injection container",
      module: "DependencyInjection"
    });
  })(ServiceProvider = Stb.ServiceProvider ||= {});
  function createCollection() {
    const _descriptors = [];
    function addInternal(descriptorOrType, lifetime, factory) {
      if (typeof descriptorOrType === "symbol") {
        _descriptors.push(ServiceDescriptor.create(descriptorOrType, lifetime, factory));
      } else {
        _descriptors.push(descriptorOrType);
      }
      return builder;
    }
    const builder = {
      descriptors: _descriptors,
      add: addInternal,
      addSingleton(type, instanceOrFactory) {
        _descriptors.push(ServiceDescriptor.singleton(type, instanceOrFactory));
        return this;
      },
      addScoped(type, factory) {
        _descriptors.push(ServiceDescriptor.scoped(type, factory));
        return this;
      },
      addTransient(type, factory) {
        _descriptors.push(ServiceDescriptor.transient(type, factory));
        return this;
      },
      addKeyed(type, key, lifetime, factory) {
        _descriptors.push(ServiceDescriptor.createKeyed(type, key, lifetime, factory));
        return this;
      },
      addKeyedSingleton(type, key, instanceOrFactory) {
        _descriptors.push(ServiceDescriptor.keyedSingleton(type, key, instanceOrFactory));
        return this;
      },
      addKeyedScoped(type, key, factory) {
        _descriptors.push(ServiceDescriptor.keyedScoped(type, key, factory));
        return this;
      },
      addKeyedTransient(type, key, factory) {
        _descriptors.push(ServiceDescriptor.keyedTransient(type, key, factory));
        return this;
      },
      build: () => ServiceProvider.create(_descriptors)
    };
    return builder;
  }
  let ServiceCollection;
  ((ServiceCollection) => {
    ServiceCollection.create = createCollection;
  })(ServiceCollection = Stb.ServiceCollection ||= {});
  const createContext = (state) => {
    const _formatters = new Set;
    const _errorInterceptors = new Set;
    const _resultInterceptors = new Set;
    function addFormatter(formatter) {
      _formatters.add(formatter);
      return () => _formatters.delete(formatter);
    }
    function addErrorInterceptor(interceptor) {
      _errorInterceptors.add(interceptor);
      return () => _errorInterceptors.delete(interceptor);
    }
    function addResultInterceptor(interceptor) {
      _resultInterceptors.add(interceptor);
      return () => _resultInterceptors.delete(interceptor);
    }
    function messageFor(error) {
      for (const formatter of _formatters) {
        const msg = formatter(error);
        if (msg !== undefined && msg !== null) {
          return msg;
        }
      }
      return error.message;
    }
    function errorFor(error) {
      for (const interceptor of _errorInterceptors) {
        const intercepted = interceptor(error);
        if (intercepted !== undefined && intercepted !== null) {
          return intercepted;
        }
      }
      return error;
    }
    function resultFor(result) {
      for (const interceptor of _resultInterceptors) {
        const intercepted = interceptor(result);
        if (intercepted !== undefined && intercepted !== null) {
          return intercepted;
        }
      }
      return result;
    }
    function createResult(errors) {
      return resultFor({
        errors,
        get isValid() {
          return errors.length === 0;
        }
      });
    }
    function createFailure(error, ...errors) {
      const allErrors = [];
      if (Array.isArray(error)) {
        if (error.length === 0) {
          throw new Error("Cannot create a failed validation result without errors");
        }
        allErrors.push(...error);
      } else {
        allErrors.push(error);
      }
      allErrors.push(...errors);
      return createResult(allErrors.map(createError));
    }
    function createSuccess() {
      return createResult([]);
    }
    function createError(def) {
      const base = {
        message: "",
        severity: "error"
      };
      if (typeof def === "string") {
        base.message = def;
      } else {
        base.message = def.message;
        base.property = def.property;
        base.attempted = def.attempted;
        base.state = def.state;
        base.code = def.code;
        base.severity = def.severity ?? base.severity;
      }
      base.message = messageFor(base);
      return errorFor(base);
    }
    return {
      state,
      addFormatter,
      addErrorInterceptor,
      addResultInterceptor,
      messageFor,
      errorFor,
      resultFor,
      failure: createFailure,
      success: createSuccess,
      error: createError
    };
  };
  Stb.Validation = {
    ...createContext(undefined),
    createContext
  };
  function withCode(validator, code) {
    return Object.defineProperty(validator, "CODE", {
      value: code,
      writable: false,
      enumerable: true
    });
  }
  let Validate;
  ((Validate) => {
    Validate.email = withCode(validation_email, EMAIL_VALIDATION_ERROR_CODE);
    Validate.inRange = withCode(validation_inRange, IN_RANGE_VALIDATION_ERROR_CODE);
    Validate.ipAddress = withCode(validation_ipAddress, IP_ADDRESS_VALIDATION_ERROR_CODE);
    Validate.length = withCode(validation_length, LENGTH_VALIDATION_ERROR_CODE);
    Validate.noneOf = withCode(validation_noneOf, NONE_OF_VALIDATION_ERROR_CODE);
    Validate.notEmpty = withCode(validation_notEmpty, NOT_EMTPY_VALIDATION_ERROR_CODE);
    Validate.oneOf = withCode(validation_oneOf, ONE_OF_VALIDATION_ERROR_CODE);
    Validate.required = withCode(validation_required, REQUIRED_VALIDATION_ERROR_CODE);
    Validate.all = validation_all;
    Validate.filter = validation_filter;
    Validate.first = validation_first;
    Validate.forEach = validation_forEach;
    Validate.field = validation_field;
    Validate.select = validation_select;
  })(Validate = Stb.Validate ||= {});
})(Stb ||= {});
export const TypeMetadata = Stb.TypeMetadata;
export const Type = Stb.Type;
export const TypeRegistry = Stb.TypeRegistry;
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
export const Time = Stb.Time;
export const Toggle = Stb.Toggle;
export const assert = Stb.assert;
export const assertFalse = Stb.assertFalse;
export const Observer = Stb.Observer;
export const Formatter = Stb.Formatter;
export const DefaultStringBuffer = Stb.DefaultStringBuffer;
export const ArrayStringBuffer = Stb.ArrayStringBuffer;
export const Uint8StringBuffer = Stb.Uint8StringBuffer;
export const Uint16StringBuffer = Stb.Uint16StringBuffer;
export const StringBuffer = Stb.StringBuffer;
export const StringBuilder = Stb.StringBuilder;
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
export const HttpClient = Stb.HttpClient;
export const IdentityService = Stb.IdentityService;
export const StorageKey = Stb.StorageKey;
export const StorageService = Stb.StorageService;
export const ResourceEntry = Stb.ResourceEntry;
export const ResourceManager = Stb.ResourceManager;
export const Resources = Stb.Resources;
export const SettingsManager = Stb.SettingsManager;
export const StaticFetchSource = Stb.StaticFetchSource;
export const GroupLogger = Stb.GroupLogger;
export const ExtendedLogger = Stb.ExtendedLogger;
export const NoOpLogger = Stb.NoOpLogger;
export const ConsoleLogger = Stb.ConsoleLogger;
export const ServiceType = Stb.ServiceType;
export const Validation = Stb.Validation;
export const Disposable = Stb.Disposable;
export const AsyncDisposable = Stb.AsyncDisposable;
export const Enum = Stb.Enum;
export const Check = Stb.Check;
export const Assert = Stb.Assert;
export const Serializer = Stb.Serializer;
export const Serialize = Stb.Serialize;
export const Formattable = Stb.Formattable;
export const Format = Stb.Format;
export const Maybe = Stb.Maybe;
export const Attempt = Stb.Attempt;
export const Results = Stb.Results;
export const Nest = Stb.Nest;
export const Schema = Stb.Schema;
export const Template = Stb.Template;
export const Guid = Stb.Guid;
export const Timestamp = Stb.Timestamp;
export const SettingsKey = Stb.SettingsKey;
export const LogLevel = Stb.LogLevel;
export const MessageFormatter = Stb.MessageFormatter;
export const LoggerFactory = Stb.LoggerFactory;
export const LogTo = Stb.LogTo;
export const Log = Stb.Log;
export const ServiceDescriptor = Stb.ServiceDescriptor;
export const ServiceScope = Stb.ServiceScope;
export const ServiceScopeFactory = Stb.ServiceScopeFactory;
export const ServiceProvider = Stb.ServiceProvider;
export const ServiceCollection = Stb.ServiceCollection;
export const Validate = Stb.Validate;
export default Stb;
