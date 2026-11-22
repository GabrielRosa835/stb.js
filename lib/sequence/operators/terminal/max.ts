import { Comparer } from "../../../comparisons/Comparer";
import { Maybe } from "../../../results/Maybe";
import type { SequenceTransformer } from "../../Sequence";

/** Returns the maximum element according to `comparer` wrapped in {@link Maybe}. */
export function sequence_max<T>(comparer: Comparer<T> = Comparer.Default<T>()): SequenceTransformer<T, Maybe<T>>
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
                if (comparer(iterator.current, best) > 0)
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
