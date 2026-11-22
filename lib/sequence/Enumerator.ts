import { Disposable } from "../disposing/Disposable";
import { Enumerators } from "./Enumerators";

/**
 * Pull-based, disposable, and iterable cursor over a sequence of values.
 */
export type Enumerator<T> = Disposable & globalThis.Iterable<T> & {
    /** Advances the enumerator to the next element, returning `true` if one exists. */
    moveNext(): boolean;
    /** The element at the current position of the enumerator. */
    readonly current: T;
};

function isEnumerator<T>(value: unknown): value is Enumerator<T>
{
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as Enumerator<T>).moveNext === "function" &&
        Disposable.canDispose(value)
    );
}

/**
 * Creates an {@link Enumerator} for any `Iterable<T>` source.
 */
export function Enumerator<T>(iterable: Iterable<T>): Enumerator<T>
{
    if (isEnumerator<T>(iterable))
    {
        return iterable;
    }
    if (Array.isArray(iterable))
    {
        return Enumerators.ArrayEnumerator(iterable);
    }
    return Enumerators.IterableEnumerator<T>(iterable);
}
