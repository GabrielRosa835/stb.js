import { Extension } from "../../../../extensions";
import { Maybe } from "../../../../results/src/Maybe";
import { Sequence } from "../../Sequence";

/** Returns the first element (optionally matching `predicate`) wrapped in {@link Maybe}, short-circuiting on match. */
export function sequence_first<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                return Maybe.Some(item);
            }
        }
        return Maybe.None<T>();
    };
}
