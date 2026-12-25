import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Determines whether all elements satisfy `predicate`, short-circuiting on the first failure. */
export function sequence_all<T>(predicate: (value: T, index: number) => boolean): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate(item, index++))
            {
                return false;
            }
        }
        return true;
    };
}
