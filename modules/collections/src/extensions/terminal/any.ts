import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Determines whether any element exists (or satisfies `predicate`), short-circuiting on the first match. */
export function sequence_any<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                return true;
            }
        }
        return false;
    };
}
