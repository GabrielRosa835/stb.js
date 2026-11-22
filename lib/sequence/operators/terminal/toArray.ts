import type { SequenceTransformer } from "../../Sequence";

/** Materializes the sequence into an array. */
export function sequence_toArray<T>(): SequenceTransformer<T, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                result.push(iterator.current);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}
