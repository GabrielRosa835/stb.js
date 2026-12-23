import { HashComparer } from "../../comparisons/HashComparer";
import { Extension } from "../../extensions";
import { Collection } from "../Collection";
import { SequenceIterable } from "../SequenceIterable";
import type { UniqueSetBase } from "./UniqueSet";

/**
 * Hash-bucketed implementation of {@link UniqueSet} powered by a numeric {@link HashComparer}.
 */
export type HashSet<T = unknown> = UniqueSetBase<T, HashSet<T>>;

function HashSet_constructor<T = unknown>(comparer: HashComparer<T>, initialItems?: SequenceIterable<T>): HashSet<T>
{
    const _buckets = new Map<number, T[]>();
    let _size = 0;

    function add(item: T): boolean
    {
        const hash = comparer.getHashCode(item);
        const bucket = _buckets.get(hash);
        if (!bucket)
        {
            _buckets.set(hash, [item]);
            _size++;
            return true;
        }
        for (let i = 0; i < bucket.length; i++)
        {
            if (comparer.equals(bucket[i]!, item))
            {
                return false;
            }
        }
        bucket.push(item);
        _size++;
        return true;
    }

    if (initialItems !== undefined)
    {
        for (const item of SequenceIterable.values(initialItems))
        {
            add(item);
        }
    }

    const instance: HashSet<T> = {
        get count(): number { return _size; },
        add,
        remove(item: T): boolean
        {
            const hash = comparer.getHashCode(item);
            const bucket = _buckets.get(hash);
            if (!bucket)
            {
                return false;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                if (comparer.equals(bucket[i]!, item))
                {
                    bucket.splice(i, 1);
                    _size--;
                    if (bucket.length === 0)
                    {
                        _buckets.delete(hash);
                    }
                    return true;
                }
            }
            return false;
        },
        clear(): void
        {
            _buckets.clear();
            _size = 0;
        },
        contains(item: T): boolean
        {
            const bucket = _buckets.get(comparer.getHashCode(item));
            if (!bucket)
            {
                return false;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                if (comparer.equals(bucket[i]!, item))
                {
                    return true;
                }
            }
            return false;
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return (function* ()
            {
                for (const bucket of _buckets.values())
                {
                    for (let i = 0; i < bucket.length; i++)
                    {
                        yield bucket[i]!;
                    }
                }
            })();
        },
        apply: <TResult>(extension: Extension<HashSet<T>, TResult>): TResult => extension(instance),
    };

    Object.defineProperty(instance, Collection.comparer, {
        value: comparer,
        enumerable: false,
    });

    return instance;
}

type HashSetNamespace = {
    /** Creates a {@link HashSet} configured with `comparer` and optionally seeded from `items`. */
    <T = unknown>(comparer: HashComparer<T>, items?: SequenceIterable<T>): HashSet<T>;
    /** Creates a {@link HashSet} configured with `comparer` containing the provided items. */
    of<T>(comparer: HashComparer<T>, ...items: T[]): HashSet<T>;
    /** Creates an empty {@link HashSet} configured with `comparer`. */
    empty<T>(comparer: HashComparer<T>): HashSet<T>;
};

export const HashSet: HashSetNamespace = Object.assign(HashSet_constructor, {
    of: <T>(comparer: HashComparer<T>, ...items: T[]): HashSet<T> => HashSet_constructor(comparer, items),
    empty: <T>(comparer: HashComparer<T>): HashSet<T> => HashSet_constructor<T>(comparer),
});
