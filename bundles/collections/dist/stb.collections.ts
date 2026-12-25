const ListIndexing = {
    parse(prop: string | symbol): number | null
    {
        if (typeof prop !== "string" || prop.length === 0)
        {
            return null;
        }
        const index = Number(prop);
        if (Number.isInteger(index) && String(index) === prop)
        {
            return index;
        }
        return null;
    },
    assert(index: number, upperBound: number, inclusive = false): void
    {
        const outOfBounds = inclusive
            ? (!Number.isInteger(index) || index < 0 || index > upperBound)
            : (!Number.isInteger(index) || index < 0 || index >= upperBound);
        if (outOfBounds)
        {
            throw new RangeError(`Index ${index} is out of bounds for List of length ${upperBound}.`);
        }
    }
};

type ListIndexing = typeof ListIndexing;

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

/** Materializes the sequence into an {@link ArrayDictionary} using `keySelector`, optional `valueSelector`, and optional {@link EqualityComparer}. */
function sequence_toArrayDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue,
    comparer?: EqualityComparer<TKey>
): FluentExtension<Sequence<T>, ArrayDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = comparer ? ArrayDictionary<TKey, TValue>(comparer) : ArrayDictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}

/** Materializes the sequence into an {@link ArrayList}. */
function sequence_toArrayList<T>(comparer?: EqualityComparer<T>): FluentExtension<Sequence<T>, ArrayList<T>>
{
    return (seq) => ArrayList<T>(seq, comparer);
}

/** Materializes the sequence into an {@link ArraySet} using an optional {@link EqualityComparer}. */
function sequence_toArraySet<T>(
    comparer?: EqualityComparer<T>
): FluentExtension<Sequence<T>, ArraySet<T>>
{
    return (seq) => ArraySet<T>(seq, comparer);
}

/** Materializes the sequence into a {@link Dictionary} using `keySelector`, optional `valueSelector`, and optional key comparer. */
function sequence_toDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue,
    comparer?: EqualityComparer<TKey> | HashComparer<TKey>
): FluentExtension<Sequence<T>, Dictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = comparer ? Dictionary<TKey, TValue>(comparer) : Dictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}

/** Materializes the sequence into a {@link HashDictionary} using the required {@link HashComparer}, `keySelector`, and optional `valueSelector`. */
function sequence_toHashDictionary<T, TKey, TValue = T>(
    comparer: HashComparer<TKey>,
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue
): FluentExtension<Sequence<T>, HashDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = HashDictionary<TKey, TValue>(comparer);
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}

/** Materializes the sequence into a {@link HashSet} using the required {@link HashComparer}. */
function sequence_toHashSet<T>(
    comparer: HashComparer<T>
): FluentExtension<Sequence<T>, HashSet<T>>
{
    return (seq) => HashSet<T>(comparer, seq);
}

/** Materializes the sequence into a {@link List} (backed by `ArrayList`). */
function sequence_toList<T>(comparer?: EqualityComparer<T>): FluentExtension<Sequence<T>, List<T>>
{
    return (seq) => List<T>(seq, comparer);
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

/** Materializes the sequence into a {@link NativeDictionary} using `keySelector` and optional `valueSelector`. */
function sequence_toNativeDictionary<T, TKey, TValue = T>(
    keySelector: (item: T) => TKey,
    valueSelector: (item: T) => TValue = (item) => item as unknown as TValue
): FluentExtension<Sequence<T>, NativeDictionary<TKey, TValue>>
{
    return (seq) =>
    {
        const result = NativeDictionary<TKey, TValue>();
        for (const item of seq)
        {
            result.set(keySelector(item), valueSelector(item));
        }
        return result;
    };
}

/** Materializes the sequence into a {@link NativeSet}. */
function sequence_toNativeSet<T>(): FluentExtension<Sequence<T>, NativeSet<T>>
{
    return (seq) => NativeSet<T>(seq);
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

/** Materializes the sequence into a {@link UniqueSet} using an optional equality or hash comparer. */
function sequence_toUniqueSet<T>(
    comparer?: EqualityComparer<T> | HashComparer<T>
): FluentExtension<Sequence<T>, UniqueSet<T>>
{
    return (seq) => UniqueSet<T>(seq, comparer);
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

/** Counts elements in the sequence, optionally matching `predicate` (uses O(1) size detection when unpredicated). */
function sequence_count<T>(predicate?: (value: T, index: number) => boolean): Extension<Sequence<T>, number>
{
    return (seq) =>
    {
        if (!predicate)
        {
            const knownSize = SequenceIterable.size(seq);
            if (knownSize !== undefined)
            {
                return knownSize;
            }
        }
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

/** Appends additional elements onto the end of the sequence. */
function sequence_append<T>(...values: T[]): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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

    return (seq) => Sequence<T[]>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield* mapper(item, index++);
        }
    });
}

/** Flattens a sequence of {@link SequenceIterable}s into one sequence. */
function sequence_flatten<T>(): FluentExtension<Sequence<SequenceIterable<T>>, Sequence<T>>
{
    return (seq) => Sequence(function* ()
    {
        for (const item of seq)
        {
            yield* SequenceIterable.values(item);
        }
    });
}

/** Projects each element of a sequence into a new form. */
function sequence_map<T, U>(mapper: (value: T, index: number) => U)
    : FluentExtension<Sequence<T>, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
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
function sequence_peek<T>(action: (value: T, index: number) => void): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
function sequence_skip<T>(count: number): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<T>(function* ()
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
    return (seq) => Sequence<R>(function* ()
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

    export interface Extensible<TSelf> 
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

    /**
     * Wrapper pairing an iterable (or iterable factory) with a known element count
     * so downstream collection operations can pre-size allocations or short-circuit `count()`.
     */
    export type BoundedIterable<T> = {
        readonly values: Iterable<T> | (() => Iterable<T>);
        readonly size: number | (() => number);
    };

    /**
     * Broad iterable input accepted by {@link Sequence}, collections, and {@link SequenceEnumerator}:
     * a standard JS `Iterable<T>`, a re-iterable factory `() => Iterable<T>`, or a {@link BoundedIterable}.
     */
    export type SequenceIterable<T> =
        | Iterable<T>
        | (() => Iterable<T>)
        | BoundedIterable<T>;

    const SequenceIterable_sizeSymbol = Symbol("SequenceIterable.size");

    function SequenceIterable_isBounded<T>(iterable: SequenceIterable<T>): iterable is BoundedIterable<T>
    {
        if (typeof iterable !== "object" || iterable === null || Symbol.iterator in iterable)
        {
            return false;
        }
        const candidate = iterable as Record<string, unknown>;
        const values = candidate.values;
        const size = candidate.size;
        return values !== null
            && (typeof values === "object" || typeof values === "function")
            && (typeof size === "number" || typeof size === "function");
    }

    /**
     * Attempts to determine the element count of `iterable` in O(1) without enumerating it
     * (inspired by .NET's `TryGetNonEnumeratedCount`).
     */
    function SequenceIterable_size<T>(iterable: BoundedIterable<T>): number;
    function SequenceIterable_size<T>(iterable: SequenceIterable<T>): number | undefined;
    function SequenceIterable_size<T>(iterable: SequenceIterable<T>): number | undefined
    {
        if (Array.isArray(iterable))
        {
            return iterable.length;
        }
        if (ArrayBuffer.isView(iterable) && "length" in iterable && typeof (iterable as { length: unknown }).length === "number")
        {
            return (iterable as { readonly length: number }).length;
        }
        if (iterable instanceof Set || iterable instanceof Map)
        {
            return iterable.size;
        }
        if (SequenceIterable_isBounded(iterable))
        {
            return typeof iterable.size === "function" ? iterable.size() : iterable.size;
        }
        if (
            typeof iterable === "object" &&
            iterable !== null &&
            SequenceIterable_sizeSymbol in iterable
        )
        {
            const sizeFn = (iterable as { readonly [SequenceIterable_sizeSymbol]?: () => number | undefined })[SequenceIterable_sizeSymbol];
            if (typeof sizeFn === "function")
            {
                return sizeFn();
            }
        }
        if (
            typeof iterable === "object" &&
            iterable !== null &&
            Symbol.iterator in iterable &&
            "count" in iterable
        )
        {
            const count = (iterable as { readonly count?: unknown }).count;
            if (typeof count === "number")
            {
                return count;
            }
        }
        return undefined;
    }

    function SequenceIterable_values<T>(iterable: SequenceIterable<T>): Iterable<T>
    {
        if (SequenceIterable_isBounded(iterable))
        {
            return SequenceIterable_values(iterable.values);
        }
        return typeof iterable === "function" ? iterable() : iterable;
    }

    function SequenceIterable_iterator<T>(iterable: SequenceIterable<T>): Iterator<T>
    {
        return SequenceIterable_values(iterable)[Symbol.iterator]();
    }

    /**
     * Materializes `iterable` into a fresh {@link ArraySequence} snapshot, pre-allocating when
     * {@link SequenceIterable.size} is known.
     */
    function SequenceIterable_collect<T>(iterable: SequenceIterable<T>): ArraySequence<T>
    {
        if (Array.isArray(iterable))
        {
            return ArraySequence([...iterable]);
        }
        const knownSize = SequenceIterable_size(iterable);
        const array: T[] = knownSize !== undefined && knownSize >= 0 ? new Array<T>(knownSize) : [];
        let i = 0;
        for (const value of SequenceIterable_values(iterable))
        {
            array[i++] = value;
        }
        if (i !== array.length)
        {
            array.length = i;
        }
        return ArraySequence(array);
    }

    type SequenceIterableNamespace = {
        /** Well-known symbol used by {@link Sequence} wrappers to expose an underlying O(1) size probe. */
        readonly sizeSymbol: typeof SequenceIterable_sizeSymbol;
        /** Returns the element count of a {@link BoundedIterable} in O(1). */
        size<T>(iterable: BoundedIterable<T>): number;
        /** Attempts to return the element count of `iterable` in O(1), or `undefined` if unknown. */
        size<T>(iterable: SequenceIterable<T>): number | undefined;
        /** Resolves `iterable` to a concrete JS `Iterable<T>`. */
        values<T>(iterable: SequenceIterable<T>): Iterable<T>;
        /** Opens a fresh JS `Iterator<T>` over `iterable`. */
        iterator<T>(iterable: SequenceIterable<T>): Iterator<T>;
        /** Type guard determining whether `iterable` is a {@link BoundedIterable}. */
        isBounded<T>(iterable: SequenceIterable<T>): iterable is BoundedIterable<T>;
        /** Materializes `iterable` into a fresh {@link ArraySequence} copy. */
        collect<T>(iterable: SequenceIterable<T>): ArraySequence<T>;
    };

    export const SequenceIterable: SequenceIterableNamespace = {
        sizeSymbol: SequenceIterable_sizeSymbol,
        size: SequenceIterable_size,
        values: SequenceIterable_values,
        isBounded: SequenceIterable_isBounded,
        collect: SequenceIterable_collect,
        iterator: SequenceIterable_iterator,
    };

    /**
     * A native JavaScript `Array<T>` augmented in-place to also implement {@link SequenceBase},
     * bridging `T[]` directly into the extensible {@link Sequence} pipeline ecosystem
     * (analogous to .NET's `T[] : IEnumerable<T>`).
     *
     * Because augmentation attaches a non-enumerable `apply` method directly to the underlying array,
     * `Array.isArray(seq)` remains `true`, all native `Array.prototype` methods (`push`, `sort`, `fill`,
     * `copyWithin`, etc.) continue to work natively, and `Object.keys`, spread, and `JSON.stringify`
     * are unaffected.
     */
    export type ArraySequence<T = unknown> = Array<T> & SequenceBase<T, ArraySequence<T>>;

    /**
     * Augments `_source` **in-place** with a non-enumerable `apply` method so the array can be used
     * directly as an {@link ArraySequence} without copying or Proxy overhead.
     *
     * Mutations made through either `_source` or the returned {@link ArraySequence} operate on the
     * exact same array reference. Use {@link ArraySequence.from} when an isolated copy is desired.
     */
    function ArraySequence_constructor<T>(_source: Array<T>): ArraySequence<T>
    {
        const _instance = _source as ArraySequence<T>;
        if (!Object.prototype.hasOwnProperty.call(_source, "apply"))
        {
            Object.defineProperty(_source, "apply", {
                value: <TResult>(extension: Extension<ArraySequence<T>, TResult>): TResult => extension(_instance),
                enumerable: false,
                configurable: true,
                writable: false,
            });
        }
        return _instance;
    }

    /** Creates a new {@link ArraySequence} containing the provided items. */
    function ArraySequence_of<T>(...items: T[]): ArraySequence<T>
    {
        return ArraySequence_constructor(items);
    }

    /** Materializes any {@link SequenceIterable} into a fresh {@link ArraySequence} copy. */
    function ArraySequence_from<T>(source: SequenceIterable<T>): ArraySequence<T>
    {
        return SequenceIterable.collect(source);
    }

    type ArraySequenceNamespace = {
        /**
         * Augments `_source` **in-place** as an {@link ArraySequence} by attaching a non-enumerable
         * `apply` method directly to the array instance (zero-copy bridge).
         */
        <T>(_source: Array<T>): ArraySequence<T>;
        /** Creates a new {@link ArraySequence} from the provided items. */
        of: typeof ArraySequence_of;
        /** Materializes `source` into a fresh {@link ArraySequence} copy. */
        from: typeof ArraySequence_from;
    };

    export const ArraySequence: ArraySequenceNamespace = Object.assign(ArraySequence_constructor, {
        of: ArraySequence_of,
        from: ArraySequence_from,
    });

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

    /**
     * Standalone pull-based, disposable, and iterable cursor over a sequence of values.
     */
    export type SequenceEnumerator<T> = Disposable & globalThis.Iterable<T> & {
        /** Advances the enumerator to the next element, returning `true` if one exists. */
        moveNext(): boolean;
        /** The element at the current position of the enumerator. */
        readonly current: T;
    };

    function SequenceEnumerator_isEnumerator<T>(value: unknown): value is SequenceEnumerator<T>
    {
        return (
            typeof value === "object" &&
            value !== null &&
            typeof (value as SequenceEnumerator<T>).moveNext === "function" &&
            Disposable.canDispose(value)
        );
    }

    function SequenceEnumerator_toIterator<T>(enumerator: SequenceEnumerator<T>): Iterator<T>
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
     * Creates a {@link SequenceEnumerator} for any {@link SequenceIterable} source.
     */
    function SequenceEnumerator_constructor<T>(iterable: SequenceIterable<T>): SequenceEnumerator<T>
    {
        const it: Iterable<T> = SequenceIterable.values(iterable);
        if (SequenceEnumerator.isEnumerator<T>(it))
        {
            return it;
        }
        if (Array.isArray(it))
        {
            return ArrayEnumerator(it);
        }
        return IterableEnumerator<T>(it);
    }

    type SequenceEnumeratorNamespace = {
        <T>(iterable: SequenceIterable<T>): SequenceEnumerator<T>;
        toIterator<T>(enumerator: SequenceEnumerator<T>): Iterator<T>;
        isEnumerator<T>(value: unknown): value is SequenceEnumerator<T>;
    };

    export const SequenceEnumerator: SequenceEnumeratorNamespace = Object.assign(SequenceEnumerator_constructor, {
        toIterator: SequenceEnumerator_toIterator,
        isEnumerator: SequenceEnumerator_isEnumerator,
    });

    /**
     * Extensible base contract for mutable, countable, re-iterable collections.
     */
    export interface CollectionBase<T, TSelf extends Collection<T>> extends SequenceBase<T, TSelf>
    {
        /** Number of elements currently in the collection. */
        readonly count: number;
        /** Determines whether the collection contains `item`. */
        contains(item: T): boolean;
        /** Adds `item` to the collection. Returns `true` if the item was added. */
        add(item: T): boolean;
        /** Removes `item` from the collection. Returns `true` if the item was found and removed. */
        remove(item: T): boolean;
        /** Removes all elements from the collection. */
        clear(): void;
    }

    /**
     * A mutable, countable, re-iterable collection of elements extending {@link Sequence}.
     * Inspired by .NET's `ICollection<T>`.
     */
    export type Collection<T = unknown> = CollectionBase<T, Collection<T>>;

    const Collection_comparer = Symbol("Collection.comparer");

    /**
     * Retrieves the custom {@link EqualityComparer} or {@link HashComparer} attached to `source`
     * via {@link Collection.comparer}, or `undefined` if none is configured.
     */
    function Collection_getComparer<T>(source: unknown): EqualityComparer<T> | HashComparer<T> | undefined
    {
        if (typeof source === "object" && source !== null)
        {
            return (source as Record<symbol, unknown>)[Collection_comparer] as EqualityComparer<T> | HashComparer<T> | undefined;
        }
        return undefined;
    }

    /**
     * Retrieves an {@link EqualityComparer} from `source` via {@link Collection.comparer},
     * unwrapping `HashComparer.equals` when a {@link HashComparer} is attached.
     */
    function Collection_getEqualityComparer<T>(source: unknown): EqualityComparer<T> | undefined
    {
        const comparer = Collection_getComparer<T>(source);
        if (!comparer)
        {
            return undefined;
        }
        return HashComparer.isHashComparer<T>(comparer) ? comparer.equals : comparer;
    }

    type CollectionNamespace = {
        /** Symbol key storing a collection's custom {@link EqualityComparer} or {@link HashComparer}. */
        readonly comparer: typeof Collection_comparer;
        /** Retrieves the custom comparer attached to a collection via {@link Collection.comparer}. */
        getComparer: typeof Collection_getComparer;
        /** Retrieves an {@link EqualityComparer} from a collection, unwrapping {@link HashComparer} if present. */
        getEqualityComparer: typeof Collection_getEqualityComparer;
    };

    export const Collection: CollectionNamespace = {
        comparer: Collection_comparer,
        getComparer: Collection_getComparer,
        getEqualityComparer: Collection_getEqualityComparer,
    };

    /**
     * Extensible base contract for read-only, countable, re-iterable collections.
     */
    export interface ReadonlyCollectionBase<T, TSelf extends ReadonlyCollection<T>> extends SequenceBase<T, TSelf>
    {
        /** Number of elements currently in the collection. */
        readonly count: number;
        /** Determines whether the collection contains `item`. */
        contains(item: T): boolean;
    }

    /**
     * A read-only, countable, re-iterable collection of elements extending {@link Sequence}.
     * Inspired by .NET's `IReadOnlyCollection<T>`.
     */
    export type ReadonlyCollection<T = unknown> = ReadonlyCollectionBase<T, ReadonlyCollection<T>>;

    /**
     * Creates an isolated read-only snapshot collection from `values`.
     * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
     * unless explicitly overridden by `comparer`.
     */
    function ReadonlyCollection_constructor<T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyCollection<T>
    {
        const _inheritedComparer = comparer ?? Collection.getEqualityComparer<T>(values);
        const _comparer = _inheritedComparer ?? EqualityComparer.default<T>();
        const _values = SequenceIterable.collect(values);
        const _instance: ReadonlyCollection<T> = {
            apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
            get count(): number
            {
                return _values.length;
            },
            contains(item: T): boolean
            {
                for (let i = 0; i < _values.length; i++)
                {
                    if (_comparer(_values[i]!, item))
                    {
                        return true;
                    }
                }
                return false;
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _values[Symbol.iterator]();
            },
        };
        if (_inheritedComparer !== undefined)
        {
            Object.defineProperty(_instance, Collection.comparer, {
                value: _inheritedComparer,
                enumerable: false,
            });
        }
        return _instance;
    }

    /**
     * Creates a live read-only view over an existing collection or custom count/contains delegates
     * without copying elements or exposing mutating methods.
     */
    function ReadonlyCollection_asView<T>(source: ReadonlyCollection<T>): ReadonlyCollection<T>;
    function ReadonlyCollection_asView<T>(
        source: SequenceIterable<T>,
        count: () => number,
        contains: (item: T) => boolean,
        comparer?: EqualityComparer<T> | HashComparer<T>
    ): ReadonlyCollection<T>;
    function ReadonlyCollection_asView<T>(
        _source: ReadonlyCollection<T> | SequenceIterable<T>,
        _count?: () => number,
        _contains?: (item: T) => boolean,
        _comparer?: EqualityComparer<T> | HashComparer<T>
    ): ReadonlyCollection<T>
    {
        if (_count === undefined || _contains === undefined)
        {
            const collection = _source as ReadonlyCollection<T>;
            const inheritedComparer = Collection.getComparer<T>(collection);
            const _instance: ReadonlyCollection<T> = {
                apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
                get count(): number
                {
                    return collection.count;
                },
                contains(item: T): boolean
                {
                    return collection.contains(item);
                },
                [Symbol.iterator](): globalThis.Iterator<T>
                {
                    return collection[Symbol.iterator]();
                },
            };
            if (inheritedComparer !== undefined)
            {
                Object.defineProperty(_instance, Collection.comparer, {
                    value: inheritedComparer,
                    enumerable: false,
                });
            }
            return _instance;
        }

        const sourceIterable = _source as SequenceIterable<T>;
        const countFn = _count;
        const containsFn = _contains;
        const _instance: ReadonlyCollection<T> = {
            apply: <TResult>(extension: Extension<ReadonlyCollection<T>, TResult>): TResult => extension(_instance),
            get count(): number
            {
                return countFn();
            },
            contains(item: T): boolean
            {
                return containsFn(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return SequenceIterable.iterator(sourceIterable);
            },
        };
        if (_comparer !== undefined)
        {
            Object.defineProperty(_instance, Collection.comparer, {
                value: _comparer,
                enumerable: false,
            });
        }
        return _instance;
    }

    type ReadonlyCollectionNamespace = {
        /** Creates an isolated {@link ReadonlyCollection} snapshot copied from `values`. */
        <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyCollection<T>;
        /** Creates a live read-only view over an existing collection or delegate backing. */
        asView: typeof ReadonlyCollection_asView;
        /** Creates a {@link ReadonlyCollection} containing the provided items. */
        of<T>(...items: T[]): ReadonlyCollection<T>;
        /** Creates an empty {@link ReadonlyCollection}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T>): ReadonlyCollection<T>;
    };

    export const ReadonlyCollection: ReadonlyCollectionNamespace = Object.assign(ReadonlyCollection_constructor, {
        asView: ReadonlyCollection_asView,
        of: <T>(...items: T[]): ReadonlyCollection<T> => ReadonlyCollection_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T>): ReadonlyCollection<T> => ReadonlyCollection_constructor([], comparer),
    });

    /**
     * Array-backed implementation of {@link List} with Proxy-validated numeric indexing.
     */
    export type ArrayList<T = unknown> = List<T>;

    function ArrayList_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArrayList<T>;
    function ArrayList_constructor<T = unknown>(comparer: EqualityComparer<T>): ArrayList<T>;
    function ArrayList_constructor<T = unknown>(
        itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
        maybeComparer?: EqualityComparer<T>
    ): ArrayList<T>
    {
        let _items: T[];
        let _customComparer: EqualityComparer<T> | undefined;

        if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
        {
            _items = [];
            _customComparer = itemsOrComparer as EqualityComparer<T>;
        }
        else
        {
            _items = itemsOrComparer !== undefined ? Array.from(SequenceIterable.values(itemsOrComparer as SequenceIterable<T>)) : [];
            _customComparer = maybeComparer;
        }

        const _comparer = _customComparer ?? EqualityComparer.default<T>();
        let proxy!: ArrayList<T>;

        function indexOf(item: T): number
        {
            for (let i = 0; i < _items.length; i++)
            {
                if (_comparer(_items[i]!, item))
                {
                    return i;
                }
            }
            return -1;
        }

        const target = {
            get count(): number
            {
                return _items.length;
            },
            add(item: T): boolean
            {
                _items.push(item);
                return true;
            },
            remove(item: T): boolean
            {
                const idx = indexOf(item);
                if (idx === -1)
                {
                    return false;
                }
                _items.splice(idx, 1);
                return true;
            },
            clear(): void
            {
                _items.length = 0;
            },
            contains(item: T): boolean
            {
                return indexOf(item) !== -1;
            },
            indexOf,
            insert(index: number, item: T): void
            {
                ListIndexing.assert(index, _items.length, true);
                _items.splice(index, 0, item);
            },
            removeAt(index: number): void
            {
                ListIndexing.assert(index, _items.length, false);
                _items.splice(index, 1);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _items[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<List<T>, TResult>): TResult => extension(proxy),
        };

        if (_customComparer !== undefined)
        {
            Object.defineProperty(target, Collection.comparer, {
                value: _customComparer,
                enumerable: false,
            });
        }

        proxy = new Proxy(target, {
            get(obj, prop, receiver)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    ListIndexing.assert(index, _items.length, false);
                    return _items[index];
                }
                return Reflect.get(obj, prop, receiver);
            },
            set(_obj, prop, value)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    ListIndexing.assert(index, _items.length, false);
                    _items[index] = value;
                    return true;
                }
                throw new TypeError(`Cannot assign to property "${String(prop)}" on ArrayList.`);
            },
            deleteProperty(_obj, prop)
            {
                throw new TypeError(`Cannot delete property "${String(prop)}" from ArrayList; use removeAt(index) instead.`);
            },
            has(obj, prop)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    return index >= 0 && index < _items.length;
                }
                return Reflect.has(obj, prop);
            },
        }) as ArrayList<T>;

        return proxy;
    }

    type ArrayListNamespace = {
        /** Creates an {@link ArrayList} optionally seeded from `items` and using `comparer` for equality lookups. */
        <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArrayList<T>;
        /** Creates an empty {@link ArrayList} using `comparer` for equality lookups. */
        <T = unknown>(comparer: EqualityComparer<T>): ArrayList<T>;
        /** Creates an {@link ArrayList} containing the provided items. */
        of<T>(...items: T[]): ArrayList<T>;
        /** Creates an empty {@link ArrayList}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T>): ArrayList<T>;
    };

    export const ArrayList: ArrayListNamespace = Object.assign(ArrayList_constructor, {
        of: <T>(...items: T[]): ArrayList<T> => ArrayList_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T>): ArrayList<T> =>
            comparer ? ArrayList_constructor<T>(comparer) : ArrayList_constructor<T>(),
    });

    /**
     * Extensible base contract for mutable, index-accessible lists.
     */
    export interface ListBase<T, TSelf extends List<T>> extends CollectionBase<T, TSelf>
    {
        /** Returns the zero-based index of the first occurrence of `item`, or `-1` if not found. */
        indexOf(item: T): number;
        /** Reads or replaces the element at `index`, throwing `RangeError` when out of bounds. */
        [index: number]: T;
        /** Inserts `item` at `index` (valid in `[0, count]`), shifting subsequent elements right. */
        insert(index: number, item: T): void;
        /** Removes the element at `index` (valid in `[0, count)`), shifting subsequent elements left. */
        removeAt(index: number): void;
    }

    /**
     * A mutable, index-accessible collection of elements extending {@link Collection} and {@link Sequence}.
     * Inspired by .NET's `IList<T>`.
     */
    export type List<T = unknown> = ListBase<T, List<T>>;

    function List_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): List<T>;
    function List_constructor<T = unknown>(comparer?: EqualityComparer<T>): List<T>;
    function List_constructor<T = unknown>(
        itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
        maybeComparer?: EqualityComparer<T>
    ): List<T>
    {
        if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
        {
            return ArrayList<T>(itemsOrComparer as EqualityComparer<T>);
        }
        return ArrayList<T>(itemsOrComparer as SequenceIterable<T> | undefined, maybeComparer);
    }

    type ListNamespace = {
        /** Creates a default {@link List} (backed by {@link ArrayList}), optionally seeded from `items` and using `comparer`. */
        <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): List<T>;
        /** Creates an empty default {@link List} using `comparer` for equality lookups. */
        <T = unknown>(comparer: EqualityComparer<T>): List<T>;
        /** Creates a default {@link List} containing the provided items. */
        of<T>(...items: T[]): List<T>;
        /** Creates an empty default {@link List}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T>): List<T>;
    };

    export const List: ListNamespace = Object.assign(List_constructor, {
        of: <T>(...items: T[]): List<T> => List_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T>): List<T> =>
            comparer ? List_constructor<T>(comparer) : List_constructor<T>(),
    });

    /**
     * Extensible base contract for read-only, index-accessible collections.
     */
    export interface ReadonlyListBase<T, TSelf extends ReadonlyList<T>> extends ReadonlyCollectionBase<T, TSelf>
    {
        /** Reads the element at `index`, throwing `RangeError` when out of bounds. */
        readonly [index: number]: T;
        /** Returns the zero-based index of the first occurrence of `item`, or `-1` if not found. */
        indexOf(item: T): number;
    }

    /**
     * A read-only, index-accessible collection of elements extending {@link ReadonlyCollection} and {@link Sequence}.
     * Inspired by .NET's `IReadOnlyList<T>`.
     */
    export type ReadonlyList<T = unknown> = ReadonlyListBase<T, ReadonlyList<T>>;

    /**
     * Creates an isolated, Proxy-protected {@link ReadonlyList} snapshot copied from `values`.
     * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
     * unless explicitly overridden by `comparer`.
     */
    function ReadonlyList_constructor<T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyList<T>
    {
        const _inheritedComparer = comparer ?? Collection.getEqualityComparer<T>(values);
        const _comparer = _inheritedComparer ?? EqualityComparer.default<T>();
        const _items = SequenceIterable.collect(values);
        let proxy!: ReadonlyList<T>;

        function indexOf(item: T): number
        {
            for (let i = 0; i < _items.length; i++)
            {
                if (_comparer(_items[i]!, item))
                {
                    return i;
                }
            }
            return -1;
        }

        const target = {
            get count(): number
            {
                return _items.length;
            },
            contains(item: T): boolean
            {
                return indexOf(item) !== -1;
            },
            indexOf,
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _items[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyList<T>, TResult>): TResult => extension(proxy),
        };

        if (_inheritedComparer !== undefined)
        {
            Object.defineProperty(target, Collection.comparer, {
                value: _inheritedComparer,
                enumerable: false,
            });
        }

        proxy = new Proxy(target, {
            get(obj, prop, receiver)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    ListIndexing.assert(index, _items.length, false);
                    return _items[index];
                }
                return Reflect.get(obj, prop, receiver);
            },
            set()
            {
                throw new TypeError("Cannot modify a ReadonlyList.");
            },
            deleteProperty()
            {
                throw new TypeError("Cannot delete elements from a ReadonlyList.");
            },
            has(obj, prop)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    return index >= 0 && index < _items.length;
                }
                return Reflect.has(obj, prop);
            },
        }) as ReadonlyList<T>;

        return proxy;
    }

    /**
     * Creates a live, Proxy-protected read-only view over an existing list without copying elements
     * or exposing mutating methods.
     */
    function ReadonlyList_asView<T>(source: ReadonlyList<T>): ReadonlyList<T>
    {
        const inheritedComparer = Collection.getComparer<T>(source);
        let proxy!: ReadonlyList<T>;

        const target = {
            get count(): number
            {
                return source.count;
            },
            contains(item: T): boolean
            {
                return source.contains(item);
            },
            indexOf(item: T): number
            {
                return source.indexOf(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return source[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyList<T>, TResult>): TResult => extension(proxy),
        };

        if (inheritedComparer !== undefined)
        {
            Object.defineProperty(target, Collection.comparer, {
                value: inheritedComparer,
                enumerable: false,
            });
        }

        proxy = new Proxy(target, {
            get(obj, prop, receiver)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    ListIndexing.assert(index, source.count, false);
                    return source[index];
                }
                return Reflect.get(obj, prop, receiver);
            },
            set()
            {
                throw new TypeError("Cannot modify a ReadonlyList.");
            },
            deleteProperty()
            {
                throw new TypeError("Cannot delete elements from a ReadonlyList.");
            },
            has(obj, prop)
            {
                const index = ListIndexing.parse(prop);
                if (index !== null)
                {
                    return index >= 0 && index < source.count;
                }
                return Reflect.has(obj, prop);
            },
        }) as ReadonlyList<T>;

        return proxy;
    }

    type ReadonlyListNamespace = {
        /** Creates an isolated, Proxy-protected {@link ReadonlyList} snapshot copied from `values`. */
        <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T>): ReadonlyList<T>;
        /** Creates a live, Proxy-protected read-only view over an existing list. */
        asView: typeof ReadonlyList_asView;
        /** Creates a {@link ReadonlyList} containing the provided items. */
        of<T>(...items: T[]): ReadonlyList<T>;
        /** Creates an empty {@link ReadonlyList}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T>): ReadonlyList<T>;
    };

    export const ReadonlyList: ReadonlyListNamespace = Object.assign(ReadonlyList_constructor, {
        asView: ReadonlyList_asView,
        of: <T>(...items: T[]): ReadonlyList<T> => ReadonlyList_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T>): ReadonlyList<T> => ReadonlyList_constructor([], comparer),
    });

    /**
     * Native JS `Set`-backed implementation of {@link UniqueSet} with O(1) SameValueZero lookups.
     */
    export type NativeSet<T = unknown> = UniqueSetBase<T, NativeSet<T>>;

    function NativeSet_constructor<T = unknown>(initialItems?: SequenceIterable<T>): NativeSet<T>
    {
        const _set = initialItems !== undefined
            ? new Set<T>(SequenceIterable.values(initialItems))
            : new Set<T>();

        const instance: NativeSet<T> = {
            get count(): number { return _set.size; },
            add(item: T): boolean
            {
                if (_set.has(item))
                {
                    return false;
                }
                _set.add(item);
                return true;
            },
            remove(item: T): boolean
            {
                return _set.delete(item);
            },
            clear(): void
            {
                _set.clear();
            },
            contains(item: T): boolean
            {
                return _set.has(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _set[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<NativeSet<T>, TResult>): TResult => extension(instance),
        };
        return instance;
    }

    type NativeSetNamespace = {
        /** Creates a {@link NativeSet} optionally seeded from `items`. */
        <T = unknown>(items?: SequenceIterable<T>): NativeSet<T>;
        /** Creates an empty {@link NativeSet}. */
        <T = unknown>(): NativeSet<T>;
        /** Creates a {@link NativeSet} containing the provided items. */
        of<T>(...items: T[]): NativeSet<T>;
        /** Creates an empty {@link NativeSet}. */
        empty<T>(): NativeSet<T>;
    };

    export const NativeSet: NativeSetNamespace = Object.assign(NativeSet_constructor, {
        of: <T>(...items: T[]): NativeSet<T> => NativeSet_constructor(items),
        empty: <T>(): NativeSet<T> => NativeSet_constructor<T>(),
    });

    /**
     * Hash-bucketed implementation of {@link UniqueSet} powered by a numeric {@link HashComparer}.
     */
    export type HashSet<T = unknown> = UniqueSetBase<T, HashSet<T>>;

    function HashSet_constructor<T = unknown>(comparer: HashComparer<T>, initialItems?: SequenceIterable<T>): HashSet<T>
    {
        const _buckets = new Map<number, T[]>();
        let _size = 0;

        function add(item: T): boolean
        {
            const hash = comparer.hash(item);
            const bucket = _buckets.get(hash);
            if (!bucket)
            {
                _buckets.set(hash, [item]);
                _size++;
                return true;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                if (comparer.equals(bucket[i]!, item))
                {
                    return false;
                }
            }
            bucket.push(item);
            _size++;
            return true;
        }

        if (initialItems !== undefined)
        {
            for (const item of SequenceIterable.values(initialItems))
            {
                add(item);
            }
        }

        const instance: HashSet<T> = {
            get count(): number { return _size; },
            add,
            remove(item: T): boolean
            {
                const hash = comparer.hash(item);
                const bucket = _buckets.get(hash);
                if (!bucket)
                {
                    return false;
                }
                for (let i = 0; i < bucket.length; i++)
                {
                    if (comparer.equals(bucket[i]!, item))
                    {
                        bucket.splice(i, 1);
                        _size--;
                        if (bucket.length === 0)
                        {
                            _buckets.delete(hash);
                        }
                        return true;
                    }
                }
                return false;
            },
            clear(): void
            {
                _buckets.clear();
                _size = 0;
            },
            contains(item: T): boolean
            {
                const bucket = _buckets.get(comparer.hash(item));
                if (!bucket)
                {
                    return false;
                }
                for (let i = 0; i < bucket.length; i++)
                {
                    if (comparer.equals(bucket[i]!, item))
                    {
                        return true;
                    }
                }
                return false;
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return (function* ()
                {
                    for (const bucket of _buckets.values())
                    {
                        for (let i = 0; i < bucket.length; i++)
                        {
                            yield bucket[i]!;
                        }
                    }
                })();
            },
            apply: <TResult>(extension: Extension<HashSet<T>, TResult>): TResult => extension(instance),
        };

        Object.defineProperty(instance, Collection.comparer, {
            value: comparer,
            enumerable: false,
        });

        return instance;
    }

    type HashSetNamespace = {
        /** Creates a {@link HashSet} configured with `comparer` and optionally seeded from `items`. */
        <T = unknown>(comparer: HashComparer<T>, items?: SequenceIterable<T>): HashSet<T>;
        /** Creates a {@link HashSet} configured with `comparer` containing the provided items. */
        of<T>(comparer: HashComparer<T>, ...items: T[]): HashSet<T>;
        /** Creates an empty {@link HashSet} configured with `comparer`. */
        empty<T>(comparer: HashComparer<T>): HashSet<T>;
    };

    export const HashSet: HashSetNamespace = Object.assign(HashSet_constructor, {
        of: <T>(comparer: HashComparer<T>, ...items: T[]): HashSet<T> => HashSet_constructor(comparer, items),
        empty: <T>(comparer: HashComparer<T>): HashSet<T> => HashSet_constructor<T>(comparer),
    });

    /**
     * Array-backed implementation of {@link UniqueSet} performing linear comparisons using an {@link EqualityComparer}.
     */
    export type ArraySet<T = unknown> = UniqueSetBase<T, ArraySet<T>>;

    function ArraySet_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArraySet<T>;
    function ArraySet_constructor<T = unknown>(comparer: EqualityComparer<T>): ArraySet<T>;
    function ArraySet_constructor<T = unknown>(
        itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T>,
        maybeComparer?: EqualityComparer<T>
    ): ArraySet<T>
    {
        let initialItems: SequenceIterable<T> | undefined;
        let customComparer: EqualityComparer<T> | undefined;

        if (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0)
        {
            customComparer = itemsOrComparer as EqualityComparer<T>;
        }
        else
        {
            initialItems = itemsOrComparer as SequenceIterable<T> | undefined;
            customComparer = maybeComparer;
        }

        const _comparer = customComparer ?? EqualityComparer.default<T>();
        const _items: T[] = [];

        function add(item: T): boolean
        {
            for (let i = 0; i < _items.length; i++)
            {
                if (_comparer(_items[i]!, item))
                {
                    return false;
                }
            }
            _items.push(item);
            return true;
        }

        if (initialItems !== undefined)
        {
            for (const item of SequenceIterable.values(initialItems))
            {
                add(item);
            }
        }

        const instance: ArraySet<T> = {
            get count(): number { return _items.length; },
            add,
            remove(item: T): boolean
            {
                for (let i = 0; i < _items.length; i++)
                {
                    if (_comparer(_items[i]!, item))
                    {
                        _items.splice(i, 1);
                        return true;
                    }
                }
                return false;
            },
            clear(): void
            {
                _items.length = 0;
            },
            contains(item: T): boolean
            {
                for (let i = 0; i < _items.length; i++)
                {
                    if (_comparer(_items[i]!, item))
                    {
                        return true;
                    }
                }
                return false;
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _items[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ArraySet<T>, TResult>): TResult => extension(instance),
        };

        if (customComparer !== undefined)
        {
            Object.defineProperty(instance, Collection.comparer, {
                value: customComparer,
                enumerable: false,
            });
        }

        return instance;
    }

    type ArraySetNamespace = {
        /** Creates an {@link ArraySet} optionally seeded from `items` and using an optional equality `comparer`. */
        <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T>): ArraySet<T>;
        /** Creates an empty {@link ArraySet} configured with `comparer`. */
        <T = unknown>(comparer: EqualityComparer<T>): ArraySet<T>;
        /** Creates an {@link ArraySet} containing the provided items using default equality. */
        of<T>(...items: T[]): ArraySet<T>;
        /** Creates an empty {@link ArraySet}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T>): ArraySet<T>;
    };

    export const ArraySet: ArraySetNamespace = Object.assign(ArraySet_constructor, {
        of: <T>(...items: T[]): ArraySet<T> => ArraySet_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T>): ArraySet<T> =>
            comparer ? ArraySet_constructor<T>(comparer) : ArraySet_constructor<T>(),
    });

    /**
     * Extensible base contract for mutable sets of distinct elements.
     */
    export interface UniqueSetBase<T, TSelf extends UniqueSet<T>> extends CollectionBase<T, TSelf>
    {
        /** Adds `item` to the set, returning `true` if inserted or `false` if already present. */
        add(item: T): boolean;
    }

    /**
     * A mutable collection of distinct elements extending {@link Collection} and {@link Sequence}.
     * Inspired by .NET's `ISet<T>` without conflicting with JavaScript's built-in `Set`.
     */
    export type UniqueSet<T = unknown> = UniqueSetBase<T, UniqueSet<T>>;

    function UniqueSet_constructor<T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
    function UniqueSet_constructor<T = unknown>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
    function UniqueSet_constructor<T = unknown>(
        itemsOrComparer?: SequenceIterable<T> | EqualityComparer<T> | HashComparer<T>,
        maybeComparer?: EqualityComparer<T> | HashComparer<T>
    ): UniqueSet<T>
    {
        let initialItems: SequenceIterable<T> | undefined;
        let comparer: EqualityComparer<T> | HashComparer<T> | undefined;

        const isComparerFirst =
            HashComparer.isHashComparer<T>(itemsOrComparer) ||
            (typeof itemsOrComparer === "function" && maybeComparer === undefined && itemsOrComparer.length > 0);

        if (isComparerFirst)
        {
            comparer = itemsOrComparer as EqualityComparer<T> | HashComparer<T>;
        }
        else
        {
            initialItems = itemsOrComparer as SequenceIterable<T> | undefined;
            comparer = maybeComparer;
        }

        if (!comparer)
        {
            return NativeSet(initialItems);
        }
        if (HashComparer.isHashComparer<T>(comparer))
        {
            return HashSet(comparer, initialItems);
        }
        return ArraySet(initialItems, comparer);
    }

    type UniqueSetNamespace = {
        /** Creates a {@link UniqueSet} (dispatching to `NativeSet`, `HashSet`, or `ArraySet`), optionally seeded from `items` and using `comparer`. */
        <T = unknown>(items?: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
        /** Creates an empty {@link UniqueSet} configured with an optional `comparer`. */
        <T = unknown>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
        /** Creates a {@link UniqueSet} containing the provided items using default equality. */
        of<T>(...items: T[]): UniqueSet<T>;
        /** Creates an empty {@link UniqueSet}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T>;
    };

    export const UniqueSet: UniqueSetNamespace = Object.assign(UniqueSet_constructor, {
        of: <T>(...items: T[]): UniqueSet<T> => UniqueSet_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T> | HashComparer<T>): UniqueSet<T> =>
            comparer ? UniqueSet_constructor<T>(comparer) : UniqueSet_constructor<T>(),
    });

    /**
     * Extensible base contract for read-only sets of unique elements.
     */
    export interface ReadonlyUniqueSetBase<T, TSelf extends ReadonlyUniqueSet<T>>
        extends ReadonlyCollectionBase<T, TSelf>
    { }

    /**
     * A read-only collection of unique elements extending {@link ReadonlyCollection} and {@link Sequence}.
     * Inspired by .NET's `IReadOnlySet<T>`.
     */
    export type ReadonlyUniqueSet<T = unknown> = ReadonlyUniqueSetBase<T, ReadonlyUniqueSet<T>>;

    /**
     * Creates an isolated {@link ReadonlyUniqueSet} snapshot copied from `values`.
     * Automatically preserves a custom comparer attached to `values` via {@link Collection.comparer}
     * unless explicitly overridden by `comparer`.
     */
    function ReadonlyUniqueSet_constructor<T>(
        values: SequenceIterable<T>,
        comparer?: EqualityComparer<T> | HashComparer<T>
    ): ReadonlyUniqueSet<T>
    {
        const _resolvedComparer = comparer ?? Collection.getComparer<T>(values);
        const _snapshot = UniqueSet<T>(values, _resolvedComparer);
        const _instance: ReadonlyUniqueSet<T> = {
            get count(): number
            {
                return _snapshot.count;
            },
            contains(item: T): boolean
            {
                return _snapshot.contains(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return _snapshot[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyUniqueSet<T>, TResult>): TResult => extension(_instance),
        };
        if (_resolvedComparer !== undefined)
        {
            Object.defineProperty(_instance, Collection.comparer, {
                value: _resolvedComparer,
                enumerable: false,
            });
        }
        return _instance;
    }

    /**
     * Creates a live read-only view over an existing set without copying elements or exposing mutating methods.
     */
    function ReadonlyUniqueSet_asView<T>(source: ReadonlyUniqueSet<T>): ReadonlyUniqueSet<T>
    {
        const inheritedComparer = Collection.getComparer<T>(source);
        const _view: ReadonlyUniqueSet<T> = {
            get count(): number
            {
                return source.count;
            },
            contains(item: T): boolean
            {
                return source.contains(item);
            },
            [Symbol.iterator](): globalThis.Iterator<T>
            {
                return source[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyUniqueSet<T>, TResult>): TResult => extension(_view),
        };
        if (inheritedComparer !== undefined)
        {
            Object.defineProperty(_view, Collection.comparer, {
                value: inheritedComparer,
                enumerable: false,
            });
        }
        return _view;
    }

    type ReadonlyUniqueSetNamespace = {
        /** Creates an isolated {@link ReadonlyUniqueSet} snapshot copied from `values`. */
        <T>(values: SequenceIterable<T>, comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T>;
        /** Creates a live read-only view over an existing set. */
        asView: typeof ReadonlyUniqueSet_asView;
        /** Creates a {@link ReadonlyUniqueSet} containing the provided items. */
        of<T>(...items: T[]): ReadonlyUniqueSet<T>;
        /** Creates an empty {@link ReadonlyUniqueSet}, optionally configured with `comparer`. */
        empty<T>(comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T>;
    };

    export const ReadonlyUniqueSet: ReadonlyUniqueSetNamespace = Object.assign(ReadonlyUniqueSet_constructor, {
        asView: ReadonlyUniqueSet_asView,
        of: <T>(...items: T[]): ReadonlyUniqueSet<T> => ReadonlyUniqueSet_constructor(items),
        empty: <T>(comparer?: EqualityComparer<T> | HashComparer<T>): ReadonlyUniqueSet<T> => ReadonlyUniqueSet_constructor([], comparer),
    });

    /**
     * Immutable key-value tuple yielded by {@link Dictionary} and {@link ReadonlyDictionary} iterations.
     */
    export type KeyValuePair<TKey = unknown, TValue = unknown> = readonly [key: TKey, value: TValue];

    function KeyValuePair_is<TKey, TValue>(origin: unknown): origin is KeyValuePair<TKey, TValue> {
        return Array.isArray(origin) && origin.length === 2;
    }

    type KeyValuePairNamespace = {
        is: typeof KeyValuePair_is,
    }

    export const KeyValuePair: KeyValuePairNamespace = {
        is: KeyValuePair_is,
    };

    export type DictionaryEntry<TKey = unknown, TValue = unknown> = { key: TKey, value: TValue; };

    /**
     * Native JS `Map`-backed implementation of {@link Dictionary} with O(1) SameValueZero key lookups.
     */
    export type NativeDictionary<TKey = unknown, TValue = unknown> =
        DictionaryBase<TKey, TValue, NativeDictionary<TKey, TValue>>;

    function NativeDictionary_constructor<TKey = unknown, TValue = unknown>(
        initialEntries?: SequenceIterable<KeyValuePair<TKey, TValue>>
    ): NativeDictionary<TKey, TValue>
    {
        const _map = initialEntries !== undefined
            ? new Map<TKey, TValue>(SequenceIterable.values(initialEntries))
            : new Map<TKey, TValue>();
        const _defaultValueComparer = EqualityComparer.default<TValue>();

        function get(key: TKey): Maybe<TValue>
        {
            return _map.has(key) ? Maybe.Some(_map.get(key)!) : Maybe.None<TValue>();
        }

        function containsKey(key: TKey): boolean
        {
            return _map.has(key);
        }

        function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _defaultValueComparer): boolean
        {
            for (const existing of _map.values())
            {
                if (valueComparer(existing, value))
                {
                    return true;
                }
            }
            return false;
        }

        function add(item: KeyValuePair<TKey, TValue>): boolean;
        function add(key: TKey, value: TValue): boolean;
        function add(keyOrPair: TKey | KeyValuePair<TKey, TValue>, maybeValue?: TValue): boolean
        {
            let key: TKey;
            let value: TValue;
            if (arguments.length === 1 && KeyValuePair.is<TKey, TValue>(keyOrPair))
            {
                key = keyOrPair[0];
                value = keyOrPair[1];
            }
            else
            {
                key = keyOrPair as TKey;
                value = maybeValue as TValue;
            }
            if (_map.has(key))
            {
                return false;
            }
            _map.set(key, value);
            return true;
        }

        function remove(item: KeyValuePair<TKey, TValue>): boolean;
        function remove(key: TKey): boolean;
        function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
        {
            if (KeyValuePair.is<TKey, TValue>(keyOrPair))
            {
                const [key, value] = keyOrPair;
                if (_map.has(key) && _defaultValueComparer(_map.get(key)!, value))
                {
                    return _map.delete(key);
                }
                return false;
            }
            return _map.delete(keyOrPair);
        }

        const _keys = ReadonlyCollection.asView(
            () => _map.keys(),
            () => _map.size,
            containsKey
        );

        const _values = ReadonlyCollection.asView(
            () => _map.values(),
            () => _map.size,
            (value) => containsValue(value)
        );

        const instance: NativeDictionary<TKey, TValue> = {
            get count(): number { return _map.size; },
            get keys(): ReadonlyCollection<TKey> { return _keys; },
            get values(): ReadonlyCollection<TValue> { return _values; },
            get,
            set(key: TKey, value: TValue): void { _map.set(key, value); },
            add,
            remove,
            clear(): void { _map.clear(); },
            contains(item: KeyValuePair<TKey, TValue>): boolean
            {
                return _map.has(item[0]) && _defaultValueComparer(_map.get(item[0])!, item[1]);
            },
            containsKey,
            containsValue,
            [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>> { return _map.entries(); },
            apply: <TResult>(extension: Extension<NativeDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
        };

        return instance;
    }

    type NativeDictionaryNamespace = {
        /** Creates a {@link NativeDictionary} optionally seeded from `entries`. */
        <TKey = unknown, TValue = unknown>(entries?: SequenceIterable<KeyValuePair<TKey, TValue>>): NativeDictionary<TKey, TValue>;
        /** Creates a {@link NativeDictionary} containing the provided key-value pairs. */
        of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): NativeDictionary<TKey, TValue>;
        /** Creates a string-keyed {@link NativeDictionary} from a plain object record. */
        fromRecord<TValue>(record: Record<string, TValue>): NativeDictionary<string, TValue>;
        /** Creates an empty {@link NativeDictionary}. */
        empty<TKey, TValue>(): NativeDictionary<TKey, TValue>;
    };

    export const NativeDictionary: NativeDictionaryNamespace = Object.assign(NativeDictionary_constructor, {
        of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): NativeDictionary<TKey, TValue> =>
            NativeDictionary_constructor(entries),
        fromRecord: <TValue>(record: Record<string, TValue>): NativeDictionary<string, TValue> =>
            NativeDictionary_constructor(Object.entries(record)),
        empty: <TKey, TValue>(): NativeDictionary<TKey, TValue> => NativeDictionary_constructor<TKey, TValue>(),
    });

    /**
     * Hash-bucketed implementation of {@link Dictionary} powered by a numeric {@link HashComparer}.
     */
    export type HashDictionary<TKey = unknown, TValue = unknown> =
        DictionaryBase<TKey, TValue, HashDictionary<TKey, TValue>>;

    function HashDictionary_constructor<TKey = unknown, TValue = unknown>(
        comparer: HashComparer<TKey>,
        initialEntries?: SequenceIterable<KeyValuePair<TKey, TValue>>
    ): HashDictionary<TKey, TValue>
    {
        const _buckets = new Map<number, DictionaryEntry<TKey, TValue>[]>();
        const _valueComparer = EqualityComparer.default<TValue>();
        let _size = 0;

        function get(key: TKey): Maybe<TValue>
        {
            const bucket = _buckets.get(comparer.hash(key));
            if (!bucket)
            {
                return Maybe.None<TValue>();
            }
            for (let i = 0; i < bucket.length; i++)
            {
                const entry = bucket[i]!;
                if (comparer.equals(entry.key, key))
                {
                    return Maybe.Some(entry.value);
                }
            }
            return Maybe.None<TValue>();
        }

        function set(key: TKey, value: TValue): void
        {
            const hash = comparer.hash(key);
            const bucket = _buckets.get(hash);
            if (!bucket)
            {
                _buckets.set(hash, [{ key, value }]);
                _size++;
                return;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                const entry = bucket[i]!;
                if (comparer.equals(entry.key, key))
                {
                    entry.value = value;
                    return;
                }
            }
            bucket.push({ key, value });
            _size++;
        }

        if (initialEntries !== undefined)
        {
            for (const [key, value] of SequenceIterable.values(initialEntries))
            {
                set(key, value);
            }
        }

        function containsKey(key: TKey): boolean
        {
            const bucket = _buckets.get(comparer.hash(key));
            if (!bucket)
            {
                return false;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                if (comparer.equals(bucket[i]!.key, key))
                {
                    return true;
                }
            }
            return false;
        }

        function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _valueComparer): boolean
        {
            for (const bucket of _buckets.values())
            {
                for (let i = 0; i < bucket.length; i++)
                {
                    if (valueComparer(bucket[i]!.value, value))
                    {
                        return true;
                    }
                }
            }
            return false;
        }

        function add(item: KeyValuePair<TKey, TValue>): boolean;
        function add(key: TKey, value: TValue): boolean;
        function add(keyOrPair: TKey | KeyValuePair<TKey, TValue>, maybeValue?: TValue): boolean
        {
            let key: TKey;
            let value: TValue;
            if (arguments.length === 1 && KeyValuePair.is<TKey, TValue>(keyOrPair))
            {
                key = keyOrPair[0];
                value = keyOrPair[1];
            }
            else
            {
                key = keyOrPair as TKey;
                value = maybeValue as TValue;
            }
            const hash = comparer.hash(key);
            const bucket = _buckets.get(hash);
            if (!bucket)
            {
                _buckets.set(hash, [{ key, value }]);
                _size++;
                return true;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                if (comparer.equals(bucket[i]!.key, key))
                {
                    return false;
                }
            }
            bucket.push({ key, value });
            _size++;
            return true;
        }

        function remove(item: KeyValuePair<TKey, TValue>): boolean;
        function remove(key: TKey): boolean;
        function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
        {
            const isPair = KeyValuePair.is<TKey, TValue>(keyOrPair);
            const key = isPair ? keyOrPair[0] : keyOrPair;
            const hash = comparer.hash(key);
            const bucket = _buckets.get(hash);
            if (!bucket)
            {
                return false;
            }
            for (let i = 0; i < bucket.length; i++)
            {
                const entry = bucket[i]!;
                if (comparer.equals(entry.key, key))
                {
                    if (isPair && !_valueComparer(entry.value, keyOrPair[1]))
                    {
                        return false;
                    }
                    bucket.splice(i, 1);
                    _size--;
                    if (bucket.length === 0)
                    {
                        _buckets.delete(hash);
                    }
                    return true;
                }
            }
            return false;
        }

        const _keys = ReadonlyCollection.asView<TKey>(
            function* ()
            {
                for (const bucket of _buckets.values())
                {
                    for (let i = 0; i < bucket.length; i++)
                    {
                        yield bucket[i]!.key;
                    }
                }
            },
            () => _size,
            containsKey,
            comparer
        );

        const _values = ReadonlyCollection.asView<TValue>(
            function* ()
            {
                for (const bucket of _buckets.values())
                {
                    for (let i = 0; i < bucket.length; i++)
                    {
                        yield bucket[i]!.value;
                    }
                }
            },
            () => _size,
            (value) => containsValue(value)
        );

        const instance: HashDictionary<TKey, TValue> = {
            get count(): number { return _size; },
            get keys(): ReadonlyCollection<TKey> { return _keys; },
            get values(): ReadonlyCollection<TValue> { return _values; },
            get,
            set,
            add,
            remove,
            clear(): void
            {
                _buckets.clear();
                _size = 0;
            },
            contains(item: KeyValuePair<TKey, TValue>): boolean
            {
                const found = get(item[0]);
                return found.isPresent && _valueComparer(found.value, item[1]);
            },
            containsKey,
            containsValue,
            [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
            {
                return (function* ()
                {
                    for (const bucket of _buckets.values())
                    {
                        for (let i = 0; i < bucket.length; i++)
                        {
                            const entry = bucket[i]!;
                            yield [entry.key, entry.value] as KeyValuePair<TKey, TValue>;
                        }
                    }
                })();
            },
            apply: <TResult>(extension: Extension<HashDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
        };

        Object.defineProperty(instance, Collection.comparer, {
            value: comparer,
            enumerable: false,
        });

        return instance;
    }

    type HashDictionaryNamespace = {
        /** Creates a {@link HashDictionary} configured with `comparer` and optionally seeded from `entries`. */
        <TKey = unknown, TValue = unknown>(
            comparer: HashComparer<TKey>,
            entries?: SequenceIterable<KeyValuePair<TKey, TValue>>
        ): HashDictionary<TKey, TValue>;
        /** Creates a {@link HashDictionary} configured with `comparer` containing the provided key-value pairs. */
        of<TKey, TValue>(
            comparer: HashComparer<TKey>,
            ...entries: KeyValuePair<TKey, TValue>[]
        ): HashDictionary<TKey, TValue>;
        /** Creates a string-keyed {@link HashDictionary} from a plain object record using `comparer`. */
        fromRecord<TValue>(
            comparer: HashComparer<string>,
            record: Record<string, TValue>
        ): HashDictionary<string, TValue>;
        /** Creates an empty {@link HashDictionary} configured with `comparer`. */
        empty<TKey, TValue>(comparer: HashComparer<TKey>): HashDictionary<TKey, TValue>;
    };

    export const HashDictionary: HashDictionaryNamespace = Object.assign(HashDictionary_constructor, {
        of: <TKey, TValue>(
            comparer: HashComparer<TKey>,
            ...entries: KeyValuePair<TKey, TValue>[]
        ): HashDictionary<TKey, TValue> => HashDictionary_constructor(comparer, entries),
        fromRecord: <TValue>(comparer: HashComparer<string>, record: Record<string, TValue>): HashDictionary<string, TValue> =>
            HashDictionary_constructor(comparer, Object.entries(record)),
        empty: <TKey, TValue>(comparer: HashComparer<TKey>): HashDictionary<TKey, TValue> =>
            HashDictionary_constructor<TKey, TValue>(comparer),
    });

    /**
     * Array-backed implementation of {@link Dictionary} performing linear key comparisons
     * using an optional {@link EqualityComparer}.
     */
    export type ArrayDictionary<TKey = unknown, TValue = unknown> =
        DictionaryBase<TKey, TValue, ArrayDictionary<TKey, TValue>>;

    function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
        entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey>
    ): ArrayDictionary<TKey, TValue>;
    function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
        comparer: EqualityComparer<TKey>
    ): ArrayDictionary<TKey, TValue>;
    function ArrayDictionary_constructor<TKey = unknown, TValue = unknown>(
        entriesOrComparer?: SequenceIterable<KeyValuePair<TKey, TValue>> | EqualityComparer<TKey>,
        maybeComparer?: EqualityComparer<TKey>
    ): ArrayDictionary<TKey, TValue>
    {
        let initialEntries: SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
        let customComparer: EqualityComparer<TKey> | undefined;

        if (typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0)
        {
            customComparer = entriesOrComparer as EqualityComparer<TKey>;
        }
        else
        {
            initialEntries = entriesOrComparer as SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
            customComparer = maybeComparer;
        }

        const _comparer = customComparer ?? EqualityComparer.default<TKey>();
        const _entries: DictionaryEntry<TKey, TValue>[] = [];
        const _defaultValueComparer = EqualityComparer.default<TValue>();

        function get(key: TKey): Maybe<TValue>
        {
            for (let i = 0; i < _entries.length; i++)
            {
                const entry = _entries[i]!;
                if (_comparer(entry.key, key))
                {
                    return Maybe.Some(entry.value);
                }
            }
            return Maybe.None<TValue>();
        }

        function set(key: TKey, value: TValue): void
        {
            for (let i = 0; i < _entries.length; i++)
            {
                const entry = _entries[i]!;
                if (_comparer(entry.key, key))
                {
                    entry.value = value;
                    return;
                }
            }
            _entries.push({ key, value });
        }

        if (initialEntries !== undefined)
        {
            for (const [key, value] of SequenceIterable.values(initialEntries))
            {
                set(key, value);
            }
        }

        function containsKey(key: TKey): boolean
        {
            for (let i = 0; i < _entries.length; i++)
            {
                if (_comparer(_entries[i]!.key, key))
                {
                    return true;
                }
            }
            return false;
        }

        function containsValue(value: TValue, valueComparer: EqualityComparer<TValue> = _defaultValueComparer): boolean
        {
            for (let i = 0; i < _entries.length; i++)
            {
                if (valueComparer(_entries[i]!.value, value))
                {
                    return true;
                }
            }
            return false;
        }

        function add(item: KeyValuePair<TKey, TValue>): boolean;
        function add(key: TKey, value: TValue): boolean;
        function add(keyOrPair: TKey | KeyValuePair<TKey, TValue>, maybeValue?: TValue): boolean
        {
            let key: TKey;
            let value: TValue;
            if (arguments.length === 1 && KeyValuePair.is<TKey, TValue>(keyOrPair))
            {
                key = keyOrPair[0];
                value = keyOrPair[1];
            }
            else
            {
                key = keyOrPair as TKey;
                value = maybeValue as TValue;
            }
            for (let i = 0; i < _entries.length; i++)
            {
                if (_comparer(_entries[i]!.key, key))
                {
                    return false;
                }
            }
            _entries.push({ key, value });
            return true;
        }

        function remove(item: KeyValuePair<TKey, TValue>): boolean;
        function remove(key: TKey): boolean;
        function remove(keyOrPair: TKey | KeyValuePair<TKey, TValue>): boolean
        {
            const isPair = KeyValuePair.is<TKey, TValue>(keyOrPair);
            const key = isPair ? keyOrPair[0] : keyOrPair;
            for (let i = 0; i < _entries.length; i++)
            {
                const entry = _entries[i]!;
                if (_comparer(entry.key, key))
                {
                    if (isPair && !_defaultValueComparer(entry.value, keyOrPair[1]))
                    {
                        return false;
                    }
                    _entries.splice(i, 1);
                    return true;
                }
            }
            return false;
        }

        const _keys = ReadonlyCollection.asView<TKey>(
            function* ()
            {
                for (let i = 0; i < _entries.length; i++)
                {
                    yield _entries[i]!.key;
                }
            },
            () => _entries.length,
            containsKey,
            customComparer
        );

        const _values = ReadonlyCollection.asView<TValue>(
            function* ()
            {
                for (let i = 0; i < _entries.length; i++)
                {
                    yield _entries[i]!.value;
                }
            },
            () => _entries.length,
            (value) => containsValue(value)
        );

        const instance: ArrayDictionary<TKey, TValue> = {
            get count(): number { return _entries.length; },
            get keys(): ReadonlyCollection<TKey> { return _keys; },
            get values(): ReadonlyCollection<TValue> { return _values; },
            get,
            set,
            add,
            remove,
            clear(): void { _entries.length = 0; },
            contains(item: KeyValuePair<TKey, TValue>): boolean
            {
                const found = get(item[0]);
                return found.isPresent && _defaultValueComparer(found.value, item[1]);
            },
            containsKey,
            containsValue,
            [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
            {
                return (function* ()
                {
                    for (let i = 0; i < _entries.length; i++)
                    {
                        const entry = _entries[i]!;
                        yield [entry.key, entry.value] as KeyValuePair<TKey, TValue>;
                    }
                })();
            },
            apply: <TResult>(extension: Extension<ArrayDictionary<TKey, TValue>, TResult>): TResult => extension(instance),
        };

        if (customComparer !== undefined)
        {
            Object.defineProperty(instance, Collection.comparer, {
                value: customComparer,
                enumerable: false,
            });
        }

        return instance;
    }

    type ArrayDictionaryNamespace = {
        /** Creates an {@link ArrayDictionary} optionally seeded from `entries` and using an optional key equality `comparer`. */
        <TKey = unknown, TValue = unknown>(
            entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
            comparer?: EqualityComparer<TKey>
        ): ArrayDictionary<TKey, TValue>;
        /** Creates an empty {@link ArrayDictionary} configured with key `comparer`. */
        <TKey = unknown, TValue = unknown>(comparer: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue>;
        /** Creates an {@link ArrayDictionary} containing the provided key-value pairs. */
        of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ArrayDictionary<TKey, TValue>;
        /** Creates a string-keyed {@link ArrayDictionary} from a plain object record. */
        fromRecord<TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string>
        ): ArrayDictionary<string, TValue>;
        /** Creates an empty {@link ArrayDictionary}, optionally configured with key `comparer`. */
        empty<TKey, TValue>(comparer?: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue>;
    };

    export const ArrayDictionary: ArrayDictionaryNamespace = Object.assign(ArrayDictionary_constructor, {
        of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ArrayDictionary<TKey, TValue> =>
            ArrayDictionary_constructor(entries),
        fromRecord: <TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string>
        ): ArrayDictionary<string, TValue> => ArrayDictionary_constructor(Object.entries(record), comparer),
        empty: <TKey, TValue>(comparer?: EqualityComparer<TKey>): ArrayDictionary<TKey, TValue> =>
            comparer ? ArrayDictionary_constructor<TKey, TValue>(comparer) : ArrayDictionary_constructor<TKey, TValue>(),
    });

    /**
     * Extensible base contract for mutable key-value maps.
     */
    export interface DictionaryBase<TKey, TValue, TSelf extends Dictionary<TKey, TValue>>
        extends CollectionBase<KeyValuePair<TKey, TValue>, TSelf>
    {
        /** Live read-only collection view over all keys in the dictionary. */
        readonly keys: ReadonlyCollection<TKey>;
        /** Live read-only collection view over all values in the dictionary. */
        readonly values: ReadonlyCollection<TValue>;
        /** Looks up the value associated with `key`, wrapped in {@link Maybe}. */
        get(key: TKey): Maybe<TValue>;
        /** Determines whether the dictionary contains an entry for `key`. */
        containsKey(key: TKey): boolean;
        /** Determines whether the dictionary contains an entry whose value equals `value`. */
        containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean;
        /** Inserts or replaces the value associated with `key`. */
        set(key: TKey, value: TValue): void;
        /** Inserts `(key, value)` only if `key` is not already present, returning `true` when inserted. */
        add(item: KeyValuePair<TKey, TValue>): boolean;
        /** Inserts `(key, value)` only if `key` is not already present, returning `true` when inserted. */
        add(key: TKey, value: TValue): boolean;
        /** Removes the entry matching both `key` and `value` in `item`, returning `true` if removed. */
        remove(item: KeyValuePair<TKey, TValue>): boolean;
        /** Removes the entry for `key`, returning `true` if found and removed. */
        remove(key: TKey): boolean;
    }

    /**
     * A mutable key-value map extending {@link Collection} and {@link Sequence}.
     * Inspired by .NET's `Dictionary<TKey, TValue>` with `Maybe`-first lookups.
     */
    export type Dictionary<TKey = unknown, TValue = unknown> = DictionaryBase<TKey, TValue, Dictionary<TKey, TValue>>;

    function Dictionary_constructor<TKey = unknown, TValue = unknown>(
        entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>;
    function Dictionary_constructor<TKey = unknown, TValue = unknown>(
        comparer: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>;
    function Dictionary_constructor<TKey = unknown, TValue = unknown>(
        entriesOrComparer?: SequenceIterable<KeyValuePair<TKey, TValue>> | EqualityComparer<TKey> | HashComparer<TKey>,
        maybeComparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): Dictionary<TKey, TValue>
    {
        let initialEntries: SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
        let comparer: EqualityComparer<TKey> | HashComparer<TKey> | undefined;

        const isComparerFirst =
            HashComparer.isHashComparer<TKey>(entriesOrComparer) ||
            (typeof entriesOrComparer === "function" && maybeComparer === undefined && entriesOrComparer.length > 0);

        if (isComparerFirst)
        {
            comparer = entriesOrComparer as EqualityComparer<TKey> | HashComparer<TKey>;
        }
        else
        {
            initialEntries = entriesOrComparer as SequenceIterable<KeyValuePair<TKey, TValue>> | undefined;
            comparer = maybeComparer;
        }

        if (!comparer)
        {
            return NativeDictionary(initialEntries);
        }
        if (HashComparer.isHashComparer<TKey>(comparer))
        {
            return HashDictionary(comparer, initialEntries);
        }
        return ArrayDictionary(initialEntries, comparer);
    }

    type DictionaryNamespace = {
        /** Creates a {@link Dictionary} (dispatching to `NativeDictionary`, `HashDictionary`, or `ArrayDictionary`), optionally seeded from `entries` and using an optional key comparer. */
        <TKey = unknown, TValue = unknown>(
            entries?: SequenceIterable<KeyValuePair<TKey, TValue>>,
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): Dictionary<TKey, TValue>;
        /** Creates an empty {@link Dictionary} configured with key `comparer`. */
        <TKey = unknown, TValue = unknown>(
            comparer: EqualityComparer<TKey> | HashComparer<TKey>
        ): Dictionary<TKey, TValue>;
        /** Creates a {@link Dictionary} containing the provided key-value pairs. */
        of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): Dictionary<TKey, TValue>;
        /** Creates a string-keyed {@link Dictionary} from a plain object record. */
        fromRecord<TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string> | HashComparer<string>
        ): Dictionary<string, TValue>;
        /** Creates an empty {@link Dictionary}, optionally configured with key `comparer`. */
        empty<TKey, TValue>(
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): Dictionary<TKey, TValue>;
    };

    export const Dictionary: DictionaryNamespace = Object.assign(Dictionary_constructor, {
        of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): Dictionary<TKey, TValue> =>
            Dictionary_constructor(entries),
        fromRecord: <TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string> | HashComparer<string>
        ): Dictionary<string, TValue> => Dictionary_constructor(Object.entries(record), comparer),
        empty: <TKey, TValue>(
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): Dictionary<TKey, TValue> =>
            comparer ? Dictionary_constructor<TKey, TValue>(comparer) : Dictionary_constructor<TKey, TValue>(),
    });

    /**
     * Extensible base contract for read-only key-value maps.
     */
    export interface ReadonlyDictionaryBase<TKey, TValue, TSelf extends ReadonlyDictionary<TKey, TValue>>
        extends ReadonlyCollectionBase<KeyValuePair<TKey, TValue>, TSelf>
    {
        /** Live read-only collection view over all keys in the dictionary. */
        readonly keys: ReadonlyCollection<TKey>;
        /** Live read-only collection view over all values in the dictionary. */
        readonly values: ReadonlyCollection<TValue>;
        /** Looks up the value associated with `key`, wrapped in {@link Maybe}. */
        get(key: TKey): Maybe<TValue>;
        /** Determines whether the dictionary contains an entry for `key`. */
        containsKey(key: TKey): boolean;
        /** Determines whether the dictionary contains an entry whose value equals `value`. */
        containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean;
    }

    /**
     * A read-only key-value map extending {@link ReadonlyCollection} and {@link Sequence} over {@link KeyValuePair} entries.
     * Inspired by .NET's `IReadOnlyDictionary<TKey, TValue>`.
     */
    export type ReadonlyDictionary<TKey = unknown, TValue = unknown> =
        ReadonlyDictionaryBase<TKey, TValue, ReadonlyDictionary<TKey, TValue>>;

    /**
     * Creates an isolated {@link ReadonlyDictionary} snapshot copied from `entries`.
     * Automatically preserves a custom key comparer attached to `entries` via {@link Collection.comparer}
     * unless explicitly overridden by `comparer`.
     */
    function ReadonlyDictionary_constructor<TKey, TValue>(
        entries: SequenceIterable<KeyValuePair<TKey, TValue>>,
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): ReadonlyDictionary<TKey, TValue>
    {
        const _resolvedComparer = comparer ?? Collection.getComparer<TKey>(entries);
        const _snapshot = Dictionary<TKey, TValue>(entries, _resolvedComparer);
        const _instance: ReadonlyDictionary<TKey, TValue> = {
            get count(): number
            {
                return _snapshot.count;
            },
            get keys(): ReadonlyCollection<TKey>
            {
                return _snapshot.keys;
            },
            get values(): ReadonlyCollection<TValue>
            {
                return _snapshot.values;
            },
            get(key: TKey): Maybe<TValue>
            {
                return _snapshot.get(key);
            },
            contains(item: KeyValuePair<TKey, TValue>): boolean
            {
                return _snapshot.contains(item);
            },
            containsKey(key: TKey): boolean
            {
                return _snapshot.containsKey(key);
            },
            containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean
            {
                return _snapshot.containsValue(value, valueComparer);
            },
            [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
            {
                return _snapshot[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyDictionary<TKey, TValue>, TResult>): TResult => extension(_instance),
        };
        if (_resolvedComparer !== undefined)
        {
            Object.defineProperty(_instance, Collection.comparer, {
                value: _resolvedComparer,
                enumerable: false,
            });
        }
        return _instance;
    }

    /**
     * Creates a live read-only view over an existing dictionary without copying entries
     * or exposing mutating methods.
     */
    function ReadonlyDictionary_asView<TKey, TValue>(
        source: ReadonlyDictionary<TKey, TValue>
    ): ReadonlyDictionary<TKey, TValue>
    {
        const inheritedComparer = Collection.getComparer<TKey>(source);
        const _view: ReadonlyDictionary<TKey, TValue> = {
            get count(): number
            {
                return source.count;
            },
            get keys(): ReadonlyCollection<TKey>
            {
                return source.keys;
            },
            get values(): ReadonlyCollection<TValue>
            {
                return source.values;
            },
            get(key: TKey): Maybe<TValue>
            {
                return source.get(key);
            },
            contains(item: KeyValuePair<TKey, TValue>): boolean
            {
                return source.contains(item);
            },
            containsKey(key: TKey): boolean
            {
                return source.containsKey(key);
            },
            containsValue(value: TValue, valueComparer?: EqualityComparer<TValue>): boolean
            {
                return source.containsValue(value, valueComparer);
            },
            [Symbol.iterator](): globalThis.Iterator<KeyValuePair<TKey, TValue>>
            {
                return source[Symbol.iterator]();
            },
            apply: <TResult>(extension: Extension<ReadonlyDictionary<TKey, TValue>, TResult>): TResult => extension(_view),
        };
        if (inheritedComparer !== undefined)
        {
            Object.defineProperty(_view, Collection.comparer, {
                value: inheritedComparer,
                enumerable: false,
            });
        }
        return _view;
    }

    type ReadonlyDictionaryNamespace = {
        /** Creates an isolated {@link ReadonlyDictionary} snapshot copied from `entries`. */
        <TKey, TValue>(
            entries: SequenceIterable<KeyValuePair<TKey, TValue>>,
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): ReadonlyDictionary<TKey, TValue>;
        /** Creates a live read-only view over an existing dictionary. */
        asView: typeof ReadonlyDictionary_asView;
        /** Creates a {@link ReadonlyDictionary} snapshot containing the provided key-value pairs. */
        of<TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ReadonlyDictionary<TKey, TValue>;
        /** Creates a string-keyed {@link ReadonlyDictionary} snapshot from a plain object record. */
        fromRecord<TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string> | HashComparer<string>
        ): ReadonlyDictionary<string, TValue>;
        /** Creates an empty {@link ReadonlyDictionary}, optionally configured with key `comparer`. */
        empty<TKey, TValue>(
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): ReadonlyDictionary<TKey, TValue>;
    };

    export const ReadonlyDictionary: ReadonlyDictionaryNamespace = Object.assign(ReadonlyDictionary_constructor, {
        asView: ReadonlyDictionary_asView,
        of: <TKey, TValue>(...entries: KeyValuePair<TKey, TValue>[]): ReadonlyDictionary<TKey, TValue> =>
            ReadonlyDictionary_constructor(entries),
        fromRecord: <TValue>(
            record: Record<string, TValue>,
            comparer?: EqualityComparer<string> | HashComparer<string>
        ): ReadonlyDictionary<string, TValue> => ReadonlyDictionary_constructor(Object.entries(record), comparer),
        empty: <TKey, TValue>(
            comparer?: EqualityComparer<TKey> | HashComparer<TKey>
        ): ReadonlyDictionary<TKey, TValue> => ReadonlyDictionary_constructor([], comparer),
    });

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
        flatten: sequence_flatten,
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
        toArrayDictionary: sequence_toArrayDictionary,
        toArrayList: sequence_toArrayList,
        toArraySet: sequence_toArraySet,
        toDictionary: sequence_toDictionary,
        toHashDictionary: sequence_toHashDictionary,
        toHashSet: sequence_toHashSet,
        toList: sequence_toList,
        toMap: sequence_toMap,
        toNativeDictionary: sequence_toNativeDictionary,
        toNativeSet: sequence_toNativeSet,
        toSet: sequence_toSet,
        toUniqueSet: sequence_toUniqueSet,
    };

    export type SequenceExtensions = typeof SequenceExtensions;

    /**
     * Converts a collection into a {@link ReadonlyCollection}.
     * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
     * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
     */
    function collection_asReadonly<T>(
        view: boolean = false,
        comparer?: EqualityComparer<T>
    ): FluentExtension<ReadonlyCollection<T>, ReadonlyCollection<T>>
    {
        return (collection) => view ? ReadonlyCollection.asView(collection) : ReadonlyCollection(collection, comparer);
    }

    /**
     * Aggregated namespace of {@link Collection} / {@link ReadonlyCollection} extensions.
     */
    export const CollectionExtensions =
    {
        asReadonly: collection_asReadonly,
    };

    export type CollectionExtensions = typeof CollectionExtensions;

    /**
     * Converts a list into a Proxy-protected {@link ReadonlyList}.
     * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
     * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
     */
    function list_asReadonly<T>(
        view: boolean = false,
        comparer?: EqualityComparer<T>
    ): FluentExtension<ReadonlyList<T>, ReadonlyList<T>>
    {
        return (list) => view ? ReadonlyList.asView(list) : ReadonlyList(list, comparer);
    }

    /**
     * Aggregated namespace of {@link List} / {@link ReadonlyList} extensions.
     */
    export const ListExtensions =
    {
        asReadonly: list_asReadonly,
    };

    export type ListExtensions = typeof ListExtensions;

    /**
     * Converts a set into a {@link ReadonlyUniqueSet}.
     * By default (`view = false`), returns an isolated snapshot copy preserving any inherited comparer
     * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
     */
    function set_asReadonly<T>(
        view: boolean = false,
        comparer?: EqualityComparer<T> | HashComparer<T>
    ): FluentExtension<ReadonlyUniqueSet<T>, ReadonlyUniqueSet<T>>
    {
        return (set) => view ? ReadonlyUniqueSet.asView(set) : ReadonlyUniqueSet(set, comparer);
    }

    /**
     * Aggregated namespace of {@link UniqueSet} / {@link ReadonlyUniqueSet} extensions.
     */
    export const SetExtensions =
    {
        asReadonly: set_asReadonly,
    };

    export type SetExtensions = typeof SetExtensions;

    /**
     * Converts a dictionary into a {@link ReadonlyDictionary}.
     * By default (`view = false`), returns an isolated snapshot copy preserving any inherited key comparer
     * (unless overridden by `comparer`). When `view = true`, returns a live read-only view.
     */
    function dictionary_asReadonly<TKey, TValue>(
        view: boolean = false,
        comparer?: EqualityComparer<TKey> | HashComparer<TKey>
    ): FluentExtension<ReadonlyDictionary<TKey, TValue>, ReadonlyDictionary<TKey, TValue>>
    {
        return (dictionary) => view ? ReadonlyDictionary.asView(dictionary) : ReadonlyDictionary(dictionary, comparer);
    }

    /**
     * Aggregated namespace of {@link Dictionary} / {@link ReadonlyDictionary} extensions.
     */
    export const DictionaryExtensions =
    {
        asReadonly: dictionary_asReadonly,
    };

    export type DictionaryExtensions = typeof DictionaryExtensions;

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
export import SequenceIterable = Stb.SequenceIterable;
export import ArraySequence = Stb.ArraySequence;
export import Sequence = Stb.Sequence;
export import ArrayEnumerator = Stb.ArrayEnumerator;
export import IterableEnumerator = Stb.IterableEnumerator;
export import SequenceEnumerator = Stb.SequenceEnumerator;
export import Collection = Stb.Collection;
export import ReadonlyCollection = Stb.ReadonlyCollection;
export import ArrayList = Stb.ArrayList;
export import List = Stb.List;
export import ReadonlyList = Stb.ReadonlyList;
export import NativeSet = Stb.NativeSet;
export import HashSet = Stb.HashSet;
export import ArraySet = Stb.ArraySet;
export import UniqueSet = Stb.UniqueSet;
export import ReadonlyUniqueSet = Stb.ReadonlyUniqueSet;
export import KeyValuePair = Stb.KeyValuePair;
export import NativeDictionary = Stb.NativeDictionary;
export import HashDictionary = Stb.HashDictionary;
export import ArrayDictionary = Stb.ArrayDictionary;
export import Dictionary = Stb.Dictionary;
export import ReadonlyDictionary = Stb.ReadonlyDictionary;
export import SequenceExtensions = Stb.SequenceExtensions;
export import CollectionExtensions = Stb.CollectionExtensions;
export import ListExtensions = Stb.ListExtensions;
export import SetExtensions = Stb.SetExtensions;
export import DictionaryExtensions = Stb.DictionaryExtensions;
export import Disposable = Stb.Disposable;
export import Maybe = Stb.Maybe;
export import Attempt = Stb.Attempt;
export import Results = Stb.Results;
export type ValueComparer<T> = Stb.ValueComparer<T>;
export type LocaleStringComparer = Stb.LocaleStringComparer;
export type Extension<TSubject, TResult> = Stb.Extension<TSubject, TResult>;
export interface Extensible<TSelf> extends Stb.Extensible<TSelf> {}
export type FluentExtension<TSubject, TResult extends Extensible<any>> = Stb.FluentExtension<TSubject, TResult>;
export type BoundedIterable<T> = Stb.BoundedIterable<T>;
export interface SequenceBase<T, TSelf extends Sequence<T>> extends Stb.SequenceBase<T, TSelf> {}
export interface CollectionBase<T, TSelf extends Collection<T>> extends Stb.CollectionBase<T, TSelf> {}
export interface ReadonlyCollectionBase<T, TSelf extends ReadonlyCollection<T>> extends Stb.ReadonlyCollectionBase<T, TSelf> {}
export interface ListBase<T, TSelf extends List<T>> extends Stb.ListBase<T, TSelf> {}
export interface ReadonlyListBase<T, TSelf extends ReadonlyList<T>> extends Stb.ReadonlyListBase<T, TSelf> {}
export interface UniqueSetBase<T, TSelf extends UniqueSet<T>> extends Stb.UniqueSetBase<T, TSelf> {}
export interface ReadonlyUniqueSetBase<T, TSelf extends ReadonlyUniqueSet<T>> extends Stb.ReadonlyUniqueSetBase<T, TSelf> {}
export type DictionaryEntry<TKey = unknown, TValue = unknown> = Stb.DictionaryEntry<TKey, TValue>;
export interface DictionaryBase<TKey, TValue, TSelf extends Dictionary<TKey, TValue>> extends Stb.DictionaryBase<TKey, TValue, TSelf> {}
export interface ReadonlyDictionaryBase<TKey, TValue, TSelf extends ReadonlyDictionary<TKey, TValue>> extends Stb.ReadonlyDictionaryBase<TKey, TValue, TSelf> {}

export default Stb;
