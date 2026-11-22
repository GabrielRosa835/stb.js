import { SequenceIterable, SequenceIterator } from "../../Iterator";
import { Transformer, Sequence } from "../Sequence";

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
export function flatMap<T, U>(mapper: (value: T, index: number) => SequenceIterable<U>): Transformer<T, Sequence<U>>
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
