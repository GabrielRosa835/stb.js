import type { SequenceTransformer } from "../../Sequence";

/** Determines whether all elements satisfy `predicate`, short-circuiting on the first failure. */
export function sequence_all<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, boolean>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate(iterator.current, index++))
                {
                    return false;
                }
            }
            return true;
        }

        finally
        {
            iterator.dispose();
        }
    };
}
