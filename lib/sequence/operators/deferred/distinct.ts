import type { EqualityComparer } from "../../../comparisons/EqualityComparer";
import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Yields distinct elements from a sequence using an optional {@link EqualityComparer}. */
export function sequence_distinct<T>(comparer?: EqualityComparer<T>): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        if (!comparer)
        {
            const seen = new Set<T>();
            for (const item of seq)
            {
                if (!seen.has(item))
                {
                    seen.add(item);
                    yield item;
                }
            }
        }

        else
        {
            const seen: T[] = [];
            for (const item of seq)
            {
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
    });
}
