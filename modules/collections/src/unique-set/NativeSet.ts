import { Extension } from "../../../extensions";
import { SequenceIterable } from "../SequenceIterable";
import type { UniqueSetBase } from "./UniqueSet";

/**
 * Native JS `Set`-backed implementation of {@link UniqueSet} with O(1) SameValueZero lookups.
 */
export type NativeSet<T = unknown> = UniqueSetBase<T, NativeSet<T>>;

function NativeSet_constructor<T = unknown>(initialItems?: SequenceIterable<T>): NativeSet<T>
{
    const _set = initialItems !== undefined
        ? new Set<T>(SequenceIterable.values(initialItems))
        : new Set<T>();

    const instance: NativeSet<T> = {
        get count(): number { return _set.size; },
        add(item: T): boolean
        {
            if (_set.has(item))
            {
                return false;
            }
            _set.add(item);
            return true;
        },
        remove(item: T): boolean
        {
            return _set.delete(item);
        },
        clear(): void
        {
            _set.clear();
        },
        contains(item: T): boolean
        {
            return _set.has(item);
        },
        [Symbol.iterator](): globalThis.Iterator<T>
        {
            return _set[Symbol.iterator]();
        },
        apply: <TResult>(extension: Extension<NativeSet<T>, TResult>): TResult => extension(instance),
    };
    return instance;
}

type NativeSetNamespace = {
    /** Creates a {@link NativeSet} optionally seeded from `items`. */
    <T = unknown>(items?: SequenceIterable<T>): NativeSet<T>;
    /** Creates an empty {@link NativeSet}. */
    <T = unknown>(): NativeSet<T>;
    /** Creates a {@link NativeSet} containing the provided items. */
    of<T>(...items: T[]): NativeSet<T>;
    /** Creates an empty {@link NativeSet}. */
    empty<T>(): NativeSet<T>;
};

export const NativeSet: NativeSetNamespace = Object.assign(NativeSet_constructor, {
    of: <T>(...items: T[]): NativeSet<T> => NativeSet_constructor(items),
    empty: <T>(): NativeSet<T> => NativeSet_constructor<T>(),
});
