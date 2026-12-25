import { EqualityComparer } from "../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../comparisons/src/HashComparer";
import { Extension } from "../../extensions";
import { Collection } from "./Collection";
import type { SequenceBase } from "./Sequence";
import { SequenceIterable } from "./SequenceIterable";

/**
 * Extensible base contract for read-only, countable, re-iterable collections.
 */
export interface ReadonlyCollectionBase<T, TSelf extends ReadonlyCollection<T>> extends SequenceBase<T, TSelf>
{
    /** Number of elements currently in the collection. */
    readonly count: number;
    /** Determines whether the collection contains `item`. */
    contains(item: T): boolean;
}

/**
 * A read-only, countable, re-iterable collection of elements extending {@link Sequence}.
 * Inspired by .NET's `IReadOnlyCollection<T>`.
 */
export type ReadonlyCollection<T = unknown> = ReadonlyCollectionBase<T, ReadonlyCollection<T>>;

/**
 * Creates an isolated read-only snapshot collection from `values`.
 * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
 * unless explicitly overridden by `comparer`.
 */
function ReadonlyCollection_constructor<T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyCollection<T>
{
    const _inheritedComparer = comparer ?? Collection.getEqualityComparer<T>(values);
    const _comparer = _inheritedComparer ?? EqualityComparer.default<T>();
    const _values = SequenceIterable.collect(values);
    const _instance: ReadonlyCollection<T> = {
        apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
        get count(): number
        {
            return _values.length;
        },
        contains(item: T): boolean
        {
            for (let i = 0; i < _values.length; i++)
            {
                if (_comparer(_values[i]!, item))
                {
                    return true;
                }
            }
            return false;
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _values[Symbol.iterator]();
        },
    };
    if (_inheritedComparer !== undefined)
    {
        Object.defineProperty(_instance, Collection.comparer, {
            value: _inheritedComparer,
            enumerable: false,
        });
    }
    return _instance;
}

/**
 * Creates a live read-only view over an existing collection or custom count/contains delegates
 * without copying elements or exposing mutating methods.
 */
function ReadonlyCollection_asView<T>(source: ReadonlyCollection<T>): ReadonlyCollection<T>;
function ReadonlyCollection_asView<T>(
    source: SequenceIterable<T>,
    count: () => number,
    contains: (item: T) => boolean,
    comparer?: EqualityComparer<T> | HashComparer<T>
): ReadonlyCollection<T>;
function ReadonlyCollection_asView<T>(
    _source: ReadonlyCollection<T> | SequenceIterable<T>,
    _count?: () => number,
    _contains?: (item: T) => boolean,
    _comparer?: EqualityComparer<T> | HashComparer<T>
): ReadonlyCollection<T>
{
    if (_count === undefined || _contains === undefined)
    {
        const collection = _source as ReadonlyCollection<T>;
        const inheritedComparer = Collection.getComparer<T>(collection);
        const _instance: ReadonlyCollection<T> = {
            apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
            get count(): number
            {
                return collection.count;
            },
            contains(item: T): boolean
            {
                return collection.contains(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return collection[Symbol.iterator]();
            },
        };
        if (inheritedComparer !== undefined)
        {
            Object.defineProperty(_instance, Collection.comparer, {
                value: inheritedComparer,
                enumerable: false,
            });
        }
        return _instance;
    }

    const sourceIterable = _source as SequenceIterable<T>;
    const countFn = _count;
    const containsFn = _contains;
    const _instance: ReadonlyCollection<T> = {
        apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
        get count(): number
        {
            return countFn();
        },
        contains(item: T): boolean
        {
            return containsFn(item);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return SequenceIterable.iterator(sourceIterable);
        },
    };
    if (_comparer !== undefined)
    {
        Object.defineProperty(_instance, Collection.comparer, {
            value: _comparer,
            enumerable: false,
        });
    }
    return _instance;
}

type ReadonlyCollectionNamespace = {
    /** Creates an isolated {@link ReadonlyCollection} snapshot copied from `values`. */
    <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyCollection<T>;
    /** Creates a live read-only view over an existing collection or delegate backing. */
    asView: typeof ReadonlyCollection_asView;
    /** Creates a {@link ReadonlyCollection} containing the provided items. */
    of<T>(...items: T[]): ReadonlyCollection<T>;
    /** Creates an empty {@link ReadonlyCollection}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T>): ReadonlyCollection<T>;
};

export const ReadonlyCollection: ReadonlyCollectionNamespace = Object.assign(ReadonlyCollection_constructor, {
    asView: ReadonlyCollection_asView,
    of: <T>(...items: T[]): ReadonlyCollection<T> => ReadonlyCollection_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T>): ReadonlyCollection<T> => ReadonlyCollection_constructor([], comparer),
});
