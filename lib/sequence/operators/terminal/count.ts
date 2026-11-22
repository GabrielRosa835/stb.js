import type { SequenceTransformer } from "../../Sequence";

/** Counts elements in the sequence, optionally matching `predicate`. */
export function sequence_count<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, number>
{
    return (seq) =>
    {
        let total = 0;
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    total++;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
        return total;
    };
}
