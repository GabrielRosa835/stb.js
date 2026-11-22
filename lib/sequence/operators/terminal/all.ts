import { Transformer } from "../Sequence";

/** Determines whether all elements satisfy `predicate`, short-circuiting on the first failure. */
export function all<T>(predicate: (value: T, index: number) => boolean): Transformer<T, boolean>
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
