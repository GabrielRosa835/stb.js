import type { SequenceTransformer } from "../../Sequence";

/** Determines whether any element exists (or satisfies `predicate`), short-circuiting on the first match. */
export function sequence_any<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, boolean>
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
                    return true;
                }
            }
            return false;
        }

        finally
        {
            iterator.dispose();
        }
    };
}
