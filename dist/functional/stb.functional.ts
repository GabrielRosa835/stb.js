/** Materializes the sequence into an array. */
function sequence_toArray<T>(): Extension<Sequence<T>, T[]>
{
    return (seq) =>
    {
        const result: T[] = [];
        for (const item of seq)
        {
            result.push(item);
        }
        return result;
    };
}

/** Determines whether any element exists (or satisfies `predicate`), short-circuiting on the first match. */
function sequence_any<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                return true;
            }
        }
        return false;
    };
}

/** Determines whether all elements satisfy `predicate`, short-circuiting on the first failure. */
function sequence_all<T>(predicate: (value: T, index: number) => boolean): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate(item, index++))
            {
                return false;
            }
        }
        return true;
    };
}

/** Determines whether the sequence contains `target` using an optional {@link EqualityComparer}. */
function sequence_contains<T>(target: T, comparer: EqualityComparer<T> = EqualityComparer.default<T>())
    : Extension<Sequence<T>, boolean>
{
    return (seq) => seq.apply(sequence_any((item) => comparer(item, target)));
}

/** Counts elements in the sequence, optionally matching `predicate`. */
function sequence_count<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, number>
{
    return (seq) =>
    {
        let total = 0;
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                total++;
            }
        }
        return total;
    };
}

/** Returns the element at `targetIndex` wrapped in {@link Maybe}, short-circuiting once reached. */
function sequence_elementAt<T>(targetIndex: number): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        if (!Number.isInteger(targetIndex) || targetIndex < 0)
        {
            return Maybe.None<T>();
        }
        let index = 0;
        for (const item of seq)
        {
            if (index === targetIndex)
            {
                return Maybe.Some(item);
            }
            index++;
        }
        return Maybe.None<T>();
    };
}

/** Returns the first element (optionally matching `predicate`) wrapped in {@link Maybe}, short-circuiting on match. */
function sequence_first<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                return Maybe.Some(item);
            }
        }
        return Maybe.None<T>();
    };
}

/** Invokes `action` for each element in the sequence. */
function sequence_forEach<T>(action: (value: T, index: number) => void): Extension<Sequence<T>, void>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            action(item, index++);
        }
    };
}

/** Concatenates string representations of all elements using `separator`. */
function sequence_join<T>(separator = ","): Extension<Sequence<T>, string>
{
    return (seq) => seq.apply(sequence_toArray<T>()).join(separator);
}

/** Returns the last element (optionally matching `predicate`) wrapped in {@link Maybe}. */
function sequence_last<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        let result = Maybe.None<T>();
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                result = Maybe.Some(item);
            }
        }
        return result;
    };
}

/** Returns the maximum element according to `comparer` wrapped in {@link Maybe}. */
function sequence_max<T>(comparer: Comparer<T> = Comparer.default<T>()): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let hasBest = false;
        let best = undefined as T;
        for (const item of seq)
        {
            if (!hasBest || comparer(item, best) > 0)
            {
                best = item;
                hasBest = true;
            }
        }
        return hasBest ? Maybe.Some(best) : Maybe.None<T>();
    };
}

/** Returns the minimum element according to `comparer` wrapped in {@link Maybe}. */
function sequence_min<T>(comparer: Comparer<T> = Comparer.default<T>()): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let hasBest = false;
        let best = undefined as T;
        for (const item of seq)
        {
            if (!hasBest || comparer(item, best) < 0)
            {
                best = item;
                hasBest = true;
            }
        }
        return hasBest ? Maybe.Some(best) : Maybe.None<T>();
    };
}

/** Accumulates a single value over the sequence starting from `initialValue`. */
function sequence_reduce<T, Acc>(
    reducer: (accumulator: Acc, value: T, index: number) => Acc,
    initialValue: Acc
): Extension<Sequence<T>, Acc>
{
    return (seq) =>
    {
        let acc = initialValue;
        let index = 0;
        for (const item of seq)
        {
            acc = reducer(acc, item, index++);
        }
        return acc;
    };
}

/** Determines whether two sequences have identical length and equal elements in order. */
function sequence_sequenceEqual<T>(
    other: globalThis.Iterable<T>,
    comparer: EqualityComparer<T> = EqualityComparer.default<T>()
): Extension<Sequence<T>, boolean>
{
    return (seq) =>
    {
        const left = seq[Symbol.iterator]();
        const right = other[Symbol.iterator]();
        try
        {
            while (true)
            {
                const leftNext = left.next();
                const rightNext = right.next();
                if (leftNext.done !== rightNext.done)
                {
                    return false;
                }
                if (leftNext.done)
                {
                    return true;
                }
                if (!comparer(leftNext.value, rightNext.value))
                {
                    return false;
                }
            }
        }

        finally
        {
            left.return?.();
            right.return?.();
        }
    };
}

/**
 * Returns the only element (optionally matching `predicate`) wrapped in {@link Maybe}.
 * Throws if more than one matching element exists.
 */
function sequence_single<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        let found = false;
        let match = undefined as T;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                if (found)
                {
                    throw new Error("Sequence contains more than one matching element.");
                }
                found = true;
                match = item;
            }
        }
        return found ? Maybe.Some(match) : Maybe.None<T>();
    };
}

/** Materializes the sequence into a `Map` using `keySelector` and optional `valueSelector`. */
function sequence_toMap<T, K, V = T>(
    keySelector: (item: T) => K,
    valueSelector: (item: T) => V = (item) => item as unknown as V
): Extension<Sequence<T>, Map<K, V>>
{
    return (seq) =>
    {
        const result = new Map<K, V>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}

/** Materializes the sequence into a `Set`. */
function sequence_toSet<T>(): Extension<Sequence<T>, Set<T>>
{
    return (seq) =>
    {
        const result = new Set<T>();
        for (const item of seq)
        {
            result.add(item);
        }
        return result;
    };
}

/** Appends additional elements onto the end of the sequence. */
function sequence_append<T>(...values: T[]): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        yield* seq;
        yield* values;
    });
}

/** Groups elements into arrays of at most `size` items. */
function sequence_chunk<T>(size: number): FluentExtension<Sequence<T>, Sequence<T[]>>
{
    if (!Number.isInteger(size) || size <= 0)
    {
        throw new Error(`Chunk size must be a positive integer, received ${size}.`);
    }

    return (seq) => Sequence.create<T[]>(function* ()
    {
        let batch: T[] = [];
        for (const item of seq)
        {
            batch.push(item);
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
    });
}

/** Concatenates an iterable onto the end of the sequence. */
function sequence_concat<T>(other: globalThis.Iterable<T>): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        yield* seq;
        yield* other;
    });
}

/**
 * Yields distinct elements from a sequence.
 * Uses an O(1) hash-bucket table when omitted (via {@link HashComparer.default}) or given a {@link HashComparer},
 * and falls back to linear equality scanning when given a plain {@link EqualityComparer} function.
 */
function sequence_distinct<T>(comparer?: EqualityComparer<T> | HashComparer<T>): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        if (comparer === undefined || HashComparer.isHashComparer<T>(comparer))
        {
            const pair = comparer ?? HashComparer.default<T>();
            const buckets = new Map<number, T[]>();

            for (const item of seq)
            {
                const code = pair.hash(item);
                const bucket = buckets.get(code);
                if (bucket === undefined)
                {
                    buckets.set(code, [item]);
                    yield item;
                }
                else
                {
                    let found = false;
                    for (let i = 0; i < bucket.length; i++)
                    {
                        if (pair.equals(item, bucket[i]!))
                        {
                            found = true;
                            break;
                        }
                    }
                    if (!found)
                    {
                        bucket.push(item);
                        yield item;
                    }
                }
            }
        }
        else
        {
            const seen: T[] = [];
            for (const item of seq)
            {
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
    });
}

/** Filters elements of a sequence based on a predicate. */
function sequence_filter<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            if (predicate(item, index++))
            {
                yield item;
            }
        }
    });
}

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
function sequence_flatMap<T, U>(mapper: (value: T, index: number) => globalThis.Iterable<U>)
    : FluentExtension<Sequence<T>, Sequence<U>>
{
    return (seq) => Sequence.create<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield* mapper(item, index++);
        }
    });
}

/** Projects each element of a sequence into a new form. */
function sequence_map<T, U>(mapper: (value: T, index: number) => U)
    : FluentExtension<Sequence<T>, Sequence<U>>
{
    return (seq) => Sequence.create<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield mapper(item, index++);
        }
    });
}

/** Lazily buffers and sorts elements of a sequence on iteration. */
function sequence_orderBy<T>(comparer: Comparer<T> = Comparer.default<T>())
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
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
function sequence_peek<T>(action: (value: T, index: number) => void): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            action(item, index++);
            yield item;
        }
    });
}

/** Lazily buffers and reverses the order of elements on iteration. */
function sequence_reverse<T>(): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        const items = seq.apply(sequence_toArray<T>());
        for (let i = items.length - 1; i >= 0; i--)
        {
            yield items[i]!;
        }
    });
}

/** Bypasses up to `count` elements at the start of a sequence and yields the remaining elements. */
function sequence_skip<T>(count: number): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let remaining = count;
        for (const item of seq)
        {
            if (remaining > 0)
            {
                remaining--;
                continue;
            }
            yield item;
        }
    });
}

/** Bypasses elements as long as a specified condition is true and yields the remaining elements. */
function sequence_skipWhile<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        let skipping = true;
        for (const item of seq)
        {
            if (skipping)
            {
                if (predicate(item, index++))
                {
                    continue;
                }
                skipping = false;
            }
            yield item;
        }
    });
}

/** Yields up to `count` contiguous elements from the start of a sequence. */
function sequence_take<T>(count: number): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        if (count <= 0)
        {
            return;
        }
        let remaining = count;
        for (const item of seq)
        {
            yield item;
            remaining--;
            if (remaining <= 0)
            {
                break;
            }
        }
    });
}

/** Yields elements from a sequence as long as a specified condition is true. */
function sequence_takeWhile<T>(predicate: (value: T, index: number) => boolean)
    : FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            if (!predicate(item, index++))
            {
                break;
            }
            yield item;
        }
    });
}

/** Combines elements of two sequences pairwise until either sequence ends. */
function sequence_zip<T, U, R = [T, U]>(
    other: globalThis.Iterable<U>,
    combiner: (left: T, right: U) => R = (left, right) => [left, right] as unknown as R
): FluentExtension<Sequence<T>, Sequence<R>>
{
    return (seq) => Sequence.create<R>(function* ()
    {
        const leftIter = seq[Symbol.iterator]();
        const rightIter = other[Symbol.iterator]();
        try
        {
            while (true)
            {
                const left = leftIter.next();
                const right = rightIter.next();
                if (left.done || right.done)
                {
                    break;
                }
                yield combiner(left.value, right.value);
            }
        }

        finally
        {
            leftIter.return?.();
            rightIter.return?.();
        }
    });
}

export namespace Stb {

    /**
     * Contract for objects that release synchronous resources via `[Disposable.dispose]()`.
     */
    export interface Disposable
    {
        [Disposable.dispose](): void;
    }

    export namespace Disposable
    {
        /** Symbol key for synchronous resource disposal (`Symbol("Disposable.dispose")`). */
        export const dispose = Symbol("Disposable.dispose");

        /**
         * Type guard checking whether `value` implements {@link Disposable}.
         */
        export function canDispose(value: unknown): value is Disposable
        {
            return typeof value === "object" &&
                value !== null &&
                typeof (value as Record<symbol, unknown>)[Disposable.dispose] === "function";
        }

        /**
         * Safely invokes `[Disposable.dispose]()` if `disposable` implements {@link Disposable}.
         */
        export function tryDispose(disposable: unknown): void
        {
            if (canDispose(disposable))
            {
                disposable[Disposable.dispose]();
            }
        }
    }

    /**
     * Extensible Symbol protocol for objects that define value equality via
     * `[Equatable.equals](other)` when compared by {@link EqualityComparer}.
     */
    export type Equatable = {
        [Equatable.equals](other: unknown): boolean;
    };

    const Equatable_equals = Symbol("Equatable.equals");

    /**
     * Type guard checking whether `value` implements {@link Equatable}.
     */
    function Equatable_isEquatable(value: unknown): value is Equatable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Equatable.equals] === "function";
    }

    /**
     * Safely invokes `[Equatable.equals]` if either `left` or `right` implements {@link Equatable}.
     * Checks `left` first and falls back to `right` to preserve symmetry.
     */
    function Equatable_tryEquals(left: unknown, right: unknown): boolean | undefined
    {
        if (Equatable_isEquatable(left))
        {
            return left[Equatable.equals](right);
        }
        if (Equatable_isEquatable(right))
        {
            return right[Equatable.equals](left);
        }
        return undefined;
    }

    type EquatableNamespace = {
        /** Symbol key for custom value equality (`Symbol("Equatable.equals")`). */
        readonly equals: typeof Equatable_equals;

        /**
         * Type guard checking whether `value` implements {@link Equatable}.
         */
        isEquatable(value: unknown): value is Equatable;

        /**
         * Safely invokes `[Equatable.equals]` if either `left` or `right` implements {@link Equatable}.
         * Checks `left` first and falls back to `right` to preserve symmetry.
         */
        tryEquals(left: unknown, right: unknown): boolean | undefined;
    };

    export const Equatable: EquatableNamespace = {
        equals: Equatable_equals,
        isEquatable: Equatable_isEquatable,
        tryEquals: Equatable_tryEquals,
    };

    /**
     * Extensible Symbol protocol for objects that define a relative ordering via
     * `[Comparable.compare](other)` when ordered by {@link Comparer}.
     *
     * Implementations should return a negative number when `this < other`, `0` when equal,
     * and a positive number when `this > other`.
     */
    export type Comparable = {
        [Comparable.compare](other: unknown): number;
    };

    const Comparable_compare = Symbol("Comparable.compare");

    /**
     * Type guard checking whether `value` implements {@link Comparable}.
     */
    function Comparable_isComparable(value: unknown): value is Comparable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Comparable.compare] === "function";
    }

    /**
     * Safely invokes `[Comparable.compare]` if either `left` or `right` implements {@link Comparable}.
     * When only `right` implements {@link Comparable}, the non-zero result is negated to preserve anti-symmetry.
     */
    function Comparable_tryCompare(left: unknown, right: unknown): number | undefined
    {
        if (Comparable_isComparable(left))
        {
            return left[Comparable.compare](right);
        }
        if (Comparable_isComparable(right))
        {
            const reversed = right[Comparable.compare](left);
            return reversed === 0 ? 0 : -reversed;
        }
        return undefined;
    }

    type ComparableNamespace = {
        /** Symbol key for custom ordering comparison. */
        compare: typeof Comparable_compare;
        /**
         * Type guard checking whether `value` implements {@link Comparable}.
         */
        isComparable(value: unknown): value is Comparable;
        /**
         * Safely invokes `[Comparable.compare]` if either `left` or `right` implements {@link Comparable}.
         * When only `right` implements {@link Comparable}, the non-zero result is negated to preserve anti-symmetry.
         */
        tryCompare(left: unknown, right: unknown): number | undefined;
    };

    export const Comparable: ComparableNamespace = {
        compare: Comparable_compare,
        isComparable: Comparable_isComparable,
        tryCompare: Comparable_tryCompare,
    }

    /**
     * Extensible Symbol protocol for objects that define a deterministic 32-bit hash code via
     * `[Hashable.hash]()` when hashed by {@link Hasher}.
     *
     * Objects implementing both {@link Equatable} and {@link Hashable} must uphold the invariant:
     * if `a[Equatable.equals](b)` is `true`, then `a[Hashable.hash]() === b[Hashable.hash]()`.
     */
    export type Hashable = {
        [Hashable.hash](): number;
    };

    const Hashable_hash = Symbol("Hashable.hash");

    /**
     * Type guard checking whether `value` implements {@link Hashable}.
     */
    function Hashable_isHashable(value: unknown): value is Hashable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Hashable.hash] === "function";
    }

    /**
     * Safely invokes `[Hashable.hash]()` if `value` implements {@link Hashable},
     * normalizing the result to an unsigned 32-bit integer.
     */
    function Hashable_tryHash(value: unknown): number | undefined
    {
        return Hashable_isHashable(value)
            ? (value[Hashable.hash]() >>> 0)
            : undefined;
    }

    type HashableNamespace = {
        /** Symbol key for custom hashing (`Symbol("Hashable.hash")`). */
        readonly hash: typeof Hashable_hash;

        /**
         * Type guard checking whether `value` implements {@link Hashable}.
         */
        isHashable(value: unknown): value is Hashable;

        /**
         * Safely invokes `[Hashable.hash]()` if `value` implements {@link Hashable},
         * normalizing the result to an unsigned 32-bit integer.
         */
        tryHash(value: unknown): number | undefined;
    };

    export const Hashable: HashableNamespace = {
        hash: Hashable_hash,
        isHashable: Hashable_isHashable,
        tryHash: Hashable_tryHash,
    };

    /**
     * Pure binary comparison function establishing a relative ordering on `T`.
     * Returns `< 0` if `left < right`, `0` if equal, and `> 0` if `left > right`.
     */
    export type Comparer<T> = (left: T, right: T) => number;

    const Comparer_default: Comparer<unknown> = (left: unknown, right: unknown): number =>
    {
        if (left === right)
        {
            return 0;
        }
        if (left === undefined)
        {
            return 1;
        }
        if (right === undefined)
        {
            return -1;
        }
        if (left === null)
        {
            return -1;
        }
        if (right === null)
        {
            return 1;
        }

        if (typeof left === "number" && typeof right === "number")
        {
            const leftNaN = Number.isNaN(left);
            const rightNaN = Number.isNaN(right);
            if (leftNaN)
            {
                return rightNaN ? 0 : -1;
            }
            if (rightNaN)
            {
                return 1;
            }
            return left < right ? -1 : left > right ? 1 : 0;
        }

        if (typeof left === "object" || typeof right === "object")
        {
            const protocolResult = Comparable.tryCompare(left, right);
            if (protocolResult !== undefined)
            {
                return protocolResult;
            }
        }

        return (left as any) < (right as any) ? -1 : (left as any) > (right as any) ? 1 : 0;
    };

    function Comparer_by<T, TKey>(selector: (value: T) => TKey, comparer: Comparer<TKey> = Comparer_default): Comparer<T>
    {
        return (left: T, right: T): number => comparer(selector(left), selector(right));
    }

    function Comparer_reverse<T>(comparer: Comparer<T> = Comparer_default): Comparer<T>
    {
        return (left: T, right: T): number =>
        {
            const result = comparer(right, left);
            return result === 0 ? 0 : result;
        };
    }

    function Comparer_chain<T>(...comparers: readonly Comparer<T>[]): Comparer<T>
    {
        return (left: T, right: T): number =>
        {
            for (let i = 0; i < comparers.length; i++)
            {
                const result = comparers[i]!(left, right);
                if (result !== 0)
                {
                    return result;
                }
            }
            return 0;
        };
    }

    type ComparerNamespace = {
        /**
         * Returns the default {@link Comparer}:
         * establishes a total order aligned with JS `Array.prototype.sort` (`null < NaN < numbers < undefined`),
         * orders primitives via `<` / `>`, and automatically delegates to the {@link Comparable} Symbol protocol on objects.
         */
        default<T>(): Comparer<T>;

        /**
         * Compares two values using the default {@link Comparer}.
         */
        compare<T>(left: T, right: T): number;

        /**
         * Creates a {@link Comparer} that orders values by a projected key.
         */
        by<T, TKey>(selector: (value: T) => TKey, comparer?: Comparer<TKey>): Comparer<T>;

        /**
         * Returns a {@link Comparer} that inverts the ordering of `comparer`
         * (defaults to {@link Comparer.default}).
         */
        reverse<T>(comparer?: Comparer<T>): Comparer<T>;

        /**
         * Composes multiple comparers into a lexicographical tie-breaker chain.
         */
        chain<T>(...comparers: readonly Comparer<T>[]): Comparer<T>;
    };

    export const Comparer: ComparerNamespace = {
        default: () => Comparer_default,
        compare: Comparer_default,
        by: Comparer_by,
        reverse: Comparer_reverse,
        chain: Comparer_chain,
    };

    /**
     * Pure binary predicate determining whether two values of type `T` are equal.
     */
    export type EqualityComparer<T> = (left: T, right: T) => boolean;

    const EqualityComparer_strict: EqualityComparer<unknown> = (left: unknown, right: unknown): boolean =>
    {
        return left === right || (typeof left === "number" && typeof right === "number" && Number.isNaN(left) && Number.isNaN(right));
    };

    const EqualityComparer_default: EqualityComparer<unknown> = (left: unknown, right: unknown): boolean =>
    {
        if (left === right)
        {
            return true;
        }
        if (typeof left === "number" && typeof right === "number")
        {
            return Number.isNaN(left) && Number.isNaN(right);
        }
        if (left === null || right === null || typeof left !== "object" || typeof right !== "object")
        {
            return false;
        }

        const protocolResult = Equatable.tryEquals(left, right);
        return protocolResult ?? false;
    };

    function EqualityComparer_by<T, TKey>(selector: (value: T) => TKey, comparer: EqualityComparer<TKey> = EqualityComparer_default): EqualityComparer<T>
    {
        return (left: T, right: T): boolean => comparer(selector(left), selector(right));
    };

    function EqualityComparer_array<T>(elementComparer: EqualityComparer<T> = EqualityComparer_default): EqualityComparer<readonly T[]>
    {
        return (left: readonly T[], right: readonly T[]): boolean =>
        {
            if (left === right)
            {
                return true;
            }
            if (left.length !== right.length)
            {
                return false;
            }
            for (let i = 0; i < left.length; i++)
            {
                if (!elementComparer(left[i]!, right[i]!))
                {
                    return false;
                }
            }
            return true;
        };
    };

    type EqualityComparerNamespace = {
        /**
         * Returns the default {@link EqualityComparer} for standard values:
         * uses SameValueZero (`===`, treating `NaN` as equal to `NaN` and `-0` as equal to `+0`),
         * and automatically delegates to the {@link Equatable} Symbol protocol on objects.
         */
        default<T>(): EqualityComparer<T>;

        /**
         * Compares two values using the default {@link EqualityComparer}.
         */
        equals<T>(left: T, right: T): boolean;

        /**
         * Returns a strict SameValueZero comparer (`===` plus `NaN === NaN`) that
         * does not inspect the {@link Equatable} protocol.
         */
        strict<T>(): EqualityComparer<T>;

        /**
         * Creates an {@link EqualityComparer} that compares values by a projected key.
         */
        by<T, TKey>(selector: (value: T) => TKey, comparer?: EqualityComparer<TKey>): EqualityComparer<T>;

        /**
         * Creates an {@link EqualityComparer} for arrays that compares length and
         * elements in order using `elementComparer` (defaults to {@link EqualityComparer.default}).
         */
        array<T>(elementComparer?: EqualityComparer<T>): EqualityComparer<readonly T[]>;
    };

    export const EqualityComparer: EqualityComparerNamespace = {
        default: () => EqualityComparer_default,
        strict: () => EqualityComparer_strict,
        equals: EqualityComparer_default,
        by: EqualityComparer_by,
        array: EqualityComparer_array,
    };

    /**
     * Deterministic hash function mapping a value of type `T` to an unsigned 32-bit integer.
     */
    export type Hasher<T> = (value: T) => number;

    const Hasher_floatBuffer = new ArrayBuffer(8);
    const Hasher_floatView = new Float64Array(Hasher_floatBuffer);
    const Hasher_uint32View = new Uint32Array(Hasher_floatBuffer);

    const Hasher_objectHashes = new WeakMap<object, number>();
    const Hasher_symbolWeakHashes = new WeakMap<object, number>();
    const Hasher_symbolFallbackHashes = new Map<symbol, number>();
    let Hasher_nextIdentityId = 1;

    function Hasher_mix32(h: number): number
    {
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return (h ^ (h >>> 16)) >>> 0;
    }

    function Hasher_combine(...hashes: readonly number[]): number
    {
        let seed = 0x9e3779b9;
        for (let i = 0; i < hashes.length; i++)
        {
            let k = hashes[i]! >>> 0;
            k = Math.imul(k, 0xcc9e2d51);
            k = (k << 15) | (k >>> 17);
            k = Math.imul(k, 0x1b873593);
            seed ^= k;
            seed = (seed << 13) | (seed >>> 19);
            seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
        }
        seed ^= hashes.length;
        return Hasher_mix32(seed);
    }

    function Hasher_hashString(value: string): number
    {
        let h = 0x811c9dc5;
        for (let i = 0; i < value.length; i++)
        {
            h ^= value.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
        }
        return h >>> 0;
    }

    function Hasher_hashNumber(value: number): number
    {
        if (Number.isNaN(value))
        {
            return 0x7ff80000;
        }
        if (value === 0)
        {
            return 0;
        }
        if ((value | 0) === value)
        {
            return Hasher_mix32(value | 0);
        }
        Hasher_floatView[0] = value;
        return Hasher_combine(Hasher_uint32View[0]!, Hasher_uint32View[1]!);
    }

    function Hasher_hashBigInt(value: bigint): number
    {
        if (value === 0n)
        {
            return 0;
        }
        const negative = value < 0n;
        let remaining = negative ? -value : value;
        let seed = negative ? 0x27d4eb2d : 0x165667b1;
        while (remaining > 0n)
        {
            let k = Number(remaining & 0xffffffffn) >>> 0;
            k = Math.imul(k, 0xcc9e2d51);
            k = (k << 15) | (k >>> 17);
            k = Math.imul(k, 0x1b873593);
            seed ^= k;
            seed = (seed << 13) | (seed >>> 19);
            seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
            remaining >>= 32n;
        }
        return Hasher_mix32(seed);
    }

    function Hasher_hashSymbol(value: symbol): number
    {
        const globalKey = Symbol.keyFor(value);
        if (globalKey !== undefined)
        {
            return Hasher_combine(0x53594d42, Hasher_hashString(globalKey));
        }

        try
        {
            const key = value as unknown as object;
            let id = Hasher_symbolWeakHashes.get(key);
            if (id === undefined)
            {
                id = Hasher_mix32(Hasher_nextIdentityId++);
                Hasher_symbolWeakHashes.set(key, id);
            }
            return id;
        }
        catch
        {
            let id = Hasher_symbolFallbackHashes.get(value);
            if (id === undefined)
            {
                id = Hasher_mix32(Hasher_nextIdentityId++);
                Hasher_symbolFallbackHashes.set(value, id);
            }
            return id;
        }
    }

    function Hasher_hashIdentity(target: object): number
    {
        let id = Hasher_objectHashes.get(target);
        if (id === undefined)
        {
            id = Hasher_mix32(Hasher_nextIdentityId++);
            Hasher_objectHashes.set(target, id);
        }
        return id;
    }

    const Hasher_default: Hasher<unknown> = (value: unknown): number =>
    {
        if (value === undefined)
        {
            return 0;
        }
        if (value === null)
        {
            return 1;
        }

        switch (typeof value)
        {
            case "boolean":
                return value ? 1231 : 1237;
            case "number":
                return Hasher_hashNumber(value);
            case "string":
                return Hasher_hashString(value);
            case "bigint":
                return Hasher_hashBigInt(value);
            case "symbol":
                return Hasher_hashSymbol(value);
            case "function":
                return Hasher_hashIdentity(value);
            case "object":
            {
                const protocolHash = Hashable.tryHash(value);
                if (protocolHash !== undefined)
                {
                    return protocolHash;
                }
                return Hasher_hashIdentity(value);
            }
            default:
                return 0;
        }
    };

    function Hasher_by<T, TKey>(selector: (value: T) => TKey, hasher: Hasher<TKey> = Hasher_default): Hasher<T>
    {
        return (value: T): number => hasher(selector(value)) >>> 0;
    }

    function Hasher_array<T>(elementHasher: Hasher<T> = Hasher_default): Hasher<readonly T[]>
    {
        return (values: readonly T[]): number =>
        {
            let seed = 0x9e3779b9;
            for (let i = 0; i < values.length; i++)
            {
                let k = elementHasher(values[i]!) >>> 0;
                k = Math.imul(k, 0xcc9e2d51);
                k = (k << 15) | (k >>> 17);
                k = Math.imul(k, 0x1b873593);
                seed ^= k;
                seed = (seed << 13) | (seed >>> 19);
                seed = (Math.imul(seed, 5) + 0xe6546b64) >>> 0;
            }
            seed ^= values.length;
            return Hasher_mix32(seed);
        };
    }

    type HasherNamespace = {
        /**
         * Returns the default {@link Hasher}:
         * hashes all JS primitives consistently (normalizing `-0` to `+0` and `NaN` to a fixed constant),
         * automatically delegates to the {@link Hashable} Symbol protocol on objects, and falls back
         * to a GC-safe `WeakMap` identity hash for untagged objects.
         */
        default<T>(): Hasher<T>;

        /**
         * Computes a deterministic unsigned 32-bit hash for `value` using the default {@link Hasher}.
         */
        hash<T>(value: T): number;

        /**
         * Combines multiple 32-bit hash values in an order-sensitive manner into a single unsigned 32-bit hash.
         */
        combine(...hashes: readonly number[]): number;

        /**
         * Creates a {@link Hasher} that hashes values by a projected key.
         */
        by<T, TKey>(selector: (value: T) => TKey, hasher?: Hasher<TKey>): Hasher<T>;

        /**
         * Creates a {@link Hasher} for arrays that combines element hashes in order
         * using `elementHasher` (defaults to {@link Hasher.default}).
         */
        array<T>(elementHasher?: Hasher<T>): Hasher<readonly T[]>;
    };

    export const Hasher: HasherNamespace = {
        default: () => Hasher_default,
        hash: Hasher_default,
        combine: Hasher_combine,
        by: Hasher_by,
        array: Hasher_array,
    };

    /**
     * Paired equality and hashing contract for hash-based structures and deduplication.
     * Implementations must guarantee: `equals(a, b) === true` implies `hash(a) === hash(b)`.
     */
    export type HashComparer<T> = {
        readonly equals: EqualityComparer<T>;
        readonly hash: Hasher<T>;
    };

    /**
     * Complete value-comparison contract combining equality, hashing, and total ordering.
     */
    export type ValueComparer<T> = HashComparer<T> & {
        readonly compare: Comparer<T>;
    };

    const HashComparer_default: HashComparer<unknown> = {
        equals: EqualityComparer.default<unknown>(),
        hash: Hasher.default<unknown>(),
    };

    function HashComparer_create<T>(equals: EqualityComparer<T>, hash: Hasher<T>): HashComparer<T>
    {
        return { equals, hash };
    }

    function HashComparer_by<T, TKey>(selector: (value: T) => TKey, inner: HashComparer<TKey> = HashComparer_default): HashComparer<T>
    {
        return {
            equals: EqualityComparer.by(selector, inner.equals),
            hash: Hasher.by(selector, inner.hash),
        };
    }

    function HashComparer_array<T>(elementComparer: HashComparer<T> = HashComparer_default): HashComparer<readonly T[]>
    {
        return {
            equals: EqualityComparer.array(elementComparer.equals),
            hash: Hasher.array(elementComparer.hash),
        };
    }

    function HashComparer_isHashComparer<T>(value: unknown): value is HashComparer<T>
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as HashComparer<T>).equals === "function" &&
            typeof (value as HashComparer<T>).hash === "function";
    }

    type HashComparerNamespace = {
        /**
         * Returns the default {@link HashComparer} backed by {@link EqualityComparer.default}
         * and {@link Hasher.default}.
         */
        default<T>(): HashComparer<T>;

        /**
         * Creates a {@link HashComparer} from an explicit `equals` and `hash` pair.
         */
        create<T>(equals: EqualityComparer<T>, hash: Hasher<T>): HashComparer<T>;

        /**
         * Creates a {@link HashComparer} projecting both equality and hashing through the same key selector,
         * preserving the equality/hash invariant by construction.
         */
        by<T, TKey>(selector: (value: T) => TKey, inner?: HashComparer<TKey>): HashComparer<T>;

        /**
         * Creates an element-wise {@link HashComparer} for arrays.
         */
        array<T>(elementComparer?: HashComparer<T>): HashComparer<readonly T[]>;

        /**
         * Type guard checking whether `value` satisfies the {@link HashComparer} contract.
         */
        isHashComparer<T>(value: unknown): value is HashComparer<T>;
    };

    export const HashComparer: HashComparerNamespace = {
        default: () => HashComparer_default,
        create: HashComparer_create,
        by: HashComparer_by,
        array: HashComparer_array,
        isHashComparer: HashComparer_isHashComparer,
    };

    /**
     * Locale-aware string comparison pair backed by `Intl.Collator`.
     * Intentionally omits `hash` because JS `Intl.Collator` does not expose collation sort keys.
     */
    export type LocaleStringComparer = {
        readonly equals: EqualityComparer<string>;
        readonly compare: Comparer<string>;
    };

    const StringComparer_defaultHash = Hasher.default<string>();

    const StringComparer_ordinal: ValueComparer<string> = {
        equals: (left: string, right: string): boolean => left === right,
        compare: (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0),
        hash: StringComparer_defaultHash,
    };

    const StringComparer_ordinalIgnoreCase: ValueComparer<string> = {
        equals: (left: string, right: string): boolean =>
            left === right || left.toLowerCase() === right.toLowerCase(),
        compare: (left: string, right: string): number =>
        {
            if (left === right)
            {
                return 0;
            }
            const a = left.toLowerCase();
            const b = right.toLowerCase();
            return a < b ? -1 : a > b ? 1 : 0;
        },
        hash: (value: string): number => StringComparer_defaultHash(value.toLowerCase()),
    };

    function StringComparer_locale(locales?: Intl.LocalesArgument, options?: Intl.CollatorOptions): LocaleStringComparer
    {
        const collator = new Intl.Collator(locales, options);
        return {
            equals: (left: string, right: string): boolean => collator.compare(left, right) === 0,
            compare: (left: string, right: string): number => collator.compare(left, right),
        };
    }

    type StringComparerNamespace = {
        /** Exact UTF-16 code-unit comparison and hashing. */
        readonly ordinal: ValueComparer<string>;

        /** Case-insensitive (`toLowerCase()`) comparison and consistent hashing. */
        readonly ordinalIgnoreCase: ValueComparer<string>;

        /**
         * Creates a locale-aware string comparer backed by `Intl.Collator`.
         */
        locale(locales?: Intl.LocalesArgument, options?: Intl.CollatorOptions): LocaleStringComparer;
    };

    export const StringComparer: StringComparerNamespace = {
        ordinal: StringComparer_ordinal,
        ordinalIgnoreCase: StringComparer_ordinalIgnoreCase,
        locale: StringComparer_locale,
    };

    function DateComparer_toTime(date: Date): number
    {
        return date.getTime();
    }

    function DateComparer_toUtcDay(date: Date): number
    {
        const time = date.getTime();
        if (Number.isNaN(time))
        {
            return Number.NaN;
        }
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    }

    function DateComparer_toLocalDay(date: Date): number
    {
        const time = date.getTime();
        if (Number.isNaN(time))
        {
            return Number.NaN;
        }
        return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    }

    const DateComparer_default: ValueComparer<Date> = {
        equals: EqualityComparer.by(DateComparer_toTime),
        compare: Comparer.by(DateComparer_toTime),
        hash: Hasher.by(DateComparer_toTime),
    };

    const DateComparer_utcDate: ValueComparer<Date> = {
        equals: EqualityComparer.by(DateComparer_toUtcDay),
        compare: Comparer.by(DateComparer_toUtcDay),
        hash: Hasher.by(DateComparer_toUtcDay),
    };

    const DateComparer_localDate: ValueComparer<Date> = {
        equals: EqualityComparer.by(DateComparer_toLocalDay),
        compare: Comparer.by(DateComparer_toLocalDay),
        hash: Hasher.by(DateComparer_toLocalDay),
    };

    function DateComparer_within(toleranceMs: number): EqualityComparer<Date>
    {
        if (!Number.isFinite(toleranceMs) || toleranceMs < 0)
        {
            throw new RangeError(`Invalid toleranceMs: ${toleranceMs}. Expected a non-negative finite number.`);
        }
        return (left: Date, right: Date): boolean =>
        {
            const lt = left.getTime();
            const rt = right.getTime();
            if (lt === rt)
            {
                return true;
            }
            if (Number.isNaN(lt) && Number.isNaN(rt))
            {
                return true;
            }
            if (Number.isNaN(lt) || Number.isNaN(rt))
            {
                return false;
            }
            return Math.abs(lt - rt) <= toleranceMs;
        };
    }

    type DateComparerNamespace = {
        /** Compares and hashes `Date` instances by exact epoch milliseconds (`getTime()`), handling `Invalid Date` consistently. */
        readonly default: ValueComparer<Date>;

        /** Compares and hashes `Date` instances by UTC calendar date (`YYYY-MM-DD`), ignoring time-of-day. */
        readonly utcDate: ValueComparer<Date>;

        /** Compares and hashes `Date` instances by local calendar date (`year`, `month`, `day`), ignoring time-of-day. */
        readonly localDate: ValueComparer<Date>;

        /**
         * Creates an {@link EqualityComparer} that treats two `Date` instances as equal
         * when their timestamps differ by at most `toleranceMs` milliseconds.
         */
        within(toleranceMs: number): EqualityComparer<Date>;
    };

    export const DateComparer: DateComparerNamespace = {
        default: DateComparer_default,
        utcDate: DateComparer_utcDate,
        localDate: DateComparer_localDate,
        within: DateComparer_within,
    };

    function NumberComparer_toAbs(n: number): number
    {
        return Math.abs(n);
    }

    const NumberComparer_default: ValueComparer<number> = {
        equals: EqualityComparer.strict<number>(),
        compare: Comparer.default<number>(),
        hash: Hasher.default<number>(),
    };

    const NumberComparer_absolute: ValueComparer<number> = {
        equals: EqualityComparer.by(NumberComparer_toAbs),
        compare: Comparer.by(NumberComparer_toAbs),
        hash: Hasher.by(NumberComparer_toAbs),
    };

    function NumberComparer_approximate(epsilon: number): EqualityComparer<number>
    {
        if (!Number.isFinite(epsilon) || epsilon < 0)
        {
            throw new RangeError(`Invalid epsilon: ${epsilon}. Expected a non-negative finite number.`);
        }
        return (left: number, right: number): boolean =>
        {
            if (left === right)
            {
                return true;
            }
            if (Number.isNaN(left) && Number.isNaN(right))
            {
                return true;
            }
            if (!Number.isFinite(left) || !Number.isFinite(right))
            {
                return false;
            }
            return Math.abs(left - right) <= epsilon;
        };
    }

    type NumberComparerNamespace = {
        /**
         * Standard numeric comparison and hashing:
         * total order (`NaN < -Infinity < ... < Infinity`), SameValueZero equality (`-0 === +0`, `NaN === NaN`),
         * and consistent 32-bit hashing.
         */
        readonly default: ValueComparer<number>;

        /** Compares and hashes numbers by magnitude (`Math.abs(n)`). */
        readonly absolute: ValueComparer<number>;

        /**
         * Creates an {@link EqualityComparer} that considers two finite numbers equal
         * when `Math.abs(left - right) <= epsilon`.
         */
        approximate(epsilon: number): EqualityComparer<number>;
    };

    export const NumberComparer: NumberComparerNamespace = {
        default: NumberComparer_default,
        absolute: NumberComparer_absolute,
        approximate: NumberComparer_approximate,
    };

    function BytesComparer_equals(left: Uint8Array, right: Uint8Array): boolean
    {
        if (left === right)
        {
            return true;
        }
        if (left.length !== right.length)
        {
            return false;
        }
        for (let i = 0; i < left.length; i++)
        {
            if (left[i] !== right[i])
            {
                return false;
            }
        }
        return true;
    }

    function BytesComparer_compare(left: Uint8Array, right: Uint8Array): number
    {
        if (left === right)
        {
            return 0;
        }
        const minLen = left.length < right.length ? left.length : right.length;
        for (let i = 0; i < minLen; i++)
        {
            const a = left[i]!;
            const b = right[i]!;
            if (a !== b)
            {
                return a < b ? -1 : 1;
            }
        }
        return left.length < right.length ? -1 : left.length > right.length ? 1 : 0;
    }

    function BytesComparer_hash(bytes: Uint8Array): number
    {
        let h = 0x811c9dc5;
        for (let i = 0; i < bytes.length; i++)
        {
            h ^= bytes[i]!;
            h = Math.imul(h, 0x01000193);
        }
        return h >>> 0;
    }

    const BytesComparer_default: ValueComparer<Uint8Array> = {
        equals: BytesComparer_equals,
        compare: BytesComparer_compare,
        hash: BytesComparer_hash,
    };

    type BytesComparerNamespace = {
        /**
         * Byte-for-byte equality, unsigned lexicographical ordering (shorter prefix sorts first),
         * and deterministic 32-bit FNV-1a hashing for `Uint8Array` instances.
         */
        readonly default: ValueComparer<Uint8Array>;
    };

    export const BytesComparer: BytesComparerNamespace = {
        default: BytesComparer_default,
    };

    export type Extension<TSubject, TResult> = (subject: TSubject) => TResult;

    // Must be an interface for TSelf to compile
    export interface Extensible<TSelf extends Extensible<TSelf>>
    {
        apply: <TResult>(extension: Extension<TSelf, TResult>) => TResult;
    }

    export type FluentExtension<TSubject, TResult extends Extensible<any>> = Extension<TSubject, TResult>;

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

    /**
     * Pull-based, disposable, and iterable cursor over a sequence of values.
     */
    export type Enumerator<T> = Disposable & globalThis.Iterable<T> & {
        /** Advances the enumerator to the next element, returning `true` if one exists. */
        moveNext(): boolean;
        /** The element at the current position of the enumerator. */
        readonly current: T;
    };

    function isEnumerator<T>(value: unknown): value is Enumerator<T>
    {
        return (
            typeof value === "object" &&
            value !== null &&
            typeof (value as Enumerator<T>).moveNext === "function" &&
            Disposable.canDispose(value)
        );
    }

    /**
     * Creates an {@link Enumerator} for any `Iterable<T>` source.
     */
    export function Enumerator<T>(iterable: Iterable<T>): Enumerator<T>
    {
        if (isEnumerator<T>(iterable))
        {
            return iterable;
        }
        if (Array.isArray(iterable))
        {
            return Enumerators.ArrayEnumerator(iterable);
        }
        return Enumerators.IterableEnumerator<T>(iterable);
    }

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

    /**
     * Aggregated namespace of all {@link Sequence} composition, deferred, and terminal extensions.
     * Can be destructured (e.g., `const { map, filter, toArray } = SequenceExtensions;`) for fluent pipelines.
     */
    export const SequenceExtensions =
    {
        // Deferred
        append: sequence_append,
        chunk: sequence_chunk,
        concat: sequence_concat,
        distinct: sequence_distinct,
        filter: sequence_filter,
        flatMap: sequence_flatMap,
        map: sequence_map,
        orderBy: sequence_orderBy,
        peek: sequence_peek,
        reverse: sequence_reverse,
        skip: sequence_skip,
        skipWhile: sequence_skipWhile,
        take: sequence_take,
        takeWhile: sequence_takeWhile,
        zip: sequence_zip,

        // Terminal
        all: sequence_all,
        any: sequence_any,
        contains: sequence_contains,
        count: sequence_count,
        elementAt: sequence_elementAt,
        first: sequence_first,
        forEach: sequence_forEach,
        join: sequence_join,
        last: sequence_last,
        max: sequence_max,
        min: sequence_min,
        reduce: sequence_reduce,
        sequenceEqual: sequence_sequenceEqual,
        single: sequence_single,
        toArray: sequence_toArray,
        toMap: sequence_toMap,
        toSet: sequence_toSet,
    }

    export type SequenceExtensions = typeof SequenceExtensions;

}

export import Equatable = Stb.Equatable;
export import Comparable = Stb.Comparable;
export import Hashable = Stb.Hashable;
export import Comparer = Stb.Comparer;
export import EqualityComparer = Stb.EqualityComparer;
export import Hasher = Stb.Hasher;
export import HashComparer = Stb.HashComparer;
export import StringComparer = Stb.StringComparer;
export import DateComparer = Stb.DateComparer;
export import NumberComparer = Stb.NumberComparer;
export import BytesComparer = Stb.BytesComparer;
export import Exception = Stb.Exception;
export import CompositeException = Stb.CompositeException;
export import Enumerator = Stb.Enumerator;
export import Sequence = Stb.Sequence;
export import SequenceExtensions = Stb.SequenceExtensions;
export import Disposable = Stb.Disposable;
export import Maybe = Stb.Maybe;
export import Attempt = Stb.Attempt;
export import Results = Stb.Results;
export import Enumerators = Stb.Enumerators;
export type ValueComparer<T> = Stb.ValueComparer<T>;
export type LocaleStringComparer = Stb.LocaleStringComparer;
export type Extension<TSubject, TResult> = Stb.Extension<TSubject, TResult>;
export interface Extensible<TSelf extends Extensible<TSelf>> extends Stb.Extensible<TSelf> {}
export type FluentExtension<TSubject, TResult extends Extensible<any>> = Stb.FluentExtension<TSubject, TResult>;

export default Stb;
