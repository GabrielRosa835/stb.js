import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into an array. */
export function sequence_toArray<T>(): Extension<Sequence<T>, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        for (const item of seq)
        {
            result.push(item);
        }
        return result;
    };
}
