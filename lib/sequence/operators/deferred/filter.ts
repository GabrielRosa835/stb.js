import { Transformer, Sequence } from "../Sequence";

/** Filters elements of a sequence based on a predicate. */
export function filter<T>(predicate: (value: T, index: number) => boolean): Transformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (predicate(iterator.current, index++))
                {
                    yield iterator.current;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
