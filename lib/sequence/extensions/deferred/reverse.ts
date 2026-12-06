import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";
import { sequence_toArray } from "../terminal/toArray";

/** Lazily buffers and reverses the order of elements on iteration. */
export function sequence_reverse<T>(): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        const items = seq.apply(sequence_toArray<T>());
        for (let i = items.length - 1; i >= 0; i--)
        {
            yield items[i]!;
        }
    });
}
