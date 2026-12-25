import type { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/**
 * Yields distinct elements from a sequence.
 * Uses an O(1) hash-bucket table when omitted (via {@link HashComparer.default}) or given a {@link HashComparer},
 * and falls back to linear equality scanning when given a plain {@link EqualityComparer} function.
 */
export function sequence_distinct<T>(comparer?: EqualityComparer<T> | HashComparer<T>): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        if (comparer === undefined || HashComparer.isHashComparer<T>(comparer))
        {
            const pair = comparer ?? HashComparer.default<T>();
            const buckets = new Map<number, T[]>();

            for (const item of seq)
            {
                const code = pair.hash(item);
                const bucket = buckets.get(code);
                if (bucket === undefined)
                {
                    buckets.set(code, [item]);
                    yield item;
                }
                else
                {
                    let found = false;
                    for (let i = 0; i < bucket.length; i++)
                    {
                        if (pair.equals(item, bucket[i]!))
                        {
                            found = true;
                            break;
                        }
                    }
                    if (!found)
                    {
                        bucket.push(item);
                        yield item;
                    }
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
