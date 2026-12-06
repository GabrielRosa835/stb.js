import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Yields elements from a sequence as long as a specified condition is true. */
export function sequence_takeWhile<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate(item, index++))
            {
                break;
            }
            yield item;
        }
    });
}
