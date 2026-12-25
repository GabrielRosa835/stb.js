import { Disposable } from "../../../disposing/src/Disposable";
import { SequenceEnumerator } from "./SequenceEnumerator";

/** Adapter {@link SequenceEnumerator} wrapping any native JS `Iterable<T>`. */
export type IterableEnumerator<T> = SequenceEnumerator<T>;

/** Creates an {@link IterableEnumerator} over `iterable`. */
function IterableEnumerator_constructor<T>(iterable: Iterable<T>): IterableEnumerator<T>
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
            return SequenceEnumerator.toIterator(enumerator);
        },
    };

    return enumerator;
}

type IterableEnumeratorNamespace = {
    <T>(iterable: Iterable<T>): IterableEnumerator<T>;
};

export const IterableEnumerator: IterableEnumeratorNamespace = Object.assign(IterableEnumerator_constructor, {});
