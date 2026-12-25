import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../extensions";
import { Collection } from "../Collection";
import { SequenceIterable } from "../SequenceIterable";
import type { UniqueSetBase } from "./UniqueSet";

/**
 * Array-backed implementation of {@link UniqueSet} performing linear comparisons using an {@link EqualityComparer}.
 */
export type ArraySet<T = unknown> = UniqueSetBase<T, ArraySet<T>>;

function ArraySet_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArraySet<T>;
function ArraySet_constructor<T = unknown>(comparer: EqualityComparer<T>): ArraySet<T>;
function ArraySet_constructor<T = unknown>(
    itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
    maybeComparer?: EqualityComparer<T>
): ArraySet<T>
{
    let initialItems: SequenceIterable<T> | undefined;
    let customComparer: EqualityComparer<T> | undefined;

    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
    {
        customComparer = itemsOrComparer as EqualityComparer<T>;
    }
    else
    {
        initialItems = itemsOrComparer as SequenceIterable<T> | undefined;
        customComparer = maybeComparer;
    }

    const _comparer = customComparer ?? EqualityComparer.default<T>();
    const _items: T[] = [];

    function add(item: T): boolean
    {
        for (let i = 0; i < _items.length; i++)
        {
            if (_comparer(_items[i]!, item))
            {
                return false;
            }
        }
        _items.push(item);
        return true;
    }

    if (initialItems !== undefined)
    {
        for (const item of SequenceIterable.values(initialItems))
        {
            add(item);
        }
    }

    const instance: ArraySet<T> = {
        get count(): number { return _items.length; },
        add,
        remove(item: T): boolean
        {
            for (let i = 0; i < _items.length; i++)
            {
                if (_comparer(_items[i]!, item))
                {
                    _items.splice(i, 1);
                    return true;
                }
            }
            return false;
        },
        clear(): void
        {
            _items.length = 0;
        },
        contains(item: T): boolean
        {
            for (let i = 0; i < _items.length; i++)
            {
                if (_comparer(_items[i]!, item))
                {
                    return true;
                }
            }
            return false;
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _items[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ArraySet<T>, TResult>): TResult => extension(instance),
    };

    if (customComparer !== undefined)
    {
        Object.defineProperty(instance, Collection.comparer, {
            value: customComparer,
            enumerable: false,
        });
    }

    return instance;
}

type ArraySetNamespace = {
    /** Creates an {@link ArraySet} optionally seeded from `items` and using an optional equality `comparer`. */
    <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArraySet<T>;
    /** Creates an empty {@link ArraySet} configured with `comparer`. */
    <T = unknown>(comparer: EqualityComparer<T>): ArraySet<T>;
    /** Creates an {@link ArraySet} containing the provided items using default equality. */
    of<T>(...items: T[]): ArraySet<T>;
    /** Creates an empty {@link ArraySet}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T>): ArraySet<T>;
};

export const ArraySet: ArraySetNamespace = Object.assign(ArraySet_constructor, {
    of: <T>(...items: T[]): ArraySet<T> => ArraySet_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T>): ArraySet<T> =>
        comparer ? ArraySet_constructor<T>(comparer) : ArraySet_constructor<T>(),
});
