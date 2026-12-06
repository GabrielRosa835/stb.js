import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Yields up to `count` contiguous elements from the start of a sequence. */
export function sequence_take<T>(count: number): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        if (count <= 0)
        {
            return;
        }
        let remaining = count;
        for (const item of seq)
        {
            yield item;
            remaining--;
            if (remaining <= 0)
            {
                break;
            }
        }
    });
}
