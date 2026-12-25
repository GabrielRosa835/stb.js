import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import type { CollectionBase } from "../Collection";
import { SequenceIterable } from "../SequenceIterable";
import { ArrayList } from "./ArrayList";

/**
 * Extensible base contract for mutable, index-accessible lists.
 */
export interface ListBase<T, TSelf extends List<T>> extends CollectionBase<T, TSelf>
{
    /** Returns the zero-based index of the first occurrence of `item`, or `-1` if not found. */
    indexOf(item: T): number;
    /** Reads or replaces the element at `index`, throwing `RangeError` when out of bounds. */
    [index: number]: T;
    /** Inserts `item` at `index` (valid in `[0, count]`), shifting subsequent elements right. */
    insert(index: number, item: T): void;
    /** Removes the element at `index` (valid in `[0, count)`), shifting subsequent elements left. */
    removeAt(index: number): void;
}

/**
 * A mutable, index-accessible collection of elements extending {@link Collection} and {@link Sequence}.
 * Inspired by .NET's `IList<T>`.
 */
export type List<T = unknown> = ListBase<T, List<T>>;

function List_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): List<T>;
function List_constructor<T = unknown>(comparer?: EqualityComparer<T>): List<T>;
function List_constructor<T = unknown>(
    itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
    maybeComparer?: EqualityComparer<T>
): List<T>
{
    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
    {
        return ArrayList<T>(itemsOrComparer as EqualityComparer<T>);
    }
    return ArrayList<T>(itemsOrComparer as SequenceIterable<T> | undefined, maybeComparer);
}

type ListNamespace = {
    /** Creates a default {@link List} (backed by {@link ArrayList}), optionally seeded from `items` and using `comparer`. */
    <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): List<T>;
    /** Creates an empty default {@link List} using `comparer` for equality lookups. */
    <T = unknown>(comparer: EqualityComparer<T>): List<T>;
    /** Creates a default {@link List} containing the provided items. */
    of<T>(...items: T[]): List<T>;
    /** Creates an empty default {@link List}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T>): List<T>;
};

export const List: ListNamespace = Object.assign(List_constructor, {
    of: <T>(...items: T[]): List<T> => List_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T>): List<T> =>
        comparer ? List_constructor<T>(comparer) : List_constructor<T>(),
});
