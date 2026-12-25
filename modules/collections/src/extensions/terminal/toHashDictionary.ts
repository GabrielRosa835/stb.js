import { HashComparer } from "../../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../../extensions";
import { HashDictionary } from "../../dictionary/HashDictionary";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a {@link HashDictionary} using the required {@link HashComparer}, `keySelector`, and optional `valueSelector`. */
export function sequence_toHashDictionary<T, TKey, TValue = T>(
    comparer: HashComparer<TKey>,
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue
): FluentExtension<Sequence<T>, HashDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = HashDictionary<TKey, TValue>(comparer);
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}
