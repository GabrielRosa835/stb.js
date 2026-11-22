import { EqualityComparer } from "../../../comparisons/EqualityComparer";
import type { SequenceTransformer } from "../../Sequence";
import { sequence_any } from "./any";

/** Determines whether the sequence contains `target` using an optional {@link EqualityComparer}. */
export function sequence_contains<T>(target: T, comparer: EqualityComparer<T> = EqualityComparer.Default<T>()): SequenceTransformer<T, boolean>
{
    return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}
