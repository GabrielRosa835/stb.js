import { SequenceIterable, SequenceIterator } from "../../Iterator";
import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Concatenates additional iterables onto the end of the sequence. */
export function sequence_concat<T>(...others: SequenceIterable<T>[]): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const sources: SequenceIterable<T>[] = [seq, ...others];
        for (let i = 0; i < sources.length; i++)
        {
            const iterator = SequenceIterator(sources[i]!);
            try
            {
                while (iterator.moveNext())
                {
                    yield iterator.current;
                }
            }

            finally
            {
                iterator.dispose();
            }
        }
    });
}
