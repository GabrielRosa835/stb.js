import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Yields elements from a sequence as long as a specified condition is true. */
export function sequence_takeWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
