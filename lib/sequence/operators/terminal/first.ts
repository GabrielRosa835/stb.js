import { Maybe } from "../../../results/Maybe";
import { Transformer } from "../Sequence";

/** Returns the first element (optionally matching `predicate`) wrapped in {@link Maybe}, short-circuiting on match. */
export function first<T>(predicate?: (value: T, index: number) => boolean): Transformer<T, Maybe<T>>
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
