import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Bypasses elements as long as a specified condition is true and yields the remaining elements. */
export function sequence_skipWhile<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        let skipping = true;
        for (const item of seq)
        {
            if (skipping)
            {
                if (predicate(item, index++))
                {
                    continue;
                }
                skipping = false;
            }
            yield item;
        }
    });
}
