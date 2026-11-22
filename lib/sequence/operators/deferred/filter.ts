import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Filters elements of a sequence based on a predicate. */
export function sequence_filter<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (predicate(iterator.current, index++))
                {
                    yield iterator.current;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
