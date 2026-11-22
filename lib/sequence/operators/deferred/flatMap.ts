import { SequenceIterable, SequenceIterator } from "../../Iterator";
import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
export function sequence_flatMap<T, U>(mapper: (value: T, index: number) => SequenceIterable<U>): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        const outer = seq.iterate();
        let index = 0;
        try
        {
            while (outer.moveNext())
            {
                const inner = SequenceIterator(mapper(outer.current, index++));
                try
                {
                    while (inner.moveNext())
                    {
                        yield inner.current;
                    }
                }

                finally
                {
                    inner.dispose();
                }
            }
        }

        finally
        {
            outer.dispose();
        }
    });
}
