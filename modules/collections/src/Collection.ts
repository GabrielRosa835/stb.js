import { EqualityComparer } from "../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../comparisons/src/HashComparer";
import { SequenceBase } from "./Sequence";

/**
 * Extensible base contract for mutable, countable, re-iterable collections.
 */
export interface CollectionBase<T, TSelf extends Collection<T>> extends SequenceBase<T, TSelf>
{
    /** Number of elements currently in the collection. */
    readonly count: number;
    /** Determines whether the collection contains `item`. */
    contains(item: T): boolean;
    /** Adds `item` to the collection. Returns `true` if the item was added. */
    add(item: T): boolean;
    /** Removes `item` from the collection. Returns `true` if the item was found and removed. */
    remove(item: T): boolean;
    /** Removes all elements from the collection. */
    clear(): void;
}

/**
 * A mutable, countable, re-iterable collection of elements extending {@link Sequence}.
 * Inspired by .NET's `ICollection<T>`.
 */
export type Collection<T = unknown> = CollectionBase<T, Collection<T>>;

const Collection_comparer = Symbol("Collection.comparer");

/**
 * Retrieves the custom {@link EqualityComparer} or {@link HashComparer} attached to `source`
 * via {@link Collection.comparer}, or `undefined` if none is configured.
 */
function Collection_getComparer<T>(source: unknown): EqualityComparer<T> | HashComparer<T> | undefined
{
    if (typeof source === "object" && source !== null)
    {
        return (source as Record<symbol, unknown>)[Collection_comparer] as EqualityComparer<T> | HashComparer<T> | undefined;
    }
    return undefined;
}

/**
 * Retrieves an {@link EqualityComparer} from `source` via {@link Collection.comparer},
 * unwrapping `HashComparer.equals` when a {@link HashComparer} is attached.
 */
function Collection_getEqualityComparer<T>(source: unknown): EqualityComparer<T> | undefined
{
    const comparer = Collection_getComparer<T>(source);
    if (!comparer)
    {
        return undefined;
    }
    return HashComparer.isHashComparer<T>(comparer) ? comparer.equals : comparer;
}

type CollectionNamespace = {
    /** Symbol key storing a collection's custom {@link EqualityComparer} or {@link HashComparer}. */
    readonly comparer: typeof Collection_comparer;
    /** Retrieves the custom comparer attached to a collection via {@link Collection.comparer}. */
    getComparer: typeof Collection_getComparer;
    /** Retrieves an {@link EqualityComparer} from a collection, unwrapping {@link HashComparer} if present. */
    getEqualityComparer: typeof Collection_getEqualityComparer;
};

export const Collection: CollectionNamespace = {
    comparer: Collection_comparer,
    getComparer: Collection_getComparer,
    getEqualityComparer: Collection_getEqualityComparer,
};
