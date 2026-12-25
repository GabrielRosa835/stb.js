export namespace Stb {

    /**
     * Public metadata node for a registered runtime {@link Type} token in the type hierarchy DAG.
     */
    export type TypeMetadata<T = unknown> = {
        /** The runtime {@link Type} token represented by this node. */
        readonly type: Type<T>;
        /** Simple human-readable name supplied at registration. */
        readonly name: string;
        /** Arbitrary consumer-defined metadata attached to this type. */
        readonly tag: unknown;
        /** Direct supertypes (parents) of this type. */
        readonly supertypes: ReadonlySet<TypeMetadata<any>>;
        /** Direct subtypes (children) of this type. */
        readonly subtypes: ReadonlySet<TypeMetadata<any>>;
    };

    /**
     * Registration options when adding a {@link Type} token into {@link TypeMetadata}.
     */
    export type TypeMetadataRegistrationOptions<TBase = any> = {
        /** Simple human-readable name for the type. */
        readonly name?: string;
        /** Arbitrary consumer-defined metadata attached to the type. */
        readonly tag?: unknown;
        /** Explicit direct supertypes for this type. */
        readonly extends?: readonly Type<TBase>[];
        /**
         * Implicit root supertype linked when `extends` is omitted or empty.
         * Automatically pruned if a more specific supertype that reaches it is later added via {@link TypeMetadata.extend}.
         */
        readonly defaultSupertype?: Type<any>;
    };

    type TypeMetadataMutable<T = unknown> = {
        readonly type: Type<T>;
        readonly name: string;
        tag: unknown;
        readonly supertypes: Set<TypeMetadata<any>>;
        readonly subtypes: Set<TypeMetadata<any>>;
    };

    const TypeMetadata_nodes = new Map<Type<any>, TypeMetadataMutable<any>>();
    const TypeMetadata_implicitSupertype = new WeakMap<TypeMetadata<any>, TypeMetadataMutable<any>>();

    function TypeMetadata_getOrAdd<T = unknown>(type: Type<T>, name?: string): TypeMetadataMutable<T>
    {
        let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
        if (node === undefined)
        {
            node = {
                type,
                name: name ?? type.description ?? "[no-name]",
                tag: undefined,
                supertypes: new Set<TypeMetadata<any>>(),
                subtypes: new Set<TypeMetadata<any>>(),
            };
            TypeMetadata_nodes.set(type, node);
        }
        return node;
    }

    function TypeMetadata_isAssignableTo(sub: Type<any>, target: Type<any>): boolean
    {
        if (sub === target)
        {
            return true;
        }

        const start = TypeMetadata_nodes.get(sub);
        if (start === undefined)
        {
            return false;
        }

        const visited = new Set<Type<any>>([sub]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const parent of current.supertypes)
            {
                if (parent.type === target)
                {
                    return true;
                }
                if (!visited.has(parent.type))
                {
                    visited.add(parent.type);
                    queue.push(parent);
                }
            }
        }

        return false;
    }

    function TypeMetadata_isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean
    {
        return TypeMetadata_isAssignableTo(candidate, base);
    }

    function TypeMetadata_extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void
    {
        if (supertypes.length === 0)
        {
            return;
        }

        const subNode = TypeMetadata_getOrAdd(sub);

        for (let i = 0; i < supertypes.length; i++)
        {
            const parent = supertypes[i]!;
            if (parent === sub || TypeMetadata_isAssignableTo(parent, sub))
            {
                const parentName = TypeMetadata_nodes.get(parent)?.name ?? String(parent);
                throw new Error(`Circular type hierarchy detected: cannot extend '${subNode.name}' with '${parentName}'.`);
            }

            const parentNode = TypeMetadata_getOrAdd(parent);
            const implicit = TypeMetadata_implicitSupertype.get(subNode);
            if (implicit !== undefined && parentNode !== implicit && TypeMetadata_isAssignableTo(parent, implicit.type))
            {
                subNode.supertypes.delete(implicit);
                implicit.subtypes.delete(subNode);
                TypeMetadata_implicitSupertype.delete(subNode);
            }

            subNode.supertypes.add(parentNode);
            parentNode.subtypes.add(subNode);
        }
    }

    function TypeMetadata_register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>
    {
        let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
        if (node === undefined)
        {
            node = {
                type,
                name: options?.name ?? "[no-name]",
                tag: options?.tag,
                supertypes: new Set<TypeMetadata<any>>(),
                subtypes: new Set<TypeMetadata<any>>(),
            };
            TypeMetadata_nodes.set(type, node);
        }
        else if (options !== undefined && "tag" in options)
        {
            node.tag = options.tag;
        }

        if (options?.extends !== undefined && options.extends.length > 0)
        {
            TypeMetadata_extend(type, ...options.extends);
        }
        else if (
            options?.defaultSupertype !== undefined &&
            options.defaultSupertype !== type &&
            node.supertypes.size === 0
        )
        {
            const defaultParent = TypeMetadata_getOrAdd(options.defaultSupertype);
            node.supertypes.add(defaultParent);
            defaultParent.subtypes.add(node);
            TypeMetadata_implicitSupertype.set(node, defaultParent);
        }

        return node;
    }

    function TypeMetadata_get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined
    {
        return TypeMetadata_nodes.get(type) as TypeMetadata<T> | undefined;
    }

    function TypeMetadata_all(): readonly TypeMetadata<any>[]
    {
        return Array.from(TypeMetadata_nodes.values());
    }

    function TypeMetadata_setTag(type: Type<any>, tag: unknown): void
    {
        const node = TypeMetadata_getOrAdd(type);
        node.tag = tag;
    }

    function TypeMetadata_supertypes(type: Type<any>): readonly Type<any>[]
    {
        const node = TypeMetadata_nodes.get(type);
        if (node === undefined)
        {
            return [];
        }
        const result: Type<any>[] = [];
        for (const parent of node.supertypes)
        {
            result.push(parent.type);
        }
        return result;
    }

    function TypeMetadata_subtypes(type: Type<any>): readonly Type<any>[]
    {
        const node = TypeMetadata_nodes.get(type);
        if (node === undefined)
        {
            return [];
        }
        const result: Type<any>[] = [];
        for (const child of node.subtypes)
        {
            result.push(child.type);
        }
        return result;
    }

    function TypeMetadata_ancestors(type: Type<any>): readonly Type<any>[]
    {
        const start = TypeMetadata_nodes.get(type);
        if (start === undefined)
        {
            return [type];
        }

        const result: Type<any>[] = [type];
        const visited = new Set<Type<any>>([type]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const parent of current.supertypes)
            {
                if (!visited.has(parent.type))
                {
                    visited.add(parent.type);
                    result.push(parent.type);
                    queue.push(parent);
                }
            }
        }

        return result;
    }

    function TypeMetadata_descendants(type: Type<any>): readonly Type<any>[]
    {
        const start = TypeMetadata_nodes.get(type);
        if (start === undefined)
        {
            return [type];
        }

        const result: Type<any>[] = [type];
        const visited = new Set<Type<any>>([type]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const child of current.subtypes)
            {
                if (!visited.has(child.type))
                {
                    visited.add(child.type);
                    result.push(child.type);
                    queue.push(child);
                }
            }
        }

        return result;
    }

    type TypeMetadataNamespace = {
        /** Registers a {@link Type} token in the global type hierarchy DAG and returns its {@link TypeMetadata}. */
        register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>;

        /** Retrieves the {@link TypeMetadata} node registered for `type`, or `undefined`. */
        get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined;

        /** Returns a snapshot array of all registered {@link TypeMetadata} nodes. */
        all(): readonly TypeMetadata<any>[];

        /**
         * Extends `sub` with one or more supertypes in the append-only hierarchy DAG.
         * Throws an `Error` if adding any edge would create a cycle.
         */
        extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void;

        /** Sets or replaces the consumer-defined `tag` on `type`'s metadata. */
        setTag(type: Type<any>, tag: unknown): void;

        /** Returns the direct supertypes of `type`. */
        supertypes(type: Type<any>): readonly Type<any>[];

        /** Returns the direct subtypes of `type`. */
        subtypes(type: Type<any>): readonly Type<any>[];

        /** Returns `type` followed by all transitive supertypes in breadth-first specificity order. */
        ancestors(type: Type<any>): readonly Type<any>[];

        /** Returns `type` followed by all transitive subtypes in breadth-first order. */
        descendants(type: Type<any>): readonly Type<any>[];

        /** Returns `true` if `sub` equals `target` or transitively extends `target`. */
        isAssignableTo(sub: Type<any>, target: Type<any>): boolean;

        /** Returns `true` if `candidate` equals `base` or transitively extends `base`. */
        isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean;
    };

    /**
     * Append-only runtime type hierarchy DAG and metadata registry.
     */
    export const TypeMetadata: TypeMetadataNamespace = {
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
        isAssignableFrom: TypeMetadata_isAssignableFrom,
    };

    /**
     * Invariant runtime type token branded with its associated TypeScript type `T`.
     *
     * Invariance prevents `Type<Sub>` from silently aliasing `Type<Base>` in registries
     * or assignment calls. Use `Type<any>` when accepting or returning an arbitrary token.
     */
    export type Type<T = unknown> = symbol & {
        readonly __type: (value: T) => T;
    };

    /**
     * Union of all JavaScript primitive value types.
     */
    export type TypePrimitive =
        | number
        | string
        | boolean
        | bigint
        | symbol
        | undefined
        | null;

    /**
     * A constructor or object exposing a runtime `.prototype` object.
     */
    export type PrototypeSource<T = any> =
        | (abstract new (...args: any[]) => T)
        | { readonly prototype: T; };

    /**
     * An object or function carrying a runtime `[Type.get]()` protocol method.
     */
    export type Typed<T = unknown> = T & {
        readonly [Type.get]: () => Type<T>;
    };

    /**
     * Optional configuration when creating a new runtime {@link Type} token.
     */
    export type TypeOptions<TBase = any> = {
        /** Simple human-readable name for the type. */
        readonly name?: string;
        /** Explicit nominal supertypes for this token in {@link TypeMetadata}. */
        readonly extends?: readonly Type<TBase>[];
        /** Arbitrary consumer-defined metadata attached to this type's {@link TypeMetadata}. */
        readonly tag?: unknown;
    };

    const Type_get = Symbol.for("stb.Type.get");
    const Type_prototypes = new WeakMap<object, Type<any>>();

    function Type_constructor<T = unknown>(options?: TypeOptions<any>): Type<T>
    {
        const token = Symbol(`Type.${options?.name ?? "[no-name]"}`) as Type<T>;
        TypeMetadata.register(token, {
            name: options?.name,
            tag: options?.tag,
            extends: options?.extends,
            defaultSupertype: Type_unknown,
        });
        return token;
    }

    function Type_isPrimitive(value: unknown): value is TypePrimitive
    {
        switch (typeof value)
        {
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

    function Type_getPrimitive(value: number): Type<number>;
    function Type_getPrimitive(value: bigint): Type<bigint>;
    function Type_getPrimitive(value: string): Type<string>;
    function Type_getPrimitive(value: boolean): Type<boolean>;
    function Type_getPrimitive(value: symbol): Type<symbol>;
    function Type_getPrimitive(value: undefined): Type<undefined>;
    function Type_getPrimitive(value: null): Type<null>;
    function Type_getPrimitive(value: TypePrimitive): Type<any>;
    function Type_getPrimitive(value: TypePrimitive): Type<any>
    {
        switch (typeof value)
        {
            case "number": return Type_number;
            case "bigint": return Type_bigint;
            case "string": return Type_string;
            case "boolean": return Type_boolean;
            case "symbol": return Type_symbol;
            case "undefined": return Type_undefined;
        }
        if (value === null)
        {
            return Type_null;
        }
        throw new TypeError("Value is not a primitive.");
    }

    function Type_isTyped<T = unknown>(value: T): value is Typed<T>
    {
        if (value === null || (typeof value !== "object" && typeof value !== "function"))
        {
            return false;
        }
        return typeof (value as Record<symbol, unknown>)[Type_get] === "function";
    }

    function Type_hasPrototype(value: unknown): value is PrototypeSource
    {
        if (value === null || (typeof value !== "object" && typeof value !== "function"))
        {
            return false;
        }
        const prototype = (value as { readonly prototype?: unknown; }).prototype;
        return prototype !== null && (typeof prototype === "object" || typeof prototype === "function");
    }

    function Type_getType(target: object): Type<any> | undefined
    {
        if (Object.hasOwn(target, Type_get))
        {
            const getter = (target as Record<symbol, unknown>)[Type_get];
            if (typeof getter === "function")
            {
                return (getter as () => Type<any>)();
            }
        }
        return undefined;
    }

    function Type_of(value: unknown): Type<any>
    {
        if (Type_isPrimitive(value))
        {
            return Type_getPrimitive(value);
        }

        if (typeof value === "function")
        {
            const ownTag = Type_getType(value);
            return ownTag !== undefined ? ownTag : Type_function;
        }

        if (typeof value === "object" && value !== null)
        {
            const ownTag = Type_getType(value);
            if (ownTag !== undefined)
            {
                return ownTag;
            }

            let proto: object | null = Object.getPrototypeOf(value);
            while (proto !== null && proto !== Object.prototype)
            {
                const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
                if (protoType !== undefined)
                {
                    return protoType;
                }
                proto = Object.getPrototypeOf(proto);
            }

            return Type_object;
        }

        return Type_unknown;
    }

    function Type_ofPrototype(target: PrototypeSource): Type<any> | undefined
    {
        if (!Type_hasPrototype(target))
        {
            return undefined;
        }

        const startProto = target.prototype as object;
        if (startProto === Object.prototype)
        {
            return Type_object;
        }
        if (startProto === Function.prototype)
        {
            return Type_function;
        }

        let proto: object | null = startProto;
        while (proto !== null && proto !== Object.prototype)
        {
            const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
            if (protoType !== undefined)
            {
                return protoType;
            }
            proto = Object.getPrototypeOf(proto);
        }

        return undefined;
    }

    function Type_assign<T extends object>(value: T, type: Type<T> | (() => Type<T>)): Typed<T>
    {
        if (Type_isPrimitive(value))
        {
            throw new TypeError("Cannot assign a type to a primitive value.");
        }
        const target: unknown = value;
        if (target === Object.prototype || target === Function.prototype)
        {
            throw new TypeError("Cannot assign a type directly to Object.prototype or Function.prototype.");
        }
        const result = Object.defineProperty(value, Type_get, {
            configurable: true,
            enumerable: false,
            writable: false,
            value: typeof type === "function" ? type : () => type,
        });
        return result as Typed<T>;
    }

    function Type_bindPrototype<T extends object>(target: PrototypeSource<T>, type: Type<T>): void
    {
        if (!Type_hasPrototype(target))
        {
            throw new TypeError("Target must be a constructor or object with a prototype.");
        }
        const proto = target.prototype as object;
        if (proto === Object.prototype || proto === Function.prototype)
        {
            throw new TypeError("Cannot bind a type directly to Object.prototype or Function.prototype.");
        }
        Type_prototypes.set(proto, type);
    }

    type TypeNamespace = {
        /** Cross-bundle protocol symbol (`Symbol.for("stb.Type.get")`) used by {@link Typed} values. */
        readonly get: typeof Type_get;

        /** Reference to the global {@link TypeMetadata} hierarchy and metadata registry. */
        readonly Metadata: typeof TypeMetadata;

        // Root runtime type tokens (Type.any -> Type.unknown -> other types)
        readonly any: Type<any>;
        readonly unknown: Type<unknown>;

        // Primitive runtime type tokens (direct subtypes of Type.unknown)
        readonly number: Type<number>;
        readonly bigint: Type<bigint>;
        readonly symbol: Type<symbol>;
        readonly boolean: Type<boolean>;
        readonly string: Type<string>;
        readonly undefined: Type<undefined>;
        readonly null: Type<null>;

        // Object & Function runtime type tokens (Type.function extends Type.object -> Type.unknown)
        readonly object: Type<object>;
        readonly function: Type<Function>;

        // Pre-bound standard JS built-in object type tokens (direct subtypes of Type.object)
        readonly array: Type<Array<unknown>>;
        readonly date: Type<Date>;
        readonly regExp: Type<RegExp>;
        readonly map: Type<Map<unknown, unknown>>;
        readonly set: Type<Set<unknown>>;
        readonly weakMap: Type<WeakMap<object, unknown>>;
        readonly weakSet: Type<WeakSet<object>>;
        readonly error: Type<Error>;
        readonly promise: Type<Promise<unknown>>;
        readonly arrayBuffer: Type<ArrayBuffer>;
        readonly uint8Array: Type<Uint8Array>;

        /** Creates a unique runtime {@link Type} token and registers its metadata in {@link TypeMetadata}. */
        <T = unknown>(options?: TypeOptions<any>): Type<T>;

        /** Returns `true` if `value` is a JavaScript primitive (`number`, `bigint`, `string`, `boolean`, `symbol`, `undefined`, or `null`). */
        isPrimitive(value: unknown): value is TypePrimitive;

        /** Returns the built-in {@link Type} token for a JavaScript primitive value, throwing `TypeError` for non-primitives. */
        getPrimitive(value: number): Type<number>;
        getPrimitive(value: bigint): Type<bigint>;
        getPrimitive(value: string): Type<string>;
        getPrimitive(value: boolean): Type<boolean>;
        getPrimitive(value: symbol): Type<symbol>;
        getPrimitive(value: undefined): Type<undefined>;
        getPrimitive(value: null): Type<null>;
        getPrimitive(value: TypePrimitive): Type<any>;

        /** Returns `true` if `value` is a non-null object or function implementing the `[Type.get]()` protocol. */
        isTyped<T = unknown>(value: T): value is Typed<T>;

        /** Resolves the most specific runtime {@link Type} token for any value. */
        of(value: unknown): Type<any>;

        /** Returns `true` if `value` exposes a non-null object or function `.prototype`. */
        hasPrototype(value: unknown): value is PrototypeSource;

        /** Resolves the runtime {@link Type} token associated with a constructor or prototype source, if any. */
        ofPrototype(target: PrototypeSource): Type<any> | undefined;

        /** Attaches a non-enumerable `[Type.get]()` tag directly onto `value`. */
        assign<T extends object>(value: T, type: Type<T>): Typed<T>;
        assign<T extends object>(value: T, typeProvider: () => Type<T>): Typed<T>;
        assign<T extends object>(value: T, type: Type<T> | (() => Type<T>)): Typed<T>;

        /** Non-invasively registers `target.prototype` → `type` in the internal `WeakMap` prototype registry. */
        bindPrototype<T extends object>(target: PrototypeSource<T>, type: Type<T>): void;

        /** Extends `sub` with one or more supertypes in {@link TypeMetadata}. */
        extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void;

        /** Returns `true` if `sub` equals `target` or transitively extends `target` in {@link TypeMetadata}. */
        isAssignableTo(sub: Type<any>, target: Type<any>): boolean;

        /** Returns `true` if `candidate` equals `base` or transitively extends `base` in {@link TypeMetadata}. */
        isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean;
    };

    function Type_defineBuiltIn<T>(name: string, supertypes: readonly Type<any>[]): Type<T>
    {
        const token = Symbol(`Type.${name}`) as Type<T>;
        TypeMetadata.register(token, { name, extends: supertypes });
        return token;
    }

    // Bootstrap built-in hierarchy: Type.any <- Type.unknown <- { primitives, Type.object <- { Type.function, built-ins } }
    const Type_any = Type_defineBuiltIn<any>("any", []);
    const Type_unknown = Type_defineBuiltIn<unknown>("unknown", [Type_any]);

    const Type_number = Type_defineBuiltIn<number>("number", [Type_unknown]);
    const Type_bigint = Type_defineBuiltIn<bigint>("bigint", [Type_unknown]);
    const Type_symbol = Type_defineBuiltIn<symbol>("symbol", [Type_unknown]);
    const Type_boolean = Type_defineBuiltIn<boolean>("boolean", [Type_unknown]);
    const Type_string = Type_defineBuiltIn<string>("string", [Type_unknown]);
    const Type_undefined = Type_defineBuiltIn<undefined>("undefined", [Type_unknown]);
    const Type_null = Type_defineBuiltIn<null>("null", [Type_unknown]);

    const Type_object = Type_defineBuiltIn<object>("object", [Type_unknown]);
    const Type_function = Type_defineBuiltIn<Function>("Function", [Type_object]);

    const Type_array = Type_defineBuiltIn<Array<unknown>>("Array", [Type_object]);
    const Type_date = Type_defineBuiltIn<Date>("Date", [Type_object]);
    const Type_regExp = Type_defineBuiltIn<RegExp>("RegExp", [Type_object]);
    const Type_map = Type_defineBuiltIn<Map<unknown, unknown>>("Map", [Type_object]);
    const Type_set = Type_defineBuiltIn<Set<unknown>>("Set", [Type_object]);
    const Type_weakMap = Type_defineBuiltIn<WeakMap<object, unknown>>("WeakMap", [Type_object]);
    const Type_weakSet = Type_defineBuiltIn<WeakSet<object>>("WeakSet", [Type_object]);
    const Type_error = Type_defineBuiltIn<Error>("Error", [Type_object]);
    const Type_promise = Type_defineBuiltIn<Promise<unknown>>("Promise", [Type_object]);
    const Type_arrayBuffer = Type_defineBuiltIn<ArrayBuffer>("ArrayBuffer", [Type_object]);
    const Type_uint8Array = Type_defineBuiltIn<Uint8Array>("Uint8Array", [Type_object]);

    // Pre-bind standard JS built-in prototypes non-invasively (zero prototype mutation)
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

    /**
     * Runtime type tokens, non-invasive prototype bindings, and value type inspection.
     */
    export const Type: TypeNamespace = Object.assign(Type_constructor, {
        get: Type_get as typeof Type_get,
        Metadata: TypeMetadata,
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
        extend: TypeMetadata.extend,
        isAssignableTo: TypeMetadata.isAssignableTo,
        isAssignableFrom: TypeMetadata.isAssignableFrom,
    });

    /**
     * Result returned when a {@link TypeRegistry} resolves a runtime value to a registered entry.
     */
    export type TypeRegistryMatch<TValue> = {
        /** The matched {@link Type} token from the value's resolved type or chain. */
        readonly type: Type<any>;
        /** The registered value or handler associated with {@link type}. */
        readonly value: TValue;
    };

    /**
     * Options controlling how {@link TypeRegistry.resolve} matches values.
     */
    export type TypeRegistryResolveOptions = {
        /**
         * When `true`, matches only `Type.of(value)`, skipping supertype traversal
         * in {@link TypeMetadata.ancestors}. Defaults to `false`.
         */
        readonly exact?: boolean;
    };

    /**
     * Scoped, forkable runtime registry mapping {@link Type} tokens to values or extension handlers.
     */
    export type TypeRegistry<TValue = unknown> = {
        /** Registers `value` for `type` in this scope, returning an idempotent disposer. */
        register(type: Type<any>, value: TValue): () => void;

        /**
         * Removes `type` from this scope. On a forked child registry, suppresses any
         * inherited registration from parent scopes without mutating the parent.
         */
        unregister(type: Type<any>): boolean;

        /** Returns `true` if `type` has an active registration in this scope or an ancestor scope. */
        has(type: Type<any>): boolean;

        /** Returns the active registration for `type` in this scope or an ancestor scope, or `undefined`. */
        get(type: Type<any>): TValue | undefined;

        /**
         * Resolves a runtime value against this registry. By default walks {@link TypeMetadata.ancestors}
         * from {@link Type.of} in breadth-first specificity order; pass `{ exact: true }` to match only {@link Type.of}.
         */
        resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined;

        /** Creates an isolated child registry inheriting all entries from this scope. */
        fork(): TypeRegistry<TValue>;
    };

    const TypeRegistry_tombstone = Symbol("TypeRegistry.tombstone");

    type TypeRegistryLookupResult<TValue> =
        | { readonly found: true; readonly value: TValue | typeof TypeRegistry_tombstone; }
        | { readonly found: false; };

    type TypeRegistryLookupFn<TValue> = (type: Type<any>) => TypeRegistryLookupResult<TValue>;

    const TypeRegistry_lookups = new WeakMap<TypeRegistry<any>, TypeRegistryLookupFn<any>>();

    function TypeRegistry_constructor<TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>
    {
        const entries = new Map<Type<any>, TValue | typeof TypeRegistry_tombstone>();
        const parentLookup: TypeRegistryLookupFn<TValue> | undefined = (function ()
        {
            if (parent === undefined) return undefined;
            const fallback = function (): TypeRegistryLookupFn<TValue>
            {
                return (type) => parent.has(type)
                    ? { found: true, value: parent.get(type)! }
                    : { found: false };
            };
            const lookup = TypeRegistry_lookups.get(parent) as TypeRegistryLookupFn<TValue> | undefined;
            return lookup ?? fallback();
        })();

        function lookupExact(type: Type<any>): TypeRegistryLookupResult<TValue>
        {
            if (entries.has(type))
            {
                return { found: true, value: entries.get(type)! };
            }
            return parentLookup !== undefined ? parentLookup(type) : { found: false };
        }

        const registry: TypeRegistry<TValue> = {
            register(type: Type<any>, value: TValue): () => void
            {
                entries.set(type, value);
                return () =>
                {
                    if (entries.has(type) && entries.get(type) === value)
                    {
                        entries.delete(type);
                    }
                };
            },

            unregister(type: Type<any>): boolean
            {
                if (parentLookup === undefined)
                {
                    return entries.delete(type);
                }
                const current = lookupExact(type);
                if (!current.found || current.value === TypeRegistry_tombstone)
                {
                    return false;
                }
                const inherited = parentLookup(type);
                if (inherited.found && inherited.value !== TypeRegistry_tombstone)
                {
                    entries.set(type, TypeRegistry_tombstone);
                }
                else
                {
                    entries.delete(type);
                }
                return true;
            },

            has(type: Type<any>): boolean
            {
                const hit = lookupExact(type);
                return hit.found && hit.value !== TypeRegistry_tombstone;
            },

            get(type: Type<any>): TValue | undefined
            {
                const hit = lookupExact(type);
                if (hit.found && hit.value !== TypeRegistry_tombstone)
                {
                    return hit.value;
                }
                return undefined;
            },

            resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined
            {
                const exactType = Type.of(value);
                if (options?.exact)
                {
                    const hit = lookupExact(exactType);
                    if (hit.found && hit.value !== TypeRegistry_tombstone)
                    {
                        return { type: exactType, value: hit.value };
                    }
                    return undefined;
                }

                const candidates = TypeMetadata.ancestors(exactType);
                for (let i = 0; i < candidates.length; i++)
                {
                    const candidate = candidates[i]!;
                    const hit = lookupExact(candidate);
                    if (hit.found && hit.value !== TypeRegistry_tombstone)
                    {
                        return { type: candidate, value: hit.value };
                    }
                }
                return undefined;
            },

            fork(): TypeRegistry<TValue>
            {
                return TypeRegistry_constructor(registry);
            },
        };

        TypeRegistry_lookups.set(registry, lookupExact);
        return registry;
    }

    type TypeRegistryNamespace = {
        /** Creates a new {@link TypeRegistry}, optionally inheriting entries from `parent`. */
        <TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>;
    };

    /**
     * Factory and namespace for creating scoped, forkable {@link TypeRegistry} instances.
     */
    export const TypeRegistry: TypeRegistryNamespace = TypeRegistry_constructor;

}

export import TypeMetadata = Stb.TypeMetadata;
export import Type = Stb.Type;
export import TypeRegistry = Stb.TypeRegistry;
export type TypeMetadataRegistrationOptions<TBase = any> = Stb.TypeMetadataRegistrationOptions<TBase>;
export type TypePrimitive = Stb.TypePrimitive;
export type PrototypeSource<T = any> = Stb.PrototypeSource<T>;
export type Typed<T = unknown> = Stb.Typed<T>;
export type TypeOptions<TBase = any> = Stb.TypeOptions<TBase>;
export type TypeRegistryMatch<TValue> = Stb.TypeRegistryMatch<TValue>;
export type TypeRegistryResolveOptions = Stb.TypeRegistryResolveOptions;

export default Stb;
