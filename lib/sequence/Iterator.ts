import type { Disposable } from "../disposing/Disposable";
import type { Sequence } from "./operators/Sequence";
import { SequenceIterators } from "./SequenceIterators";

/**
 * Any source that can be iterated by {@link SequenceIterator} and {@link Sequence}.
 */
export type SequenceIterable<T = unknown> =
    | Array<T>
    | Sequence<T>
    | SequenceIterator<T>
    | globalThis.Iterable<T>;

/**
 * Pull-based, disposable cursor over a sequence of values
 */
export type SequenceIterator<T> = Disposable & {
    moveNext(): boolean;
    readonly current: T;
};

function isSequenceIterator<T>(value: unknown): value is SequenceIterator<T>
{
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as SequenceIterator<T>).moveNext === "function" &&
        typeof (value as SequenceIterator<T>).dispose === "function"
    );
}

function isSequence<T>(value: unknown): value is Sequence<T>
{
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as Sequence<T>).iterate === "function"
    );
}

/**
 * Creates a {@link SequenceIterator} for any {@link SequenceIterable} source.
 */
export function SequenceIterator<T>(iterable: SequenceIterable<T>): SequenceIterator<T>
{
    if (isSequenceIterator<T>(iterable))
    {
        return iterable;
    }
    if (isSequence<T>(iterable))
    {
        return iterable.iterate();
    }
    if (Array.isArray(iterable))
    {
        return SequenceIterators.ArrayIterator(iterable);
    }
    return SequenceIterators.IterableIterator<T>(iterable);
}