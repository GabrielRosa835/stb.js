import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import { Extension } from "../../../extensions";
import { Maybe } from "../../../results/src/Maybe";
import { Collection } from "../Collection";
import type { ReadonlyCollection, ReadonlyCollectionBase } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import { Dictionary } from "./Dictionary";
import { KeyValuePair } from "./KeyValuePair";

/**
 * Extensible base contract for read-only key-value maps.
 */
export interface ReadonlyDictionaryBase<TKey, TValue, TSelf extends ReadonlyDictionary<TKey, TValue>>
    extends ReadonlyCollectionBase<KeyValuePair<TKey, TValue>, TSelf>
{
    /** Live read-only collection view over all keys in the dictionary. */
    readonly keys: ReadonlyCollection<TKey>;
    /** Live read-only collection view over all values in the dictionary. */
    readonly values: ReadonlyCollection<TValue>;
    /** Looks up the value associated with `key`, wrapped in {@link Maybe}. */
    get(key: TKey): Maybe<TValue>;
    /** Determines whether the dictionary contains an entry for `key`. */
    containsKey(key: TKey): boolean;
    /** Determines whether the dictionary contains an entry whose value equals `value`. */
    containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean;
}

/**
 * A read-only key-value map extending {@link ReadonlyCollection} and {@link Sequence} over {@link KeyValuePair} entries.
 * Inspired by .NET's `IReadOnlyDictionary<TKey, TValue>`.
 */
export type ReadonlyDictionary<TKey = unknown, TValue = unknown> =
    ReadonlyDictionaryBase<TKey, TValue, ReadonlyDictionary<TKey, TValue>>;

/**
 * Creates an isolated {@link ReadonlyDictionary} snapshot copied from `entries`.
 * Automatically preserves a custom key comparer attached to `entries` via {@link Collection.comparer}
 * unless explicitly overridden by `comparer`.
 */
function ReadonlyDictionary_constructor<TKey, TValue>(
    entries: SequenceIterable<KeyValuePair<TKey, TValue>>,
    comparer?: EqualityComparer<TKey> | HashComparer<TKey>
): ReadonlyDictionary<TKey, TValue>
{
    const _resolvedComparer = comparer ?? Collection.getComparer<TKey>(entries);
    const _snapshot = Dictionary<TKey, TValue>(entries, _resolvedComparer);
    const _instance: ReadonlyDictionary<TKey, TValue> = {
        get count(): number
        {
            return _snapshot.count;
        },
        get keys(): ReadonlyCollection<TKey>
        {
            return _snapshot.keys;
        },
        get values(): ReadonlyCollection<TValue>
        {
            return _snapshot.values;
        },
        get(key: TKey): Maybe<TValue>
        {
            return _snapshot.get(key);
        },
        contains(item: KeyValuePair<TKey, TValue>): boolean
        {
            return _snapshot.contains(item);
        },
        containsKey(key: TKey): boolean
        {
            return _snapshot.containsKey(key);
        },
        containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean
        {
            return _snapshot.containsValue(value, valueComparer);
        },
        [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
        {
            return _snapshot[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyDictionary<TKey, TValue>, TResult>): TResult => extension(_instance),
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
 * Creates a live read-only view over an existing dictionary without copying entries
 * or exposing mutating methods.
 */
function ReadonlyDictionary_asView<TKey, TValue>(
    source: ReadonlyDictionary<TKey, TValue>
): ReadonlyDictionary<TKey, TValue>
{
    const inheritedComparer = Collection.getComparer<TKey>(source);
    const _view: ReadonlyDictionary<TKey, TValue> = {
        get count(): number
        {
            return source.count;
        },
        get keys(): ReadonlyCollection<TKey>
        {
            return source.keys;
        },
        get values(): ReadonlyCollection<TValue>
        {
            return source.values;
        },
        get(key: TKey): Maybe<TValue>
        {
            return source.get(key);
        },
        contains(item: KeyValuePair<TKey, TValue>): boolean
        {
            return source.contains(item);
        },
        containsKey(key: TKey): boolean
        {
            return source.containsKey(key);
        },
        containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean
        {
            return source.containsValue(value, valueComparer);
        },
        [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
        {
            return source[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<ReadonlyDictionary<TKey, TValue>, TResult>): TResult => extension(_view),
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

type ReadonlyDictionaryNamespace = {
    /** Creates an isolated {@link ReadonlyDictionary} snapshot copied from `entries`. */
    <TKey, TValue>(
        entries: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): ReadonlyDictionary<TKey, TValue>;
    /** Creates a live read-only view over an existing dictionary. */
    asView: typeof ReadonlyDictionary_asView;
    /** Creates a {@link ReadonlyDictionary} snapshot containing the provided key-value pairs. */
    of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ReadonlyDictionary<TKey, TValue>;
    /** Creates a string-keyed {@link ReadonlyDictionary} snapshot from a plain object record. */
    fromRecord<TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string> | HashComparer<string>
    ): ReadonlyDictionary<string, TValue>;
    /** Creates an empty {@link ReadonlyDictionary}, optionally configured with key `comparer`. */
    empty<TKey, TValue>(
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): ReadonlyDictionary<TKey, TValue>;
};

export const ReadonlyDictionary: ReadonlyDictionaryNamespace = Object.assign(ReadonlyDictionary_constructor, {
    asView: ReadonlyDictionary_asView,
    of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ReadonlyDictionary<TKey, TValue> =>
        ReadonlyDictionary_constructor(entries),
    fromRecord: <TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string> | HashComparer<string>
    ): ReadonlyDictionary<string, TValue> => ReadonlyDictionary_constructor(Object.entries(record), comparer),
    empty: <TKey, TValue>(
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): ReadonlyDictionary<TKey, TValue> => ReadonlyDictionary_constructor([], comparer),
});
