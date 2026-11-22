import type { SequenceTransformer } from "../../Sequence";

/** Materializes the sequence into an array. */
export function sequence_toArray<T>(): SequenceTransformer<T, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        for (const item of seq)
        {
            result.push(item);
        }
        return result;
    };
}
