import { TypeMetadata } from "./TypeMetadata";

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
