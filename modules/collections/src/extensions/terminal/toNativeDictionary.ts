import { FluentExtension } from "../../../../extensions";
import { NativeDictionary } from "../../dictionary/NativeDictionary";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a {@link NativeDictionary} using `keySelector` and optional `valueSelector`. */
export function sequence_toNativeDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue
): FluentExtension<Sequence<T>, NativeDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = NativeDictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}
