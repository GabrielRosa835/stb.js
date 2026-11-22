/**
 * A composable operator that transforms a {@link Sequence} into a new {@link Sequence}
 * (deferred) or a materialized value (terminal).
 */
export type SequenceTransformer<T, U> = (sequence: Sequence<T>) => U;

/**
 * A lazily evaluated, re-iterable pipeline of elements, inspired by .NET's `IEnumerable<T>`.
 */
export type Sequence<T = unknown> = globalThis.Iterable<T> & {
    /** Applies a {@link SequenceTransformer} operator to this sequence. */
    apply: <U>(transformer: SequenceTransformer<T, U>) => U;
};

/**
 * Creates a {@link Sequence} from an iterable source or a factory producing an iterable on each pass.
 */
export function Sequence<T = unknown>(source: Iterable<T> | (() => Iterable<T>)): Sequence<T>
{
    const seq: Sequence<T> = {
        apply: <U>(transformer: SequenceTransformer<T, U>): U => transformer(seq),
        [Symbol.iterator]: (): globalThis.Iterator<T> =>
        {
            const iterable = typeof source === "function" ? source() : source;
            return iterable[Symbol.iterator]();
        },
    };

    return seq;
}

export namespace Sequence
{
    /** Type alias for {@link SequenceTransformer}. */
    export type Transformer<T, U> = SequenceTransformer<T, U>;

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
