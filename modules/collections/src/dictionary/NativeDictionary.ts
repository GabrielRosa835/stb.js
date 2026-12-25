import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../extensions";
import { Maybe } from "../../../results/src/Maybe";
import { ReadonlyCollection } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import type { DictionaryBase } from "./Dictionary";
import { KeyValuePair } from "./KeyValuePair";

/**
 * Native JS `Map`-backed implementation of {@link Dictionary} with O(1) SameValueZero key lookups.
 */
export type NativeDictionary<TKey = unknown, TValue = unknown> =
    DictionaryBase<TKey, TValue, NativeDictionary<TKey, TValue>>;

function NativeDictionary_constructor<TKey = unknown, TValue = unknown>(
    initialEntries?: SequenceIterable<KeyValuePair<TKey, TValue>>
): NativeDictionary<TKey, TValue>
{
    const _map = initialEntries !== undefined
        ? new Map<TKey, TValue>(SequenceIterable.values(initialEntries))
        : new Map<TKey, TValue>();
    const _defaultValueComparer = EqualityComparer.default<TValue>();

    function get(key: TKey): Maybe<TValue>
    {
        return _map.has(key) ? Maybe.Some(_map.get(key)!) : Maybe.None<TValue>();
    }

    function containsKey(key: TKey): boolean
    {
        return _map.has(key);
    }

    function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _defaultValueComparer): boolean
    {
        for (const existing of _map.values())
        {
            if (valueComparer(existing, value))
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
        if (_map.has(key))
        {
            return false;
        }
        _map.set(key, value);
        return true;
    }

    function remove(item: KeyValuePair<TKey, TValue>): boolean;
    function remove(key: TKey): boolean;
    function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
    {
        if (KeyValuePair.is<TKey, TValue>(keyOrPair))
        {
            const [key, value] = keyOrPair;
            if (_map.has(key) && _defaultValueComparer(_map.get(key)!, value))
            {
                return _map.delete(key);
            }
            return false;
        }
        return _map.delete(keyOrPair);
    }

    const _keys = ReadonlyCollection.asView(
        () => _map.keys(),
        () => _map.size,
        containsKey
    );

    const _values = ReadonlyCollection.asView(
        () => _map.values(),
        () => _map.size,
        (value) => containsValue(value)
    );

    const instance: NativeDictionary<TKey, TValue> = {
        get count(): number { return _map.size; },
        get keys(): ReadonlyCollection<TKey> { return _keys; },
        get values(): ReadonlyCollection<TValue> { return _values; },
        get,
        set(key: TKey, value: TValue): void { _map.set(key, value); },
        add,
        remove,
        clear(): void { _map.clear(); },
        contains(item: KeyValuePair<TKey, TValue>): boolean
        {
            return _map.has(item[0]) && _defaultValueComparer(_map.get(item[0])!, item[1]);
        },
        containsKey,
        containsValue,
        [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>> { return _map.entries(); },
        apply: <TResult>(extension: Extension<NativeDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
    };

    return instance;
}

type NativeDictionaryNamespace = {
    /** Creates a {@link NativeDictionary} optionally seeded from `entries`. */
    <TKey = unknown, TValue = unknown>(entries?: SequenceIterable<KeyValuePair<TKey, TValue>>): NativeDictionary<TKey, TValue>;
    /** Creates a {@link NativeDictionary} containing the provided key-value pairs. */
    of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): NativeDictionary<TKey, TValue>;
    /** Creates a string-keyed {@link NativeDictionary} from a plain object record. */
    fromRecord<TValue>(record: Record<string, TValue>): NativeDictionary<string, TValue>;
    /** Creates an empty {@link NativeDictionary}. */
    empty<TKey, TValue>(): NativeDictionary<TKey, TValue>;
};

export const NativeDictionary: NativeDictionaryNamespace = Object.assign(NativeDictionary_constructor, {
    of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): NativeDictionary<TKey, TValue> =>
        NativeDictionary_constructor(entries),
    fromRecord: <TValue>(record: Record<string, TValue>): NativeDictionary<string, TValue> =>
        NativeDictionary_constructor(Object.entries(record)),
    empty: <TKey, TValue>(): NativeDictionary<TKey, TValue> => NativeDictionary_constructor<TKey, TValue>(),
});
