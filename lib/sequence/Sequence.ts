import { SequenceIterable, SequenceIterator } from "./Iterator";

/**
 * A composable operator that transforms a {@link Sequence} into a new {@link Sequence}
 * (deferred) or a materialized value (terminal).
 */
export type SequenceTransformer<T, U> = (sequence: Sequence<T>) => U;

/**
 * A lazily evaluated, re-iterable pipeline of elements, inspired by .NET's `IEnumerable<T>`.
 */
export type Sequence<T = unknown> = {
    iterate: () => SequenceIterator<T>; 
    apply: <U>(transformer: SequenceTransformer<T, U>) => U;
    [Symbol.iterator]: () => globalThis.Iterator<T>;
};

/**
 * Creates a {@link Sequence} from an iterable source or a factory producing an iterable on each pass.
 */
export function Sequence<T = unknown>(source: SequenceIterable<T> | (() => SequenceIterable<T>)): Sequence<T>
{
    const iterate = (): SequenceIterator<T> =>
    {
        const iterable = typeof source === "function" ? source() : source;
        return SequenceIterator(iterable);
    };

    const seq: Sequence<T> = {
        iterate,
        apply: <U>(transformer: SequenceTransformer<T, U>): U => transformer(seq),
        [Symbol.iterator]: (): globalThis.Iterator<T> =>
        {
            const iterator = iterate();
            return {
                next(): IteratorResult<T>
                {
                    if (iterator.moveNext())
                    {
                        return { value: iterator.current, done: false };
                    }
                    iterator.dispose();
                    return { value: undefined as unknown as T, done: true };
                },
                return(): IteratorResult<T>
                {
                    iterator.dispose();
                    return { value: undefined as unknown as T, done: true };
                },
            };
        },
    };

    return seq;
}

export namespace Sequence
{
    export type Transformer<T, U> = SequenceTransformer<T, U>;
    export type Iterable<T = unknown> = SequenceIterable<T>;
    export type Iterator<T> = SequenceIterator<T>;
    export const Iterator = SequenceIterator;

    const EMPTY: Sequence<any> = Sequence<any>([]);

    /** Returns an empty {@link Sequence}. */
    export function empty<T>(): Sequence<T>
    {
        return EMPTY as Sequence<T>;
    }

    /** Creates a {@link Sequence} from the provided items. */
    export function of<T>(...items: T[]): Sequence<T>
    {
        return Sequence(items);
    }

    /** Generates a numeric {@link Sequence} starting at `start`, yielding `count` values separated by `step`. */
    export function range(start: number, count: number, step = 1): Sequence<number>
    {
        return Sequence(function* ()
        {
            for (let i = 0; i < count; i++)
            {
                yield start + (i * step);
            }
        });
    }

    /** Repeats `value` either `count` times or infinitely when `count` is omitted. */
    export function repeat<T>(value: T, count?: number): Sequence<T>
    {
        return Sequence(function* ()
        {
            if (count === undefined)
            {
                while (true)
                {
                    yield value;
                }
            }
            else
            {
                for (let i = 0; i < count; i++)
                {
                    yield value;
                }
            }
        });
    }

    /** Generates an infinite lazy {@link Sequence} starting from `seed` and advancing via `next`. */
    export function generate<T>(seed: T, next: (current: T) => T): Sequence<T>
    {
        return Sequence(function* ()
        {
            let current = seed;
            while (true)
            {
                yield current;
                current = next(current);
            }
        });
    }
}
