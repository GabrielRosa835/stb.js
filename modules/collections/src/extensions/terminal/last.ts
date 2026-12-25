import { Extension } from "../../../../extensions";
import { Maybe } from "../../../../results/src/Maybe";
import { Sequence } from "../../Sequence";

/** Returns the last element (optionally matching `predicate`) wrapped in {@link Maybe}. */
export function sequence_last<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        let result = Maybe.None<T>();
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                result = Maybe.Some(item);
            }
        }
        return result;
    };
}
