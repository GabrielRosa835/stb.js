import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Determines whether two sequences have identical length and equal elements in order. */
export function sequence_sequenceEqual<T>(
    other: globalThis.Iterable<T>,
    comparer: EqualityComparer<T> = EqualityComparer.default<T>()
): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        const left = seq[Symbol.iterator]();
        const right = other[Symbol.iterator]();
        try
        {
            while (true)
            {
                const leftNext = left.next();
                const rightNext = right.next();
                if (leftNext.done !== rightNext.done)
                {
                    return false;
                }
                if (leftNext.done)
                {
                    return true;
                }
                if (!comparer(leftNext.value, rightNext.value))
                {
                    return false;
                }
            }
        }

        finally
        {
            left.return?.();
            right.return?.();
        }
    };
}
