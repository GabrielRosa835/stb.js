import { Extension } from "../../extensions/src/Extension";
import type { SequenceBase } from "./Sequence";
import { SequenceIterable } from "./SequenceIterable";

/**
 * A native JavaScript `Array<T>` augmented in-place to also implement {@link SequenceBase},
 * bridging `T[]` directly into the extensible {@link Sequence} pipeline ecosystem
 * (analogous to .NET's `T[] : IEnumerable<T>`).
 *
 * Because augmentation attaches a non-enumerable `apply` method directly to the underlying array,
 * `Array.isArray(seq)` remains `true`, all native `Array.prototype` methods (`push`, `sort`, `fill`,
 * `copyWithin`, etc.) continue to work natively, and `Object.keys`, spread, and `JSON.stringify`
 * are unaffected.
 */
export type ArraySequence<T = unknown> = Array<T> & SequenceBase<T, ArraySequence<T>>;

/**
 * Augments `_source` **in-place** with a non-enumerable `apply` method so the array can be used
 * directly as an {@link ArraySequence} without copying or Proxy overhead.
 *
 * Mutations made through either `_source` or the returned {@link ArraySequence} operate on the
 * exact same array reference. Use {@link ArraySequence.from} when an isolated copy is desired.
 */
function ArraySequence_constructor<T>(_source: Array<T>): ArraySequence<T>
{
    const _instance = _source as ArraySequence<T>;
    if (!Object.prototype.hasOwnProperty.call(_source, "apply"))
    {
        Object.defineProperty(_source, "apply", {
            value: <TResult>(extension: Extension<ArraySequence<T>, TResult>): TResult => extension(_instance),
            enumerable: false,
            configurable: true,
            writable: false,
        });
    }
    return _instance;
}

/** Creates a new {@link ArraySequence} containing the provided items. */
function ArraySequence_of<T>(...items: T[]): ArraySequence<T>
{
    return ArraySequence_constructor(items);
}

/** Materializes any {@link SequenceIterable} into a fresh {@link ArraySequence} copy. */
function ArraySequence_from<T>(source: SequenceIterable<T>): ArraySequence<T>
{
    return SequenceIterable.collect(source);
}

type ArraySequenceNamespace = {
    /**
     * Augments `_source` **in-place** as an {@link ArraySequence} by attaching a non-enumerable
     * `apply` method directly to the array instance (zero-copy bridge).
     */
    <T>(_source: Array<T>): ArraySequence<T>;
    /** Creates a new {@link ArraySequence} from the provided items. */
    of: typeof ArraySequence_of;
    /** Materializes `source` into a fresh {@link ArraySequence} copy. */
    from: typeof ArraySequence_from;
};

export const ArraySequence: ArraySequenceNamespace = Object.assign(ArraySequence_constructor, {
    of: ArraySequence_of,
    from: ArraySequence_from,
});
