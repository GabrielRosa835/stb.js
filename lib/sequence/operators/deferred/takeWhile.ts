import { Transformer, Sequence } from "../Sequence";

/** Yields elements from a sequence as long as a specified condition is true. */
export function takeWhile<T>(predicate: (value: T, index: number) => boolean): Transformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext() && predicate(iterator.current, index++))
            {
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
