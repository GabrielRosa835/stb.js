import { ValueComparer } from "../HashComparer";

function BytesComparer_equals(left: Uint8Array, right: Uint8Array): boolean
{
    if (left === right)
    {
        return true;
    }
    if (left.length !== right.length)
    {
        return false;
    }
    for (let i = 0; i < left.length; i++)
    {
        if (left[i] !== right[i])
        {
            return false;
        }
    }
    return true;
}

function BytesComparer_compare(left: Uint8Array, right: Uint8Array): number
{
    if (left === right)
    {
        return 0;
    }
    const minLen = left.length < right.length ? left.length : right.length;
    for (let i = 0; i < minLen; i++)
    {
        const a = left[i]!;
        const b = right[i]!;
        if (a !== b)
        {
            return a < b ? -1 : 1;
        }
    }
    return left.length < right.length ? -1 : left.length > right.length ? 1 : 0;
}

function BytesComparer_hash(bytes: Uint8Array): number
{
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++)
    {
        h ^= bytes[i]!;
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}

const BytesComparer_default: ValueComparer<Uint8Array> = {
    equals: BytesComparer_equals,
    compare: BytesComparer_compare,
    hash: BytesComparer_hash,
};

type BytesComparerNamespace = {
    /**
     * Byte-for-byte equality, unsigned lexicographical ordering (shorter prefix sorts first),
     * and deterministic 32-bit FNV-1a hashing for `Uint8Array` instances.
     */
    readonly default: ValueComparer<Uint8Array>;
};

export const BytesComparer: BytesComparerNamespace = {
    default: BytesComparer_default,
};
