import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { UniqueSet } from "../../unique-set/UniqueSet";

/** Materializes the sequence into a {@link UniqueSet} using an optional equality or hash comparer. */
export function sequence_toUniqueSet<T>(
    comparer?: EqualityComparer<T> | HashComparer<T>
): FluentExtension<Sequence<T>, UniqueSet<T>>
{
    return (seq) => UniqueSet<T>(seq, comparer);
}
