import { Transformer } from "../Sequence";

/** Materializes the sequence into a `Set`. */
export function toSet<T>(): Transformer<T, Set<T>>
{
    return (seq) =>
    {
        const result = new Set<T>();
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                result.add(iterator.current);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}
