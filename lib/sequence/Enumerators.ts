import { Disposable } from "../disposing/Disposable";
import type { Enumerator } from "./Enumerator";

function toNativeIterator<T>(enumerator: Enumerator<T>): Iterator<T>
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
 * Built-in {@link Enumerator} implementations for arrays and native JavaScript iterables.
 */
export namespace Enumerators
{
    /** Array-backed {@link Enumerator} avoiding per-element result object allocations. */
    export type ArrayEnumerator<T> = Enumerator<T>;

    /** Creates an {@link ArrayEnumerator} over `array`. */
    export function ArrayEnumerator<T>(array: Array<T>): ArrayEnumerator<T>
    {
        let index = -1;
        let disposed = false;
        let currentValue = undefined as T;

        const enumerator: ArrayEnumerator<T> = {
            moveNext(): boolean
            {
                if (disposed)
                {
                    return false;
                }
                index++;
                if (index < array.length)
                {
                    currentValue = array[index]!;
                    return true;
                }
                disposed = true;
                return false;
            },
            get current(): T
            {
                return currentValue;
            },
            [Disposable.dispose](): void
            {
                disposed = true;
            },
            [Symbol.iterator](): Iterator<T>
            {
                return toNativeIterator(enumerator);
            },
        };

        return enumerator;
    }

    /** Adapter {@link Enumerator} wrapping any native JS `Iterable<T>`. */
    export type IterableEnumerator<T> = Enumerator<T>;

    /** Creates an {@link IterableEnumerator} over `iterable`. */
    export function IterableEnumerator<T>(iterable: Iterable<T>): IterableEnumerator<T>
    {
        const jsIterator = iterable[Symbol.iterator]();
        let disposed = false;
        let currentValue = undefined as T;

        const dispose = (): void =>
        {
            if (!disposed)
            {
                disposed = true;
                jsIterator.return?.();
            }
        };

        const enumerator: IterableEnumerator<T> = {
            moveNext(): boolean
            {
                if (disposed)
                {
                    return false;
                }
                const next = jsIterator.next();
                if (next.done)
                {
                    disposed = true;
                    return false;
                }
                currentValue = next.value;
                return true;
            },
            get current(): T
            {
                return currentValue;
            },
            [Disposable.dispose]: dispose,
            [Symbol.iterator](): Iterator<T>
            {
                return toNativeIterator(enumerator);
            },
        };

        return enumerator;
    }
}
