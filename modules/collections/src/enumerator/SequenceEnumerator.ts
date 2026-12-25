import { Disposable } from "../../../disposing/src/Disposable";
import { SequenceIterable } from "../SequenceIterable";
import { ArrayEnumerator } from "./ArrayEnumerator";
import { IterableEnumerator } from "./IterableEnumerator";

/**
 * Standalone pull-based, disposable, and iterable cursor over a sequence of values.
 */
export type SequenceEnumerator<T> = Disposable & globalThis.Iterable<T> & {
    /** Advances the enumerator to the next element, returning `true` if one exists. */
    moveNext(): boolean;
    /** The element at the current position of the enumerator. */
    readonly current: T;
};

function SequenceEnumerator_isEnumerator<T>(value: unknown): value is SequenceEnumerator<T>
{
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as SequenceEnumerator<T>).moveNext === "function" &&
        Disposable.canDispose(value)
    );
}

function SequenceEnumerator_toIterator<T>(enumerator: SequenceEnumerator<T>): Iterator<T>
{
    return {
        next(): IteratorResult<T>
        {
            if (enumerator.moveNext())
            {
                return { value: enumerator.current, done: false };
            }
            Disposable.tryDispose(enumerator);
            return { value: undefined as unknown as T, done: true };
        },
        return(): IteratorResult<T>
        {
            Disposable.tryDispose(enumerator);
            return { value: undefined as unknown as T, done: true };
        },
    };
}

/**
 * Creates a {@link SequenceEnumerator} for any {@link SequenceIterable} source.
 */
function SequenceEnumerator_constructor<T>(iterable: SequenceIterable<T>): SequenceEnumerator<T>
{
    const it: Iterable<T> = SequenceIterable.values(iterable);
    if (SequenceEnumerator.isEnumerator<T>(it))
    {
        return it;
    }
    if (Array.isArray(it))
    {
        return ArrayEnumerator(it);
    }
    return IterableEnumerator<T>(it);
}

type SequenceEnumeratorNamespace = {
    <T>(iterable: SequenceIterable<T>): SequenceEnumerator<T>;
    toIterator<T>(enumerator: SequenceEnumerator<T>): Iterator<T>;
    isEnumerator<T>(value: unknown): value is SequenceEnumerator<T>;
};

export const SequenceEnumerator: SequenceEnumeratorNamespace = Object.assign(SequenceEnumerator_constructor, {
    toIterator: SequenceEnumerator_toIterator,
    isEnumerator: SequenceEnumerator_isEnumerator,
});
