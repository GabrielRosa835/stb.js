import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Yields elements from a sequence as long as a specified condition is true. */
export function sequence_takeWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext() && predicate(iterator.current, index++))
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
