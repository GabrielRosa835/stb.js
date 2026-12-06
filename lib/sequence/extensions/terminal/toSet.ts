import type { SequenceTransformer } from "../../Sequence";

/** Materializes the sequence into a `Set`. */
export function sequence_toSet<T>(): SequenceTransformer<T, Set<T>>
{
    return (seq) =>
    {
        const result = new Set<T>();
        for (const item of seq)
        {
            result.add(item);
        }
        return result;
    };
}
