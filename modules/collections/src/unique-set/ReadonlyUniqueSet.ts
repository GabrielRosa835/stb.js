import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import { Extension } from "../../../extensions";
import { Collection } from "../Collection";
import type { ReadonlyCollectionBase } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import { UniqueSet } from "./UniqueSet";

/**
 * Extensible base contract for read-only sets of unique elements.
 */
export interface ReadonlyUniqueSetBase<T, TSelf extends ReadonlyUniqueSet<T>>
    extends ReadonlyCollectionBase<T, TSelf>
{ }

/**
 * A read-only collection of unique elements extending {@link ReadonlyCollection} and {@link Sequence}.
 * Inspired by .NET's `IReadOnlySet<T>`.
 */
export type ReadonlyUniqueSet<T = unknown> = ReadonlyUniqueSetBase<T, ReadonlyUniqueSet<T>>;

/**
 * Creates an isolated {@link ReadonlyUniqueSet} snapshot copied from `values`.
 * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
 * unless explicitly overridden by `comparer`.
 */
function ReadonlyUniqueSet_constructor<T>(
    values: SequenceIterable<T>,
    comparer?: EqualityComparer<T> | HashComparer<T>
): ReadonlyUniqueSet<T>
{
    const _resolvedComparer = comparer ?? Collection.getComparer<T>(values);
    const _snapshot = UniqueSet<T>(values, _resolvedComparer);
    const _instance: ReadonlyUniqueSet<T> = {
        get count(): number
        {
            return _snapshot.count;
        },
        contains(item: T): boolean
        {
            return _snapshot.contains(item);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _snapshot[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyUniqueSet<T>, TResult>): TResult => extension(_instance),
    };
    if (_resolvedComparer !== undefined)
    {
        Object.defineProperty(_instance, Collection.comparer, {
            value: _resolvedComparer,
            enumerable: false,
        });
    }
    return _instance;
}

/**
 * Creates a live read-only view over an existing set without copying elements or exposing mutating methods.
 */
function ReadonlyUniqueSet_asView<T>(source: ReadonlyUniqueSet<T>): ReadonlyUniqueSet<T>
{
    const inheritedComparer = Collection.getComparer<T>(source);
    const _view: ReadonlyUniqueSet<T> = {
        get count(): number
        {
            return source.count;
        },
        contains(item: T): boolean
        {
            return source.contains(item);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return source[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyUniqueSet<T>, TResult>): TResult => extension(_view),
    };
    if (inheritedComparer !== undefined)
    {
        Object.defineProperty(_view, Collection.comparer, {
            value: inheritedComparer,
            enumerable: false,
        });
    }
    return _view;
}

type ReadonlyUniqueSetNamespace = {
    /** Creates an isolated {@link ReadonlyUniqueSet} snapshot copied from `values`. */
    <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T>;
    /** Creates a live read-only view over an existing set. */
    asView: typeof ReadonlyUniqueSet_asView;
    /** Creates a {@link ReadonlyUniqueSet} containing the provided items. */
    of<T>(...items: T[]): ReadonlyUniqueSet<T>;
    /** Creates an empty {@link ReadonlyUniqueSet}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T>;
};

export const ReadonlyUniqueSet: ReadonlyUniqueSetNamespace = Object.assign(ReadonlyUniqueSet_constructor, {
    asView: ReadonlyUniqueSet_asView,
    of: <T>(...items: T[]): ReadonlyUniqueSet<T> => ReadonlyUniqueSet_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T> => ReadonlyUniqueSet_constructor([], comparer),
});
