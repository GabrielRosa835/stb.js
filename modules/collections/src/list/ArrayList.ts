import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../extensions";
import { Collection } from "../Collection";
import { SequenceIterable } from "../SequenceIterable";
import type { List } from "./List";
import { ListIndexing } from "./ListIndexing";

/**
 * Array-backed implementation of {@link List} with Proxy-validated numeric indexing.
 */
export type ArrayList<T = unknown> = List<T>;

function ArrayList_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArrayList<T>;
function ArrayList_constructor<T = unknown>(comparer: EqualityComparer<T>): ArrayList<T>;
function ArrayList_constructor<T = unknown>(
    itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
    maybeComparer?: EqualityComparer<T>
): ArrayList<T>
{
    let _items: T[];
    let _customComparer: EqualityComparer<T> | undefined;

    if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
    {
        _items = [];
        _customComparer = itemsOrComparer as EqualityComparer<T>;
    }
    else
    {
        _items = itemsOrComparer !== undefined ? Array.from(SequenceIterable.values(itemsOrComparer as SequenceIterable<T>)) : [];
        _customComparer = maybeComparer;
    }

    const _comparer = _customComparer ?? EqualityComparer.default<T>();
    let proxy!: ArrayList<T>;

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
        add(item: T): boolean
        {
            _items.push(item);
            return true;
        },
        remove(item: T): boolean
        {
            const idx = indexOf(item);
            if (idx === -1)
            {
                return false;
            }
            _items.splice(idx, 1);
            return true;
        },
        clear(): void
        {
            _items.length = 0;
        },
        contains(item: T): boolean
        {
            return indexOf(item) !== -1;
        },
        indexOf,
        insert(index: number, item: T): void
        {
            ListIndexing.assert(index, _items.length, true);
            _items.splice(index, 0, item);
        },
        removeAt(index: number): void
        {
            ListIndexing.assert(index, _items.length, false);
            _items.splice(index, 1);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _items[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<List<T>, TResult>): TResult => extension(proxy),
    };

    if (_customComparer !== undefined)
    {
        Object.defineProperty(target, Collection.comparer, {
            value: _customComparer,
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
        set(_obj, prop, value)
        {
            const index = ListIndexing.parse(prop);
            if (index !== null)
            {
                ListIndexing.assert(index, _items.length, false);
                _items[index] = value;
                return true;
            }
            throw new TypeError(`Cannot assign to property "${String(prop)}" on ArrayList.`);
        },
        deleteProperty(_obj, prop)
        {
            throw new TypeError(`Cannot delete property "${String(prop)}" from ArrayList; use removeAt(index) instead.`);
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
    }) as ArrayList<T>;

    return proxy;
}

type ArrayListNamespace = {
    /** Creates an {@link ArrayList} optionally seeded from `items` and using `comparer` for equality lookups. */
    <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArrayList<T>;
    /** Creates an empty {@link ArrayList} using `comparer` for equality lookups. */
    <T = unknown>(comparer: EqualityComparer<T>): ArrayList<T>;
    /** Creates an {@link ArrayList} containing the provided items. */
    of<T>(...items: T[]): ArrayList<T>;
    /** Creates an empty {@link ArrayList}, optionally configured with `comparer`. */
    empty<T>(comparer?: EqualityComparer<T>): ArrayList<T>;
};

export const ArrayList: ArrayListNamespace = Object.assign(ArrayList_constructor, {
    of: <T>(...items: T[]): ArrayList<T> => ArrayList_constructor(items),
    empty: <T>(comparer?: EqualityComparer<T>): ArrayList<T> =>
        comparer ? ArrayList_constructor<T>(comparer) : ArrayList_constructor<T>(),
});
