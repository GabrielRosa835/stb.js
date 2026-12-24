import { Hashable } from "./Hashable";

/**
 * Deterministic hash function mapping a value of type `T` to an unsigned 32-bit integer.
 */
export type Hasher<T> = (value: T) => number;

const Hasher_floatBuffer = new ArrayBuffer(8);
const Hasher_floatView = new Float64Array(Hasher_floatBuffer);
const Hasher_uint32View = new Uint32Array(Hasher_floatBuffer);

const Hasher_objectHashes = new WeakMap<object, number>();
const Hasher_symbolWeakHashes = new WeakMap<object, number>();
const Hasher_symbolFallbackHashes = new Map<symbol, number>();
let Hasher_nextIdentityId = 1;

function Hasher_mix32(h: number): number
{
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
}

function Hasher_combine(...hashes: readonly number[]): number
{
    let seed = 0x9e3779b9;
    for (let i = 0; i < hashes.length; i++)
    {
        let k = hashes[i]! >>> 0;
        k = Math.imul(k, 0xcc9e2d51);
        k = (k << 15) | (k >>> 17);
        k = Math.imul(k, 0x1b873593);
        seed ^= k;
        seed = (seed << 13) | (seed >>> 19);
        seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
    }
    seed ^= hashes.length;
    return Hasher_mix32(seed);
}

function Hasher_hashString(value: string): number
{
    let h = 0x811c9dc5;
    for (let i = 0; i < value.length; i++)
    {
        h ^= value.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}

function Hasher_hashNumber(value: number): number
{
    if (Number.isNaN(value))
    {
        return 0x7ff80000;
    }
    if (value === 0)
    {
        return 0;
    }
    if ((value | 0) === value)
    {
        return Hasher_mix32(value | 0);
    }
    Hasher_floatView[0] = value;
    return Hasher_combine(Hasher_uint32View[0]!, Hasher_uint32View[1]!);
}

function Hasher_hashBigInt(value: bigint): number
{
    if (value === 0n)
    {
        return 0;
    }
    const negative = value < 0n;
    let remaining = negative ? -value : value;
    let seed = negative ? 0x27d4eb2d : 0x165667b1;
    while (remaining > 0n)
    {
        let k = Number(remaining & 0xffffffffn) >>> 0;
        k = Math.imul(k, 0xcc9e2d51);
        k = (k << 15) | (k >>> 17);
        k = Math.imul(k, 0x1b873593);
        seed ^= k;
        seed = (seed << 13) | (seed >>> 19);
        seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
        remaining >>= 32n;
    }
    return Hasher_mix32(seed);
}

function Hasher_hashSymbol(value: symbol): number
{
    const globalKey = Symbol.keyFor(value);
    if (globalKey !== undefined)
    {
        return Hasher_combine(0x53594d42, Hasher_hashString(globalKey));
    }

    try
    {
        const key = value as unknown as object;
        let id = Hasher_symbolWeakHashes.get(key);
        if (id === undefined)
        {
            id = Hasher_mix32(Hasher_nextIdentityId++);
            Hasher_symbolWeakHashes.set(key, id);
        }
        return id;
    }
    catch
    {
        let id = Hasher_symbolFallbackHashes.get(value);
        if (id === undefined)
        {
            id = Hasher_mix32(Hasher_nextIdentityId++);
            Hasher_symbolFallbackHashes.set(value, id);
        }
        return id;
    }
}

function Hasher_hashIdentity(target: object): number
{
    let id = Hasher_objectHashes.get(target);
    if (id === undefined)
    {
        id = Hasher_mix32(Hasher_nextIdentityId++);
        Hasher_objectHashes.set(target, id);
    }
    return id;
}

const Hasher_default: Hasher<unknown> = (value: unknown): number =>
{
    if (value === undefined)
    {
        return 0;
    }
    if (value === null)
    {
        return 1;
    }

    switch (typeof value)
    {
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
        case "object":
        {
            const protocolHash = Hashable.tryHash(value);
            if (protocolHash !== undefined)
            {
                return protocolHash;
            }
            return Hasher_hashIdentity(value);
        }
        default:
            return 0;
    }
};

function Hasher_by<T, TKey>(selector: (value: T) => TKey, hasher: Hasher<TKey> = Hasher_default): Hasher<T>
{
    return (value: T): number => hasher(selector(value)) >>> 0;
}

function Hasher_array<T>(elementHasher: Hasher<T> = Hasher_default): Hasher<readonly T[]>
{
    return (values: readonly T[]): number =>
    {
        let seed = 0x9e3779b9;
        for (let i = 0; i < values.length; i++)
        {
            let k = elementHasher(values[i]!) >>> 0;
            k = Math.imul(k, 0xcc9e2d51);
            k = (k << 15) | (k >>> 17);
            k = Math.imul(k, 0x1b873593);
            seed ^= k;
            seed = (seed << 13) | (seed >>> 19);
            seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
        }
        seed ^= values.length;
        return Hasher_mix32(seed);
    };
}

type HasherNamespace = {
    /**
     * Returns the default {@link Hasher}:
     * hashes all JS primitives consistently (normalizing `-0` to `+0` and `NaN` to a fixed constant),
     * automatically delegates to the {@link Hashable} Symbol protocol on objects, and falls back
     * to a GC-safe `WeakMap` identity hash for untagged objects.
     */
    default<T>(): Hasher<T>;

    /**
     * Computes a deterministic unsigned 32-bit hash for `value` using the default {@link Hasher}.
     */
    hash<T>(value: T): number;

    /**
     * Combines multiple 32-bit hash values in an order-sensitive manner into a single unsigned 32-bit hash.
     */
    combine(...hashes: readonly number[]): number;

    /**
     * Creates a {@link Hasher} that hashes values by a projected key.
     */
    by<T, TKey>(selector: (value: T) => TKey, hasher?: Hasher<TKey>): Hasher<T>;

    /**
     * Creates a {@link Hasher} for arrays that combines element hashes in order
     * using `elementHasher` (defaults to {@link Hasher.default}).
     */
    array<T>(elementHasher?: Hasher<T>): Hasher<readonly T[]>;
};

export const Hasher: HasherNamespace = {
    default: () => Hasher_default,
    hash: Hasher_default,
    combine: Hasher_combine,
    by: Hasher_by,
    array: Hasher_array,
};
