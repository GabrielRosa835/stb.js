import { Extensible, Extension } from "../../extensions";
import { SequenceIterable } from "./SequenceIterable";

/**
 * Extensible base contract for re-iterable sequences of elements.
 */
export interface SequenceBase<T, TSelf extends Sequence<T>> extends globalThis.Iterable<T>, Extensible<TSelf>
{ }

/**
 * A lazily evaluated, re-iterable, extensible pipeline of elements, inspired by .NET's `IEnumerable<T>`.
 */
export type Sequence<T = unknown> = SequenceBase<T, Sequence<T>>;

/**
 * Creates a {@link Sequence} from a {@link SequenceIterable} source.
 */
function Sequence_constructor<T = unknown>(_source: SequenceIterable<T>): Sequence<T>
{
    const _instance: Sequence<T> = {
        apply: <U>(extension: Extension<Sequence<T>, U>): U => extension(_instance),
        [Symbol.iterator]: (): globalThis.Iterator<T> => SequenceIterable.iterator(_source),
    };
    Object.defineProperty(_instance, SequenceIterable.sizeSymbol, {
        value: (): number | undefined => SequenceIterable.size(_source),
        enumerable: false,
    });
    return _instance;
}

const Sequence_Empty: Sequence<any> = Sequence_constructor<any>([]);

/** Returns an empty {@link Sequence}. */
function Sequence_empty<T>(): Sequence<T>
{
    return Sequence_Empty as Sequence<T>;
}

/** Creates a {@link Sequence} from the provided items. */
function Sequence_of<T>(...items: T[]): Sequence<T>
{
    return Sequence(items);
}

/** Generates a numeric {@link Sequence} starting at `start`, yielding `count` values separated by `step`. */
function Sequence_range(start: number, count: number, step = 1): Sequence<number>
{
    const total = Math.max(0, count);
    return Sequence({
        size: total,
        values: function* ()
        {
            for (let i = 0; i < total; i++)
            {
                yield start + (i * step);
            }
        },
    });
}

/** Repeats `value` either `count` times or infinitely when `count` is omitted. */
function Sequence_repeat<T>(value: T, count?: number): Sequence<T>
{
    if (count === undefined)
    {
        return Sequence(function* ()
        {
            while (true)
            {
                yield value;
            }
        });
    }
    const total = Math.max(0, count);
    return Sequence({
        size: total,
        values: function* ()
        {
            for (let i = 0; i < total; i++)
            {
                yield value;
            }
        },
    });
}

const Sequence_EndGenerator = Symbol("Sequence.EndGenerator");
type Sequence_GeneratorEnd = typeof Sequence_EndGenerator;

type SequenceGenerator<T> = (current: T) => T | Sequence_GeneratorEnd;

/**
 * Generates a lazy {@link Sequence} starting from `seed` and advancing via `next`.
 * Return {@link Sequence.EndGenerator} from `next` to terminate generation.
 */
function Sequence_generate<T>(seed: T, next: SequenceGenerator<T>): Sequence<T>
{
    return Sequence(function* ()
    {
        let current: T | Sequence_GeneratorEnd = seed;
        while (current !== Sequence_EndGenerator)
        {
            yield current;
            current = next(current);
        }
    });
}

type SequenceNamespace = {
    <T = unknown>(source: SequenceIterable<T>): Sequence<T>;
    readonly Empty: typeof Sequence_Empty;
    readonly EndGenerator: typeof Sequence_EndGenerator;
    empty: typeof Sequence_empty;
    of: typeof Sequence_of;
    range: typeof Sequence_range;
    repeat: typeof Sequence_repeat;
    generate: typeof Sequence_generate;
};

export const Sequence: SequenceNamespace = Object.assign(Sequence_constructor, {
    Empty: Sequence_Empty,
    EndGenerator: Sequence_EndGenerator as Sequence_GeneratorEnd,
    empty: Sequence_empty,
    of: Sequence_of,
    range: Sequence_range,
    repeat: Sequence_repeat,
    generate: Sequence_generate,
});
