import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { HashComparer } from "../../../comparisons/src/HashComparer";
import { FluentExtension } from "../../../extensions";
import { ReadonlyUniqueSet } from "../unique-set/ReadonlyUniqueSet";

/**
 * Converts a set into a {@link ReadonlyUniqueSet}.
 * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
 * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
 */
function set_asReadonly<T>(
    view: boolean = false,
    comparer?: EqualityComparer<T> | HashComparer<T>
): FluentExtension<ReadonlyUniqueSet<T>, ReadonlyUniqueSet<T>>
{
    return (set) => view ? ReadonlyUniqueSet.asView(set) : ReadonlyUniqueSet(set, comparer);
}

/**
 * Aggregated namespace of {@link UniqueSet} / {@link ReadonlyUniqueSet} extensions.
 */
export const SetExtensions =
{
    asReadonly: set_asReadonly,
};

export type SetExtensions = typeof SetExtensions;
