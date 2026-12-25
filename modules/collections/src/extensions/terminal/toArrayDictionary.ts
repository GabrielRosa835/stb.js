import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../../extensions";
import { ArrayDictionary } from "../../dictionary/ArrayDictionary";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into an {@link ArrayDictionary} using `keySelector`, optional `valueSelector`, and optional {@link EqualityComparer}. */
export function sequence_toArrayDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue,
    comparer?: EqualityComparer<TKey>
): FluentExtension<Sequence<T>, ArrayDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = comparer ? ArrayDictionary<TKey, TValue>(comparer) : ArrayDictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}
