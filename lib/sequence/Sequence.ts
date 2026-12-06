import { Extensible, Extension } from "../extensions";

/**
 * A lazily evaluated, re-iterable pipeline of elements, inspired by .NET's `IEnumerable<T>`.
 */
export type Sequence<T = unknown> = globalThis.Iterable<T> & Extensible<Sequence<T>>;

/**
 * Creates a {@link Sequence} from an iterable source or a factory producing an iterable on each pass.
 */
function create<T = unknown>(source: Iterable<T> | (() => Iterable<T>)): Sequence<T>
{
    const seq: Sequence<T> = {
        apply: <U>(extension: Extension<Sequence<T>, U>): U => extension(seq),
        [Symbol.iterator]: (): globalThis.Iterator<T> =>
        {
            const iterable = typeof source === "function" ? source() : source;
            return iterable[Symbol.iterator]();
        },
    };
    return seq;
}

const EMPTY: Sequence<any> = create<any>([]);

/** Returns an empty {@link Sequence}. */
function empty<T>(): Sequence<T>
{
    return EMPTY as Sequence<T>;
}

/** Creates a {@link Sequence} from the provided items. */
function of<T>(...items: T[]): Sequence<T>
{
    return create(items);
}

/** Generates a numeric {@link Sequence} starting at `start`, yielding `count` values separated by `step`. */
function range(start: number, count: number, step = 1): Sequence<number>
{
    return create(function* ()
    {
        for (let i = 0; i < count; i++)
        {
            yield start + (i * step);
        }
    });
}

/** Repeats `value` either `count` times or infinitely when `count` is omitted. */
function repeat<T>(value: T, count?: number): Sequence<T>
{
    return create(function* ()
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

const SEQUENCE_GENERATOR_END = Symbol("Sequence.EndGenerator");
type GeneratorEnd = typeof SEQUENCE_GENERATOR_END;

type SequenceGenerator<T> = (current: T) => T | GeneratorEnd;

/**
 * Generates a lazy {@link Sequence} starting from `seed` and advancing via `next`.
 * Return {@link Sequence.EndGenerator} from `next` to terminate generation.
 */
function generate<T>(seed: T, next: SequenceGenerator<T>): Sequence<T>
{
    return create(function* ()
    {
        let current: T | GeneratorEnd = seed;
        while (current !== SEQUENCE_GENERATOR_END)
        {
            yield current;
            current = next(current);
        }
    });
}

type SequenceNamespace = {
    readonly Empty: typeof EMPTY,
    readonly EndGenerator: typeof SEQUENCE_GENERATOR_END,
    create: typeof create,
    empty: typeof empty,
    of: typeof of,
    range: typeof range,
    repeat: typeof repeat,
    generate: typeof generate,
};

export const Sequence: SequenceNamespace = {
    Empty: EMPTY,
    EndGenerator: SEQUENCE_GENERATOR_END,
    create,
    empty,
    of,
    range,
    repeat,
    generate,
};