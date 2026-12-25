import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../../extensions";
import { Dictionary } from "../../dictionary/Dictionary";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a {@link Dictionary} using `keySelector`, optional `valueSelector`, and optional key comparer. */
export function sequence_toDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue,
    comparer?: EqualityComparer<TKey> | HashComparer<TKey>
): FluentExtension<Sequence<T>, Dictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = comparer ? Dictionary<TKey, TValue>(comparer) : Dictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}
