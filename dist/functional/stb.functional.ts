/** Materializes the sequence into an array. */
function sequence_toArray<T>(): SequenceTransformer<T, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                result.push(iterator.current);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}

/** Determines whether any element exists (or satisfies `predicate`), short-circuiting on the first match. */
function sequence_any<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, boolean>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    return true;
                }
            }
            return false;
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Determines whether all elements satisfy `predicate`, short-circuiting on the first failure. */
function sequence_all<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, boolean>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate(iterator.current, index++))
                {
                    return false;
                }
            }
            return true;
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Determines whether the sequence contains `target` using an optional {@link EqualityComparer}. */
function sequence_contains<T>(target: T, comparer: EqualityComparer<T> = EqualityComparer.Default<T>()): SequenceTransformer<T, boolean>
{
    return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}

/** Counts elements in the sequence, optionally matching `predicate`. */
function sequence_count<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, number>
{
    return (seq) =>
    {
        let total = 0;
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    total++;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
        return total;
    };
}

/** Returns the element at `targetIndex` wrapped in {@link Maybe}, short-circuiting once reached. */
function sequence_elementAt<T>(targetIndex: number): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        if (!Number.isInteger(targetIndex) || targetIndex < 0)
        {
            return Maybe.None<T>();
        }
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (index === targetIndex)
                {
                    return Maybe.Some(iterator.current);
                }
                index++;
            }
            return Maybe.None<T>();
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Returns the first element (optionally matching `predicate`) wrapped in {@link Maybe}, short-circuiting on match. */
function sequence_first<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    return Maybe.Some(iterator.current);
                }
            }
            return Maybe.None<T>();
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Invokes `action` for each element in the sequence. */
function sequence_forEach<T>(action: (value: T, index: number) => void): SequenceTransformer<T, void>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                action(iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Concatenates string representations of all elements using `separator`. */
function sequence_join<T>(separator = ","): SequenceTransformer<T, string>
{
    return (seq) => seq.apply(sequence_toArray<T>()).join(separator);
}

/** Returns the last element (optionally matching `predicate`) wrapped in {@link Maybe}. */
function sequence_last<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        let result = Maybe.None<T>();
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    result = Maybe.Some(iterator.current);
                }
            }
            return result;
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Returns the maximum element according to `comparer` wrapped in {@link Maybe}. */
function sequence_max<T>(comparer: Comparer<T> = Comparer.Default<T>()): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        try
        {
            if (!iterator.moveNext())
            {
                return Maybe.None<T>();
            }
            let best = iterator.current;
            while (iterator.moveNext())
            {
                if (comparer(iterator.current, best) > 0)
                {
                    best = iterator.current;
                }
            }
            return Maybe.Some(best);
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Returns the minimum element according to `comparer` wrapped in {@link Maybe}. */
function sequence_min<T>(comparer: Comparer<T> = Comparer.Default<T>()): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        try
        {
            if (!iterator.moveNext())
            {
                return Maybe.None<T>();
            }
            let best = iterator.current;
            while (iterator.moveNext())
            {
                if (comparer(iterator.current, best) < 0)
                {
                    best = iterator.current;
                }
            }
            return Maybe.Some(best);
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Accumulates a single value over the sequence starting from `initialValue`. */
function sequence_reduce<T, Acc>(
    reducer: (accumulator: Acc, value: T, index: number) => Acc,
    initialValue: Acc
): SequenceTransformer<T, Acc>
{
    return (seq) =>
    {
        let acc = initialValue;
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                acc = reducer(acc, iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return acc;
    };
}

/** Determines whether two sequences have identical length and equal elements in order. */
function sequence_sequenceEqual<T>(
    other: SequenceIterable<T>,
    comparer: EqualityComparer<T> = EqualityComparer.Default<T>()
): SequenceTransformer<T, boolean>
{
    return (seq) =>
    {
        const left = seq.iterate();
        const right = SequenceIterator(other);
        try
        {
            while (true)
            {
                const hasLeft = left.moveNext();
                const hasRight = right.moveNext();
                if (hasLeft !== hasRight)
                {
                    return false;
                }
                if (!hasLeft)
                {
                    return true;
                }
                if (!comparer(left.current, right.current))
                {
                    return false;
                }
            }
        }

        finally
        {
            left.dispose();
            right.dispose();
        }
    };
}

/**
 * Returns the only element (optionally matching `predicate`) wrapped in {@link Maybe}.
 * Throws if more than one matching element exists.
 */
function sequence_single<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        let found = false;
        let match = undefined as T;
        try
        {
            while (iterator.moveNext())
            {
                if (!predicate || predicate(iterator.current, index++))
                {
                    if (found)
                    {
                        throw new Error("Sequence contains more than one matching element.");
                    }
                    found = true;
                    match = iterator.current;
                }
            }
            return found ? Maybe.Some(match) : Maybe.None<T>();
        }

        finally
        {
            iterator.dispose();
        }
    };
}

/** Materializes the sequence into a `Map` using `keySelector` and optional `valueSelector`. */
function sequence_toMap<T, K, V = T>(
    keySelector: (item: T) => K,
    valueSelector: (item: T) => V = (item) => item as unknown as V
): SequenceTransformer<T, Map<K, V>>
{
    return (seq) =>
    {
        const result = new Map<K, V>();
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                const item = iterator.current;
                result.set(keySelector(item), valueSelector(item));
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}

/** Materializes the sequence into a `Set`. */
function sequence_toSet<T>(): SequenceTransformer<T, Set<T>>
{
    return (seq) =>
    {
        const result = new Set<T>();
        const iterator = seq.iterate();
        try
        {
            while (iterator.moveNext())
            {
                result.add(iterator.current);
            }
        }

        finally
        {
            iterator.dispose();
        }
        return result;
    };
}

/** Groups elements into arrays of at most `size` items. */
function sequence_chunk<T>(size: number): SequenceTransformer<T, Sequence<T[]>>
{
    if (!Number.isInteger(size) || size <= 0)
    {
        throw new Error(`Chunk size must be a positive integer, received ${size}.`);
    }

    return (seq) => Sequence<T[]>(function* ()
    {
        const iterator = seq.iterate();
        let batch: T[] = [];
        try
        {
            while (iterator.moveNext())
            {
                batch.push(iterator.current);
                if (batch.length === size)
                {
                    yield batch;
                    batch = [];
                }
            }
            if (batch.length > 0)
            {
                yield batch;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Concatenates additional iterables onto the end of the sequence. */
function sequence_concat<T>(...others: SequenceIterable<T>[]): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const sources: SequenceIterable<T>[] = [seq, ...others];
        for (let i = 0; i < sources.length; i++)
        {
            const iterator = SequenceIterator(sources[i]!);
            try
            {
                while (iterator.moveNext())
                {
                    yield iterator.current;
                }
            }

            finally
            {
                iterator.dispose();
            }
        }
    });
}

/** Yields distinct elements from a sequence using an optional {@link EqualityComparer}. */
function sequence_distinct<T>(comparer?: EqualityComparer<T>): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        try
        {
            if (!comparer)
            {
                const seen = new Set<T>();
                while (iterator.moveNext())
                {
                    if (!seen.has(iterator.current))
                    {
                        seen.add(iterator.current);
                        yield iterator.current;
                    }
                }
            }

            else
            {
                const seen: T[] = [];
                while (iterator.moveNext())
                {
                    const item = iterator.current;
                    let found = false;
                    for (let i = 0; i < seen.length; i++)
                    {
                        if (comparer(item, seen[i]!))
                        {
                            found = true;
                            break;
                        }
                    }
                    if (!found)
                    {
                        seen.push(item);
                        yield item;
                    }
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Filters elements of a sequence based on a predicate. */
function sequence_filter<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                if (predicate(iterator.current, index++))
                {
                    yield iterator.current;
                }
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
function sequence_flatMap<T, U>(mapper: (value: T, index: number) => SequenceIterable<U>): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        const outer = seq.iterate();
        let index = 0;
        try
        {
            while (outer.moveNext())
            {
                const inner = SequenceIterator(mapper(outer.current, index++));
                try
                {
                    while (inner.moveNext())
                    {
                        yield inner.current;
                    }
                }

                finally
                {
                    inner.dispose();
                }
            }
        }

        finally
        {
            outer.dispose();
        }
    });
}

/** Projects each element of a sequence into a new form. */
function sequence_map<T, U>(mapper: (value: T, index: number) => U): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                yield mapper(iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Lazily buffers and sorts elements of a sequence on iteration. */
function sequence_orderBy<T>(comparer: Comparer<T> = Comparer.Default<T>()): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const items = seq.apply(sequence_toArray<T>());
        items.sort(comparer);
        for (let i = 0; i < items.length; i++)
        {
            yield items[i]!;
        }
    });
}

/** Executes a side-effect action on each element as it is pulled through the pipeline. */
function sequence_peek<T>(action: (value: T, index: number) => void): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                action(iterator.current, index++);
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Lazily buffers and reverses the order of elements on iteration. */
function sequence_reverse<T>(): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const items = seq.apply(sequence_toArray<T>());
        for (let i = items.length - 1; i >= 0; i--)
        {
            yield items[i]!;
        }
    });
}

/** Bypasses up to `count` elements at the start of a sequence and yields the remaining elements. */
function sequence_skip<T>(count: number): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let remaining = count;
        try
        {
            while (remaining > 0 && iterator.moveNext())
            {
                remaining--;
            }
            while (iterator.moveNext())
            {
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Bypasses elements as long as a specified condition is true and yields the remaining elements. */
function sequence_skipWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        let skipping = true;
        try
        {
            while (iterator.moveNext())
            {
                if (skipping)
                {
                    if (predicate(iterator.current, index++))
                    {
                        continue;
                    }
                    skipping = false;
                }
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Yields up to `count` contiguous elements from the start of a sequence. */
function sequence_take<T>(count: number): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        if (count <= 0)
        {
            return;
        }
        const iterator = seq.iterate();
        let remaining = count;
        try
        {
            while (remaining > 0 && iterator.moveNext())
            {
                yield iterator.current;
                remaining--;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Yields elements from a sequence as long as a specified condition is true. */
function sequence_takeWhile<T>(predicate: (value: T, index: number) => boolean): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext() && predicate(iterator.current, index++))
            {
                yield iterator.current;
            }
        }

        finally
        {
            iterator.dispose();
        }
    });
}

/** Combines elements of two sequences pairwise until either sequence ends. */
function sequence_zip<T, U, R = [T, U]>(
    other: SequenceIterable<U>,
    combiner: (left: T, right: U) => R = (left, right) => [left, right] as unknown as R
): SequenceTransformer<T, Sequence<R>>
{
    return (seq) => Sequence<R>(function* ()
    {
        const leftIter = seq.iterate();
        const rightIter = SequenceIterator(other);
        try
        {
            while (leftIter.moveNext() && rightIter.moveNext())
            {
                yield combiner(leftIter.current, rightIter.current);
            }
        }

        finally
        {
            leftIter.dispose();
            rightIter.dispose();
        }
    });
}

export namespace Stb {

    // TODO: Exchange for interface + symbol

    export type Disposable = { dispose: () => void; };

    export namespace Disposable
    {
        export function canDispose(value: unknown): value is Disposable
        {
            return typeof value === "object" && value !== null && typeof (value as Disposable).dispose === "function";
        }

        export function dispose(disposable: unknown): void
        {
            if (canDispose(disposable))
            {
                disposable.dispose();
            }
        }
    }

    export type Comparer<T> = (left: T, right: T) => number;

    export namespace Comparer
    {
        export function Default<T>(): Comparer<T>
        {
            return (left: T, right: T): number => left < right ? -1 : left > right ? 1 : 0;
        }
    }

    export type EqualityComparer<T> = (left: T, right: T) => boolean;

    export namespace EqualityComparer
    {
        export function Default<T>(): EqualityComparer<T>
        {
            return (left: T, right: T) => left === right || (Number.isNaN(left) && Number.isNaN(right));
        }
    }

    export class Exception extends Error
    {
        public readonly code?: string;
        public readonly innerError?: Error;

        public constructor (message?: string, inner?: Error, code?: string)
        {
            super(message);
            this.code = code;
            this.innerError = inner;
        }
    }

    export class CompositeException extends Exception
    {
        public static readonly Code = "COMPOSITE";
        public readonly innerErrors: Error[];

        public constructor (message?: string, errors: Error[] = [])
        {
            super(message, errors.length > 0 ? errors[0] : undefined, CompositeException.Code);
            this.innerErrors = errors;
        }
    }

    /** 
     * A discriminated union representing an operation that may or may not return a desired value.
     * Useful for avoiding null or undefined checks sprinkled throughout the codebase.
     */
    export type Maybe<T> = (Maybe.Some<T> | Maybe.None) & Maybe.Extensions<T>;

    export namespace Maybe
    {
        /** Represents a state where a value is present. */
        export type Some<T> = {
            readonly isPresent: true;
            readonly isEmpty: false;
            readonly value: T;
        };

        export function Some<T>(value: T): Maybe<T>
        {
            const some: Some<T> = {
                isPresent: true,
                isEmpty: false,
                value: value,
            };
            return new ExtensionsImpl(some) as Maybe<T>;
        }

        /** Represents a state where a value is absent. */
        export type None = {
            readonly isPresent: false;
            readonly isEmpty: true;
        };

        export function None<T>(): Maybe<T>
        {
            return NONE;
        }

        export function either<T, R>(maybe: Maybe.Some<T> | Maybe.None, onSome: (value: T) => R, onEmpty: () => R): R
        {
            if (maybe.isPresent)
            {
                return onSome(maybe.value);
            }
            else
            {
                return onEmpty();
            }
        }

        export interface Extensions<T>
        {
            /**
             * Extracts a single value from the Maybe by applying one of two functions 
             * based on whether it has a value or is empty.
             */
            either<R>(onSome: (value: T) => R, onEmpty: () => R): R;

            /** Transforms the present value, bypassing empty states. */
            map<T2>(mapper: (value: T) => T2): Maybe<T2>;

            /** Asynchronously transforms the present value, bypassing empty states. */
            mapAsync<T2>(mapper: (value: T) => Promise<T2>): Promise<Maybe<T2>>;

            /** Transforms an empty Maybe into a present Maybe using the provided function, bypassing present states. */
            mapEmpty<T2>(mapper: () => T2): Maybe<T | T2>;

            /** Asynchronously transforms an empty Maybe into a present Maybe using the provided function, bypassing present states. */
            mapEmptyAsync<T2>(mapper: () => Promise<T2>): Promise<Maybe<T | T2>>;

            /** Chains another Maybe-returning operation, bypassing empty states. */
            bind<T2>(mapper: (value: T) => Maybe<T2>): Maybe<T2>;

            /** Asynchronously chains another Maybe-returning operation, bypassing empty states. */
            bindAsync<T2>(mapper: (value: T) => Promise<Maybe<T2>>): Promise<Maybe<T2>>;

            /** Chains a fallback Maybe-returning operation if the current Maybe is empty, bypassing present states. */
            bindEmpty<T2>(mapper: () => Maybe<T2>): Maybe<T | T2>;

            /** Asynchronously chains a fallback Maybe-returning operation if the current Maybe is empty, bypassing present states. */
            bindEmptyAsync<T2>(mapper: () => Promise<Maybe<T2>>): Promise<Maybe<T | T2>>;

            /**
             * Merges this Maybe with another Maybe (or provider), picking the present instance.
             * When both are present, keeps the original instance (`this`).
             * When this Maybe is empty, returns the candidate Maybe.
             */
            merge<T2>(other: Maybe<T2> | ((prev: T) => Maybe<T2>)): Maybe<T | T2>;

            /**
             * Merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
             * When this Maybe is empty, returns the candidate Maybe.
             */
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T) => Maybe<T2>),
                merger: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), picking the present instance.
             * When both are present, keeps the original instance (`this`).
             * When this Maybe is empty, returns the candidate Maybe.
             */
            mergeAsync<T2>(
                other: Promise<Maybe<T2>> | ((prev: T) => Promise<Maybe<T2>>)
            ): Promise<Maybe<T | T2>>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
             * When this Maybe is empty, returns the candidate Maybe.
             */
            mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T) => Promise<Maybe<T2>>),
                merger: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>;

            /**
             * Merges this Maybe with another Maybe (or provider), picking the empty instance.
             * When this Maybe is present and the candidate is empty, returns the empty candidate; otherwise keeps `this`.
             */
            mergeEmpty<T2>(other: Maybe<T2> | (() => Maybe<T2>)): Maybe<T | T2>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), picking the empty instance.
             * When this Maybe is present and the candidate is empty, returns the empty candidate; otherwise keeps `this`.
             */
            mergeEmptyAsync<T2>(other: Promise<Maybe<T2>> | (() => Promise<Maybe<T2>>)): Promise<Maybe<T | T2>>;

            /** Executes a side-effect on the present value and returns the same Maybe instance. */
            peek(peeker: (value: T) => void): Maybe<T>;

            /** Asynchronously executes a side-effect on the present value and returns the same Maybe instance. */
            peekAsync(peeker: (value: T) => Promise<void>): Promise<Maybe<T>>;

            /** Executes a side-effect when the Maybe is empty and returns the same Maybe instance. */
            peekEmpty(peeker: () => void): Maybe<T>;

            /** Asynchronously executes a side-effect when the Maybe is empty and returns the same Maybe instance. */
            peekEmptyAsync(peeker: () => Promise<void>): Promise<Maybe<T>>;

            /** Extracts the value, throwing an error if empty. Use with caution. */
            unwrap(): T;

            /** Extracts the value, or returns the provided fallback if empty. */
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): T | Fallback;

            /** Extracts the value, or returns the provided fallback if empty. */
            unwrapOr<Fallback>(fallback: Fallback): T | Fallback;

            /** 
             * Filters the Maybe. If it is empty, or if the predicate returns false for the value, 
             * it returns Empty. Otherwise, returns the original Some.
             */
            filter(predicate: (value: T) => boolean): Maybe<T>;

            /** Converts this Maybe into an Attempt, producing an undefined Failure if empty. */
            toAttempt(): Attempt<T, void>;

            /** Converts this Maybe into an Attempt, invoking the fallback provider if empty. */
            toAttempt<F = Error>(fallbackProvider: () => F): Attempt<T, F>;

            /** Converts this Maybe into an Attempt, using the provided fallback failure if empty. */
            toAttempt<F = Error>(fallback: F): Attempt<T, F>;

            /** Asynchronously converts this Maybe into an Attempt, awaiting the fallback provider if empty. */
            toAttemptAsync<F = Error>(fallbackProvider: () => Promise<F>): Promise<Attempt<T, F>>;
        }

        class ExtensionsImpl<T> implements Extensions<T>
        {
            private readonly instance: Maybe.Some<T> | Maybe.None;

            get isPresent(): boolean { return this.instance.isPresent; }
            get isEmpty(): boolean { return this.instance.isEmpty; }
            get value(): T | void { return (this.instance as any).value; }

            constructor (maybe: Maybe.Some<T> | Maybe.None)
            {
                this.instance = maybe;
            }

            either<R>(onSome: (value: T) => R, onEmpty: () => R): R
            {
                return either(this.instance, onSome, onEmpty);
            }

            map<T2>(mapper: (value: T) => T2): Maybe<T2>
            {
                return either(this.instance, s => Some(mapper(s)), () => None<T2>());
            }

            async mapAsync<T2>(mapper: (value: T) => Promise<T2>): Promise<Maybe<T2>>
            {
                if (this.instance.isPresent)
                {
                    return Some(await mapper(this.instance.value));
                }
                return None<T2>();
            }

            mapEmpty<T2>(mapper: () => T2): Maybe<T | T2>
            {
                return either(
                    this.instance,
                    () => this as unknown as Maybe<T | T2>,
                    () => Some<T | T2>(mapper())
                );
            }

            async mapEmptyAsync<T2>(mapper: () => Promise<T2>): Promise<Maybe<T | T2>>
            {
                if (this.instance.isPresent)
                {
                    return this as unknown as Maybe<T | T2>;
                }
                return Some<T | T2>(await mapper());
            }

            bind<T2>(mapper: (value: T) => Maybe<T2>): Maybe<T2>
            {
                return either(this.instance, s => mapper(s), () => None<T2>());
            }

            async bindAsync<T2>(mapper: (value: T) => Promise<Maybe<T2>>): Promise<Maybe<T2>>
            {
                if (this.instance.isPresent)
                {
                    return await mapper(this.instance.value);
                }
                return None<T2>();
            }

            bindEmpty<T2>(mapper: () => Maybe<T2>): Maybe<T | T2>
            {
                return either(
                    this.instance,
                    () => this as unknown as Maybe<T | T2>,
                    () => mapper()
                );
            }

            async bindEmptyAsync<T2>(mapper: () => Promise<Maybe<T2>>): Promise<Maybe<T | T2>>
            {
                if (this.instance.isPresent)
                {
                    return this as unknown as Maybe<T | T2>;
                }
                return await mapper();
            }

            merge<T2>(other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>)): Maybe<T | T2>;
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>),
                merger: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>;
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>),
                merger?: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>
            {
                const candidate = typeof other === "function"
                    ? other(this.instance.isPresent ? this.instance.value : undefined)
                    : other;

                if (this.instance.isEmpty)
                {
                    return candidate;
                }

                if (candidate.isPresent && merger)
                {
                    return Some(merger(this.instance.value, candidate.value));
                }

                return this as unknown as Maybe<T | T2 | T3>;
            }

            mergeAsync<T2>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>)
            ): Promise<Maybe<T | T2>>;
            mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>),
                merger: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>;
            async mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>),
                merger?: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>
            {
                const candidate = typeof other === "function"
                    ? await other(this.instance.isPresent ? this.instance.value : undefined)
                    : await other;

                if (this.instance.isEmpty)
                {
                    return candidate;
                }

                if (candidate.isPresent && merger)
                {
                    return Some(await merger(this.instance.value, candidate.value));
                }

                return this as unknown as Maybe<T | T2 | T3>;
            }

            mergeEmpty<T2>(other: Maybe<T2> | (() => Maybe<T2>)): Maybe<T | T2>
            {
                const candidate = typeof other === "function" ? other() : other;

                if (this.instance.isPresent)
                {
                    return candidate.isEmpty
                        ? (candidate as Maybe<T | T2>)
                        : (this as unknown as Maybe<T | T2>);
                }

                return this as unknown as Maybe<T | T2>;
            }

            async mergeEmptyAsync<T2>(other: Promise<Maybe<T2>> | (() => Promise<Maybe<T2>>)): Promise<Maybe<T | T2>>
            {
                const candidate = typeof other === "function" ? await other() : await other;

                if (this.instance.isPresent)
                {
                    return candidate.isEmpty
                        ? (candidate as Maybe<T | T2>)
                        : (this as unknown as Maybe<T | T2>);
                }

                return this as unknown as Maybe<T | T2>;
            }

            peek(peeker: (value: T) => void): Maybe<T>
            {
                if (this.instance.isPresent)
                {
                    peeker(this.instance.value);
                }
                return this as unknown as Maybe<T>;
            }

            async peekAsync(peeker: (value: T) => Promise<void>): Promise<Maybe<T>>
            {
                if (this.instance.isPresent)
                {
                    await peeker(this.instance.value);
                }
                return this as unknown as Maybe<T>;
            }

            peekEmpty(peeker: () => void): Maybe<T>
            {
                if (this.instance.isEmpty)
                {
                    peeker();
                }
                return this as unknown as Maybe<T>;
            }

            async peekEmptyAsync(peeker: () => Promise<void>): Promise<Maybe<T>>
            {
                if (this.instance.isEmpty)
                {
                    await peeker();
                }
                return this as unknown as Maybe<T>;
            }

            unwrap(): T
            {
                return either(this.instance, s => s, () => { throw new Error("Cannot retrieve value of Maybe. It's empty"); });
            }

            unwrapOr<Fallback>(fallback: Fallback): T | Fallback;
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): T | Fallback;
            unwrapOr<Fallback>(_fallback: unknown): T | Fallback
            {
                return either(this.instance, s => s, () => typeof _fallback === "function" ? (_fallback as any)() : _fallback as any);
            }

            filter(predicate: (value: T) => boolean): Maybe<T>
            {
                return either(this.instance, s => predicate(s) ? (this as unknown as Maybe<T>) : None<T>(), () => None<T>());
            }

            toAttempt(): Attempt<T, void>;
            toAttempt<F = Error>(fallback: F): Attempt<T, F>;
            toAttempt<F = Error>(fallbackProvider: () => F): Attempt<T, F>;
            toAttempt<F = void>(_fallback?: unknown): Attempt<T, F>
            {
                return either(
                    this.instance,
                    s => Attempt.Success<T, F>(s),
                    () => Attempt.Failure<T, F>(typeof _fallback === "function" ? (_fallback as any)() : (_fallback as F))
                );
            }

            async toAttemptAsync<F = Error>(fallbackProvider: () => Promise<F>): Promise<Attempt<T, F>>
            {
                if (this.instance.isPresent)
                {
                    return Attempt.Success<T, F>(this.instance.value);
                }
                return Attempt.Failure<T, F>(await fallbackProvider());
            }
        }

        const NONE: Maybe<any> = new ExtensionsImpl({
            isEmpty: true,
            isPresent: false,
        } as None) as Maybe<any>;
    }

    /**
     * A discriminated union representing an operation that can either succeed or fail.
     * This pattern encourages explicit error handling and avoids throwing exceptions.
     */
    export type Attempt<S = void, F = Error> = (Attempt.Success<S> | Attempt.Failure<F>) & Attempt.Extensions<S, F>;

    export namespace Attempt
    {
        /**
         * Computes the resulting failure type when merging two Attempts under default failure behavior.
         */
        export type MergedFailure<F1, F2> =
            [F1, F2] extends [Error, Error]
                ? CompositeException
                : F1 | F2 | ([Extract<F1, Error>, Extract<F2, Error>] extends [never, any] | [any, never] ? never : CompositeException);

        /**
         * Represents a successful outcome of an operation.
         */
        export type Success<S = void> = {
            readonly isSuccess: true;
            readonly isFailure: false;
            readonly value: S;
        };

        export function Success<S = void, F = Error>(value: S): Attempt<S, F>
        {
            const success: Success<S> = {
                isSuccess: true,
                isFailure: false,
                value: value,
            };
            return new ExtensionsImpl(success as Attempt<S, F>) as Attempt<S, F>;
        }

        /**
         * Represents a failed outcome of an operation.
         */
        export type Failure<F = Error> = {
            readonly isSuccess: false;
            readonly isFailure: true;
            readonly value: F;
        };

        export function Failure<S = void, F = Error>(value: F): Attempt<S, F>
        {
            const failure: Failure<F> = {
                isSuccess: false,
                isFailure: true,
                value: value,
            };
            return new ExtensionsImpl(failure as Attempt<S, F>) as Attempt<S, F>;
        }

        export function either<S, F, R>(attempt: Success<S> | Failure<F>, onSuccess: (value: S) => R, onFailure: (failure: F) => R): R
        {
            if (attempt.isSuccess)
            {
                return onSuccess(attempt.value);
            }
            else
            {
                return onFailure(attempt.value);
            }
        }

        function defaultMergeFailures<SOut, F1, F2>(
            originalAttempt: Attempt<SOut, any>,
            f1: F1,
            f2: F2
        ): Attempt<SOut, MergedFailure<F1, F2>>
        {
            if (f1 instanceof Error && f2 instanceof Error)
            {
                const errors: Error[] = [
                    ...(f1 instanceof CompositeException ? f1.innerErrors : [f1]),
                    ...(f2 instanceof CompositeException ? f2.innerErrors : [f2]),
                ];
                return Failure(
                    new CompositeException("Multiple errors occurred while merging attempts.", errors)
                ) as Attempt<SOut, MergedFailure<F1, F2>>;
            }
            return originalAttempt as Attempt<SOut, MergedFailure<F1, F2>>;
        }

        export interface Extensions<S, F>
        {
            /**
             * Extracts a single value from the Attempt by applying one of two functions 
             * based on whether it is a success or a failure.
             */
            either<R>(onSuccess: (value: S) => R, onFailure: (failure: F) => R): R;

            /** 
             * Transforms the successful value using the provided function, bypassing failures. 
             */
            map<S2>(mapper: (value: S) => S2): Attempt<S2, F>;

            /**
             * Asynchronously transforms the successful value using the provided function, bypassing failures.
             */
            mapAsync<S2>(mapper: (value: S) => Promise<S2>): Promise<Attempt<S2, F>>;

            /**
             * Transforms the failure value using the provided function, bypassing successes.
             */
            mapFailure<F2>(mapper: (failure: F) => F2): Attempt<S, F2>;

            /**
             * Asynchronously transforms the failure value using the provided function, bypassing successes.
             */
            mapFailureAsync<F2>(mapper: (failure: F) => Promise<F2>): Promise<Attempt<S, F2>>;

            /** 
             * Chains another Attempt-returning operation if the current Attempt is successful, bypassing failures. 
             */
            bind<S2, F2>(mapper: (value: S) => Attempt<S2, F2>): Attempt<S2, F | F2>;

            /**
             * Asynchronously chains another Attempt-returning operation if the current Attempt is successful, bypassing failures.
             */
            bindAsync<S2, F2>(mapper: (value: S) => Promise<Attempt<S2, F2>>): Promise<Attempt<S2, F | F2>>;

            /**
             * Chains another Attempt-returning operation if the current Attempt is a failure, bypassing successes.
             */
            bindFailure<S2, F2>(mapper: (value: F) => Attempt<S2, F2>): Attempt<S | S2, F2>;

            /**
             * Asynchronously chains another Attempt-returning operation if the current Attempt is a failure, bypassing successes.
             */
            bindFailureAsync<S2, F2>(mapper: (value: F) => Promise<Attempt<S2, F2>>): Promise<Attempt<S | S2, F2>>;

            /**
             * Merges this Attempt with another Attempt (or provider), picking the successful instance.
             * When both are successful, keeps the original instance (`this`).
             * When this Attempt is a failure and the candidate is a failure, combines `Error` instances into a `CompositeException` or keeps `this`.
             */
            merge<S2, F2>(
                other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>)
            ): Attempt<S | S2, MergedFailure<F, F2>>;

            /**
             * Merges this Attempt with another Attempt (or provider), combining both success values with `merger` when both are successful.
             * When this Attempt is a failure, returns the candidate if successful, or merges the failures using default behavior.
             */
            merge<S2, F2, S3>(
                other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
                merger: (original: S, next: S2) => S3
            ): Attempt<S | S2 | S3, MergedFailure<F, F2>>;

            /**
             * Asynchronously merges this Attempt with another Attempt (or provider), picking the successful instance.
             * When both are successful, keeps the original instance (`this`).
             * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
             */
            mergeAsync<S2, F2>(
                other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>)
            ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;

            /**
             * Asynchronously merges this Attempt with another Attempt (or provider), combining both success values with `merger` when both are successful.
             * When this Attempt is a failure, returns the candidate if successful, or merges the failures using default behavior.
             */
            mergeAsync<S2, F2, S3>(
                other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
                merger: (original: S, next: S2) => S3 | Promise<S3>
            ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>;

            /**
             * Merges this Attempt with another Attempt (or provider), picking the failed instance.
             * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
             * When this Attempt is successful and the candidate is a failure, returns the candidate.
             */
            mergeFailure<S2, F2>(
                other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>)
            ): Attempt<S | S2, MergedFailure<F, F2>>;

            /**
             * Merges this Attempt with another Attempt (or provider), combining both failure values with `merger` when both are failures.
             * When this Attempt is successful and the candidate is a failure, returns the candidate.
             */
            mergeFailure<S2, F2, F3>(
                other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
                merger: (original: F, next: F2) => F3
            ): Attempt<S | S2, F | F2 | F3>;

            /**
             * Asynchronously merges this Attempt with another Attempt (or provider), picking the failed instance.
             * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
             * When this Attempt is successful and the candidate is a failure, returns the candidate.
             */
            mergeFailureAsync<S2, F2>(
                other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>)
            ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;

            /**
             * Asynchronously merges this Attempt with another Attempt (or provider), combining both failure values with `merger` when both are failures.
             * When this Attempt is successful and the candidate is a failure, returns the candidate.
             */
            mergeFailureAsync<S2, F2, F3>(
                other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
                merger: (original: F, next: F2) => F3 | Promise<F3>
            ): Promise<Attempt<S | S2, F | F2 | F3>>;

            /** Executes a side-effect on the successful value and returns the same Attempt instance. */
            peek(peeker: (value: S) => void): Attempt<S, F>;

            /** Asynchronously executes a side-effect on the successful value and returns the same Attempt instance. */
            peekAsync(peeker: (value: S) => Promise<void>): Promise<Attempt<S, F>>;

            /** Executes a side-effect on the failure value and returns the same Attempt instance. */
            peekFailure(peeker: (failure: F) => void): Attempt<S, F>;

            /** Asynchronously executes a side-effect on the failure value and returns the same Attempt instance. */
            peekFailureAsync(peeker: (failure: F) => Promise<void>): Promise<Attempt<S, F>>;

            /** 
             * Extracts the successful value, or throws the failure if it failed. 
             * Use with caution. 
             */
            unwrap(): S;

            /** 
             * Extracts the successful value, or returns the provided fallback if it failed. 
             */
            unwrapOr<Fallback>(fallback: Fallback): S | Fallback;

            /** 
             * Extracts the successful value, or returns the provided fallback if it failed. 
             */
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): S | Fallback;

            /**
             * Extracts the failure value, or throws an error if the Attempt succeeded.
             * Use with caution.
             */
            unwrapFailure(): F;

            /**
             * Extracts the failure value, or returns the provided fallback if the Attempt succeeded.
             */
            unwrapFailureOr<Fallback>(fallback: Fallback): F | Fallback;

            /**
             * Extracts the failure value, or invokes the provided fallback provider if the Attempt succeeded.
             */
            unwrapFailureOr<Fallback>(fallbackProvider: () => Fallback): F | Fallback;

            /**
             * Converts this Attempt into a Maybe of its success value (`Some` if successful, `None` if failed).
             */
            toMaybe(): Maybe<S>;

            /**
             * Converts this Attempt into a Maybe of its failure value (`Some` if failed, `None` if successful).
             */
            toMaybeFailure(): Maybe<F>;
        }

        class ExtensionsImpl<S, F> implements Extensions<S, F>
        {
            private readonly instance: Success<S> | Failure<F>;

            constructor (attempt: Success<S> | Failure<F>)
            {
                this.instance = attempt;
            }

            get isSuccess(): boolean { return this.instance.isSuccess; }
            get isFailure(): boolean { return this.instance.isFailure; }
            get value(): S | F { return this.instance.value; }

            either<R>(onSuccess: (value: S) => R, onFailure: (failure: F) => R): R
            {
                return either(this.instance, onSuccess, onFailure);
            }

            unwrap(): S
            {
                return either(this.instance, s => s, f => { throw f; });
            }

            unwrapOr<Fallback>(fallback: Fallback): S | Fallback;
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): S | Fallback;
            unwrapOr(_fallback: unknown)
            {
                return either(this.instance, s => s, () => typeof _fallback === "function" ? (_fallback as any)() : _fallback as any);
            }

            unwrapFailure(): F
            {
                return either(
                    this.instance,
                    () => { throw new Error("Cannot retrieve failure of Attempt. It's a success"); },
                    f => f
                );
            }

            unwrapFailureOr<Fallback>(fallback: Fallback): F | Fallback;
            unwrapFailureOr<Fallback>(fallbackProvider: () => Fallback): F | Fallback;
            unwrapFailureOr<Fallback>(_fallback: unknown): F | Fallback
            {
                return either(
                    this.instance,
                    () => typeof _fallback === "function" ? (_fallback as any)() : (_fallback as Fallback),
                    f => f
                );
            }

            map<S2>(mapper: (value: S) => S2): Attempt<S2, F>
            {
                return either(this.instance, s => Success(mapper(s)), f => Failure(f));
            }

            async mapAsync<S2>(mapper: (value: S) => Promise<S2>): Promise<Attempt<S2, F>>
            {
                if (this.instance.isSuccess)
                {
                    return Success(await mapper(this.instance.value));
                }
                return Failure(this.instance.value);
            }

            mapFailure<F2>(mapper: (failure: F) => F2): Attempt<S, F2>
            {
                return either(this.instance, s => Success(s), f => Failure(mapper(f)));
            }

            async mapFailureAsync<F2>(mapper: (failure: F) => Promise<F2>): Promise<Attempt<S, F2>>
            {
                if (this.instance.isFailure)
                {
                    return Failure(await mapper(this.instance.value));
                }
                return Success(this.instance.value);
            }

            bind<S2, F2>(mapper: (value: S) => Attempt<S2, F2>): Attempt<S2, F | F2>
            {
                return either(this.instance, s => mapper(s), f => Failure<S2, F | F2>(f));
            }

            async bindAsync<S2, F2>(mapper: (value: S) => Promise<Attempt<S2, F2>>): Promise<Attempt<S2, F | F2>>
            {
                if (this.instance.isSuccess)
                {
                    return await mapper(this.instance.value);
                }
                return Failure<S2, F | F2>(this.instance.value);
            }

            bindFailure<S2, F2>(mapper: (value: F) => Attempt<S2, F2>): Attempt<S | S2, F2>
            {
                return either(this.instance, s => Success<S | S2, F2>(s), f => mapper(f));
            }

            async bindFailureAsync<S2, F2>(mapper: (value: F) => Promise<Attempt<S2, F2>>): Promise<Attempt<S | S2, F2>>
            {
                if (this.instance.isFailure)
                {
                    return await mapper(this.instance.value);
                }
                return Success<S | S2, F2>(this.instance.value);
            }

            merge<S2, F2>(
                other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>)
            ): Attempt<S | S2, MergedFailure<F, F2>>;
            merge<S2, F2, S3>(
                other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
                merger: (original: S, next: S2) => S3
            ): Attempt<S | S2 | S3, MergedFailure<F, F2>>;
            merge<S2, F2, S3>(
                other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
                merger?: (original: S, next: S2) => S3
            ): Attempt<S | S2 | S3, MergedFailure<F, F2>>
            {
                const candidate = typeof other === "function"
                    ? other(this.instance.isSuccess ? this.instance.value : undefined)
                    : other;

                if (this.instance.isFailure)
                {
                    if (candidate.isSuccess)
                    {
                        return candidate as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
                    }
                    return defaultMergeFailures<S | S2 | S3, F, F2>(
                        this as unknown as Attempt<S | S2 | S3, any>,
                        this.instance.value,
                        candidate.value
                    );
                }

                if (candidate.isSuccess && merger)
                {
                    return Success(merger(this.instance.value, candidate.value));
                }

                return this as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
            }

            mergeAsync<S2, F2>(
                other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>)
            ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;
            mergeAsync<S2, F2, S3>(
                other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
                merger: (original: S, next: S2) => S3 | Promise<S3>
            ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>;
            async mergeAsync<S2, F2, S3>(
                other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
                merger?: (original: S, next: S2) => S3 | Promise<S3>
            ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>
            {
                const candidate = typeof other === "function"
                    ? await other(this.instance.isSuccess ? this.instance.value : undefined)
                    : await other;

                if (this.instance.isFailure)
                {
                    if (candidate.isSuccess)
                    {
                        return candidate as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
                    }
                    return defaultMergeFailures<S | S2 | S3, F, F2>(
                        this as unknown as Attempt<S | S2 | S3, any>,
                        this.instance.value,
                        candidate.value
                    );
                }

                if (candidate.isSuccess && merger)
                {
                    return Success(await merger(this.instance.value, candidate.value));
                }

                return this as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
            }

            mergeFailure<S2, F2>(
                other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>)
            ): Attempt<S | S2, MergedFailure<F, F2>>;
            mergeFailure<S2, F2, F3>(
                other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
                merger: (original: F, next: F2) => F3
            ): Attempt<S | S2, F | F2 | F3>;
            mergeFailure<S2, F2, F3>(
                other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
                merger?: (original: F, next: F2) => F3
            ): Attempt<S | S2, any>
            {
                const candidate = typeof other === "function"
                    ? other(this.instance.isFailure ? this.instance.value : undefined)
                    : other;

                if (this.instance.isSuccess)
                {
                    if (candidate.isFailure)
                    {
                        return candidate as unknown as Attempt<S | S2, any>;
                    }
                    return this as unknown as Attempt<S | S2, any>;
                }

                if (candidate.isFailure)
                {
                    if (merger)
                    {
                        return Failure(merger(this.instance.value, candidate.value));
                    }
                    return defaultMergeFailures<S | S2, F, F2>(
                        this as unknown as Attempt<S | S2, any>,
                        this.instance.value,
                        candidate.value
                    );
                }

                return this as unknown as Attempt<S | S2, any>;
            }

            mergeFailureAsync<S2, F2>(
                other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>)
            ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;
            mergeFailureAsync<S2, F2, F3>(
                other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
                merger: (original: F, next: F2) => F3 | Promise<F3>
            ): Promise<Attempt<S | S2, F | F2 | F3>>;
            async mergeFailureAsync<S2, F2, F3>(
                other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
                merger?: (original: F, next: F2) => F3 | Promise<F3>
            ): Promise<Attempt<S | S2, any>>
            {
                const candidate = typeof other === "function"
                    ? await other(this.instance.isFailure ? this.instance.value : undefined)
                    : await other;

                if (this.instance.isSuccess)
                {
                    if (candidate.isFailure)
                    {
                        return candidate as unknown as Attempt<S | S2, any>;
                    }
                    return this as unknown as Attempt<S | S2, any>;
                }

                if (candidate.isFailure)
                {
                    if (merger)
                    {
                        return Failure(await merger(this.instance.value, candidate.value));
                    }
                    return defaultMergeFailures<S | S2, F, F2>(
                        this as unknown as Attempt<S | S2, any>,
                        this.instance.value,
                        candidate.value
                    );
                }

                return this as unknown as Attempt<S | S2, any>;
            }

            peek(peeker: (value: S) => void): Attempt<S, F>
            {
                if (this.instance.isSuccess)
                {
                    peeker(this.instance.value);
                }
                return this as unknown as Attempt<S, F>;
            }

            async peekAsync(peeker: (value: S) => Promise<void>): Promise<Attempt<S, F>>
            {
                if (this.instance.isSuccess)
                {
                    await peeker(this.instance.value);
                }
                return this as unknown as Attempt<S, F>;
            }

            peekFailure(peeker: (failure: F) => void): Attempt<S, F>
            {
                if (this.instance.isFailure)
                {
                    peeker(this.instance.value);
                }
                return this as unknown as Attempt<S, F>;
            }

            async peekFailureAsync(peeker: (failure: F) => Promise<void>): Promise<Attempt<S, F>>
            {
                if (this.instance.isFailure)
                {
                    await peeker(this.instance.value);
                }
                return this as unknown as Attempt<S, F>;
            }

            toMaybe(): Maybe<S>
            {
                return either(this.instance, s => Maybe.Some(s), () => Maybe.None<S>());
            }

            toMaybeFailure(): Maybe<F>
            {
                return either(this.instance, () => Maybe.None<F>(), f => Maybe.Some(f));
            }
        }
    }

    export namespace Results
    {
        /** Creates a successful Attempt with a value. */
        export function success<S = void, F = Error>(value: S): Attempt<S, F>;
        /** Creates a successful Attempt without a value (void context). */
        export function success<F = Error>(): Attempt<void, F>;

        export function success(value?: any)
        {
            return Attempt.Success(value);
        }

        /** Creates a failed Attempt with an error value. */
        export function failure<S = void, F = Error>(value: F): Attempt<S, F>;

        /** Creates a failed Attempt without a specific error value. */
        export function failure<S = void>(): Attempt<S, void>;

        export function failure(value?: any)
        {
            return Attempt.Failure(value);
        }

        /** Creates a Maybe containing a value. */
        export function some<T>(value: T): Maybe<T>;

        export function some<T>(value: T): Maybe<T>
        {
            return Maybe.Some(value);
        }

        /** Creates an empty Maybe. */
        export function empty<T>(): Maybe<T>;

        export function empty<T>(): Maybe<T>
        {
            return Maybe.None();
        }

        /** Returns `Some` if the value is defined, `None` otherwise. */
        export function perhaps<T>(value: T | null | undefined): Maybe<NonNullable<T>>
        {
            return value !== null && value !== undefined
                ? some(value as NonNullable<typeof value>)
                : empty();
        }
    }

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

    /**
     * Any source that can be iterated by {@link SequenceIterator} and {@link Sequence}.
     */
    export type SequenceIterable<T = unknown> =
        | Array<T>
        | Sequence<T>
        | SequenceIterator<T>
        | globalThis.Iterable<T>;

    /**
     * Pull-based, disposable cursor over a sequence of values
     */
    export type SequenceIterator<T> = Disposable & {
        moveNext(): boolean;
        readonly current: T;
    };

    function isSequenceIterator<T>(value: unknown): value is SequenceIterator<T>
    {
        return (
            typeof value === "object" &&
            value !== null &&
            typeof (value as SequenceIterator<T>).moveNext === "function" &&
            typeof (value as SequenceIterator<T>).dispose === "function"
        );
    }

    function isSequence<T>(value: unknown): value is Sequence<T>
    {
        return (
            typeof value === "object" &&
            value !== null &&
            typeof (value as Sequence<T>).iterate === "function"
        );
    }

    /**
     * Creates a {@link SequenceIterator} for any {@link SequenceIterable} source.
     */
    export function SequenceIterator<T>(iterable: SequenceIterable<T>): SequenceIterator<T>
    {
        if (isSequenceIterator<T>(iterable))
        {
            return iterable;
        }
        if (isSequence<T>(iterable))
        {
            return iterable.iterate();
        }
        if (Array.isArray(iterable))
        {
            return SequenceIterators.ArrayIterator(iterable);
        }
        return SequenceIterators.IterableIterator<T>(iterable);
    }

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

    /**
     * Aggregated namespace of all {@link Sequence} composition, deferred, and terminal operators.
     * Can be destructured (e.g., `const { map, filter, toArray } = Seq;`) for fluent pipelines.
     */
    export namespace Seq
    {
        // Deferred
        export const chunk = sequence_chunk;
        export const concat = sequence_concat;
        export const distinct = sequence_distinct;
        export const filter = sequence_filter;
        export const flatMap = sequence_flatMap;
        export const map = sequence_map;
        export const orderBy = sequence_orderBy;
        export const peek = sequence_peek;
        export const reverse = sequence_reverse;
        export const skip = sequence_skip;
        export const skipWhile = sequence_skipWhile;
        export const take = sequence_take;
        export const takeWhile = sequence_takeWhile;
        export const zip = sequence_zip;

        // Terminal
        export const all = sequence_all;
        export const any = sequence_any;
        export const contains = sequence_contains;
        export const count = sequence_count;
        export const elementAt = sequence_elementAt;
        export const first = sequence_first;
        export const forEach = sequence_forEach;
        export const join = sequence_join;
        export const last = sequence_last;
        export const max = sequence_max;
        export const min = sequence_min;
        export const reduce = sequence_reduce;
        export const sequenceEqual = sequence_sequenceEqual;
        export const single = sequence_single;
        export const toArray = sequence_toArray;
        export const toMap = sequence_toMap;
        export const toSet = sequence_toSet;
    }

}

export import Exception = Stb.Exception;
export import CompositeException = Stb.CompositeException;
export import SequenceIterator = Stb.SequenceIterator;
export import Sequence = Stb.Sequence;
export import Disposable = Stb.Disposable;
export import Comparer = Stb.Comparer;
export import EqualityComparer = Stb.EqualityComparer;
export import Maybe = Stb.Maybe;
export import Attempt = Stb.Attempt;
export import Results = Stb.Results;
export import SequenceIterators = Stb.SequenceIterators;
export import Seq = Stb.Seq;
export type SequenceIterable<T = unknown> = Stb.SequenceIterable<T>;
export type SequenceTransformer<T, U> = Stb.SequenceTransformer<T, U>;

export default Stb;
