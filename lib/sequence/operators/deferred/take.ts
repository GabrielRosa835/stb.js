import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Yields up to `count` contiguous elements from the start of a sequence. */
export function sequence_take<T>(count: number): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        if (count <= 0)
        {
            return;
        }
        const iterator = seq.iterate();
        let remaining = count;
        try
        {
            while (remaining > 0 && iterator.moveNext())
            {
                yield iterator.current;
                remaining--;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
