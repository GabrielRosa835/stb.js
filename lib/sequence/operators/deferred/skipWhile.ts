import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Bypasses elements as long as a specified condition is true and yields the remaining elements. */
export function sequence_skipWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
