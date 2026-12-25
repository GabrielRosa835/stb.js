import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../../extensions";
import { ArrayList } from "../../list/ArrayList";
import { Sequence } from "../../Sequence";

/** Materializes the sequence into an {@link ArrayList}. */
export function sequence_toArrayList<T>(comparer?: EqualityComparer<T>): FluentExtension<Sequence<T>, ArrayList<T>>
{
    return (seq) => ArrayList<T>(seq, comparer);
}
