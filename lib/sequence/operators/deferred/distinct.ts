import type { EqualityComparer } from "../../../comparisons/EqualityComparer";
import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Yields distinct elements from a sequence using an optional {@link EqualityComparer}. */
export function sequence_distinct<T>(comparer?: EqualityComparer<T>): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        try
        {
            if (!comparer)
            {
                const seen = new Set<T>();
                while (iterator.moveNext())
                {
                    if (!seen.has(iterator.current))
                    {
                        seen.add(iterator.current);
                        yield iterator.current;
                    }
                }
            }

            else
            {
                const seen: T[] = [];
                while (iterator.moveNext())
                {
                    const item = iterator.current;
                    let found = false;
                    for (let i = 0; i < seen.length; i++)
                    {
                        if (comparer(item, seen[i]!))
                        {
                            found = true;
                            break;
                        }
                    }
                    if (!found)
                    {
                        seen.push(item);
                        yield item;
                    }
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}
