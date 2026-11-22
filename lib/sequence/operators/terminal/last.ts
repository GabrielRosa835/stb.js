import { Maybe } from "../../../results/Maybe";
import type { SequenceTransformer } from "../../Sequence";

/** Returns the last element (optionally matching `predicate`) wrapped in {@link Maybe}. */
export function sequence_last<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        let result = Maybe.None<T>();
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    result = Maybe.Some(iterator.current);
                }
            }
            return result;
        }

        finally
        {
            iterator.dispose();
        }
    };
}
