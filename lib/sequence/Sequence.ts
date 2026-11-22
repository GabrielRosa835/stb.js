import { SequenceIterable, SequenceIterator } from "./Iterator";
import { SequenceIterators } from "./SequenceIterators";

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
    // Pipe didn't turn out in a ergonomic way, we should remove it
    // Maybe turn it into a single transformer instead?
    pipe: {
        (): Sequence<T>;
        <A>(t1: SequenceTransformer<T, A>): A;
        <A, B>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>): B;
        <A, B, C>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>): C;
        <A, B, C, D>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>, t4: SequenceTransformer<C, D>): D;
        <A, B, C, D, E>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>, t4: SequenceTransformer<C, D>, t5: SequenceTransformer<D, E>): E;
        <A, B, C, D, E, F>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>, t4: SequenceTransformer<C, D>, t5: SequenceTransformer<D, E>, t6: SequenceTransformer<E, F>): F;
        <A, B, C, D, E, F, G>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>, t4: SequenceTransformer<C, D>, t5: SequenceTransformer<D, E>, t6: SequenceTransformer<E, F>, t7: SequenceTransformer<F, G>): G;
        <A, B, C, D, E, F, G, H>(t1: SequenceTransformer<T, A>, t2: SequenceTransformer<A, B>, t3: SequenceTransformer<B, C>, t4: SequenceTransformer<C, D>, t5: SequenceTransformer<D, E>, t6: SequenceTransformer<E, F>, t7: SequenceTransformer<F, G>, t8: SequenceTransformer<G, H>): H;
        (...transformers: SequenceTransformer<any, any>[]): unknown;
    };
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
        pipe: ((...transformers: SequenceTransformer<any, any>[]): unknown =>
        {
            let current: unknown = seq;
            for (let i = 0; i < transformers.length; i++)
            {
                current = transformers[i]!(current);
            }
            return current;
        }) as Sequence<T>["pipe"],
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
