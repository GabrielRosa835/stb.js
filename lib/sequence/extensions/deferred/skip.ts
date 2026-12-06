import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Bypasses up to `count` elements at the start of a sequence and yields the remaining elements. */
export function sequence_skip<T>(count: number): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let remaining = count;
        for (const item of seq)
        {
            if (remaining > 0)
            {
                remaining--;
                continue;
            }
            yield item;
        }
    });
}
