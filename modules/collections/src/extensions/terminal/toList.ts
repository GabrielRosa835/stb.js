import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../../extensions";
import { List } from "../../list/List";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into a {@link List} (backed by `ArrayList`). */
export function sequence_toList<T>(comparer?: EqualityComparer<T>): FluentExtension<Sequence<T>, List<T>>
{
    return (seq) => List<T>(seq, comparer);
}
