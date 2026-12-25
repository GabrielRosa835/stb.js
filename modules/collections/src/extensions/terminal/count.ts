import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { SequenceIterable } from "../../SequenceIterable";

/** Counts elements in the sequence, optionally matching `predicate` (uses O(1) size detection when unpredicated). */
export function sequence_count<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, number>
{
    return (seq) =>
    {
        if (!predicate)
        {
            const knownSize = SequenceIterable.size(seq);
            if (knownSize !== undefined)
            {
                return knownSize;
            }
        }
        let total = 0;
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                total++;
            }
        }
        return total;
    };
}
