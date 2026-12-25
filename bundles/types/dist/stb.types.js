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
})(Stb ||= {});
export const TypeMetadata = Stb.TypeMetadata;
export const Type = Stb.Type;
export const TypeRegistry = Stb.TypeRegistry;
export default Stb;
