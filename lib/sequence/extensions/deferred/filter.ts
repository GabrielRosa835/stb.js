import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Filters elements of a sequence based on a predicate. */
export function sequence_filter<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            if (predicate(item, index++))
            {
                yield item;
            }
        }
    });
}
