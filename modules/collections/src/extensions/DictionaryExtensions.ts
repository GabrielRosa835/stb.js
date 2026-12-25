import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../extensions";
import { ReadonlyDictionary } from "../dictionary/ReadonlyDictionary";

/**
 * Converts a dictionary into a {@link ReadonlyDictionary}.
 * By default (`view = false`), returns an isolated snapshot copy preserving any inherited key comparer
 * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
 */
function dictionary_asReadonly<TKey, TValue>(
    view: boolean = false,
    comparer?: EqualityComparer<TKey> | HashComparer<TKey>
): FluentExtension<ReadonlyDictionary<TKey, TValue>, ReadonlyDictionary<TKey, TValue>>
{
    return (dictionary) => view ? ReadonlyDictionary.asView(dictionary) : ReadonlyDictionary(dictionary, comparer);
}

/**
 * Aggregated namespace of {@link Dictionary} / {@link ReadonlyDictionary} extensions.
 */
export const DictionaryExtensions =
{
    asReadonly: dictionary_asReadonly,
};

export type DictionaryExtensions = typeof DictionaryExtensions;
