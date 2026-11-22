import type { SequenceTransformer } from "../../Sequence";

/** Accumulates a single value over the sequence starting from `initialValue`. */
export function sequence_reduce<T, Acc>(
    reducer: (accumulator: Acc, value: T, index: number) => Acc,
    initialValue: Acc
): SequenceTransformer<T, Acc>
{
    return (seq) =>
    {
        let acc = initialValue;
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                acc = reducer(acc, iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return acc;
    };
}
