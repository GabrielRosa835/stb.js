import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { ArraySet } from "../../unique-set/ArraySet";

/** Materializes the sequence into an {@link ArraySet} using an optional {@link EqualityComparer}. */
export function sequence_toArraySet<T>(
    comparer?: EqualityComparer<T>
): FluentExtension<Sequence<T>, ArraySet<T>>
{
    return (seq) => ArraySet<T>(seq, comparer);
}
