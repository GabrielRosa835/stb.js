import { Comparer } from "../../../comparisons/Comparer";
import { Sequence, type SequenceTransformer } from "../../Sequence";
import { sequence_toArray } from "../terminal/toArray";

/** Lazily buffers and sorts elements of a sequence on iteration. */
export function sequence_orderBy<T>(comparer: Comparer<T> = Comparer.Default<T>()): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const items = seq.apply(sequence_toArray<T>());
        items.sort(comparer);
        for (let i = 0; i < items.length; i++)
        {
            yield items[i]!;
        }
    });
}
