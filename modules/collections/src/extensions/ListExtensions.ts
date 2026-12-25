import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../extensions";
import { ReadonlyList } from "../list/ReadonlyList";

/**
 * Converts a list into a Proxy-protected {@link ReadonlyList}.
 * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
 * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
 */
function list_asReadonly<T>(
    view: boolean = false,
    comparer?: EqualityComparer<T>
): FluentExtension<ReadonlyList<T>, ReadonlyList<T>>
{
    return (list) => view ? ReadonlyList.asView(list) : ReadonlyList(list, comparer);
}

/**
 * Aggregated namespace of {@link List} / {@link ReadonlyList} extensions.
 */
export const ListExtensions =
{
    asReadonly: list_asReadonly,
};

export type ListExtensions = typeof ListExtensions;
