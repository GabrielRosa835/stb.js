import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Bypasses up to `count` elements at the start of a sequence and yields the remaining elements. */
export function sequence_skip<T>(count: number): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let remaining = count;
        try
        {
            while (remaining > 0 && iterator.moveNext())
            {
                remaining--;
            }
            while (iterator.moveNext())
            {
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
