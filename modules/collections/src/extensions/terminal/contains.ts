import { EqualityComparer } from "../../../../comparisons/src/EqualityComparer";
import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { sequence_any } from "./any";

/** Determines whether the sequence contains `target` using an optional {@link EqualityComparer}. */
export function sequence_contains<T>(target: T, comparer: EqualityComparer<T> = EqualityComparer.default<T>())
    : Extension<Sequence<T>, boolean>
{
    return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}
