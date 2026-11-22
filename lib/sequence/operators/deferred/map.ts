import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Projects each element of a sequence into a new form. */
export function sequence_map<T, U>(mapper: (value: T, index: number) => U): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                yield mapper(iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
