import type { EqualityComparer } from "../../../common/EqualityComparer";
import { any } from "./any";
import { defaultEquals, Transformer } from "../Sequence";

/** Determines whether the sequence contains `target` using an optional {@link EqualityComparer}. */
export function contains<T>(target: T, comparer: EqualityComparer<T> = defaultEquals): Transformer<T, boolean>
{
    return (seq) => seq.apply(any((item) => comparer(item, target)));
}
