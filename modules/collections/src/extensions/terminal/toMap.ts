import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a `Map` using `keySelector` and optional `valueSelector`. */
export function sequence_toMap<T, K, V = T>(
    keySelector: (item: T) => K,
    valueSelector: (item: T) => V = (item) => item as unknown as V
): Extension<Sequence<T>, Map<K, V>>
{
    return (seq) =>
    {
        const result = new Map<K, V>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}
