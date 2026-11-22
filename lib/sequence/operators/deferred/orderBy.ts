import { defaultCompare, Transformer, Sequence, toArray } from "../Sequence";

/** Lazily buffers and sorts elements of a sequence on iteration. */
export function orderBy<T>(comparer: (left: T, right: T) => number = defaultCompare): Transformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const items = seq.apply(toArray<T>());
        items.sort(comparer);
        for (let i = 0; i < items.length; i++)
        {
            yield items[i]!;
        }
    });
}
