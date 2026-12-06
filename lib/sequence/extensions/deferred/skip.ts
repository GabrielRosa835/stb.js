import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Bypasses up to `count` elements at the start of a sequence and yields the remaining elements. */
export function sequence_skip<T>(count: number): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
