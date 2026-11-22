import type { SequenceTransformer } from "../../Sequence";

/** Materializes the sequence into a `Map` using `keySelector` and optional `valueSelector`. */
export function sequence_toMap<T, K, V = T>(
    keySelector: (item: T) => K,
    valueSelector: (item: T) => V = (item) => item as unknown as V
): SequenceTransformer<T, Map<K, V>>
{
    return (seq) =>
    {
        const result = new Map<K, V>();
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                const item = iterator.current;
                result.set(keySelector(item), valueSelector(item));
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}
