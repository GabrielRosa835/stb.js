import { Comparer } from "../../../../comparisons/src/Comparer";
import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { sequence_toArray } from "../terminal/toArray";

/** Lazily buffers and sorts elements of a sequence on iteration. */
export function sequence_orderBy<T>(comparer: Comparer<T> = Comparer.default<T>())
    : FluentExtension<Sequence<T>, Sequence<T>>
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
