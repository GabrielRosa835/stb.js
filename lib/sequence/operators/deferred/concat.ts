import { SequenceIterable, SequenceIterator } from "../../Iterator";
import { Transformer, Sequence } from "../Sequence";

/** Concatenates additional iterables onto the end of the sequence. */
export function concat<T>(...others: SequenceIterable<T>[]): Transformer<T, Sequence<T>>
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
