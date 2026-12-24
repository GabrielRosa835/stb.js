/**
 * Immutable key-value tuple yielded by {@link Dictionary} and {@link ReadonlyDictionary} iterations.
 */
export type KeyValuePair<TKey = unknown, TValue = unknown> = readonly [key: TKey, value: TValue];

function KeyValuePair_is<TKey, TValue>(origin: unknown): origin is KeyValuePair<TKey, TValue> {
    return Array.isArray(origin) && origin.length === 2;
}

type KeyValuePairNamespace = {
    is: typeof KeyValuePair_is,
}

export const KeyValuePair: KeyValuePairNamespace = {
    is: KeyValuePair_is,
};

export type DictionaryEntry<TKey = unknown, TValue = unknown> = { key: TKey, value: TValue; };