import { Extension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Counts elements in the sequence, optionally matching `predicate`. */
export function sequence_count<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, number>
{
    return (seq) =>
    {
        let total = 0;
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                total++;
            }
        }
        return total;
    };
}
