import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Bypasses elements as long as a specified condition is true and yields the remaining elements. */
export function sequence_skipWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        let skipping = true;
        try
        {
            while (iterator.moveNext())
            {
                if (skipping)
                {
                    if (predicate(iterator.current, index++))
                    {
                        continue;
                    }
                    skipping = false;
                }
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
