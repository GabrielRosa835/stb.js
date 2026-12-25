import { EqualityComparer } from "../../../comparisons/src/EqualityComparer";
import { FluentExtension } from "../../../extensions";
import { ReadonlyCollection } from "../ReadonlyCollection";

/**
 * Converts a collection into a {@link ReadonlyCollection}.
 * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
 * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
 */
function collection_asReadonly<T>(
    view: boolean = false,
    comparer?: EqualityComparer<T>
): FluentExtension<ReadonlyCollection<T>, ReadonlyCollection<T>>
{
    return (collection) => view ? ReadonlyCollection.asView(collection) : ReadonlyCollection(collection, comparer);
}

/**
 * Aggregated namespace of {@link Collection} / {@link ReadonlyCollection} extensions.
 */
export const CollectionExtensions =
{
    asReadonly: collection_asReadonly,
};

export type CollectionExtensions = typeof CollectionExtensions;
