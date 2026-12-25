import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import type { CollectionBase } from "../Collection";
import { SequenceIterable } from "../SequenceIterable";
import { ArraySet } from "./ArraySet";
import { HashSet } from "./HashSet";
import { NativeSet } from "./NativeSet";

/**
 * Extensible base contract for mutable sets of distinct elements.
 */
export interface UniqueSetBase<T, TSelf extends UniqueSet<T>> extends CollectionBase<T, TSelf>
{
    /** Adds `item` to the set, returning `true` if inserted or `false` if already present. */
    add(item: T): boolean;
}

/**
 * A mutable collection of distinct elements extending {@link Collection} and {@link Sequence}.
 * Inspired by .NET's `ISet<T>` without conflicting with JavaScript's built-in `Set`.
 */
export type UniqueSet<T = unknown> = UniqueSetBase<T, UniqueSet<T>>;

function UniqueSet_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
function UniqueSet_constructor<T = unknown>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
function UniqueSet_constructor<T = unknown>(
    itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T> | HashComparer<T>,
    maybeComparer?: EqualityComparer<T> | HashComparer<T>
): UniqueSet<T>
{
    let initialItems: SequenceIterable<T> | undefined;
    let comparer: EqualityComparer<T> | HashComparer<T> | undefined;

    const isComparerFirst =
        HashComparer.isHashComparer<T>(itemsOrComparer) ||
        (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0);

    if (isComparerFirst)
    {
        comparer = itemsOrComparer as EqualityComparer<T> | HashComparer<T>;
    }
    else
    {
        initialItems = itemsOrComparer as SequenceIterable<T> | undefined;
        comparer = maybeComparer;
    }

    if (!comparer)
    {
        return NativeSet(initialItems);
    }
    if (HashComparer.isHashComparer<T>(comparer))
    {
        return HashSet(comparer, initialItems);
    }
    return ArraySet(initialItems, comparer);
}

type UniqueSetNamespace = {
    /** Creates a {@link UniqueSet} (dispatching to `NativeSet`, `HashSet`, or `ArraySet`), optionally seeded from `items` and using `comparer`. */
    <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
    /** Creates an empty {@link UniqueSet} configured with an optional `comparer`. */
    <T = unknown>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
    /** Creates a {@link UniqueSet} containing the provided items using default equality. */
    of<T>(...items: T[]): UniqueSet<T>;
    /** Creates an empty {@link UniqueSet}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
};

export const UniqueSet: UniqueSetNamespace = Object.assign(UniqueSet_constructor, {
    of: <T>(...items: T[]): UniqueSet<T> => UniqueSet_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T> =>
        comparer ? UniqueSet_constructor<T>(comparer) : UniqueSet_constructor<T>(),
});
