import { Maybe } from "../../../results/Maybe";
import { defaultCompare, Transformer } from "../Sequence";

/** Returns the minimum element according to `comparer` wrapped in {@link Maybe}. */
export function min<T>(comparer: (left: T, right: T) => number = defaultCompare): Transformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        try
        {
            if (!iterator.moveNext())
            {
                return Maybe.None<T>();
            }
            let best = iterator.current;
            while (iterator.moveNext())
            {
                if (comparer(iterator.current, best) < 0)
                {
                    best = iterator.current;
                }
            }
            return Maybe.Some(best);
        }

        finally
        {
            iterator.dispose();
        }
    };
}
