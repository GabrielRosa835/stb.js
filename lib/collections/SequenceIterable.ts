import { ArraySequence } from "./ArraySequence";

/**
 * Wrapper pairing an iterable (or iterable factory) with a known element count
 * so downstream collection operations can pre-size allocations or short-circuit `count()`.
 */
export type BoundedIterable<T> = {
    readonly values: Iterable<T> | (() => Iterable<T>);
    readonly size: number | (() => number);
};

/**
 * Broad iterable input accepted by {@link Sequence}, collections, and {@link SequenceEnumerator}:
 * a standard JS `Iterable<T>`, a re-iterable factory `() => Iterable<T>`, or a {@link BoundedIterable}.
 */
export type SequenceIterable<T> =
    | Iterable<T>
    | (() => Iterable<T>)
    | BoundedIterable<T>;

const SequenceIterable_sizeSymbol = Symbol("SequenceIterable.size");

function SequenceIterable_isBounded<T>(iterable: SequenceIterable<T>): iterable is BoundedIterable<T>
{
    if (typeof iterable !== "object" || iterable === null || Symbol.iterator in iterable)
    {
        return false;
    }
    const candidate = iterable as Record<string, unknown>;
    const values = candidate.values;
    const size = candidate.size;
    return values !== null
        && (typeof values === "object" || typeof values === "function")
        && (typeof size === "number" || typeof size === "function");
}

/**
 * Attempts to determine the element count of `iterable` in O(1) without enumerating it
 * (inspired by .NET's `TryGetNonEnumeratedCount`).
 */
function SequenceIterable_size<T>(iterable: BoundedIterable<T>): number;
function SequenceIterable_size<T>(iterable: SequenceIterable<T>): number | undefined;
function SequenceIterable_size<T>(iterable: SequenceIterable<T>): number | undefined
{
    if (Array.isArray(iterable))
    {
        return iterable.length;
    }
    if (ArrayBuffer.isView(iterable) && "length" in iterable && typeof (iterable as { length: unknown }).length === "number")
    {
        return (iterable as { readonly length: number }).length;
    }
    if (iterable instanceof Set || iterable instanceof Map)
    {
        return iterable.size;
    }
    if (SequenceIterable_isBounded(iterable))
    {
        return typeof iterable.size === "function" ? iterable.size() : iterable.size;
    }
    if (
        typeof iterable === "object" &&
        iterable !== null &&
        SequenceIterable_sizeSymbol in iterable
    )
    {
        const sizeFn = (iterable as { readonly [SequenceIterable_sizeSymbol]?: () => number | undefined })[SequenceIterable_sizeSymbol];
        if (typeof sizeFn === "function")
        {
            return sizeFn();
        }
    }
    if (
        typeof iterable === "object" &&
        iterable !== null &&
        Symbol.iterator in iterable &&
        "count" in iterable
    )
    {
        const count = (iterable as { readonly count?: unknown }).count;
        if (typeof count === "number")
        {
            return count;
        }
    }
    return undefined;
}

function SequenceIterable_values<T>(iterable: SequenceIterable<T>): Iterable<T>
{
    if (SequenceIterable_isBounded(iterable))
    {
        return SequenceIterable_values(iterable.values);
    }
    return typeof iterable === "function" ? iterable() : iterable;
}

function SequenceIterable_iterator<T>(iterable: SequenceIterable<T>): Iterator<T>
{
    return SequenceIterable_values(iterable)[Symbol.iterator]();
}

/**
 * Materializes `iterable` into a fresh {@link ArraySequence} snapshot, pre-allocating when
 * {@link SequenceIterable.size} is known.
 */
function SequenceIterable_collect<T>(iterable: SequenceIterable<T>): ArraySequence<T>
{
    if (Array.isArray(iterable))
    {
        return ArraySequence([...iterable]);
    }
    const knownSize = SequenceIterable_size(iterable);
    const array: T[] = knownSize !== undefined && knownSize >= 0 ? new Array<T>(knownSize) : [];
    let i = 0;
    for (const value of SequenceIterable_values(iterable))
    {
        array[i++] = value;
    }
    if (i !== array.length)
    {
        array.length = i;
    }
    return ArraySequence(array);
}

type SequenceIterableNamespace = {
    /** Well-known symbol used by {@link Sequence} wrappers to expose an underlying O(1) size probe. */
    readonly sizeSymbol: typeof SequenceIterable_sizeSymbol;
    /** Returns the element count of a {@link BoundedIterable} in O(1). */
    size<T>(iterable: BoundedIterable<T>): number;
    /** Attempts to return the element count of `iterable` in O(1), or `undefined` if unknown. */
    size<T>(iterable: SequenceIterable<T>): number | undefined;
    /** Resolves `iterable` to a concrete JS `Iterable<T>`. */
    values<T>(iterable: SequenceIterable<T>): Iterable<T>;
    /** Opens a fresh JS `Iterator<T>` over `iterable`. */
    iterator<T>(iterable: SequenceIterable<T>): Iterator<T>;
    /** Type guard determining whether `iterable` is a {@link BoundedIterable}. */
    isBounded<T>(iterable: SequenceIterable<T>): iterable is BoundedIterable<T>;
    /** Materializes `iterable` into a fresh {@link ArraySequence} copy. */
    collect<T>(iterable: SequenceIterable<T>): ArraySequence<T>;
};

export const SequenceIterable: SequenceIterableNamespace = {
    sizeSymbol: SequenceIterable_sizeSymbol,
    size: SequenceIterable_size,
    values: SequenceIterable_values,
    isBounded: SequenceIterable_isBounded,
    collect: SequenceIterable_collect,
    iterator: SequenceIterable_iterator,
};
