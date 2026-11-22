import { SequenceIterable, SequenceIterator } from "../../Iterator";
import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Combines elements of two sequences pairwise until either sequence ends. */
export function sequence_zip<T, U, R = [T, U]>(
    other: SequenceIterable<U>,
    combiner: (left: T, right: U) => R = (left, right) => [left, right] as unknown as R
): SequenceTransformer<T, Sequence<R>>
{
    return (seq) => Sequence<R>(function* ()
    {
        const leftIter = seq.iterate();
        const rightIter = SequenceIterator(other);
        try
        {
            while (leftIter.moveNext() && rightIter.moveNext())
            {
                yield combiner(leftIter.current, rightIter.current);
            }
        }

        finally
        {
            leftIter.dispose();
            rightIter.dispose();
        }
    });
}
