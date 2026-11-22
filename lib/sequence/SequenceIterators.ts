import { SequenceIterator } from "./Iterator";

export namespace SequenceIterators
{
    export type ArrayIterator<T> = SequenceIterator<T>;

    export function ArrayIterator<T>(array: Array<T>): ArrayIterator<T>
    {
        let index = -1;
        let disposed = false;
        let currentValue = undefined as T;

        return {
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
            dispose(): void
            {
                disposed = true;
            },
        };
    }

    export type IterableIterator<T> = SequenceIterator<T>;

    export function IterableIterator<T>(iterable: Iterable<T>): IterableIterator<T>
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

        return {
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
            dispose,
        };
    }
}
