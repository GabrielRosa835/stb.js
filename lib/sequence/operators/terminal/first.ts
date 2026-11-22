import { Maybe } from "../../../results/Maybe";
import type { SequenceTransformer } from "../../Sequence";

/** Returns the first element (optionally matching `predicate`) wrapped in {@link Maybe}, short-circuiting on match. */
export function sequence_first<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    return Maybe.Some(iterator.current);
                }
            }
            return Maybe.None<T>();
        }

        finally
        {
            iterator.dispose();
        }
    };
}
