import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Filters elements of a sequence based on a predicate. */
export function sequence_filter<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
