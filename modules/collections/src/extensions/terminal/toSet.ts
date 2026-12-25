import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a `Set`. */
export function sequence_toSet<T>(): Extension<Sequence<T>, Set<T>>
{
    return (seq) =>
    {
        const result = new Set<T>();
        for (const item of seq)
        {
            result.add(item);
        }
        return result;
    };
}
