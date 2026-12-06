import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Combines elements of two sequences pairwise until either sequence ends. */
export function sequence_zip<T, U, R = [T, U]>(
    other: globalThis.Iterable<U>,
    combiner: (left: T, right: U) => R = (left, right) => [left, right] as unknown as R
): FluentExtension<Sequence<T>, Sequence<R>>
{
    return (seq) => Sequence.create<R>(function* ()
    {
        const leftIter = seq[Symbol.iterator]();
        const rightIter = other[Symbol.iterator]();
        try
        {
            while (true)
            {
                const left = leftIter.next();
                const right = rightIter.next();
                if (left.done || right.done)
                {
                    break;
                }
                yield combiner(left.value, right.value);
            }
        }

        finally
        {
            leftIter.return?.();
            rightIter.return?.();
        }
    });
}
