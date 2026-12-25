import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import { Maybe } from "../../../results/src/Maybe";
import type { CollectionBase } from "../Collection";
import type { ReadonlyCollection } from "../ReadonlyCollection";
import { SequenceIterable } from "../SequenceIterable";
import { ArrayDictionary } from "./ArrayDictionary";
import { HashDictionary } from "./HashDictionary";
import { KeyValuePair } from "./KeyValuePair";
import { NativeDictionary } from "./NativeDictionary";

/**
 * Extensible base contract for mutable key-value maps.
 */
export interface DictionaryBase<TKey, TValue, TSelf extends Dictionary<TKey, TValue>>
    extends CollectionBase<KeyValuePair<TKey, TValue>, TSelf>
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
    /** Inserts or replaces the value associated with `key`. */
    set(key: TKey, value: TValue): void;
    /** Inserts `(key, value)` only if `key` is not already present, returning `true` when inserted. */
    add(item: KeyValuePair<TKey, TValue>): boolean;
    /** Inserts `(key, value)` only if `key` is not already present, returning `true` when inserted. */
    add(key: TKey, value: TValue): boolean;
    /** Removes the entry matching both `key` and `value` in `item`, returning `true` if removed. */
    remove(item: KeyValuePair<TKey, TValue>): boolean;
    /** Removes the entry for `key`, returning `true` if found and removed. */
    remove(key: TKey): boolean;
}

/**
 * A mutable key-value map extending {@link Collection} and {@link Sequence}.
 * Inspired by .NET's `Dictionary<TKey, TValue>` with `Maybe`-first lookups.
 */
export type Dictionary<TKey = unknown, TValue = unknown> = DictionaryBase<TKey, TValue, Dictionary<TKey, TValue>>;

function Dictionary_constructor<TKey = unknown, TValue = unknown>(
    entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
    comparer?: EqualityComparer<TKey> | HashComparer<TKey>
): Dictionary<TKey, TValue>;
function Dictionary_constructor<TKey = unknown, TValue = unknown>(
    comparer: EqualityComparer<TKey> | HashComparer<TKey>
): Dictionary<TKey, TValue>;
function Dictionary_constructor<TKey = unknown, TValue = unknown>(
    entriesOrComparer?: SequenceIterable<KeyValuePair<TKey, TValue>> | EqualityComparer<TKey> | HashComparer<TKey>,
    maybeComparer?: EqualityComparer<TKey> | HashComparer<TKey>
): Dictionary<TKey, TValue>
{
    let initialEntries: SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
    let comparer: EqualityComparer<TKey> | HashComparer<TKey> | undefined;

    const isComparerFirst =
        HashComparer.isHashComparer<TKey>(entriesOrComparer) ||
        (typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0);

    if (isComparerFirst)
    {
        comparer = entriesOrComparer as EqualityComparer<TKey> | HashComparer<TKey>;
    }
    else
    {
        initialEntries = entriesOrComparer as SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
        comparer = maybeComparer;
    }

    if (!comparer)
    {
        return NativeDictionary(initialEntries);
    }
    if (HashComparer.isHashComparer<TKey>(comparer))
    {
        return HashDictionary(comparer, initialEntries);
    }
    return ArrayDictionary(initialEntries, comparer);
}

type DictionaryNamespace = {
    /** Creates a {@link Dictionary} (dispatching to `NativeDictionary`, `HashDictionary`, or `ArrayDictionary`), optionally seeded from `entries` and using an optional key comparer. */
    <TKey = unknown, TValue = unknown>(
        entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>;
    /** Creates an empty {@link Dictionary} configured with key `comparer`. */
    <TKey = unknown, TValue = unknown>(
        comparer: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>;
    /** Creates a {@link Dictionary} containing the provided key-value pairs. */
    of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): Dictionary<TKey, TValue>;
    /** Creates a string-keyed {@link Dictionary} from a plain object record. */
    fromRecord<TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string> | HashComparer<string>
    ): Dictionary<string, TValue>;
    /** Creates an empty {@link Dictionary}, optionally configured with key `comparer`. */
    empty<TKey, TValue>(
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>;
};

export const Dictionary: DictionaryNamespace = Object.assign(Dictionary_constructor, {
    of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): Dictionary<TKey, TValue> =>
        Dictionary_constructor(entries),
    fromRecord: <TValue>(
        record: Record<string, TValue>,
        comparer?: EqualityComparer<string> | HashComparer<string>
    ): Dictionary<string, TValue> => Dictionary_constructor(Object.entries(record), comparer),
    empty: <TKey, TValue>(
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue> =>
        comparer ? Dictionary_constructor<TKey, TValue>(comparer) : Dictionary_constructor<TKey, TValue>(),
});
