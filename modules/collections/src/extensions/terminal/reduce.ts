import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Accumulates a single value over the sequence starting from `initialValue`. */
export function sequence_reduce<T, Acc>(
    reducer: (accumulator: Acc, value: T, index: number) => Acc,
    initialValue: Acc
): Extension<Sequence<T>, Acc>
{
    return (seq) =>
    {
        let acc = initialValue;
        let index = 0;
        for (const item of seq)
        {
            acc = reducer(acc, item, index++);
        }
        return acc;
    };
}
