import { Disposable } from "../../../disposing/src/Disposable";
import { SequenceEnumerator } from "./SequenceEnumerator";

/** Array-backed {@link SequenceEnumerator} avoiding per-element result object allocations. */
export type ArrayEnumerator<T> = SequenceEnumerator<T>;

/** Creates an {@link ArrayEnumerator} over `array`. */
function ArrayEnumerator_constructor<T>(array: Array<T>): ArrayEnumerator<T>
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
            return SequenceEnumerator.toIterator(enumerator);
        },
    };

    return enumerator;
}

type ArrayEnumeratorNamespace = {
    <T>(array: Array<T>): ArrayEnumerator<T>;
};

export const ArrayEnumerator: ArrayEnumeratorNamespace = Object.assign(ArrayEnumerator_constructor, {});
