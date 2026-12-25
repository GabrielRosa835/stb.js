import { HashComparer } from "../../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { HashSet } from "../../unique-set/HashSet";

/** Materializes the sequence into a {@link HashSet} using the required {@link HashComparer}. */
export function sequence_toHashSet<T>(
    comparer: HashComparer<T>
): FluentExtension<Sequence<T>, HashSet<T>>
{
    return (seq) => HashSet<T>(comparer, seq);
}
