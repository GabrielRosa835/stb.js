import { Transformer } from "../Sequence";

/** Counts elements in the sequence, optionally matching `predicate`. */
export function count<T>(predicate?: (value: T, index: number) => boolean): Transformer<T, number>
{
    return (seq) =>
    {
        let total = 0;
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    total++;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
        return total;
    };
}
