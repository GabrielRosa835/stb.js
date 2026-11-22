import { Maybe } from "../../../results/Maybe";
import { Transformer } from "../Sequence";

/** Returns the element at `targetIndex` wrapped in {@link Maybe}, short-circuiting once reached. */
export function elementAt<T>(targetIndex: number): Transformer<T, Maybe<T>>
{
    return (seq) =>
    {
        if (!Number.isInteger(targetIndex) || targetIndex < 0)
        {
            return Maybe.None<T>();
        }
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (index === targetIndex)
                {
                    return Maybe.Some(iterator.current);
                }
                index++;
            }
            return Maybe.None<T>();
        }

        finally
        {
            iterator.dispose();
        }
    };
}
