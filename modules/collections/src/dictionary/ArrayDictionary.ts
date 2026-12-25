import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../extensions";
import { Maybe } from "../../../results/src/Maybe";
import { Collection } from "../Collection";
import { ReadonlyCollection } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import type { DictionaryBase } from "./Dictionary";
import { DictionaryEntry, KeyValuePair } from "./KeyValuePair";

/**
 * Array-backed implementation of {@link Dictionary} performing linear key comparisons
 * using an optional {@link EqualityComparer}.
 */
export type ArrayDictionary<TKey = unknown, TValue = unknown> =
    DictionaryBase<TKey, TValue, ArrayDictionary<TKey, TValue>>;

function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
    entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
    comparer?: EqualityComparer<TKey>
): ArrayDictionary<TKey, TValue>;
function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
    comparer: EqualityComparer<TKey>
): ArrayDictionary<TKey, TValue>;
function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
    entriesOrComparer?: SequenceIterable<KeyValuePair<TKey, TValue>> | EqualityComparer<TKey>,
    maybeComparer?: EqualityComparer<TKey>
): ArrayDictionary<TKey, TValue>
{
    let initialEntries: SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
    let customComparer: EqualityComparer<TKey> | undefined;

    if (typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0)
    {
        customComparer = entriesOrComparer as EqualityComparer<TKey>;
    }
    else
    {
        initialEntries = entriesOrComparer as SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
        customComparer = maybeComparer;
    }

    const _comparer = customComparer ?? EqualityComparer.default<TKey>();
    const _entries: DictionaryEntry<TKey, TValue>[] = [];
    const _defaultValueComparer = EqualityComparer.default<TValue>();

    function get(key: TKey): Maybe<TValue>
    {
        for (let i = 0; i < _entries.length; i++)
        {
            const entry = _entries[i]!;
            if (_comparer(entry.key, key))
            {
                return Maybe.Some(entry.value);
            }
        }
        return Maybe.None<TValue>();
    }

    function set(key: TKey, value: TValue): void
    {
        for (let i = 0; i < _entries.length; i++)
        {
            const entry = _entries[i]!;
            if (_comparer(entry.key, key))
            {
                entry.value = value;
                return;
            }
        }
        _entries.push({ key, value });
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
        for (let i = 0; i < _entries.length; i++)
        {
            if (_comparer(_entries[i]!.key, key))
            {
                return true;
            }
        }
        return false;
    }

    function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _defaultValueComparer): boolean
    {
        for (let i = 0; i < _entries.length; i++)
        {
            if (valueComparer(_entries[i]!.value, value))
            {
                return true;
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
        for (let i = 0; i < _entries.length; i++)
        {
            if (_comparer(_entries[i]!.key, key))
            {
                return false;
            }
        }
        _entries.push({ key, value });
        return true;
    }

    function remove(item: KeyValuePair<TKey, TValue>): boolean;
    function remove(key: TKey): boolean;
    function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
    {
        const isPair = KeyValuePair.is<TKey, TValue>(keyOrPair);
        const key = isPair ? keyOrPair[0] : keyOrPair;
        for (let i = 0; i < _entries.length; i++)
        {
            const entry = _entries[i]!;
            if (_comparer(entry.key, key))
            {
                if (isPair && !_defaultValueComparer(entry.value, keyOrPair[1]))
                {
                    return false;
                }
                _entries.splice(i, 1);
                return true;
            }
        }
        return false;
    }

    const _keys = ReadonlyCollection.asView<TKey>(
        function* ()
        {
            for (let i = 0; i < _entries.length; i++)
            {
                yield _entries[i]!.key;
            }
        },
        () => _entries.length,
        containsKey,
        customComparer
    );

    const _values = ReadonlyCollection.asView<TValue>(
        function* ()
        {
            for (let i = 0; i < _entries.length; i++)
            {
                yield _entries[i]!.value;
            }
        },
        () => _entries.length,
        (value) => containsValue(value)
    );

    const instance: ArrayDictionary<TKey, TValue> = {
        get count(): number { return _entries.length; },
        get keys(): ReadonlyCollection<TKey> { return _keys; },
        get values(): ReadonlyCollection<TValue> { return _values; },
        get,
        set,
        add,
        remove,
        clear(): void { _entries.length = 0; },
        contains(item: KeyValuePair<TKey, TValue>): boolean
        {
            const found = get(item[0]);
            return found.isPresent && _defaultValueComparer(found.value, item[1]);
        },
        containsKey,
        containsValue,
        [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
        {
            return (function* ()
            {
                for (let i = 0; i < _entries.length; i++)
                {
                    const entry = _entries[i]!;
                    yield [entry.key, entry.value] as KeyValuePair<TKey, TValue>;
                }
            })();
        },
        apply: <TResult>(extension: Extension<ArrayDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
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

type ArrayDictionaryNamespace = {
    /** Creates an {@link ArrayDictionary} optionally seeded from `entries` and using an optional key equality `comparer`. */
    <TKey = unknown, TValue = unknown>(
        entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey>
    ): ArrayDictionary<TKey, TValue>;
    /** Creates an empty {@link ArrayDictionary} configured with key `comparer`. */
    <TKey = unknown, TValue = unknown>(comparer: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue>;
    /** Creates an {@link ArrayDictionary} containing the provided key-value pairs. */
    of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ArrayDictionary<TKey, TValue>;
    /** Creates a string-keyed {@link ArrayDictionary} from a plain object record. */
    fromRecord<TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string>
    ): ArrayDictionary<string, TValue>;
    /** Creates an empty {@link ArrayDictionary}, optionally configured with key `comparer`. */
    empty<TKey, TValue>(comparer?: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue>;
};

export const ArrayDictionary: ArrayDictionaryNamespace = Object.assign(ArrayDictionary_constructor, {
    of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ArrayDictionary<TKey, TValue> =>
        ArrayDictionary_constructor(entries),
    fromRecord: <TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string>
    ): ArrayDictionary<string, TValue> => ArrayDictionary_constructor(Object.entries(record), comparer),
    empty: <TKey, TValue>(comparer?: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue> =>
        comparer ? ArrayDictionary_constructor<TKey, TValue>(comparer) : ArrayDictionary_constructor<TKey, TValue>(),
});
