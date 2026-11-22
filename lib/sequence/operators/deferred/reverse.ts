import { Transformer, Sequence, toArray } from "../Sequence";

/** Lazily buffers and reverses the order of elements on iteration. */
export function reverse<T>(): Transformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const items = seq.apply(toArray<T>());
        for (let i = items.length - 1; i >= 0; i--)
        {
            yield items[i]!;
        }
    });
}
