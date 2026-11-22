import { Transformer } from "../Sequence";

// ============================================================================
// Terminal (Eager) Operators
// ============================================================================
/** Materializes the sequence into an array. */
export function toArray<T>(): Transformer<T, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                result.push(iterator.current);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}
