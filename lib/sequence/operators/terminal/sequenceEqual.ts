import { EqualityComparer } from "../../../comparisons/EqualityComparer";
import { SequenceIterable, SequenceIterator } from "../../Iterator";
import type { SequenceTransformer } from "../../Sequence";

/** Determines whether two sequences have identical length and equal elements in order. */
export function sequence_sequenceEqual<T>(
    other: SequenceIterable<T>,
    comparer: EqualityComparer<T> = EqualityComparer.Default<T>()
): SequenceTransformer<T, boolean>
{
    return (seq) =>
    {
        const left = seq.iterate();
        const right = SequenceIterator(other);
        try
        {
            while (true)
            {
                const hasLeft = left.moveNext();
                const hasRight = right.moveNext();
                if (hasLeft !== hasRight)
                {
                    return false;
                }
                if (!hasLeft)
                {
                    return true;
                }
                if (!comparer(left.current, right.current))
                {
                    return false;
                }
            }
        }

        finally
        {
            left.dispose();
            right.dispose();
        }
    };
}
