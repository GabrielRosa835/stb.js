import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../extensions";
import { Collection } from "../Collection";
import type { ReadonlyCollectionBase } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import { ListIndexing } from "./ListIndexing";

/**
 * Extensible base contract for read-only, index-accessible collections.
 */
export interface ReadonlyListBase<T, TSelf extends ReadonlyList<T>> extends ReadonlyCollectionBase<T, TSelf>
{
    /** Reads the element at `index`, throwing `RangeError` when out of bounds. */
    readonly [index: number]: T;
    /** Returns the zero-based index of the first occurrence of `item`, or `-1` if not found. */
    indexOf(item: T): number;
}

/**
 * A read-only, index-accessible collection of elements extending {@link ReadonlyCollection} and {@link Sequence}.
 * Inspired by .NET's `IReadOnlyList<T>`.
 */
export type ReadonlyList<T = unknown> = ReadonlyListBase<T, ReadonlyList<T>>;

/**
 * Creates an isolated, Proxy-protected {@link ReadonlyList} snapshot copied from `values`.
 * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
 * unless explicitly overridden by `comparer`.
 */
function ReadonlyList_constructor<T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyList<T>
{
    const _inheritedComparer = comparer ?? Collection.getEqualityComparer<T>(values);
    const _comparer = _inheritedComparer ?? EqualityComparer.default<T>();
    const _items = SequenceIterable.collect(values);
    let proxy!: ReadonlyList<T>;

    function indexOf(item: T): number
    {
        for (let i = 0; i < _items.length; i++)
        {
            if (_comparer(_items[i]!, item))
            {
                return i;
            }
        }
        return -1;
    }

    const target = {
        get count(): number
        {
            return _items.length;
        },
        contains(item: T): boolean
        {
            return indexOf(item) !== -1;
        },
        indexOf,
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _items[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyList<T>, TResult>): TResult => extension(proxy),
    };

    if (_inheritedComparer !== undefined)
    {
        Object.defineProperty(target, Collection.comparer, {
            value: _inheritedComparer,
            enumerable: false,
        });
    }

    proxy = new Proxy(target, {
        get(obj, prop, receiver)
        {
            const index = ListIndexing.parse(prop);
            if (index !== null)
            {
                ListIndexing.assert(index, _items.length, false);
                return _items[index];
            }
            return Reflect.get(obj, prop, receiver);
        },
        set()
        {
            throw new TypeError("Cannot modify a ReadonlyList.");
        },
        deleteProperty()
        {
            throw new TypeError("Cannot delete elements from a ReadonlyList.");
        },
        has(obj, prop)
        {
            const index = ListIndexing.parse(prop);
            if (index !== null)
            {
                return index >= 0 && index < _items.length;
            }
            return Reflect.has(obj, prop);
        },
    }) as ReadonlyList<T>;

    return proxy;
}

/**
 * Creates a live, Proxy-protected read-only view over an existing list without copying elements
 * or exposing mutating methods.
 */
function ReadonlyList_asView<T>(source: ReadonlyList<T>): ReadonlyList<T>
{
    const inheritedComparer = Collection.getComparer<T>(source);
    let proxy!: ReadonlyList<T>;

    const target = {
        get count(): number
        {
            return source.count;
        },
        contains(item: T): boolean
        {
            return source.contains(item);
        },
        indexOf(item: T): number
        {
            return source.indexOf(item);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return source[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyList<T>, TResult>): TResult => extension(proxy),
    };

    if (inheritedComparer !== undefined)
    {
        Object.defineProperty(target, Collection.comparer, {
            value: inheritedComparer,
            enumerable: false,
        });
    }

    proxy = new Proxy(target, {
        get(obj, prop, receiver)
        {
            const index = ListIndexing.parse(prop);
            if (index !== null)
            {
                ListIndexing.assert(index, source.count, false);
                return source[index];
            }
            return Reflect.get(obj, prop, receiver);
        },
        set()
        {
            throw new TypeError("Cannot modify a ReadonlyList.");
        },
        deleteProperty()
        {
            throw new TypeError("Cannot delete elements from a ReadonlyList.");
        },
        has(obj, prop)
        {
            const index = ListIndexing.parse(prop);
            if (index !== null)
            {
                return index >= 0 && index < source.count;
            }
            return Reflect.has(obj, prop);
        },
    }) as ReadonlyList<T>;

    return proxy;
}

type ReadonlyListNamespace = {
    /** Creates an isolated, Proxy-protected {@link ReadonlyList} snapshot copied from `values`. */
    <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyList<T>;
    /** Creates a live, Proxy-protected read-only view over an existing list. */
    asView: typeof ReadonlyList_asView;
    /** Creates a {@link ReadonlyList} containing the provided items. */
    of<T>(...items: T[]): ReadonlyList<T>;
    /** Creates an empty {@link ReadonlyList}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T>): ReadonlyList<T>;
};

export const ReadonlyList: ReadonlyListNamespace = Object.assign(ReadonlyList_constructor, {
    asView: ReadonlyList_asView,
    of: <T>(...items: T[]): ReadonlyList<T> => ReadonlyList_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T>): ReadonlyList<T> => ReadonlyList_constructor([], comparer),
});
