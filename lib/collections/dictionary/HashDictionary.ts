import { EqualityComparer } from "../../comparisons/EqualityComparer";
import { HashComparer } from "../../comparisons/HashComparer";
import { Extension } from "../../extensions";
import { Maybe } from "../../results/Maybe";
import { Collection } from "../Collection";
import { ReadonlyCollection } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import type { DictionaryBase } from "./Dictionary";
import { DictionaryEntry, KeyValuePair } from "./KeyValuePair";

// TODO: Add a Hashable type
// TODO: Add an Equatable type
// TODO: Add a registry for Hashable/Equatable
// TODO: Add default hashes / comparers for common types

/**
 * Hash-bucketed implementation of {@link Dictionary} powered by a numeric {@link HashComparer}.
 */
export type HashDictionary<TKey = unknown, TValue = unknown> =
    DictionaryBase<TKey, TValue, HashDictionary<TKey, TValue>>;

function HashDictionary_constructor<TKey = unknown, TValue = unknown>(
    comparer: HashComparer<TKey>,
    initialEntries?: SequenceIterable<KeyValuePair<TKey, TValue>>
): HashDictionary<TKey, TValue>
{
    const _buckets = new Map<number, DictionaryEntry<TKey, TValue>[]>();
    const _valueComparer = EqualityComparer.Default<TValue>();
    let _size = 0;

    function get(key: TKey): Maybe<TValue>
    {
        const bucket = _buckets.get(comparer.getHashCode(key));
        if (!bucket)
        {
            return Maybe.None<TValue>();
        }
        for (let i = 0; i < bucket.length; i++)
        {
            const entry = bucket[i]!;
            if (comparer.equals(entry.key, key))
            {
                return Maybe.Some(entry.value);
            }
        }
        return Maybe.None<TValue>();
    }

    function set(key: TKey, value: TValue): void
    {
        const hash = comparer.getHashCode(key);
        const bucket = _buckets.get(hash);
        if (!bucket)
        {
            _buckets.set(hash, [{ key, value }]);
            _size++;
            return;
        }
        for (let i = 0; i < bucket.length; i++)
        {
            const entry = bucket[i]!;
            if (comparer.equals(entry.key, key))
            {
                entry.value = value;
                return;
            }
        }
        bucket.push({ key, value });
        _size++;
    }

    if (initialEntries !== undefined)
    {
        for (const [key, value] of SequenceIterable.values(initialEntries))
        {
            set(key, value);
        }
    }

    function containsKey(key: TKey): boolean
    {
        const bucket = _buckets.get(comparer.getHashCode(key));
        if (!bucket)
        {
            return false;
        }
        for (let i = 0; i < bucket.length; i++)
        {
            if (comparer.equals(bucket[i]!.key, key))
            {
                return true;
            }
        }
        return false;
    }

    function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _valueComparer): boolean
    {
        for (const bucket of _buckets.values())
        {
            for (let i = 0; i < bucket.length; i++)
            {
                if (valueComparer(bucket[i]!.value, value))
                {
                    return true;
                }
            }
        }
        return false;
    }

    function add(item: KeyValuePair<TKey, TValue>): boolean;
    function add(key: TKey, value: TValue): boolean;
    function add(keyOrPair: TKey | KeyValuePair<TKey, TValue>, maybeValue?: TValue): boolean
    {
        let key: TKey;
        let value: TValue;
        if (arguments.length === 1 && KeyValuePair.is<TKey, TValue>(keyOrPair))
        {
            key = keyOrPair[0];
            value = keyOrPair[1];
        }
        else
        {
            key = keyOrPair as TKey;
            value = maybeValue as TValue;
        }
        const hash = comparer.getHashCode(key);
        const bucket = _buckets.get(hash);
        if (!bucket)
        {
            _buckets.set(hash, [{ key, value }]);
            _size++;
            return true;
        }
        for (let i = 0; i < bucket.length; i++)
        {
            if (comparer.equals(bucket[i]!.key, key))
            {
                return false;
            }
        }
        bucket.push({ key, value });
        _size++;
        return true;
    }

    function remove(item: KeyValuePair<TKey, TValue>): boolean;
    function remove(key: TKey): boolean;
    function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
    {
        const isPair = KeyValuePair.is<TKey, TValue>(keyOrPair);
        const key = isPair ? keyOrPair[0] : keyOrPair;
        const hash = comparer.getHashCode(key);
        const bucket = _buckets.get(hash);
        if (!bucket)
        {
            return false;
        }
        for (let i = 0; i < bucket.length; i++)
        {
            const entry = bucket[i]!;
            if (comparer.equals(entry.key, key))
            {
                if (isPair && !_valueComparer(entry.value, keyOrPair[1]))
                {
                    return false;
                }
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
    }

    const _keys = ReadonlyCollection.asView<TKey>(
        function* ()
        {
            for (const bucket of _buckets.values())
            {
                for (let i = 0; i < bucket.length; i++)
                {
                    yield bucket[i]!.key;
                }
            }
        },
        () => _size,
        containsKey,
        comparer
    );

    const _values = ReadonlyCollection.asView<TValue>(
        function* ()
        {
            for (const bucket of _buckets.values())
            {
                for (let i = 0; i < bucket.length; i++)
                {
                    yield bucket[i]!.value;
                }
            }
        },
        () => _size,
        (value) => containsValue(value)
    );

    const instance: HashDictionary<TKey, TValue> = {
        get count(): number { return _size; },
        get keys(): ReadonlyCollection<TKey> { return _keys; },
        get values(): ReadonlyCollection<TValue> { return _values; },
        get,
        set,
        add,
        remove,
        clear(): void
        {
            _buckets.clear();
            _size = 0;
        },
        contains(item: KeyValuePair<TKey, TValue>): boolean
        {
            const found = get(item[0]);
            return found.isPresent && _valueComparer(found.value, item[1]);
        },
        containsKey,
        containsValue,
        [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
        {
            return (function* ()
            {
                for (const bucket of _buckets.values())
                {
                    for (let i = 0; i < bucket.length; i++)
                    {
                        const entry = bucket[i]!;
                        yield [entry.key, entry.value] as KeyValuePair<TKey, TValue>;
                    }
                }
            })();
        },
        apply: <TResult>(extension: Extension<HashDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
    };

    Object.defineProperty(instance, Collection.comparer, {
        value: comparer,
        enumerable: false,
    });

    return instance;
}

type HashDictionaryNamespace = {
    /** Creates a {@link HashDictionary} configured with `comparer` and optionally seeded from `entries`. */
    <TKey = unknown, TValue = unknown>(
        comparer: HashComparer<TKey>,
        entries?: SequenceIterable<KeyValuePair<TKey, TValue>>
    ): HashDictionary<TKey, TValue>;
    /** Creates a {@link HashDictionary} configured with `comparer` containing the provided key-value pairs. */
    of<TKey, TValue>(
        comparer: HashComparer<TKey>,
        ...entries: KeyValuePair<TKey, TValue>[]
    ): HashDictionary<TKey, TValue>;
    /** Creates a string-keyed {@link HashDictionary} from a plain object record using `comparer`. */
    fromRecord<TValue>(
        comparer: HashComparer<string>,
        record: Record<string, TValue>
    ): HashDictionary<string, TValue>;
    /** Creates an empty {@link HashDictionary} configured with `comparer`. */
    empty<TKey, TValue>(comparer: HashComparer<TKey>): HashDictionary<TKey, TValue>;
};

export const HashDictionary: HashDictionaryNamespace = Object.assign(HashDictionary_constructor, {
    of: <TKey, TValue>(
        comparer: HashComparer<TKey>,
        ...entries: KeyValuePair<TKey, TValue>[]
    ): HashDictionary<TKey, TValue> => HashDictionary_constructor(comparer, entries),
    fromRecord: <TValue>(comparer: HashComparer<string>, record: Record<string, TValue>): HashDictionary<string, TValue> =>
        HashDictionary_constructor(comparer, Object.entries(record)),
    empty: <TKey, TValue>(comparer: HashComparer<TKey>): HashDictionary<TKey, TValue> =>
        HashDictionary_constructor<TKey, TValue>(comparer),
});
