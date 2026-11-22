import { Sequence } from "../../Sequence";

/** Executes a side-effect action on each element as it is pulled through the pipeline. */
export function peek<T>(action: (value: T, index: number) => void): Sequence.Transformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                action(iterator.current, index++);
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
