/**
 * Configuration options when declaring a `ServiceType` token.
 */

type ServiceTypeOptions = {
    /** Human-readable display name for diagnostics and logging. */
    name?: string;
    /** Detailed description of the service's purpose. */
    description?: string;
    /** Architectural module or package that defines this service. */
    module?: string;
};

/**
 * Immutable metadata associated with a `ServiceType` token.
 */
type ServiceTypeMetadata = {
    readonly typeId: ServiceType<unknown>;
    readonly name?: string;
    readonly description?: string;
    readonly module?: string;
};

namespace ServiceTypeMetadata
{
    const _registry: Map<ServiceType<unknown>, ServiceTypeMetadata> = new Map();

    export function register(meta: ServiceTypeMetadata): void {
        _registry.set(meta.typeId, {
            typeId: meta.typeId,
            name: meta.name,
            description: meta.description,
            module: meta.module,
        });
    }

    /**
     * Retrieves the metadata attached to a `ServiceType` token.
     *
     * @template TService The service contract type.
     * @param type The `ServiceType` token to query.
     * @returns The associated `Metadata` object, or `null` if unconfigured.
     */
    export function get<TService>(type: ServiceType<TService>): ServiceTypeMetadata | null
    {
        return _registry.get(type) ?? null;
    }

    export function all(): ReadonlyArray<ServiceTypeMetadata>
    {
        return Array.from(_registry.values());
    }
}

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

function validation_all<T>(...validators: Validation<T>[]): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const errors: Validation.Error[] = [];

        for (const validate of validators) {
            const result = validate(entry, ctx);
            if (!result.isValid) {
                errors.push(...result.errors);
            }
        }

        if (errors.length > 0) {
            return ctx.failure(errors);
        }
        return ctx.success();
    };
}

const EMAIL_REGEX = /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/i;
const EMAIL_VALIDATION_ERROR_CODE = "VALIDATION_EMAIL";

function validation_email(): Validation<string> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        if (EMAIL_REGEX.test(entry)) {
            return ctx.success();
        }

        return ctx.failure({
            message: "", // TODO: Create a default message
            attempted: entry,
            code: EMAIL_VALIDATION_ERROR_CODE,
        });
    };
}

function validation_field<T extends object, K extends keyof T>(field: K, validator: Validation<T[K]>): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const propertyValue = entry[field];
        const result = validator(propertyValue, ctx);

        if (result.isValid) {
            return result;
        }

        // Map errors to build the path chain (e.g., "parent.child.grandchild")
        const mappedErrors = result.errors.map(err => ({
            ...err,
            property: err.property ? `${String(field)}.${err.property}` : String(field),
            attempted: err.attempted !== undefined ? err.attempted : propertyValue,
        }));

        return ctx.failure(mappedErrors);
    };
}

type ErrorPredicate = (value: Validation.Error, index?: number, array?: Validation.Error[]) => boolean;

function validation_filter<T>(predicate: ErrorPredicate, ...validators: Validation<T>[]): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const errors: Validation.Error[] = [];

        for (const validate of validators) {
            const result = validate(entry, ctx);
            if (!result.isValid) {
                const filteredErrors = result.errors.filter(predicate);
                errors.push(...filteredErrors);
            }
        }

        if (errors.length > 0) {
            return ctx.failure(errors);
        }
        return ctx.success();
    };
}

const validation_first = <T>(...validations: Validation<T>[]): Validation<T> => (entry, entryContext) => {

    const ctx = entryContext ?? Validation;

    if (entry === null || entry === undefined) {
        return ctx.success();
    }

    for (const validate of validations) {
        const result = validate(entry, ctx);
        if (!result.isValid) {
            return ctx.failure(result.errors[0]);
        }
    }

    return ctx.success();
};

function validation_forEach<T>(validator: Validation<T>): Validation<T[]> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined || !Array.isArray(entry)) {
            return ctx.success();
        }

        const errors: Validation.ErrorLike[] = [];

        entry.forEach((item, index) => {
            const result = validator(item, ctx);

            if (!result.isValid) {

                // Map the errors to inject the array index into the property path
                const mappedErrors = result.errors.map(err => ({
                    ...err,
                    property: err.property ? `[${index}].${err.property}` : `[${index}]`,
                    attempted: err.attempted !== undefined ? err.attempted : item,
                }));

                errors.push(...mappedErrors);
            }
        });

        if (errors.length > 0) {
            return ctx.failure(errors);
        }
        return ctx.success();
    };
}

type InRangeDefinition = {
    min?: number,
    max?: number,
}

const IN_RANGE_VALIDATION_ERROR_CODE = "VALIDATION_IN_RANGE";

function validation_inRange({ min, max }: InRangeDefinition): Validation<number> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined || Number.isNaN(entry)) {
            return ctx.success();
        }

        const tooSmall = min !== undefined && entry < min;
        const tooLarge = max !== undefined && entry > max;

        if (!tooSmall && !tooLarge) {
            return ctx.success();
        }

        let defaultMsg = "Valor fora do limite permitido.";
        if (min !== undefined && max !== undefined) {
            defaultMsg = `O valor deve estar entre ${min} e ${max}.`;
        } else if (min !== undefined) {
            defaultMsg = `O valor deve ser no mínimo ${min}.`;
        } else if (max !== undefined) {
            defaultMsg = `O valor deve ser no máximo ${max}.`;
        }

        return ctx.failure({
            message: defaultMsg, // TODO: default message
            attempted: entry,
            code: IN_RANGE_VALIDATION_ERROR_CODE,
        });
    };
}

const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(([0-9a-fA-F]{1,4}:){1,7}:)|(([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})|(([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})|(([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3})|(([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4})|(([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5})|([0-9a-fA-F]{1,4}:)((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;

const IP_ADDRESS_VALIDATION_ERROR_CODE = "VALIDATION_IP_ADDRESS"

function validation_ipAddress(): Validation<string> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        if (IPV4_REGEX.test(entry) || IPV6_REGEX.test(entry)) {
            return ctx.success();
        }

        return ctx.failure({
            message: "", // TODO: default message
            attempted: entry,
            code: IP_ADDRESS_VALIDATION_ERROR_CODE,
        });
    };
}

type LengthDefinition = {
    min?: number,
    max?: number,
}

const LENGTH_VALIDATION_ERROR_CODE = "VALIDATION_LENGTH";

function validation_length<T extends string | unknown[] | undefined | null>({ min, max }: LengthDefinition): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const len = entry.length;
        const tooShort = min !== undefined && len < min;
        const tooLong = max !== undefined && len > max;

        if (!tooShort && !tooLong) {
            return ctx.success();
        }

        // Construct a sensible default message based on provided arguments
        let defaultMsg = "Tamanho inválido.";
        if (min !== undefined && max !== undefined) {
            defaultMsg = `O tamanho deve estar entre ${min} e ${max}.`;
        } else if (min !== undefined) {
            defaultMsg = `O tamanho mínimo é ${min}.`;
        } else if (max !== undefined) {
            defaultMsg = `O tamanho máximo é ${max}.`;
        }

        return ctx.failure({
            message: defaultMsg,
            attempted: entry,
            code: LENGTH_VALIDATION_ERROR_CODE,
        });
    };
}

const NONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_NONE_OF";

function validation_noneOf<T>(forbiddenValues: T[], comparer?: EqualityComparer<T>): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const isForbidden = comparer
            ? forbiddenValues.some(t => comparer(entry, t))
            : forbiddenValues.includes(entry);

        if (!isForbidden) {
            return ctx.success();
        }

        const defaultMsg = `O valor não pode ser um dos seguintes: ${forbiddenValues.join(", ")}.`;

        return ctx.failure({
            message: defaultMsg,
            attempted: entry,
            code: NONE_OF_VALIDATION_ERROR_CODE,
        });
    };
}

const NOT_EMTPY_VALIDATION_ERROR_CODE = "VALIDATION_NOT_EMPTY";

function validation_notEmpty<T extends string | unknown[]>(): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        let isEmpty = false;

        if (typeof entry === "string") {
            isEmpty = entry.trim() === "";
        } else if (Array.isArray(entry)) {
            isEmpty = entry.length === 0;
        }

        if (!isEmpty) {
            return ctx.success();
        }

        return ctx.failure({
            message: "", // TODO: default message
            attempted: entry,
            code: NOT_EMTPY_VALIDATION_ERROR_CODE,
        });
    };
}

const ONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_ONE_OF";

function validation_oneOf<T>(allowedValues: T[], comparer?: EqualityComparer<T>): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const isAllowed = comparer
            ? allowedValues.some(t => comparer(entry, t))
            : allowedValues.includes(entry);

        if (isAllowed) {
            return ctx.success();
        }

        const defaultMsg = `O valor deve ser um dos seguintes: ${allowedValues.join(", ")}.`;

        return ctx.failure({
            message: defaultMsg,
            attempted: entry,
            code: ONE_OF_VALIDATION_ERROR_CODE,
        });
    };
}

const REQUIRED_VALIDATION_ERROR_CODE = "VALIDATION_REQUIRED";

const validation_required = <T>(): Validation<T> => (entry, entryContext) => {

    const ctx = entryContext ?? Validation;

    if (entry !== null && entry !== undefined) {
        return ctx.success();
    }
    
    return ctx.failure({
        message: "", // TODO: default message
        attempted: entry,
        code: REQUIRED_VALIDATION_ERROR_CODE,
    });
};

function validation_select<T, V>(
    accessor: (entry: T) => V, 
    validator: Validation<V>,
    /** Optional pathing as the 'property' identifier */
    pathName?: string
): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const selectedValue = accessor(entry);
        const result = validator(selectedValue, ctx);

        if (result.isValid) {
            return result;
        }

        // Map errors using the provided pathName
        const errors = result.errors.map(err => ({
            ...err,
            property: pathName ? err.property ? `${pathName}.${err.property}` : pathName : undefined,
            attempted: err.attempted !== undefined ? err.attempted : selectedValue,
        }));

        return ctx.failure(errors);
    };
}

export namespace Stb {

    /**
     * Public metadata node for a registered runtime {@link Type} token in the type hierarchy DAG.
     */
    export type TypeMetadata<T = unknown> = {
        /** The runtime {@link Type} token represented by this node. */
        readonly type: Type<T>;
        /** Simple human-readable name supplied at registration. */
        readonly name: string;
        /** Arbitrary consumer-defined metadata attached to this type. */
        readonly tag: unknown;
        /** Direct supertypes (parents) of this type. */
        readonly supertypes: ReadonlySet<TypeMetadata<any>>;
        /** Direct subtypes (children) of this type. */
        readonly subtypes: ReadonlySet<TypeMetadata<any>>;
    };

    /**
     * Registration options when adding a {@link Type} token into {@link TypeMetadata}.
     */
    export type TypeMetadataRegistrationOptions<TBase = any> = {
        /** Simple human-readable name for the type. */
        readonly name?: string;
        /** Arbitrary consumer-defined metadata attached to the type. */
        readonly tag?: unknown;
        /** Explicit direct supertypes for this type. */
        readonly extends?: readonly Type<TBase>[];
        /**
         * Implicit root supertype linked when `extends` is omitted or empty.
         * Automatically pruned if a more specific supertype that reaches it is later added via {@link TypeMetadata.extend}.
         */
        readonly defaultSupertype?: Type<any>;
    };

    type TypeMetadataMutable<T = unknown> = {
        readonly type: Type<T>;
        readonly name: string;
        tag: unknown;
        readonly supertypes: Set<TypeMetadata<any>>;
        readonly subtypes: Set<TypeMetadata<any>>;
    };

    const TypeMetadata_nodes = new Map<Type<any>, TypeMetadataMutable<any>>();
    const TypeMetadata_implicitSupertype = new WeakMap<TypeMetadata<any>, TypeMetadataMutable<any>>();

    function TypeMetadata_getOrAdd<T = unknown>(type: Type<T>, name?: string): TypeMetadataMutable<T>
    {
        let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
        if (node === undefined)
        {
            node = {
                type,
                name: name ?? type.description ?? "[no-name]",
                tag: undefined,
                supertypes: new Set<TypeMetadata<any>>(),
                subtypes: new Set<TypeMetadata<any>>(),
            };
            TypeMetadata_nodes.set(type, node);
        }
        return node;
    }

    function TypeMetadata_isAssignableTo(sub: Type<any>, target: Type<any>): boolean
    {
        if (sub === target)
        {
            return true;
        }

        const start = TypeMetadata_nodes.get(sub);
        if (start === undefined)
        {
            return false;
        }

        const visited = new Set<Type<any>>([sub]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const parent of current.supertypes)
            {
                if (parent.type === target)
                {
                    return true;
                }
                if (!visited.has(parent.type))
                {
                    visited.add(parent.type);
                    queue.push(parent);
                }
            }
        }

        return false;
    }

    function TypeMetadata_isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean
    {
        return TypeMetadata_isAssignableTo(candidate, base);
    }

    function TypeMetadata_extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void
    {
        if (supertypes.length === 0)
        {
            return;
        }

        const subNode = TypeMetadata_getOrAdd(sub);

        for (let i = 0; i < supertypes.length; i++)
        {
            const parent = supertypes[i]!;
            if (parent === sub || TypeMetadata_isAssignableTo(parent, sub))
            {
                const parentName = TypeMetadata_nodes.get(parent)?.name ?? String(parent);
                throw new Error(`Circular type hierarchy detected: cannot extend '${subNode.name}' with '${parentName}'.`);
            }

            const parentNode = TypeMetadata_getOrAdd(parent);
            const implicit = TypeMetadata_implicitSupertype.get(subNode);
            if (implicit !== undefined && parentNode !== implicit && TypeMetadata_isAssignableTo(parent, implicit.type))
            {
                subNode.supertypes.delete(implicit);
                implicit.subtypes.delete(subNode);
                TypeMetadata_implicitSupertype.delete(subNode);
            }

            subNode.supertypes.add(parentNode);
            parentNode.subtypes.add(subNode);
        }
    }

    function TypeMetadata_register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>
    {
        let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
        if (node === undefined)
        {
            node = {
                type,
                name: options?.name ?? "[no-name]",
                tag: options?.tag,
                supertypes: new Set<TypeMetadata<any>>(),
                subtypes: new Set<TypeMetadata<any>>(),
            };
            TypeMetadata_nodes.set(type, node);
        }
        else if (options !== undefined && "tag" in options)
        {
            node.tag = options.tag;
        }

        if (options?.extends !== undefined && options.extends.length > 0)
        {
            TypeMetadata_extend(type, ...options.extends);
        }
        else if (
            options?.defaultSupertype !== undefined &&
            options.defaultSupertype !== type &&
            node.supertypes.size === 0
        )
        {
            const defaultParent = TypeMetadata_getOrAdd(options.defaultSupertype);
            node.supertypes.add(defaultParent);
            defaultParent.subtypes.add(node);
            TypeMetadata_implicitSupertype.set(node, defaultParent);
        }

        return node;
    }

    function TypeMetadata_get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined
    {
        return TypeMetadata_nodes.get(type) as TypeMetadata<T> | undefined;
    }

    function TypeMetadata_all(): readonly TypeMetadata<any>[]
    {
        return Array.from(TypeMetadata_nodes.values());
    }

    function TypeMetadata_setTag(type: Type<any>, tag: unknown): void
    {
        const node = TypeMetadata_getOrAdd(type);
        node.tag = tag;
    }

    function TypeMetadata_supertypes(type: Type<any>): readonly Type<any>[]
    {
        const node = TypeMetadata_nodes.get(type);
        if (node === undefined)
        {
            return [];
        }
        const result: Type<any>[] = [];
        for (const parent of node.supertypes)
        {
            result.push(parent.type);
        }
        return result;
    }

    function TypeMetadata_subtypes(type: Type<any>): readonly Type<any>[]
    {
        const node = TypeMetadata_nodes.get(type);
        if (node === undefined)
        {
            return [];
        }
        const result: Type<any>[] = [];
        for (const child of node.subtypes)
        {
            result.push(child.type);
        }
        return result;
    }

    function TypeMetadata_ancestors(type: Type<any>): readonly Type<any>[]
    {
        const start = TypeMetadata_nodes.get(type);
        if (start === undefined)
        {
            return [type];
        }

        const result: Type<any>[] = [type];
        const visited = new Set<Type<any>>([type]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const parent of current.supertypes)
            {
                if (!visited.has(parent.type))
                {
                    visited.add(parent.type);
                    result.push(parent.type);
                    queue.push(parent);
                }
            }
        }

        return result;
    }

    function TypeMetadata_descendants(type: Type<any>): readonly Type<any>[]
    {
        const start = TypeMetadata_nodes.get(type);
        if (start === undefined)
        {
            return [type];
        }

        const result: Type<any>[] = [type];
        const visited = new Set<Type<any>>([type]);
        const queue: TypeMetadata<any>[] = [start];
        for (let i = 0; i < queue.length; i++)
        {
            const current = queue[i]!;
            for (const child of current.subtypes)
            {
                if (!visited.has(child.type))
                {
                    visited.add(child.type);
                    result.push(child.type);
                    queue.push(child);
                }
            }
        }

        return result;
    }

    type TypeMetadataNamespace = {
        /** Registers a {@link Type} token in the global type hierarchy DAG and returns its {@link TypeMetadata}. */
        register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>;

        /** Retrieves the {@link TypeMetadata} node registered for `type`, or `undefined`. */
        get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined;

        /** Returns a snapshot array of all registered {@link TypeMetadata} nodes. */
        all(): readonly TypeMetadata<any>[];

        /**
         * Extends `sub` with one or more supertypes in the append-only hierarchy DAG.
         * Throws an `Error` if adding any edge would create a cycle.
         */
        extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void;

        /** Sets or replaces the consumer-defined `tag` on `type`'s metadata. */
        setTag(type: Type<any>, tag: unknown): void;

        /** Returns the direct supertypes of `type`. */
        supertypes(type: Type<any>): readonly Type<any>[];

        /** Returns the direct subtypes of `type`. */
        subtypes(type: Type<any>): readonly Type<any>[];

        /** Returns `type` followed by all transitive supertypes in breadth-first specificity order. */
        ancestors(type: Type<any>): readonly Type<any>[];

        /** Returns `type` followed by all transitive subtypes in breadth-first order. */
        descendants(type: Type<any>): readonly Type<any>[];

        /** Returns `true` if `sub` equals `target` or transitively extends `target`. */
        isAssignableTo(sub: Type<any>, target: Type<any>): boolean;

        /** Returns `true` if `candidate` equals `base` or transitively extends `base`. */
        isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean;
    };

    /**
     * Append-only runtime type hierarchy DAG and metadata registry.
     */
    export const TypeMetadata: TypeMetadataNamespace = {
        register: TypeMetadata_register,
        get: TypeMetadata_get,
        all: TypeMetadata_all,
        extend: TypeMetadata_extend,
        setTag: TypeMetadata_setTag,
        supertypes: TypeMetadata_supertypes,
        subtypes: TypeMetadata_subtypes,
        ancestors: TypeMetadata_ancestors,
        descendants: TypeMetadata_descendants,
        isAssignableTo: TypeMetadata_isAssignableTo,
        isAssignableFrom: TypeMetadata_isAssignableFrom,
    };

    /**
     * Invariant runtime type token branded with its associated TypeScript type `T`.
     *
     * Invariance prevents `Type<Sub>` from silently aliasing `Type<Base>` in registries
     * or assignment calls. Use `Type<any>` when accepting or returning an arbitrary token.
     */
    export type Type<T = unknown> = symbol & {
        readonly __type: (value: T) => T;
    };

    /**
     * Union of all JavaScript primitive value types.
     */
    export type TypePrimitive =
        | number
        | string
        | boolean
        | bigint
        | symbol
        | undefined
        | null;

    /**
     * A constructor or object exposing a runtime `.prototype` object.
     */
    export type PrototypeSource<T = any> =
        | (abstract new (...args: any[]) => T)
        | { readonly prototype: T; };

    /**
     * An object or function carrying a runtime `[Type.get]()` protocol method.
     */
    export type Typed<T = unknown> = T & {
        readonly [Type.get]: () => Type<T>;
    };

    /**
     * Optional configuration when creating a new runtime {@link Type} token.
     */
    export type TypeOptions<TBase = any> = {
        /** Simple human-readable name for the type. */
        readonly name?: string;
        /** Explicit nominal supertypes for this token in {@link TypeMetadata}. */
        readonly extends?: readonly Type<TBase>[];
        /** Arbitrary consumer-defined metadata attached to this type's {@link TypeMetadata}. */
        readonly tag?: unknown;
    };

    const Type_get = Symbol.for("stb.Type.get");
    const Type_prototypes = new WeakMap<object, Type<any>>();

    function Type_constructor<T = unknown>(options?: TypeOptions<any>): Type<T>
    {
        const token = Symbol(`Type.${options?.name ?? "[no-name]"}`) as Type<T>;
        TypeMetadata.register(token, {
            name: options?.name,
            tag: options?.tag,
            extends: options?.extends,
            defaultSupertype: Type_unknown,
        });
        return token;
    }

    function Type_isPrimitive(value: unknown): value is TypePrimitive
    {
        switch (typeof value)
        {
            case "number":
            case "bigint":
            case "string":
            case "boolean":
            case "symbol":
            case "undefined":
                return true;
        }
        return value === null;
    }

    function Type_getPrimitive(value: number): Type<number>;
    function Type_getPrimitive(value: bigint): Type<bigint>;
    function Type_getPrimitive(value: string): Type<string>;
    function Type_getPrimitive(value: boolean): Type<boolean>;
    function Type_getPrimitive(value: symbol): Type<symbol>;
    function Type_getPrimitive(value: undefined): Type<undefined>;
    function Type_getPrimitive(value: null): Type<null>;
    function Type_getPrimitive(value: TypePrimitive): Type<any>;
    function Type_getPrimitive(value: TypePrimitive): Type<any>
    {
        switch (typeof value)
        {
            case "number": return Type_number;
            case "bigint": return Type_bigint;
            case "string": return Type_string;
            case "boolean": return Type_boolean;
            case "symbol": return Type_symbol;
            case "undefined": return Type_undefined;
        }
        if (value === null)
        {
            return Type_null;
        }
        throw new TypeError("Value is not a primitive.");
    }

    function Type_isTyped<T = unknown>(value: T): value is Typed<T>
    {
        if (value === null || (typeof value !== "object" && typeof value !== "function"))
        {
            return false;
        }
        return typeof (value as Record<symbol, unknown>)[Type_get] === "function";
    }

    function Type_hasPrototype(value: unknown): value is PrototypeSource
    {
        if (value === null || (typeof value !== "object" && typeof value !== "function"))
        {
            return false;
        }
        const prototype = (value as { readonly prototype?: unknown; }).prototype;
        return prototype !== null && (typeof prototype === "object" || typeof prototype === "function");
    }

    function Type_getType(target: object): Type<any> | undefined
    {
        if (Object.hasOwn(target, Type_get))
        {
            const getter = (target as Record<symbol, unknown>)[Type_get];
            if (typeof getter === "function")
            {
                return (getter as () => Type<any>)();
            }
        }
        return undefined;
    }

    function Type_of(value: unknown): Type<any>
    {
        if (Type_isPrimitive(value))
        {
            return Type_getPrimitive(value);
        }

        if (typeof value === "function")
        {
            const ownTag = Type_getType(value);
            return ownTag !== undefined ? ownTag : Type_function;
        }

        if (typeof value === "object" && value !== null)
        {
            const ownTag = Type_getType(value);
            if (ownTag !== undefined)
            {
                return ownTag;
            }

            let proto: object | null = Object.getPrototypeOf(value);
            while (proto !== null && proto !== Object.prototype)
            {
                const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
                if (protoType !== undefined)
                {
                    return protoType;
                }
                proto = Object.getPrototypeOf(proto);
            }

            return Type_object;
        }

        return Type_unknown;
    }

    function Type_ofPrototype(target: PrototypeSource): Type<any> | undefined
    {
        if (!Type_hasPrototype(target))
        {
            return undefined;
        }

        const startProto = target.prototype as object;
        if (startProto === Object.prototype)
        {
            return Type_object;
        }
        if (startProto === Function.prototype)
        {
            return Type_function;
        }

        let proto: object | null = startProto;
        while (proto !== null && proto !== Object.prototype)
        {
            const protoType = Type_getType(proto) ?? Type_prototypes.get(proto);
            if (protoType !== undefined)
            {
                return protoType;
            }
            proto = Object.getPrototypeOf(proto);
        }

        return undefined;
    }

    function Type_assign<T extends object>(value: T, type: Type<T> | (() => Type<T>)): Typed<T>
    {
        if (Type_isPrimitive(value))
        {
            throw new TypeError("Cannot assign a type to a primitive value.");
        }
        const target: unknown = value;
        if (target === Object.prototype || target === Function.prototype)
        {
            throw new TypeError("Cannot assign a type directly to Object.prototype or Function.prototype.");
        }
        const result = Object.defineProperty(value, Type_get, {
            configurable: true,
            enumerable: false,
            writable: false,
            value: typeof type === "function" ? type : () => type,
        });
        return result as Typed<T>;
    }

    function Type_bindPrototype<T extends object>(target: PrototypeSource<T>, type: Type<T>): void
    {
        if (!Type_hasPrototype(target))
        {
            throw new TypeError("Target must be a constructor or object with a prototype.");
        }
        const proto = target.prototype as object;
        if (proto === Object.prototype || proto === Function.prototype)
        {
            throw new TypeError("Cannot bind a type directly to Object.prototype or Function.prototype.");
        }
        Type_prototypes.set(proto, type);
    }

    type TypeNamespace = {
        /** Cross-bundle protocol symbol (`Symbol.for("stb.Type.get")`) used by {@link Typed} values. */
        readonly get: typeof Type_get;

        /** Reference to the global {@link TypeMetadata} hierarchy and metadata registry. */
        readonly Metadata: typeof TypeMetadata;

        // Root runtime type tokens (Type.any -> Type.unknown -> other types)
        readonly any: Type<any>;
        readonly unknown: Type<unknown>;

        // Primitive runtime type tokens (direct subtypes of Type.unknown)
        readonly number: Type<number>;
        readonly bigint: Type<bigint>;
        readonly symbol: Type<symbol>;
        readonly boolean: Type<boolean>;
        readonly string: Type<string>;
        readonly undefined: Type<undefined>;
        readonly null: Type<null>;

        // Object & Function runtime type tokens (Type.function extends Type.object -> Type.unknown)
        readonly object: Type<object>;
        readonly function: Type<Function>;

        // Pre-bound standard JS built-in object type tokens (direct subtypes of Type.object)
        readonly array: Type<Array<unknown>>;
        readonly date: Type<Date>;
        readonly regExp: Type<RegExp>;
        readonly map: Type<Map<unknown, unknown>>;
        readonly set: Type<Set<unknown>>;
        readonly weakMap: Type<WeakMap<object, unknown>>;
        readonly weakSet: Type<WeakSet<object>>;
        readonly error: Type<Error>;
        readonly promise: Type<Promise<unknown>>;
        readonly arrayBuffer: Type<ArrayBuffer>;
        readonly uint8Array: Type<Uint8Array>;

        /** Creates a unique runtime {@link Type} token and registers its metadata in {@link TypeMetadata}. */
        <T = unknown>(options?: TypeOptions<any>): Type<T>;

        /** Returns `true` if `value` is a JavaScript primitive (`number`, `bigint`, `string`, `boolean`, `symbol`, `undefined`, or `null`). */
        isPrimitive(value: unknown): value is TypePrimitive;

        /** Returns the built-in {@link Type} token for a JavaScript primitive value, throwing `TypeError` for non-primitives. */
        getPrimitive(value: number): Type<number>;
        getPrimitive(value: bigint): Type<bigint>;
        getPrimitive(value: string): Type<string>;
        getPrimitive(value: boolean): Type<boolean>;
        getPrimitive(value: symbol): Type<symbol>;
        getPrimitive(value: undefined): Type<undefined>;
        getPrimitive(value: null): Type<null>;
        getPrimitive(value: TypePrimitive): Type<any>;

        /** Returns `true` if `value` is a non-null object or function implementing the `[Type.get]()` protocol. */
        isTyped<T = unknown>(value: T): value is Typed<T>;

        /** Resolves the most specific runtime {@link Type} token for any value. */
        of(value: unknown): Type<any>;

        /** Returns `true` if `value` exposes a non-null object or function `.prototype`. */
        hasPrototype(value: unknown): value is PrototypeSource;

        /** Resolves the runtime {@link Type} token associated with a constructor or prototype source, if any. */
        ofPrototype(target: PrototypeSource): Type<any> | undefined;

        /** Attaches a non-enumerable `[Type.get]()` tag directly onto `value`. */
        assign<T extends object>(value: T, type: Type<T>): Typed<T>;
        assign<T extends object>(value: T, typeProvider: () => Type<T>): Typed<T>;
        assign<T extends object>(value: T, type: Type<T> | (() => Type<T>)): Typed<T>;

        /** Non-invasively registers `target.prototype` → `type` in the internal `WeakMap` prototype registry. */
        bindPrototype<T extends object>(target: PrototypeSource<T>, type: Type<T>): void;

        /** Extends `sub` with one or more supertypes in {@link TypeMetadata}. */
        extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void;

        /** Returns `true` if `sub` equals `target` or transitively extends `target` in {@link TypeMetadata}. */
        isAssignableTo(sub: Type<any>, target: Type<any>): boolean;

        /** Returns `true` if `candidate` equals `base` or transitively extends `base` in {@link TypeMetadata}. */
        isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean;
    };

    function Type_defineBuiltIn<T>(name: string, supertypes: readonly Type<any>[]): Type<T>
    {
        const token = Symbol(`Type.${name}`) as Type<T>;
        TypeMetadata.register(token, { name, extends: supertypes });
        return token;
    }

    // Bootstrap built-in hierarchy: Type.any <- Type.unknown <- { primitives, Type.object <- { Type.function, built-ins } }
    const Type_any = Type_defineBuiltIn<any>("any", []);
    const Type_unknown = Type_defineBuiltIn<unknown>("unknown", [Type_any]);

    const Type_number = Type_defineBuiltIn<number>("number", [Type_unknown]);
    const Type_bigint = Type_defineBuiltIn<bigint>("bigint", [Type_unknown]);
    const Type_symbol = Type_defineBuiltIn<symbol>("symbol", [Type_unknown]);
    const Type_boolean = Type_defineBuiltIn<boolean>("boolean", [Type_unknown]);
    const Type_string = Type_defineBuiltIn<string>("string", [Type_unknown]);
    const Type_undefined = Type_defineBuiltIn<undefined>("undefined", [Type_unknown]);
    const Type_null = Type_defineBuiltIn<null>("null", [Type_unknown]);

    const Type_object = Type_defineBuiltIn<object>("object", [Type_unknown]);
    const Type_function = Type_defineBuiltIn<Function>("Function", [Type_object]);

    const Type_array = Type_defineBuiltIn<Array<unknown>>("Array", [Type_object]);
    const Type_date = Type_defineBuiltIn<Date>("Date", [Type_object]);
    const Type_regExp = Type_defineBuiltIn<RegExp>("RegExp", [Type_object]);
    const Type_map = Type_defineBuiltIn<Map<unknown, unknown>>("Map", [Type_object]);
    const Type_set = Type_defineBuiltIn<Set<unknown>>("Set", [Type_object]);
    const Type_weakMap = Type_defineBuiltIn<WeakMap<object, unknown>>("WeakMap", [Type_object]);
    const Type_weakSet = Type_defineBuiltIn<WeakSet<object>>("WeakSet", [Type_object]);
    const Type_error = Type_defineBuiltIn<Error>("Error", [Type_object]);
    const Type_promise = Type_defineBuiltIn<Promise<unknown>>("Promise", [Type_object]);
    const Type_arrayBuffer = Type_defineBuiltIn<ArrayBuffer>("ArrayBuffer", [Type_object]);
    const Type_uint8Array = Type_defineBuiltIn<Uint8Array>("Uint8Array", [Type_object]);

    // Pre-bind standard JS built-in prototypes non-invasively (zero prototype mutation)
    Type_prototypes.set(Number.prototype, Type_number);
    Type_prototypes.set(BigInt.prototype, Type_bigint);
    Type_prototypes.set(Symbol.prototype, Type_symbol);
    Type_prototypes.set(Boolean.prototype, Type_boolean);
    Type_prototypes.set(String.prototype, Type_string);
    Type_prototypes.set(Array.prototype, Type_array);
    Type_prototypes.set(Date.prototype, Type_date);
    Type_prototypes.set(RegExp.prototype, Type_regExp);
    Type_prototypes.set(Map.prototype, Type_map);
    Type_prototypes.set(Set.prototype, Type_set);
    Type_prototypes.set(WeakMap.prototype, Type_weakMap);
    Type_prototypes.set(WeakSet.prototype, Type_weakSet);
    Type_prototypes.set(Error.prototype, Type_error);
    Type_prototypes.set(Promise.prototype, Type_promise);
    Type_prototypes.set(ArrayBuffer.prototype, Type_arrayBuffer);
    Type_prototypes.set(Uint8Array.prototype, Type_uint8Array);

    /**
     * Runtime type tokens, non-invasive prototype bindings, and value type inspection.
     */
    export const Type: TypeNamespace = Object.assign(Type_constructor, {
        get: Type_get as typeof Type_get,
        Metadata: TypeMetadata,
        any: Type_any,
        unknown: Type_unknown,
        number: Type_number,
        bigint: Type_bigint,
        symbol: Type_symbol,
        boolean: Type_boolean,
        string: Type_string,
        undefined: Type_undefined,
        null: Type_null,
        object: Type_object,
        function: Type_function,
        array: Type_array,
        date: Type_date,
        regExp: Type_regExp,
        map: Type_map,
        set: Type_set,
        weakMap: Type_weakMap,
        weakSet: Type_weakSet,
        error: Type_error,
        promise: Type_promise,
        arrayBuffer: Type_arrayBuffer,
        uint8Array: Type_uint8Array,
        isPrimitive: Type_isPrimitive,
        getPrimitive: Type_getPrimitive,
        isTyped: Type_isTyped,
        of: Type_of,
        hasPrototype: Type_hasPrototype,
        ofPrototype: Type_ofPrototype,
        assign: Type_assign,
        bindPrototype: Type_bindPrototype,
        extend: TypeMetadata.extend,
        isAssignableTo: TypeMetadata.isAssignableTo,
        isAssignableFrom: TypeMetadata.isAssignableFrom,
    });

    /**
     * Result returned when a {@link TypeRegistry} resolves a runtime value to a registered entry.
     */
    export type TypeRegistryMatch<TValue> = {
        /** The matched {@link Type} token from the value's resolved type or chain. */
        readonly type: Type<any>;
        /** The registered value or handler associated with {@link type}. */
        readonly value: TValue;
    };

    /**
     * Options controlling how {@link TypeRegistry.resolve} matches values.
     */
    export type TypeRegistryResolveOptions = {
        /**
         * When `true`, matches only `Type.of(value)`, skipping supertype traversal
         * in {@link TypeMetadata.ancestors}. Defaults to `false`.
         */
        readonly exact?: boolean;
    };

    /**
     * Scoped, forkable runtime registry mapping {@link Type} tokens to values or extension handlers.
     */
    export type TypeRegistry<TValue = unknown> = {
        /** Registers `value` for `type` in this scope, returning an idempotent disposer. */
        register(type: Type<any>, value: TValue): () => void;

        /**
         * Removes `type` from this scope. On a forked child registry, suppresses any
         * inherited registration from parent scopes without mutating the parent.
         */
        unregister(type: Type<any>): boolean;

        /** Returns `true` if `type` has an active registration in this scope or an ancestor scope. */
        has(type: Type<any>): boolean;

        /** Returns the active registration for `type` in this scope or an ancestor scope, or `undefined`. */
        get(type: Type<any>): TValue | undefined;

        /**
         * Resolves a runtime value against this registry. By default walks {@link TypeMetadata.ancestors}
         * from {@link Type.of} in breadth-first specificity order; pass `{ exact: true }` to match only {@link Type.of}.
         */
        resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined;

        /** Creates an isolated child registry inheriting all entries from this scope. */
        fork(): TypeRegistry<TValue>;
    };

    const TypeRegistry_tombstone = Symbol("TypeRegistry.tombstone");

    type TypeRegistryLookupResult<TValue> =
        | { readonly found: true; readonly value: TValue | typeof TypeRegistry_tombstone; }
        | { readonly found: false; };

    type TypeRegistryLookupFn<TValue> = (type: Type<any>) => TypeRegistryLookupResult<TValue>;

    const TypeRegistry_lookups = new WeakMap<TypeRegistry<any>, TypeRegistryLookupFn<any>>();

    function TypeRegistry_constructor<TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>
    {
        const entries = new Map<Type<any>, TValue | typeof TypeRegistry_tombstone>();
        const parentLookup: TypeRegistryLookupFn<TValue> | undefined = (function ()
        {
            if (parent === undefined) return undefined;
            const fallback = function (): TypeRegistryLookupFn<TValue>
            {
                return (type) => parent.has(type)
                    ? { found: true, value: parent.get(type)! }
                    : { found: false };
            };
            const lookup = TypeRegistry_lookups.get(parent) as TypeRegistryLookupFn<TValue> | undefined;
            return lookup ?? fallback();
        })();

        function lookupExact(type: Type<any>): TypeRegistryLookupResult<TValue>
        {
            if (entries.has(type))
            {
                return { found: true, value: entries.get(type)! };
            }
            return parentLookup !== undefined ? parentLookup(type) : { found: false };
        }

        const registry: TypeRegistry<TValue> = {
            register(type: Type<any>, value: TValue): () => void
            {
                entries.set(type, value);
                return () =>
                {
                    if (entries.has(type) && entries.get(type) === value)
                    {
                        entries.delete(type);
                    }
                };
            },

            unregister(type: Type<any>): boolean
            {
                if (parentLookup === undefined)
                {
                    return entries.delete(type);
                }
                const current = lookupExact(type);
                if (!current.found || current.value === TypeRegistry_tombstone)
                {
                    return false;
                }
                const inherited = parentLookup(type);
                if (inherited.found && inherited.value !== TypeRegistry_tombstone)
                {
                    entries.set(type, TypeRegistry_tombstone);
                }
                else
                {
                    entries.delete(type);
                }
                return true;
            },

            has(type: Type<any>): boolean
            {
                const hit = lookupExact(type);
                return hit.found && hit.value !== TypeRegistry_tombstone;
            },

            get(type: Type<any>): TValue | undefined
            {
                const hit = lookupExact(type);
                if (hit.found && hit.value !== TypeRegistry_tombstone)
                {
                    return hit.value;
                }
                return undefined;
            },

            resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined
            {
                const exactType = Type.of(value);
                if (options?.exact)
                {
                    const hit = lookupExact(exactType);
                    if (hit.found && hit.value !== TypeRegistry_tombstone)
                    {
                        return { type: exactType, value: hit.value };
                    }
                    return undefined;
                }

                const candidates = TypeMetadata.ancestors(exactType);
                for (let i = 0; i < candidates.length; i++)
                {
                    const candidate = candidates[i]!;
                    const hit = lookupExact(candidate);
                    if (hit.found && hit.value !== TypeRegistry_tombstone)
                    {
                        return { type: candidate, value: hit.value };
                    }
                }
                return undefined;
            },

            fork(): TypeRegistry<TValue>
            {
                return TypeRegistry_constructor(registry);
            },
        };

        TypeRegistry_lookups.set(registry, lookupExact);
        return registry;
    }

    type TypeRegistryNamespace = {
        /** Creates a new {@link TypeRegistry}, optionally inheriting entries from `parent`. */
        <TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>;
    };

    /**
     * Factory and namespace for creating scoped, forkable {@link TypeRegistry} instances.
     */
    export const TypeRegistry: TypeRegistryNamespace = TypeRegistry_constructor;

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

    export type NonEmptyArray<T> = [T, ...T[]];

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
     * Contract for objects that release asynchronous resources via `[AsyncDisposable.disposeAsync]()`.
     */
    export interface AsyncDisposable
    {
        [AsyncDisposable.disposeAsync](): Promise<void>;
    }

    export namespace AsyncDisposable
    {
        /** Symbol key for asynchronous resource disposal (`Symbol("AsyncDisposable.disposeAsync")`). */
        export const disposeAsync = Symbol("AsyncDisposable.disposeAsync");

        /**
         * Type guard checking whether `value` implements {@link AsyncDisposable}.
         */
        export function canDispose(value: unknown): value is AsyncDisposable
        {
            return typeof value === "object" &&
                value !== null &&
                typeof (value as Record<symbol, unknown>)[AsyncDisposable.disposeAsync] === "function";
        }

        /**
         * Safely invokes `[AsyncDisposable.disposeAsync]()` if `disposable` implements {@link AsyncDisposable},
         * falling back to {@link Disposable.tryDispose} for synchronous disposables.
         */
        export async function tryDisposeAsync(disposable: unknown): Promise<void>
        {
            if (canDispose(disposable))
            {
                await disposable[AsyncDisposable.disposeAsync]();
            }
            else if (Disposable.canDispose(disposable))
            {
                Disposable.tryDispose(disposable);
            }
        }
    }

    /**
     * A type that cannot have inner fields and are compared by value
     */
    export type PrimitiveType = number | string | undefined | null | bigint | boolean | symbol;

    /**
     * A type that can have inner fields and are compared by reference
     */
    export type NonPrimitiveType = object | { [key: string]: unknown } | unknown[] | Function;

    type EnumComplement<Type extends string, Base = unknown> = {
        __type: Type,
        __name: string,
        __base?: Base;
    }

    type PrimitiveEnum<T extends PrimitiveType, Type extends string> = T & EnumComplement<Type, T>;

    type NonPrimitiveEnum<T extends NonPrimitiveType, Type extends string> = T & EnumComplement<Type, T>;

    function npTransform<
        T extends NonPrimitiveType,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(value: T, name: string, key: Type): E {
        const valor = value as unknown as E;
        valor.__name = name;
        valor.__type = key;
        return valor;
    }

    function npDisplayFactory<
        T extends NonPrimitiveType,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(): (e: E) => string {
        return function (e: E) {
            return e.__name;
        }
    }

    function npParseFactory<
        T extends NonPrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(values: Values, key: Type, comparer: EqualityComparer<T>): (v: T) => E {
        return function (value: T): E {
            const entry = Object.entries(values).find(([k, v]) => comparer(value, v));
            if (!entry) {
                throw new Error("Cannot parse value");
            }
            return npTransform(value, entry[0], key);
        }
    }

    function npSpreadFactory<
        T extends NonPrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(values: Values, key: Type): { [K in keyof Values]: E } {
        const obj: any = {};
        Object.entries(values).forEach(([k, v]) => obj[k] = npTransform(v, k, key));
        return obj;
    }

    function npValuesFactory<
        T extends NonPrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(values: Values, key: Type): E[] {
        return Object.entries(values).map(([k, v]) => npTransform(v, k, key));
    }

    function npDefine<
        T extends NonPrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends NonPrimitiveEnum<T, Type>
    >(values: Values, key: Type, comparer: EqualityComparer<T>, customDisplay?: (e: E) => string) {
        const display = customDisplay ?? npDisplayFactory<T, Type, E>();
        return {
            ...npSpreadFactory<T, Values, Type, E>(values, key),
            values: npValuesFactory<T, Values, Type, E>(values, key),
            parse: npParseFactory<T, Values, Type, E>(values, key, comparer),
            display: display,
        };
    }



    function pCast<T>(value: any): T {
        return value as unknown as T;
    }

    function pDisplayFactory<
        T extends PrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends PrimitiveEnum<T, Type>
    >(values: Values): (e: E) => string {
        return function (e: E) {
            return Object.entries(values).find(([k, v]) => pCast<T>(e) === v)![0];
        }
    }

    function pParseFactory<
        T extends PrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends PrimitiveEnum<T, Type>
    >(values: Values): (v: T) => E {
        return function (value: T): E {
            const entry = Object.entries(values).find(([k, v]) => value === v);
            if (!entry) {
                throw new Error("Cannot parse value");
            }
            return pCast<E>(entry[1]);
        }
    }

    function pSpreadFactory<
        T extends PrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends PrimitiveEnum<T, Type>
    >(values: Values): { [K in keyof Values]: T } {
        const obj: any = {};
        Object.entries(values).forEach(([k, v]) => obj[k] = pCast<E>(v));
        return obj;
    }

    function pValuesFactory<
        T extends PrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends PrimitiveEnum<T, Type>
    >(values: Values): E[] {
        return Object.values(values).map(pCast<E>);
    }

    function pDefine<
        T extends PrimitiveType,
        Values extends Record<string, T>,
        Type extends string,
        E extends PrimitiveEnum<T, Type>
    >(values: Values, customDisplay?: (e: E) => string) {
        const display = customDisplay ?? pDisplayFactory<T, Values, Type, E>(values);
        return {
            ...pSpreadFactory<T, Values, Type, E>(values),
            values: pValuesFactory<T, Values, Type, E>(values),
            parse: pParseFactory<T, Values, Type, E>(values),
            display: display,
        };
    }

    const PrimitiveEnum = { define: pDefine };

    const NonPrimitiveEnum = { define: npDefine };

    export namespace Enum {

        export const Primitive = PrimitiveEnum;

        export type Primitive<
            T extends PrimitiveType,
            Type extends string
        > = PrimitiveEnum<T, Type>;

        export const NonPrimitive = NonPrimitiveEnum;
        
        export type NonPrimitive<
            T extends NonPrimitiveType,
            Type extends string,
        > = NonPrimitiveEnum<T, Type>;

        export type Complement<Type extends string> = EnumComplement<Type>;

        export type Values<TEnum> = TEnum extends EnumComplement<any, infer Base>
            ? Record<string, Base>
            : never;
    }

    const HOURS_TO_MILLIS = 3600000;
    const MINS_TO_MILLIS = 60000;
    const SECS_TO_MILLIS = 1000;

    /**
     * Representa um intervalo de tempo ou duração.
     * 
     * **Observação:** Esta classe foi desenhada para transitar de forma 
     * transparente entre o front (React) e o back (ASP.NET Core), interceptando `JSON.stringify()`
     * com uma implementação que já mapeia para uma string no formato de `TimeSpan`.
     */
    export class Time {
        /** Armazenamento interno e imutável da duração total em milissegundos. */
        private readonly _totalMilliseconds: number;

        private constructor(milliseconds: number) {
            this._totalMilliseconds = milliseconds;
        }

        /** Obtém o componente de horas do intervalo de tempo (excluindo dias, se houvesse). */
        get hours(): number { return Math.floor(this._totalMilliseconds / HOURS_TO_MILLIS); }
        /** Obtém o valor fracionário total de horas que este intervalo representa. */
        get totalHours(): number { return this._totalMilliseconds * HOURS_TO_MILLIS; }
        

        /** Obtém o componente de minutos do intervalo de tempo (entre 0 e 59). */
        get minutes(): number { return Math.floor((this._totalMilliseconds % HOURS_TO_MILLIS) / MINS_TO_MILLIS); }
        /** Obtém o valor fracionário total de minutos que este intervalo representa. */
        get totalMinutes(): number { return this._totalMilliseconds * MINS_TO_MILLIS; }

        /** Obtém o componente de segundos do intervalo de tempo (entre 0 e 59). */
        get seconds(): number { return Math.floor((this._totalMilliseconds % MINS_TO_MILLIS) / SECS_TO_MILLIS); }
        /** Obtém o valor fracionário total de segundos que este intervalo representa. */
        get totalSeconds(): number { return this._totalMilliseconds * SECS_TO_MILLIS; }

        /** Obtém o componente de milissegundos do intervalo de tempo (entre 0 e 999). */
        get milliseconds(): number { return this._totalMilliseconds % SECS_TO_MILLIS; }
        /** Obtém o total absoluto de milissegundos que este intervalo representa. */
        get totalMilliseconds(): number { return this._totalMilliseconds; }

        /**
         * Retorna uma nova instância de `Time` cujo valor é o resultado da adição da instância especificada a esta instância.
         * @param ts O intervalo de tempo a ser adicionado.
         * @returns Uma nova instância de `Time`.
         */
        add(ts: Time): Time {
            return new Time(this._totalMilliseconds + ts.totalMilliseconds);
        }

        /**
         * Retorna uma nova instância de `Time` que adiciona o número especificado de horas a esta instância.
         * @param value O número de horas a ser adicionado (pode ser negativo).
         * @returns Uma nova instância de `Time`.
         */
        addHours(value: number): Time {
            return new Time(this._totalMilliseconds + (value * HOURS_TO_MILLIS));
        }

        /**
         * Retorna uma nova instância de `Time` que adiciona o número especificado de minutos a esta instância.
         * @param value O número de minutos a ser adicionado (pode ser negativo).
         * @returns Uma nova instância de `Time`.
         */
        addMinutes(value: number): Time {
            return new Time(this._totalMilliseconds + (value * MINS_TO_MILLIS));
        }

        /**
         * Retorna uma nova instância de `Time` que adiciona o número especificado de segundos a esta instância.
         * @param value O número de segundos a ser adicionado (pode ser negativo).
         * @returns Uma nova instância de `Time`.
         */
        addSeconds(value: number): Time {
            return new Time(this._totalMilliseconds + (value * SECS_TO_MILLIS));
        }

        /**
         * Retorna uma nova instância de `Time` que adiciona o número especificado de milissegundos a esta instância.
         * @param value O número de milissegundos a ser adicionado (pode ser negativo).
         * @returns Uma nova instância de `Time`.
         */
        addMilliseconds(value: number): Time {
            return new Time(this._totalMilliseconds + value);
        }

        /**
         * Retorna uma nova instância de `Time` cujo valor é a negação (inversão de sinal) desta instância.
         * **Nota:** utilize este método para realizar subtrações. Ex: `tempo1.add(tempo2.negate())`.
         * @returns Uma nova instância de `Time`.
         */
        negate(): Time {
            return new Time(-this._totalMilliseconds);
        }

        /**
         * Compara esta instância com um objeto `Time` especificado e indica se esta instância é mais curta, 
         * igual ou mais longa que o objeto especificado.
         * @param other O intervalo de tempo a ser comparado.
         * @returns Um número que indica a relação entre as instâncias:
         * - `-1`: Esta instância é menor (mais curta) que `other`.
         * - `0`: As instâncias representam o mesmo intervalo de tempo.
         * - `1`: Esta instância é maior (mais longa) que `other`.
         */
        compareTo(other: Time): number {
            if (this._totalMilliseconds < other.totalMilliseconds) return -1;
            if (this._totalMilliseconds > other.totalMilliseconds) return 1;
            return 0;
        }

        /**
         * Retorna um valor que indica se esta instância é igual a um objeto `Time` especificado.
         * @param other O intervalo de tempo a ser comparado.
         * @returns `true` se os intervalos de tempo forem idênticos; caso contrário, `false`.
         */
        equals(other?: Time): boolean {
            return other !== null && other !== undefined && this._totalMilliseconds === other.totalMilliseconds;
        }

        /** Indica se este intervalo de tempo é exatamente zero. */
        get isZero(): boolean {
            return this._totalMilliseconds === 0;
        }

        /** Indica se este intervalo de tempo representa uma duração negativa. */
        get isNegative(): boolean {
            return this._totalMilliseconds < 0;
        }

        /** Indica se este intervalo de tempo representa uma duração positiva (maior que zero). */
        get isPositive(): boolean {
            return this._totalMilliseconds > 0;
        }

        /**
         * Atribui os valores atuais de tempo a uma instância de `Date`.
         * @param date A data original
         * @returns Uma nova instância de `Date`, com os valores de data iguais ao original e os
         * de tempo copiados da instância atual de `Time`
         */
        merge(date: Date): Date {
            return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 
                this.hours, this.minutes, this.seconds, this.milliseconds);
        }

        /**
         * Cria uma nova instância de `Time` a partir dos componentes de tempo especificados.
         * @param hours Quantidade de horas.
         * @param minutes Quantidade de minutos (padrão: 0).
         * @param seconds Quantidade de segundos (padrão: 0).
         * @param milliseconds Quantidade de milissegundos (padrão: 0).
         * @returns Uma nova instância de `Time`.
         */
        static create(hours: number, minutes: number = 0, seconds: number = 0, milliseconds: number = 0): Time {
            const total = (hours * HOURS_TO_MILLIS) +
                (minutes * MINS_TO_MILLIS) +
                (seconds * SECS_TO_MILLIS) +
                milliseconds;
            return new Time(total);
        }

        /**
         * Copia os valores passados como parâmetro para uma nova instância de `Time`.
         * @param original O intervalo de tempo a ser copiado.
         * @returns Uma nova instância de `Time`.
         */
        static clone(original: Time): Time {
            return new Time(original._totalMilliseconds);
        }

        /**
         * Extrai os valores de Date (horas, minutos, segundos e milisegundos) para uma nova instância de `Time`
         * @param date A data de onde será extraída os valores.
         * @returns Uma nova instância de `Time`
         */
        static of(date: Date): Time {
            return Time.create(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
        }

        /**
         * Faz o parse de uma string de tempo no formato padrão do C# `TimeSpan` e retorna uma instância de `Time`.
         * 
         * Suporta os formatos:
         * - `"hh:mm:ss"` (ex: "01:30:00")
         * - `"hh:mm:ss.fff"` para frações de segundo (ex: "01:30:00.500" representa 500ms).
         * @param timeString A string para formatar.
         * @returns Uma instância de `Time`. Retorna um `Time` de valor 0 se a string for vazia ou inválida.
         */
        static parse(timeString: string): Time {
            if (timeString === undefined || timeString === null || timeString.trim() === "") return new Time(0);

            const parts = timeString.split(':');
            const hours = Number(parts[0]) || 0;
            const minutes = Number(parts[1]) || 0;

            // A parte dos segundos pode conter milissegundos separados por um ponto (ex: "15.500")
            const secondsParts = (parts[2] || "0").split('.');
            const seconds = Number(secondsParts[0]) || 0;

            // ASP.NET trata a casa decimal como fração de um segundo.
            // ex: ".5" = 500ms, ".05" = 50ms.
            let milliseconds = 0;
            if (secondsParts[1]) {
                milliseconds = Math.round(parseFloat(`0.${secondsParts[1]}`) * 1000);
            }

            return Time.create(hours, minutes, seconds, milliseconds);
        }

        /**
         * Gera uma lista momentos incrementais a partir de um tempo início e até um tempo final.
         * @param step Intervalo entre cada momento
         * @param min Valor inicial da lista. É 00:00:00 quando vazio.
         * @param max Valor final da lista. É 23:59:59 quando vazio.
         * @returns Lista de instâncias de `Time`
         */
        static sequence(step: Time, min?: Time, max?: Time): Time[] {
            const start = min ?? Time.create(0, 0);
            const end = max ?? Time.create(23, 59, 59);
            const tempValues: Time[] = [];
            let current: Time = Time.clone(start);
            while (current.compareTo(end) !== 1) {
                tempValues.push(current);
                current = current.add(step);
            }
            return tempValues;
        }

        /**
         * Formata o intervalo de tempo para exibição de acordo com um padrão fornecido.
         * Caso o tempo seja negativo, um sinal de menos (`-`) será prefixado automaticamente.
         * 
         * **Formatos suportados:**
         * - `H`: Horas sem zero à esquerda (ex: "5")
         * - `HH`: Horas com zero à esquerda (ex: "05")
         * - `m`: Minutos sem zero à esquerda (ex: "9")
         * - `mm`: Minutos com zero à esquerda (ex: "09")
         * - `s`: Segundos sem zero à esquerda (ex: "2")
         * - `ss`: Segundos com zero à esquerda (ex: "02")
         * - `f`: Milissegundos com 1 dígito (ex: "5")
         * - `ff`: Milissegundos com 2 dígitos (ex: "05")
         * - `fff`: Milissegundos com 3 dígitos (ex: "050")
         * @param pattern O padrão de formatação (padrão: "HH:mm:ss").
         * @returns A string customizada.
         */
        format(pattern: string = "HH:mm:ss"): string {
            const absHours = Math.abs(this.hours);
            const absMinutes = Math.abs(this.minutes);
            const absSeconds = Math.abs(this.seconds);
            const absMilliseconds = Math.abs(this.milliseconds);

            const pad = (n: number, length: number = 2) => n.toString().padStart(length, '0');

            const result = pattern
                .replace(/HH/g, pad(absHours))
                .replace(/H/g, absHours.toString())
                .replace(/mm/g, pad(absMinutes))
                .replace(/m/g, absMinutes.toString())
                .replace(/ss/g, pad(absSeconds))
                .replace(/s/g, absSeconds.toString())
                .replace(/f/g, absMilliseconds.toString())
                .replace(/ff/g, pad(absMilliseconds, 2))
                .replace(/fff/g, pad(absMilliseconds, 3));

            return this.isNegative ? `-${result}` : result;
        }

        /**
         * Converte o intervalo de tempo para o formato de string suportado nativamente pelo C#.
         * Lida automaticamente com durações negativas, prefixando a string com '-'.
         * @returns Uma string no formato `"[C]hh:mm:ss"`. Se houver milissegundos, adiciona o sufixo fracionário: `"hh:mm:ss.fff"`.
         */
        toString(): string {
            const isNegative = this._totalMilliseconds < 0;
            
            // Usamos Math.abs para garantir que os componentes não fiquem com sinais de menos soltos (ex: -1:-30:00)
            const absHours = Math.abs(this.hours);
            const absMinutes = Math.abs(this.minutes);
            const absSeconds = Math.abs(this.seconds);
            const absMilliseconds = Math.abs(this.milliseconds);

            const pad = (n: number) => n.toString().padStart(2, '0');

            let result = `${isNegative ? '-' : ''}${pad(absHours)}:${pad(absMinutes)}:${pad(absSeconds)}`;

            // ASP.NET espera frações de segundo se existirem milissegundos
            if (absMilliseconds > 0) {
                const msPad = (n: number) => n.toString().padStart(3, '0');
                result += `.${msPad(absMilliseconds)}`;
            }

            return result;
        }

        /**
         * Interceptador nativo do JavaScript para serialização JSON.
         * 
         * Quando `JSON.stringify()` é chamado em um objeto que contém esta classe (ex: num payload de requisição HTTP),
         * este método é invocado automaticamente, garantindo que o back-end (ASP.NET) receba o formato de string exato que ele espera
         * para realizar o binding no `TimeSpan`.
         * @returns A string formatada pela função `toString()`.
         */
        toJSON(): string {
            return this.toString();
        }
    }

    // TODO: Add some way of allowing an infinite iteration with a "for (value of toggle)", 
    // that automatically cycles through the next element until the loop is broken

    /**
     * A generic state toggler that cycles through a sequence of values.
    */
    export type Toggle<T> = {
        /** The current value of the toggle. */
        readonly value: T;
        /** Advances to the next value in the sequence and returns it. */
        readonly next: () => T;
        /** Reverts to the previous value in the sequence and returns it. */
        readonly previous: () => T;
    };

    /**
     * A specialized Toggle for boolean states.
    */
    export type Switch = Toggle<boolean> & {
        /** Flips the current boolean state and returns the new value. */
        readonly flip: () => boolean;
    };

    export interface ToggleModule {
        /**
         * Creates a Toggle from a guaranteed non-empty array of options.
         * @param options A tuple ensuring at least one element is provided.
         * @param onChange Optional callback triggered whenever the value changes.
         * @returns A generic Toggle instance.
        */
       list<T>(options: [T, ...T[]], onChange?: (value: T) => void): Toggle<T>;
       
       /**
        * Creates a Toggle from a variadic list of arguments.
        * @param firstOption The initial starting value.
        * @param rest Subsequent values to cycle through.
        * @returns A generic Toggle instance.
       */
      list<T>(firstOption: T, ...rest: T[]): Toggle<T>;
      
      /**
       * Creates a boolean Switch toggle.
       * @param initial The starting boolean value (defaults to false).
       * @param onChange Optional callback triggered whenever the switch flips.
       * @returns A Switch instance.
      */
     switch(initial?: boolean, onChange?: (value: boolean) => void): Switch;
    }

    // TODO: refactor this with a simpler generator function
    function listFactory<T>(first: T | [T, ...T[]], ...rest: any[]): Toggle<T> {

        let _values: T[];
        let _onChange: ((value: T) => void) | undefined;
        let _currentIndex = 0;
        
        // Safely parse arguments based on the invoked signature
        if (Array.isArray(first)) {
            _values = [...first];
            _onChange = typeof rest[0] === 'function' ? rest[0] : undefined;
        } else {
            _values = [first, ...rest as T[]];
        }
        
        if (_values.length === 0) {
            throw new Error("Trying to create an empty Toggle object");
        }
        
        function next(): T {
            _currentIndex = (_currentIndex + 1) % _values.length;
            const val = _values[_currentIndex];
            if (_onChange) _onChange(val);
            return val;
        }

        function previous(): T {
            _currentIndex = (_currentIndex - 1 + _values.length) % _values.length;
            const val = _values[_currentIndex];
            if (_onChange) _onChange(val);
            return val;
        }

        return {
            get value() { return _values[_currentIndex]; },
            next,
            previous,
        };
    }

    function switchFactory(initial: boolean = false, onChange?: (value: boolean) => void): Switch {
        let _current = initial;

        function flip(): boolean {
            _current = !_current;
            if (onChange) onChange(_current);
            return _current;
        }

        return {
            get value() { return _current; },
            flip,
            next: flip,
            previous: flip,
        };
    }

    export const Toggle: ToggleModule = {
        list: listFactory,
        switch: switchFactory,
    };

    /**
     * Asserts that a given condition is true. If the condition is false, throws an error.
     * 
     * @param condition - The boolean value or a function returning a boolean to evaluate.
     * @param message - An optional custom error message or Error object to throw.
     * @throws {Error} If the condition evaluates to false.
     */
    export function assert(condition: boolean, message?: string | Error): asserts condition;
    export function assert(condition: () => boolean, message?: string | Error): void;
    export function assert(condition: boolean | (() => boolean), message?: string | Error): void {
      const result = typeof condition === "function" ? condition() : condition;
      
      if (!result) {
        let error: Error;
        if (message instanceof Error) {
          error = message;
        } else if (typeof message === "string") {
          error = new Error(message);
        } else {
          error = new Error("Assertion failed");
        }
        console.error(error);
        throw error;
      }
    }

    /** 
     * Asserts that a given condition is false. If the condition is true, throws an error.
     * 
     * @param condition - The boolean value or a function returning a boolean to evaluate.
     * @param message - An optional custom error message or Error object to throw.
     * @throws {Error} If the condition evaluates to true.
     */
    export function assertFalse(condition: boolean, message?: string | Error): asserts condition is false;
    export function assertFalse(condition: () => boolean, message?: string | Error): void;
    export function assertFalse(condition: boolean | (() => boolean), message?: string | Error): void {
      const result = typeof condition === "function" ? condition() : condition;
      assert(!result, message ?? "Assertion failed: expected false");
    }

    /**
     * A framework-agnostic namespace containing pure boolean validation functions.
     * Useful for validating conditions without throwing errors.
     */
    export namespace Check {
        /** Checks if the subject is strictly null or undefined. */
        export function isNull(subject: unknown): subject is null | undefined {
            return subject === null || subject === undefined;
        }

        /** Checks if the subject is neither null nor undefined. Acts as a type predicate. */
        export function isNotNull<T>(subject: T | null | undefined): subject is T {
            return subject !== null && subject !== undefined;
        }

        /** Checks if the subject is null, undefined, or empty (length of 0). */
        export function isNullOrEmpty<T extends string | Array<unknown>>(subject: T | null | undefined): boolean {
            return isNull(subject) || subject.length === 0;
        }

        /** Checks if the subject is not null, not undefined, and not empty. Acts as a type predicate. */
        export function isNotNullOrEmpty<T extends string | Array<unknown>>(subject: T | null | undefined): subject is T {
            return !isNullOrEmpty(subject);
        }

        // TODO: Change 'null' theme for a 'exists' theme in the above methods
        // export function exists<T>(value: T | null | undefined): value is T {
        //     return value !== undefined && value !== null;
        // }

        /** Checks if the subject is strictly greater than the given minimum. */
        export function isGreaterThan(subject: number, min: number): boolean {
            return subject > min;
        }

        /** Checks if the subject is strictly smaller than the given maximum. */
        export function isSmallerThan(subject: number, max: number): boolean {
            return subject < max;
        }

        /** Checks if the subject is greater than or equal to the given minimum. */
        export function isGreaterThanOrEquals(subject: number, min: number): boolean {
            return subject >= min;
        }

        /** Checks if the subject is smaller than or equal to the given maximum. */
        export function isSmallerThanOrEquals(subject: number, max: number): boolean {
            return subject <= max;
        }

        /** 
         * Checks if the subject is strictly between two limits (exclusive).
         * Automatically determines which limit is the lower/upper bound.
         */
        export function isBetween(subject: number, limit1: number, limit2: number): boolean {
            const lowerLimit = limit1 <= limit2 ? limit1 : limit2;
            const upperLimit = limit1 >= limit2 ? limit1 : limit2;
            return lowerLimit < subject && subject < upperLimit;
        }

        /** 
         * Checks if the subject is between two limits, inclusive of both.
         * Automatically determines which limit is the lower/upper bound.
         */
        export function isBetweenInclusive(subject: number, limit1: number, limit2: number): boolean {
            const lowerLimit = limit1 <= limit2 ? limit1 : limit2;
            const upperLimit = limit1 >= limit2 ? limit1 : limit2;
            return lowerLimit <= subject && subject <= upperLimit;
        }

        /** 
         * Checks if the subject equals another value. 
         * Defaults to strict equality check (`===`), but allows a custom comparer.
         */
        export function equals<T>(subject: T, other: T, comparer?: EqualityComparer<T>): boolean {
            if (comparer) {
                return comparer(subject, other);
            }
            return subject === other;
        }

        /** 
         * Checks if the subject does not equal another value. 
         * Defaults to strict inequality check (`!==`), but allows a custom comparer.
         */
        export function notEquals<T>(subject: T, other: T, comparer?: EqualityComparer<T>): boolean {
            return !equals(subject, other, comparer);
        }

        /** 
         * Checks if the subject loosely equals another value using the '==' operator. 
         */
        export function looseEquals(subject: unknown, other: unknown): boolean {
            // eslint-disable-next-line eqeqeq
            return subject == other;
        }

        /** 
         * Checks if the subject does not loosely equal another value using the '!=' operator. 
         */
        export function looseNotEquals(subject: unknown, other: unknown): boolean {
            // eslint-disable-next-line eqeqeq
            return subject != other;
        }
    }

    /**
     * A namespace combining boolean checks with assertions.
     * Throws an error on validation failure, or returns the subject on success to enable chaining.
     */
    export namespace Assert {
        /** Asserts that the subject is null or undefined, returning it on success. */
        export function isNull<T>(subject: T, message?: string | Error): null | undefined {
            assert(Check.isNull(subject), message ?? "Expected subject to be null or undefined");
            return subject as null | undefined;
        }

        /** Asserts that the subject is not null or undefined, returning it on success as a narrowed type. */
        export function isNotNull<T>(subject: T | null | undefined, message?: string | Error): T {
            assert(Check.isNotNull(subject), message ?? "Expected subject to not be null or undefined");
            return subject;
        }

        /** Asserts that the subject is null, undefined, or empty, returning it on success. */
        export function isNullOrEmpty<T extends string | Array<unknown>>(subject: T | null | undefined, message?: string | Error): T | null | undefined {
            assert(Check.isNullOrEmpty(subject), message ?? "Expected subject to be null or empty");
            return subject;
        }

        /** Asserts that the subject is not null, undefined, or empty, returning it on success as a narrowed type. */
        export function isNotNullOrEmpty<T extends string | Array<unknown>>(subject: T | null | undefined, message?: string | Error): T {
            assert(Check.isNotNullOrEmpty(subject), message ?? "Expected subject to not be null or empty");
            return subject;
        }

        /** Asserts that the subject is strictly greater than the given minimum. */
        export function isGreaterThan(subject: number, min: number, message?: string | Error): number {
            assert(Check.isGreaterThan(subject, min), message ?? `Expected ${String(subject)} to be greater than ${min}`);
            return subject;
        }

        /** Asserts that the subject is strictly smaller than the given maximum. */
        export function isSmallerThan(subject: number, max: number, message?: string | Error): number {
            assert(Check.isSmallerThan(subject, max), message ?? `Expected ${String(subject)} to be smaller than ${max}`);
            return subject;
        }

        /** Asserts that the subject is greater than or equal to the given minimum. */
        export function isGreaterThanOrEquals(subject: number, min: number, message?: string | Error): number {
            assert(Check.isGreaterThanOrEquals(subject, min), message ?? `Expected ${String(subject)} to be greater than or equal to ${min}`);
            return subject;
        }

        /** Asserts that the subject is smaller than or equal to the given maximum. */
        export function isSmallerThanOrEquals(subject: number, max: number, message?: string | Error): number {
            assert(Check.isSmallerThanOrEquals(subject, max), message ?? `Expected ${String(subject)} to be smaller than or equal to ${max}`);
            return subject;
        }

        /** Asserts that the subject is strictly between two limits (exclusive). */
        export function isBetween(subject: number, limit1: number, limit2: number, message?: string | Error): number {
            assert(Check.isBetween(subject, limit1, limit2), message ?? `Expected ${String(subject)} to be strictly between ${limit1} and ${limit2}`);
            return subject;
        }

        /** Asserts that the subject is between two limits (inclusive). */
        export function isBetweenInclusive(subject: number, limit1: number, limit2: number, message?: string | Error): number {
            assert(Check.isBetweenInclusive(subject, limit1, limit2), message ?? `Expected ${String(subject)} to be between ${limit1} and ${limit2}`);
            return subject;
        }

        /** Asserts that the subject equals another value. */
        export function equals<T>(subject: T, other: T, comparer?: EqualityComparer<T>, message?: string | Error): T {
            assert(Check.equals(subject, other, comparer), message ?? `Expected ${String(subject)} to equal ${String(other)}`);
            return subject;
        }

        /** Asserts that the subject does not equal another value. */
        export function notEquals<T>(subject: T, other: T, comparer?: EqualityComparer<T>, message?: string | Error): T {
            assert(Check.notEquals(subject, other, comparer), message ?? `Expected ${String(subject)} to not equal ${String(other)}`);
            return subject;
        }

        /** Asserts that the subject loosely equals another value using the '==' operator. */
        export function looseEquals<T>(subject: T, other: unknown, message?: string | Error): T {
            assert(Check.looseEquals(subject, other), message ?? `Expected ${String(subject)} to loosely equal ${String(other)}`);
            return subject;
        }

        /** Asserts that the subject does not loosely equal another value using the '!=' operator. */
        export function looseNotEquals<T>(subject: T, other: unknown, message?: string | Error): T {
            assert(Check.looseNotEquals(subject, other), message ?? `Expected ${String(subject)} to not loosely equal ${String(other)}`);
            return subject;
        }
    }

    export type Listener<T> = (data: T) => void;
    export type Unsubscribe = () => void;

    export type ObserverOptions<T> = {
        /** * If true, acts like a BehaviorSubject. New subscribers will immediately 
         * be called with the last notified value upon subscription.
         */
        emitLastValueOnSubscribe?: boolean;
        
        /** The initial value to emit if `emitLastValueOnSubscribe` is true. */
        initialValue?: T;
        
        /** * If true, the observer will ignore `notify` calls where the new value 
         * is equal to the current value. 
         */
        notifyOnlyIfDistinct?: boolean;
        
        /** * Custom function to determine equality. 
         * Ignored if `distinctUntilChanged` is false or undefined.
         * Defaults to `Object.is` for strict reference equality.
         */
        comparer?: EqualityComparer<T>;
    };

    export type Observer<T> = {
        /** 
         * Adds a new listener for this `Observer` instance 
         * @returns An unsubscriber function that removes the same listener the instance.
         */
        subscribe: (listener: Listener<T>) => Unsubscribe;
        /** Publishes some message across all listeners currently subscribed */
        notify: (data: T) => void;
        /** Removes all currently subscribed listeners from this `Observer` instance */
        clear: () => void;
        readonly currentValue: T | undefined;
        readonly subscriberCount: number;
    };

    function createObserver<T>(options?: ObserverOptions<T>): Observer<T> {
        
        const _listeners: Set<Listener<T>> = new Set();
        let _currentValue: T | undefined = options?.initialValue;

        // Default to strict equality if no custom comparer is provided
        const comparer = options?.comparer ?? Object.is;

        const subscribe = (listener: Listener<T>): Unsubscribe => {
            _listeners.add(listener);
            if (options?.emitLastValueOnSubscribe && _currentValue !== undefined) {
                listener(_currentValue);
            }
            return () => _listeners.delete(listener);
        };

        const notify = (data: T): void => {
            // Drops the notification if notifyOnlyIfDistinct is enabled and values are equal
            if (options?.notifyOnlyIfDistinct && comparer(_currentValue as T, data)) {
                return;
            }
            _currentValue = data;
            _listeners.forEach((listener) => listener(data));
        };

        const clear = (): void => _listeners.clear();

        return {
            subscribe,
            notify,
            clear,
            get currentValue() {
                return _currentValue;
            },
            get subscriberCount() {
                return _listeners.size;
            }
        };
    }

    export const Observer = {
        create: createObserver,
    }

    /**
     * Tipos básicos aceitos como retorno válido em um processo de serialização JSON.
     */
    export type Serializable = 
      | string 
      | number 
      | boolean 
      | null 
      | { [key: string]: Serializable } 
      | Serializable[];

    export type Serializer<T> = (this: T) => Serializable;

    export namespace Serializer {
        /**
         * Sobrescreve o método padrão de transformação para JSON (`toJSON`), substituindo-o por um `serializer` customizado.
         * @param value A instância do objeto que se deseja modificar (ex: uma instância de `Date`).
         * @param serializer Função que acessa o objeto e retorna uma versão serializável. O acesso deve
         * ser realizado via `this`.
         * @returns A própria instância original do objeto mutada, permitindo o uso imediato da variável.
         */
        export function set<T>(value: T, serializer: Serializer<T>): T {
            // Intercepta a chamada nativa do motor JavaScript (V8) para JSON.stringify
            (value as any).toJSON = serializer;
            return value;
        }
    }

    export namespace Serialize {
        /**
         * Coleção de utilidades de serialização pré-construídas focadas em manipulação de Datas.
         */
        export const Date = {
            /**
             * Implementação de serialização que contorna a conversão automática do JavaScript 
             * de fusos horários (GMT/Local para UTC) disparada nativamente pelo `JSON.stringify()`.
             * 
             * **Comportamento padrão:** Uma data `18:00:00 -03:00` (GMT-3) é convertida via `toISOString()`, resultando na string `"21:00:00.000Z"`.
             * 
             * **Via interceptador:** A mesma data `18:00:00 -03:00` será serializada estritamente como `"18:00:00"`, 
             * preservando o horário local visualizado pelo usuário e ignorando o fuso horário (sem o sufixo `Z`).
             * 
             * @returns Uma string formatada similar ao padrão ISO 8601, mas configurada como um tempo local "Unspecified".
             */
            useTimeAsISO: function (this: Date): Serializable {
                const pad = (n: number, length: number = 2) => n.toString().padStart(length, '0');

                const year = this.getFullYear().toString();
                const month = pad(this.getMonth() + 1);
                const day = pad(this.getDate());
                const hours = pad(this.getHours());
                const minutes = pad(this.getMinutes());
                const seconds = pad(this.getSeconds());

                // Aplica o sufixo de milissegundos apenas se for maior que zero (padrão esperado por parsers C#)
                const milliseconds = this.getMilliseconds() > 0 ? `.${pad(this.getMilliseconds(), 3)}` : "";

                // Nota: O retorno omite propositalmente o 'Z' no final!
                const result = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${milliseconds}`;

                return result;
            },
        }
    }

    /**
     * Extensible protocol for objects that support custom format specifiers
     * via `[Formattable.format](format?)` when interpolated by {@link Format} or {@link Formatter}.
     */
    export interface Formattable
    {
        [Formattable.format](format?: string): string | undefined;
    }

    export namespace Formattable
    {
        /** Symbol key for custom object formatting (`Symbol("Formattable.format")`). */
        export const format = Symbol("Formattable.format");

        /**
         * Type guard checking whether `value` implements {@link Formattable}.
         */
        export function canFormat(value: unknown): value is Formattable
        {
            return value !== null &&
                typeof value === "object" &&
                typeof (value as Record<symbol, unknown>)[Formattable.format] === "function";
        }

        /**
         * Safely invokes `[Formattable.format](formatSpec)` if `formattable` implements {@link Formattable}.
         */
        export function tryFormat(formattable: unknown, formatSpec?: string): string | undefined
        {
            return canFormat(formattable)
                ? formattable[Formattable.format](formatSpec)
                : undefined;
        }
    }

    /**
     * Policy controlling how {@link Formatter} handles missing or out-of-bounds placeholders.
     *
     * - `"preserve"`: Keeps the original placeholder token (e.g., `"{0}"` or `"{UnknownKey}"`).
     * - `"empty"`: Replaces missing placeholders with an empty string `""`.
     * - `"throw"`: Throws a `Error` when a placeholder cannot be resolved.
     */
    export type FormatMissingPolicy = "preserve" | "empty" | "throw";

    /**
     * Formats a resolved placeholder value using a raw `:format` specifier.
     * Return `undefined` to fall back to standard `stringify` serialization.
     */
    export type FormatProvider = (value: unknown, format: string) => string | undefined;

    /**
     * Configuration options for template string formatting.
     */
    export type FormatOptions = {
        /** How to handle missing or out-of-bounds placeholders. Defaults to `"preserve"`. */
        onMissing?: FormatMissingPolicy;
        /** Custom value-to-string serializer. Defaults to structured stringification (`null` -> `"null"`, objects -> `JSON.stringify`). */
        stringify?: (value: unknown) => string;
        /** Whether named object key lookup is case-sensitive. Defaults to `true`. */
        caseSensitive?: boolean;
        /** BCP 47 locale tag used by locale-aware specifiers (`:N`, `:C`, `:P`). Defaults to runtime locale. */
        locale?: string;
        /** ISO 4217 currency code used by `:C` when formatting numbers. Defaults to `"USD"`. */
        currency?: string;
        /** Optional decorator wrapping the built-in {@link FormatProvider} for custom types or specifiers. */
        formatProvider?: (defaultProvider: FormatProvider) => FormatProvider;
    };

    const FORMAT_TOKEN_REGEX = /\{\{|\}\}|\{([^}]+)\}/g;
    const NUMERIC_PLACEHOLDER_REGEX = /^\d+$/;
    const INTEGER_REGEX = /^-?\d+$/;

    type ParsedPlaceholder = {
        name: string;
        alignment?: number;
        format?: string;
    };

    function parsePlaceholder(rawKey: string): ParsedPlaceholder
    {
        const colonIndex = rawKey.indexOf(":");
        const left = colonIndex >= 0 ? rawKey.slice(0, colonIndex) : rawKey;
        const rawFormat = colonIndex >= 0 ? rawKey.slice(colonIndex + 1).trim() : undefined;
        const format = rawFormat && rawFormat.length > 0 ? rawFormat : undefined;

        const commaIndex = left.lastIndexOf(",");
        if (commaIndex >= 0)
        {
            const alignRaw = left.slice(commaIndex + 1).trim();
            if (INTEGER_REGEX.test(alignRaw))
            {
                return {
                    name: left.slice(0, commaIndex).trim(),
                    alignment: Number(alignRaw),
                    format,
                };
            }
        }

        return {
            name: left.trim(),
            format,
        };
    }

    function formatDecimal(value: number, precision?: number): string
    {
        const truncated = Math.trunc(value);
        const sign = truncated < 0 ? "-" : "";
        const digits = String(Math.abs(truncated));
        return sign + (precision !== undefined ? digits.padStart(precision, "0") : digits);
    }

    function formatFixedPoint(value: number, precision: number = 2): string
    {
        return value.toFixed(precision);
    }

    function formatGroupedNumber(value: number, precision: number = 2, locale?: string): string
    {
        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: precision,
            maximumFractionDigits: precision,
        }).format(value);
    }

    function formatPercent(value: number, precision: number = 2, locale?: string): string
    {
        return new Intl.NumberFormat(locale, {
            style: "percent",
            minimumFractionDigits: precision,
            maximumFractionDigits: precision,
        }).format(value);
    }

    function formatHex(value: number, precision?: number, uppercase: boolean = true): string
    {
        const truncated = Math.trunc(value);
        const hex = (truncated < 0 ? (truncated >>> 0) : truncated).toString(16);
        const cased = uppercase ? hex.toUpperCase() : hex.toLowerCase();
        return precision !== undefined ? cased.padStart(precision, "0") : cased;
    }

    function formatCurrency(value: number, precision?: number, locale?: string, currency: string = "USD"): string
    {
        const intlOptions: Intl.NumberFormatOptions = {
            style: "currency",
            currency,
        };
        if (precision !== undefined)
        {
            intlOptions.minimumFractionDigits = precision;
            intlOptions.maximumFractionDigits = precision;
        }
        return new Intl.NumberFormat(locale, intlOptions).format(value);
    }

    function createDefaultFormatProvider(options?: FormatOptions): FormatProvider
    {
        return (value: unknown, format: string): string | undefined =>
        {
            // Delegate to objects implementing the Formattable.format protocol before numeric checks
            if (Formattable.canFormat(value))
            {
                return Formattable.tryFormat(value, format);
            }

            if (typeof value !== "number" || !Number.isFinite(value) || format.length === 0)
            {
                return undefined;
            }

            const specifier = format[0];
            const precisionRaw = format.slice(1);
            let precision: number | undefined;
            if (precisionRaw.length > 0)
            {
                if (!NUMERIC_PLACEHOLDER_REGEX.test(precisionRaw))
                {
                    return undefined;
                }
                precision = Number(precisionRaw);
            }

            switch (specifier)
            {
                case "D":
                case "d":
                    return formatDecimal(value, precision);
                case "F":
                case "f":
                    return formatFixedPoint(value, precision);
                case "N":
                case "n":
                    return formatGroupedNumber(value, precision, options?.locale);
                case "P":
                case "p":
                    return formatPercent(value, precision, options?.locale);
                case "X":
                    return formatHex(value, precision, true);
                case "x":
                    return formatHex(value, precision, false);
                case "C":
                case "c":
                    return formatCurrency(value, precision, options?.locale, options?.currency);
                default:
                    return undefined;
            }
        };
    }

    function applyAlignment(value: string, alignment?: number): string
    {
        if (alignment === undefined || alignment === 0)
        {
            return value;
        }
        return alignment > 0 ? value.padStart(alignment, " ") : value.padEnd(-alignment, " ");
    }

    function defaultStringify(value: unknown): string
    {
        if (value === null)
        {
            return "null";
        }
        if (value === undefined)
        {
            return "";
        }
        const formatted = Formattable.tryFormat(value);
        if (formatted !== undefined)
        {
            return formatted;
        }
        if (typeof value === "object")
        {
            try
            {
                return JSON.stringify(value);
            }
            catch
            {
                return String(value);
            }
        }
        return String(value);
    }

    function resolveMissing(match: string, rawKey: string, onMissing: FormatMissingPolicy): string
    {
        switch (onMissing)
        {
            case "preserve":
                return match;
            case "empty":
                return "";
            case "throw":
                throw new Error(`Missing format argument for placeholder "{${rawKey}}"`);
        }
    }

    function interpolateTemplate(
        template: string,
        resolve: (name: string) => { found: boolean; value: unknown },
        options?: FormatOptions
    ): string
    {
        const onMissing = options?.onMissing ?? "preserve";
        const stringify = options?.stringify ?? defaultStringify;
        const defaultProvider = createDefaultFormatProvider(options);
        const provider = options?.formatProvider ? options.formatProvider(defaultProvider) : defaultProvider;

        return template.replace(FORMAT_TOKEN_REGEX, (match, rawKey: string) =>
        {
            if (match === "{{")
            {
                return "{";
            }
            if (match === "}}")
            {
                return "}";
            }
            const spec = parsePlaceholder(rawKey);
            const resolved = resolve(spec.name);
            if (!resolved.found || resolved.value === undefined)
            {
                return resolveMissing(match, rawKey, onMissing);
            }

            const formatted = spec.format !== undefined
                ? (provider(resolved.value, spec.format) ?? stringify(resolved.value))
                : stringify(resolved.value);

            return applyAlignment(formatted, spec.alignment);
        });
    }

    function hasOnlyNumericPlaceholders(template: string): boolean
    {
        let sawPlaceholder = false;
        let allNumeric = true;

        template.replace(FORMAT_TOKEN_REGEX, (match, rawKey: string) =>
        {
            if (match !== "{{" && match !== "}}")
            {
                sawPlaceholder = true;
                if (!NUMERIC_PLACEHOLDER_REGEX.test(parsePlaceholder(rawKey).name))
                {
                    allNumeric = false;
                }
            }
            return match;
        });

        return sawPlaceholder && allNumeric;
    }

    /**
     * Formats a template using zero-based numeric index placeholders (e.g., `"{0}"`, `"{1:D4}"`).
     * Supports reordering and repeated index references, plus `{{` / `}}` escaping.
     */
    function formatIndexed(template: string, args: readonly unknown[], options?: FormatOptions): string
    {
        return interpolateTemplate(template, (name) =>
        {
            if (!NUMERIC_PLACEHOLDER_REGEX.test(name))
            {
                return { found: false, value: undefined };
            }
            const index = Number(name);
            if (index < 0 || index >= args.length)
            {
                return { found: false, value: undefined };
            }
            return { found: true, value: args[index] };
        }, options);
    }

    /**
     * Formats a template by replacing placeholders sequentially left-to-right from `args`
     * (e.g., `"{User} logged in from {Ip}"` with `["Ada", "127.0.0.1"]`).
     */
    function formatPositional(template: string, args: readonly unknown[], options?: FormatOptions): string
    {
        let arrayIndex = 0;
        return interpolateTemplate(template, () =>
        {
            if (arrayIndex >= args.length)
            {
                return { found: false, value: undefined };
            }
            return { found: true, value: args[arrayIndex++] };
        }, options);
    }

    /**
     * Formats a template by looking up named placeholders in `values`
     * (e.g., `"{Id:D4}, {Total,10:C2}"` with `{ Id: 42, Total: 99.95 }`).
     */
    function formatNamed(template: string, values: Record<string, unknown>, options?: FormatOptions): string
    {
        const caseSensitive = options?.caseSensitive ?? true;
        let lowerCaseMap: Map<string, unknown> | undefined;

        return interpolateTemplate(template, (name) =>
        {
            if (!values || typeof values !== "object")
            {
                return { found: false, value: undefined };
            }
            if (Object.prototype.hasOwnProperty.call(values, name))
            {
                return { found: true, value: values[name] };
            }
            if (caseSensitive)
            {
                return { found: false, value: undefined };
            }
            if (!lowerCaseMap)
            {
                lowerCaseMap = new Map<string, unknown>();
                for (const key of Object.keys(values))
                {
                    const lower = key.toLowerCase();
                    if (!lowerCaseMap.has(lower))
                    {
                        lowerCaseMap.set(lower, values[key]);
                    }
                }
            }
            const lowerName = name.toLowerCase();
            if (!lowerCaseMap.has(lowerName))
            {
                return { found: false, value: undefined };
            }
            return { found: true, value: lowerCaseMap.get(lowerName) };
        }, options);
    }

    function formatWithOptions(template: string, args: readonly unknown[], options?: FormatOptions): string
    {
        const isNamed = args.length === 1 &&
            args[0] !== null &&
            typeof args[0] === "object" &&
            !Array.isArray(args[0]) &&
            !(args[0] instanceof Uint8Array) &&
            !Formattable.canFormat(args[0]) &&
            !hasOnlyNumericPlaceholders(template);

        if (isNamed)
        {
            return formatNamed(template, args[0] as Record<string, unknown>, options);
        }

        if (hasOnlyNumericPlaceholders(template))
        {
            return formatIndexed(template, args, options);
        }

        return formatPositional(template, args, options);
    }

    /**
     * Formats a template string by auto-detecting named object, indexed positional, or named positional mode.
     */
    function format(template: string, ...args: unknown[]): string
    {
        return formatWithOptions(template, args);
    }

    export namespace Format
    {
        export const text = format;
        export const withOptions = formatWithOptions;
        export const indexed = formatIndexed;
        export const positional = formatPositional;
        export const named = formatNamed;
    }

    /**
     * A configured string formatter exposing unified, indexed, positional, and named formatting methods.
     */
    export type Formatter = {
        text(template: string, ...args: unknown[]): string;
        text(template: string, values: Record<string, unknown>): string;
        indexed(template: string, ...args: unknown[]): string;
        positional(template: string, ...args: unknown[]): string;
        named(template: string, values: Record<string, unknown>): string;
    };

    /**
     * Creates a reusable {@link Formatter} bound to the given {@link FormatOptions}.
     */
    export function Formatter(options?: FormatOptions): Formatter
    {
        return {
            text: (template: string, ...args: unknown[]) => Format.withOptions(template, args, options),
            indexed: (template: string, ...args: unknown[]) => Format.indexed(template, args, options),
            positional: (template: string, ...args: unknown[]) => Format.positional(template, args, options),
            named: (template: string, values: Record<string, unknown>) => Format.named(template, values, options),
        };
    }

    export namespace Formatter
    {
        export type Options = FormatOptions;
        export type MissingPolicy = FormatMissingPolicy;
        export type Provider = FormatProvider;
    }

    /**
     * Supported backing storage strategies for {@link StringBuilder}.
     *
     * - `"default"`: Single `string` with `+=` concatenation (fastest for small-to-medium builds via engine ConsStrings/ropes).
     * - `"array"`: `string[]` buffer joined once on `toString()` (ideal for very large builds with many appends).
     * - `"uint8"`: Growable `Uint8Array` storing UTF-8 bytes via `TextEncoder`/`TextDecoder`.
     * - `"uint16"`: Growable `Uint16Array` storing UTF-16 code units with in-place `copyWithin` edits.
     */
    export type StringBuilderBufferType = "default" | "array" | "uint8" | "uint16";

    /**
     * Configuration options for constructing a {@link StringBuilder}.
     */

    export type StringBuilderOptions = {
        /**
         * Initial buffer capacity (in bytes for `"uint8"`, UTF-16 code units for `"uint16"`).
         * Ignored when `implementation` is `"default"` or `"array"`. Defaults to `1024`.
         */
        initialCapacity?: number;
        /** Underlying storage strategy. Defaults to `"default"`. */
        bufferType?: StringBuilderBufferType;
        /** Line terminator appended by `appendLine()`. Defaults to `"\n"`. */
        newLine?: string;
    };

    export type DefaultStringBuffer = StringBuffer;

    export function DefaultStringBuffer(): DefaultStringBuffer
    {
        let _inner: string = "";

        function append(value: string): void
        {
            if (value.length > 0)
            {
                _inner += value;
            }
        }

        function insert(index: number, value: string): void
        {
            _inner = _inner.slice(0, index) + value + _inner.slice(index);
        };

        function remove(startIndex: number, length: number): void
        {
            _inner = _inner.slice(0, startIndex) + _inner.slice(startIndex + length);
        };

        function clear(): void
        {
            _inner = "";
        };

        function charAt(index: number): string
        {
            return _inner.charAt(index);
        }

        function toString(startIndex?: number, length?: number): string
        {
            return StringBuffer.sliceRange(_inner, startIndex, length);
        }

        return {
            get length() { return _inner.length; },
            get capacity() { return _inner.length; },
            append,
            charAt,
            clear,
            toString,
            insert,
            remove
        };
    }

    export type ArrayStringBuffer = StringBuffer;

    export function ArrayStringBuffer(): ArrayStringBuffer
    {
        const _buffer: string[] = [];
        let _length: number = 0;

        function append(value: string): void
        {
            if (value.length > 0)
            {
                _buffer.push(value);
                _length += value.length;
            }
        }

        function clear(): void
        {
            _buffer.length = 0;
            _length = 0;
        }

        function charAt(index: number): string
        {
            if (index < 0 || index >= _length)
            {
                return "";
            }
            let offset = 0;
            for (let i = 0; i < _buffer.length; i++)
            {
                const chunk = _buffer[i];
                if (index < offset + chunk.length)
                {
                    return chunk.charAt(index - offset);
                }
                offset += chunk.length;
            }
            return "";
        }

        function toString(startIndex?: number, length?: number): string
        {
            const joined = _buffer.join("");
            return StringBuffer.sliceRange(joined, startIndex, length);
        }

        return {
            get length() { return _length; },
            get capacity() { return _length; },
            append,
            clear,
            charAt,
            toString,
        };
    }

    const sharedTextEncoder = new TextEncoder();
    const sharedTextDecoder = new TextDecoder();

    export type Uint8StringBuffer = StringBuffer;

    export function Uint8StringBuffer(initialCapacity: number): Uint8StringBuffer
    {
        let _buffer = new Uint8Array(initialCapacity);
        let _bytePosition: number = 0;
        let _length: number = 0;

        function ensureCapacity(requiredBytes: number): void
        {
            if (requiredBytes <= _buffer.length)
            {
                return;
            }
            const nextCapacity = Math.max(_buffer.length * 2, requiredBytes);
            const nextBuffer = new Uint8Array(nextCapacity);
            nextBuffer.set(_buffer.subarray(0, _bytePosition));
            _buffer = nextBuffer;
        }

        function append(value: string): void
        {
            if (value.length === 0)
            {
                return;
            }
            // Any UTF-16 code unit encodes to at most 3 UTF-8 bytes (surrogate pairs: 2 units -> 4 bytes <= 6).
            ensureCapacity(_bytePosition + value.length * 3);
            const { written } = sharedTextEncoder.encodeInto(value, _buffer.subarray(_bytePosition));
            _bytePosition += written;
            _length += value.length;
        }

        function clear(): void
        {
            _bytePosition = 0;
            _length = 0;
        }

        function charAt(index: number): string
        {
            if (index < 0 || index >= _length)
            {
                return "";
            }
            return toString().charAt(index);
        }

        function toString(startIndex?: number, length?: number): string
        {
            if (_bytePosition === 0)
            {
                return "";
            }
            const decoded = sharedTextDecoder.decode(_buffer.subarray(0, _bytePosition));
            return StringBuffer.sliceRange(decoded, startIndex, length);
        }

        return {
            get length() { return _length; },
            get capacity() { return _buffer.length; },
            append,
            clear,
            charAt,
            toString,
        };
    }

    const STRING_BUILDER_CHUNK_SIZE = 16384;

    export type Uint16StringBuffer = StringBuffer;

    export function Uint16StringBuffer(initialCapacity: number): Uint16StringBuffer
    {
        let _buffer = new Uint16Array(initialCapacity);
        let _position: number = 0;

        function ensureCapacity(requiredUnits: number): void
        {
            if (requiredUnits <= _buffer.length)
            {
                return;
            }
            const nextCapacity = Math.max(_buffer.length * 2, requiredUnits);
            const nextBuffer = new Uint16Array(nextCapacity);
            nextBuffer.set(_buffer.subarray(0, _position));
            _buffer = nextBuffer;
        }

        function append(value: string): void
        {
            if (value.length === 0)
            {
                return;
            }
            ensureCapacity(_position + value.length);
            for (let i = 0; i < value.length; i++)
            {
                _buffer[_position++] = value.charCodeAt(i);
            }
        }

        function insert(index: number, value: string): void
        {
            if (value.length === 0)
            {
                return;
            }
            ensureCapacity(_position + value.length);
            _buffer.copyWithin(index + value.length, index, _position);
            for (let i = 0; i < value.length; i++)
            {
                _buffer[index + i] = value.charCodeAt(i);
            }
            _position += value.length;
        }

        function remove(startIndex: number, length: number): void
        {
            if (length === 0)
            {
                return;
            }
            _buffer.copyWithin(startIndex, startIndex + length, _position);
            _position -= length;
        }

        function clear(): void
        {
            _position = 0;
        }

        function charAt(index: number): string
        {
            if (index < 0 || index >= _position)
            {
                return "";
            }
            return String.fromCharCode(_buffer[index]);
        }

        function toString(startIndex: number = 0, length: number = _position - startIndex): string
        {
            if (length === 0)
            {
                return "";
            }
            const end = startIndex + length;
            if (length <= STRING_BUILDER_CHUNK_SIZE)
            {
                return String.fromCharCode(..._buffer.subarray(startIndex, end));
            }
            const parts: string[] = [];
            for (let offset = startIndex; offset < end; offset += STRING_BUILDER_CHUNK_SIZE)
            {
                const chunkEnd = Math.min(offset + STRING_BUILDER_CHUNK_SIZE, end);
                parts.push(String.fromCharCode(..._buffer.subarray(offset, chunkEnd)));
            }
            return parts.join("");
        }

        return {
            get length() { return _position; },
            get capacity() { return _buffer.length; },
            append,
            insert,
            remove,
            clear,
            charAt,
            toString,
        };
    }

    export type StringBuffer = {
        readonly length: number;
        readonly capacity: number;
        append(value: string): void;
        clear(): void;
        charAt(index: number): string;
        toString(startIndex?: number, length?: number): string;
        insert?(index: number, value: string): void;
        remove?(startIndex: number, length: number): void;
    };

    export function StringBuffer(bufferType: StringBuilderBufferType, initialCapacity: number): StringBuffer
    {
        switch (bufferType)
        {
            case "default":
                return DefaultStringBuffer();
            case "array":
                return ArrayStringBuffer();
            case "uint8":
                return Uint8StringBuffer(initialCapacity);
            case "uint16":
                return Uint16StringBuffer(initialCapacity);
            default:
                throw new RangeError(`Unsupported StringBuilder bufferType: "${String(bufferType)}"`);
        }
    }

    export namespace StringBuffer
    {
        export function sliceRange(source: string, startIndex?: number, length?: number): string
        {
            if (startIndex === undefined && length === undefined)
            {
                return source;
            }
            const start = startIndex ?? 0;
            const end = length === undefined ? source.length : start + length;
            return source.slice(start, end);
        }
    }

    const STRING_BUILDER_DEFAULT_CAPACITY = 1024;

    /**
     * A mutable, fluent string builder inspired by .NET's `StringBuilder`, supporting
     * selectable backing storage strategies for different performance profiles.
     */
    export type StringBuilder = {
        /** Current character length (in UTF-16 code units) of the built string. */
        readonly length: number;
        /** Whether the builder currently contains zero characters. */
        readonly isEmpty: boolean;
        /** Current backing buffer capacity (in storage units for typed-array implementations). */
        readonly capacity: number;
        /** Active backing storage strategy used by this builder. */
        readonly bufferType: StringBuilderBufferType;

        /**
         * Appends the string representation of `value` to the builder.
         * `null` and `undefined` are treated as no-ops (no change is applied).
         */
        append(value: unknown): StringBuilder;

        /**
         * Appends `value` (when provided) followed by the configured `newLine` sequence.
         */
        appendLine(value?: unknown): StringBuilder;

        /**
         * Appends all items from `values`, separated by `separator`.
         */
        appendJoin(separator: string, values: Iterable<unknown>): StringBuilder;

        /**
         * Appends `value` repeated `count` times.
         */
        appendRepeat(value: string, count: number): StringBuilder;

        /**
         * Appends a formatted string replacing `{0}`, `{1}`, ... placeholders with `args`.
         * Escaped braces `{{` and `}}` are emitted as literal `{` and `}`.
         */
        appendFormat(template: string, ...args: unknown[]): StringBuilder;

        /**
         * Inserts `value` at the specified character `index`.
         */
        insert(index: number, value: unknown): StringBuilder;

        /**
         * Removes `length` characters starting at `startIndex`.
         */
        remove(startIndex: number, length: number): StringBuilder;

        /**
         * Replaces all occurrences of `searchValue` with `replaceValue`, optionally restricted
         * to the substring starting at `startIndex` of length `count`.
         */
        replace(searchValue: string, replaceValue: string, startIndex?: number, count?: number): StringBuilder;

        /**
         * Clears all characters from the builder without discarding the backing instance.
         */
        clear(): StringBuilder;

        /**
         * Returns the character at `index`, or `""` if out of bounds.
         */
        charAt(index: number): string;

        /**
         * Compares the built string content for exact equality with another {@link StringBuilder} or `string`.
         */
        equals(other: StringBuilder | string): boolean;

        /**
         * Creates an independent copy of this builder with the same content and options.
         */
        clone(): StringBuilder;

        /**
         * Materializes the built string, or a substring when `startIndex` / `length` are provided.
         */
        toString(startIndex?: number, length?: number): string;
    };

    export namespace StringBuilder
    {
        export type BufferType = StringBuilderBufferType;
        export type Options = StringBuilderOptions;
    }

    /**
     * Creates a new {@link StringBuilder}.
     * @param options Optional configuration for backing storage, capacity, and line endings.
     */
    export function StringBuilder(options?: StringBuilderOptions): StringBuilder;
    /**
     * Creates a new {@link StringBuilder} initialized with the given string.
     * @param initialValue Initial text to append to the builder.
     * @param options Optional configuration for backing storage, capacity, and line endings.
     */
    export function StringBuilder(initialValue: string, options?: StringBuilderOptions): StringBuilder;
    export function StringBuilder(valueOrOptions?: string | StringBuilderOptions, options?: StringBuilderOptions): StringBuilder
    {
        const initialValue = typeof valueOrOptions === "string" ? valueOrOptions : undefined;
        const resolvedOptions = typeof valueOrOptions === "string" ? options : valueOrOptions;

        const _initialCapacity = resolvedOptions?.initialCapacity ?? STRING_BUILDER_DEFAULT_CAPACITY;
        if (!Number.isInteger(_initialCapacity) || _initialCapacity < 0)
        {
            throw new RangeError(`initialCapacity must be a non-negative integer, received ${_initialCapacity}`);
        }

        const _bufferType: StringBuilderBufferType = resolvedOptions?.bufferType ?? "default";
        const _newLine = resolvedOptions?.newLine ?? "\n";
        const _buffer = StringBuffer(_bufferType, _initialCapacity);

        function assertRange(startIndex: number, length: number, operation: string): void
        {
            if (!Number.isInteger(startIndex) || startIndex < 0)
            {
                throw new RangeError(`${operation} startIndex ${startIndex} must be a non-negative integer`);
            }
            if (!Number.isInteger(length) || length < 0)
            {
                throw new RangeError(`${operation} length ${length} must be a non-negative integer`);
            }
            if (startIndex + length > _buffer.length)
            {
                throw new RangeError(
                    `${operation} range [${startIndex}, ${startIndex + length}) exceeds builder length ${_buffer.length}`
                );
            }
        }

        function append(value: unknown): StringBuilder
        {
            if (value === null || value === undefined)
            {
                return builder;
            }
            const str = typeof value === "string" ? value : String(value);
            _buffer.append(str);
            return builder;
        }

        function appendLine(value?: unknown): StringBuilder
        {
            if (value !== undefined && value !== null)
            {
                append(value);
            }
            _buffer.append(_newLine);
            return builder;
        }

        function appendJoin(separator: string, values: Iterable<unknown>): StringBuilder
        {
            let first = true;
            for (const value of values)
            {
                if (!first)
                {
                    _buffer.append(separator);
                }
                first = false;
                append(value);
            }
            return builder;
        }

        function appendRepeat(value: string, count: number): StringBuilder
        {
            if (!Number.isInteger(count) || count < 0)
            {
                throw new RangeError(`count must be a non-negative integer, received ${count}`);
            }
            if (count === 0 || value.length === 0)
            {
                return builder;
            }
            _buffer.append(value.repeat(count));
            return builder;
        }

        function appendFormat(template: string, ...args: unknown[]): StringBuilder
        {
            const formatted = Format.indexed(template, args, {
                onMissing: "throw",
                stringify: (value) => (value === null || value === undefined ? "" : String(value)),
            });
            _buffer.append(formatted);
            return builder;
        }

        function insert(index: number, value: unknown): StringBuilder
        {
            if (!Number.isInteger(index) || index < 0 || index > _buffer.length)
            {
                throw new RangeError(`insert index ${index} is out of bounds for length ${_buffer.length}`);
            }
            if (value === null || value === undefined)
            {
                return builder;
            }
            const str = typeof value === "string" ? value : String(value);
            if (str.length === 0)
            {
                return builder;
            }
            if (index === _buffer.length)
            {
                _buffer.append(str);
                return builder;
            }
            if (_buffer.insert)
            {
                _buffer.insert(index, str);
            }
            else
            {
                const current = _buffer.toString();
                _buffer.clear();
                _buffer.append(current.slice(0, index) + str + current.slice(index));
            }
            return builder;
        }

        function remove(startIndex: number, length: number): StringBuilder
        {
            assertRange(startIndex, length, "remove");
            if (length === 0)
            {
                return builder;
            }
            if (_buffer.remove)
            {
                _buffer.remove(startIndex, length);
            }
            else
            {
                const current = _buffer.toString();
                _buffer.clear();
                _buffer.append(current.slice(0, startIndex) + current.slice(startIndex + length));
            }
            return builder;
        }

        function replace(searchValue: string, replaceValue: string, startIndex: number = 0, count?: number): StringBuilder
        {
            if (searchValue.length === 0)
            {
                throw new RangeError("searchValue cannot be empty");
            }
            const rangeLength = count ?? (_buffer.length - startIndex);
            assertRange(startIndex, rangeLength, "replace");
            if (rangeLength === 0)
            {
                return builder;
            }

            const current = _buffer.toString();
            const end = startIndex + rangeLength;
            const replaced =
                current.slice(0, startIndex) +
                current.slice(startIndex, end).replaceAll(searchValue, replaceValue) +
                current.slice(end);

            _buffer.clear();
            _buffer.append(replaced);
            return builder;
        }

        function clear(): StringBuilder
        {
            _buffer.clear();
            return builder;
        }

        function charAt(index: number): string
        {
            return _buffer.charAt(index);
        }

        function equals(other: StringBuilder | string): boolean
        {
            const otherStr = typeof other === "string" ? other : other.toString();
            if (_buffer.length !== otherStr.length)
            {
                return false;
            }
            return _buffer.toString() === otherStr;
        }

        function clone(): StringBuilder
        {
            return StringBuilder(_buffer.toString(), {
                bufferType: _bufferType,
                initialCapacity: _initialCapacity,
                newLine: _newLine,
            });
        }

        function toString(startIndex?: number, length?: number): string
        {
            if (startIndex === undefined && length === undefined)
            {
                return _buffer.toString();
            }
            const start = startIndex ?? 0;
            const len = length ?? (_buffer.length - start);
            assertRange(start, len, "toString");
            return _buffer.toString(start, len);
        }

        const builder: StringBuilder = {
            get length() { return _buffer.length; },
            get isEmpty() { return _buffer.length === 0; },
            get capacity() { return _buffer.capacity; },
            get bufferType() { return _bufferType; },
            append,
            appendLine,
            appendJoin,
            appendRepeat,
            appendFormat,
            insert,
            remove,
            replace,
            clear,
            charAt,
            equals,
            clone,
            toString,
        };

        if (initialValue !== undefined)
        {
            append(initialValue);
        }

        return builder;
    }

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

    export type Brand<TOriginal, TGeneric = unknown> = TOriginal &
    {
        readonly __brand: unique symbol;
        readonly __generic: TGeneric;
    };

    /**
     * Flattens any record type into its corresponding fields/values recursively.
     */
    export type Plain<T> = T extends Record<string, unknown> ? {
        [K in keyof T]: Plain<T[K]>;
    } : T;

    /**
     * Flattens any record type into its corresponding fields/values.
     */
    export type Flat<T> = T extends Record<string, unknown> ? {
        [K in keyof T]: T[K];
    } : T;

    export type Ref<T> = { value: T; };

    export type NestedKeyOf<TObject extends object> = {
      [Key in keyof TObject & (string | number)]: TObject[Key] extends object
        ? `${Key}` | `${Key}.${NestedKeyOf<TObject[Key]>}`
        : `${Key}`;
    }[keyof TObject & (string | number)];

    // Infers the exact type at the end of the dot-notation path
    export type NestedValueOf<TObject, TPath extends string> = 
      // Base case: If the path is a direct key (e.g., 'id' or 'profile')
      TPath extends keyof TObject 
        ? TObject[TPath] 
        // Recursive case: If the path has a dot (e.g., 'profile.name')
        : TPath extends `${infer Key}.${infer Rest}`
          ? Key extends keyof TObject
            ? NestedValueOf<TObject[Key], Rest>
            : never
          : never;

    export type Nest<TObject extends object> = TObject & {
      [Path in NestedKeyOf<TObject>]: NestedValueOf<TObject, Path>;
    };

    const RAW_TARGET = Symbol('RAW_TARGET');

    function traverse(prop: string, target: any) {
      const parts = prop.split('.');
      let current = target;
      const traversed: string[] = [];

      for (let i = 0; i < parts.length; i++) {

        if (current == null || current == undefined) {
          const failedPath = traversed.join('.');
          throw new TypeError(
            `Nested-Proxy Error: Failed to resolve path '${prop}'. The property '${failedPath}' evaluated to ${String(current)}.`
          );
        }

        traversed.push(parts[i]);
        current = current[parts[i]];
      }

      return current;
    }

    export namespace Nest {
      export function of<TObject extends object>(obj: TObject): Nest<TObject> {
        return new Proxy(obj as any, {
          get(target, prop) {
            if (prop === RAW_TARGET) {
              return target;
            }
            if (typeof prop === 'string' && prop.includes('.')) {
              return traverse(prop, target);
            }
            return Reflect.get(target, prop);
          }
        });
      }
      export function unwrap<TObject extends object>(nestObj: Nest<TObject>): TObject {
        return (nestObj as any)[RAW_TARGET];
      }
    };

    export type Schema<T = any> = {
      isValid: (value: unknown) => boolean;
      validate: Schema.Validator<T>;
    }

    export namespace Schema {

      export type Validator<T> = (value: unknown, path?: string) => Attempt<T, NonEmptyArray<Error>>;

      export type Infer<S> = S extends Schema<infer T> ? T : never;

      function toSchema<T>(validator: Validator<T>): Schema<T> {
        return {
          validate: validator,
          isValid: (val) => validator(val).isSuccess,
        }
      }

      export const string = () => toSchema(stringValidator);
      const stringValidator: Validator<string> = (val, path = "") => typeof val === "string"
        ? Results.success(val)
        : Results.failure([new Error(`Expected string at '${path || "root"}', received ${typeof val}`)]);

      export const number = () => toSchema(numberValidator);
      const numberValidator: Validator<number> = (val, path = "") => typeof val === "number" && !Number.isNaN(val)
        ? Results.success(val)
        : Results.failure([new Error(`Expected valid number at '${path || "root"}', received ${typeof val}`)]);

      export const boolean = () => toSchema(booleanValidator);
      const booleanValidator: Validator<boolean> = (val, path = "") => typeof val === "boolean"
        ? Results.success(val)
        : Results.failure([new Error(`Expected boolean at '${path || "root"}', received ${typeof val}`)]);

      export const unknown = () => toSchema(unknownValidator);
      const unknownValidator: Validator<unknown> = (val) => Results.success(val);

      export const literal = <T extends string | number | boolean>(expected: T) => toSchema(literalValidator(expected));
      const literalValidator = <T extends string | number | boolean>(expected: T): Validator<T> => (val, path = "") => val === expected
        ? Results.success(val as T)
        : Results.failure([new Error(`Expected literal '${String(expected)}' at '${path || "root"}', received '${String(val)}'`)]);

      export const optional = <T>(inner: Schema<T>) => toSchema(optionalValidator(inner));
      const optionalValidator = <T>(inner: Schema<T>): Validator<T | undefined> => (val, path = "") => {
        if (val === undefined) return Results.success(undefined);
        return inner.validate(val, path);
      };

      export const nullable = <T>(inner: Schema<T>) => toSchema(nullableValidator(inner));
      const nullableValidator = <T>(inner: Schema<T>): Validator<T | null> => (val, path = "") => {
        if (val === null) return Results.success(null);
        return inner.validate(val, path);
      }

      export const object = <T extends Record<string, Schema<unknown>>>(shape: T) => toSchema(objectValidator(shape));
      const objectValidator = <T extends Record<string, Schema<unknown>>>(shape: T): Validator<{ [K in keyof T]: Infer<T[K]>; }> => (val, path = "") => {
        if (typeof val !== "object" || val === null || Array.isArray(val)) {
          return Results.failure([new Error(`Expected object at '${path || "root"}', received ${typeof val}`)]);
        }
        const record = val as Record<string, unknown>;
        const result: Record<string, unknown> = {};

        const failures: NonEmptyArray<Error> = [] as any;
        for (const [key, propSchema] of Object.entries(shape)) {
          const propPath = path ? `${path}.${key}` : key;
          const check = propSchema.validate(record[key], propPath);
          if (check.isFailure) {
            failures.push(...check.value);
          }
          else {
            result[key] = check.value;
          }
        }
        if (failures.length > 0) {
          return Results.failure(failures);
        }
        return Results.success(result as {
          [K in keyof T]: Infer<T[K]>;
        });
      };

      export const array = <T>(itemSchema: Schema<T>) => toSchema(arrayValidator(itemSchema));
      const arrayValidator = <T>(itemSchema: Schema<T>): Validator<T[]> => (val, path = "") => {
        if (!Array.isArray(val)) {
          return Results.failure([new Error(`Expected array at '${path || "root"}', received ${typeof val}`)]);
        }
        const items: T[] = [];
        const failures: NonEmptyArray<Error> = [] as any;
        for (let i = 0; i < val.length; i++) {
          const check = itemSchema.validate(val[i], `${path}[${i}]`);
          if (check.isFailure) {
            failures.push(...check.value);
          }
          else {
            items.push(check.value);
          }
        }
        if (failures.length > 0) {
          return Results.failure(failures);
        }
        return Results.success(items);
      };

      export const either = <T extends readonly [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]]>(...schemas: T) => toSchema(eitherValidator(...schemas))
      const eitherValidator = <T extends readonly [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]]>(
        ...schemas: T
      ): Validator<{ [K in keyof T]: Infer<T[K]> }[number]> => (val, path = "") => {
        const errors: Error[] = [];
        for (let i = 0; i < schemas.length; i++) {
          const check = schemas[i].validate(val, path);
          if (check.isSuccess) {
            return check as any;
          }
          errors.push(...check.value);
        }
        const generalError = new Error(`Expected value at '${path || "root"}' to match one of the candidate schemas. Failures: [${errors.map((e) => e.message).join("; ")}]`);
        return Results.failure([generalError, ...errors]);
      };
    }

    export type Template = Template.Node;

    export namespace Template
    {
      export type Primitive =
        | "string"
        | "number"
        | "boolean"
        | "null"
        | "unknown";

      export type LiteralValue = string | number | boolean;

      export type Literal<T extends LiteralValue = LiteralValue> = {
        readonly literal: T;
      };

      export type Optional<T extends Node = Node> = {
        readonly optional: T;
      };

      export type Nullable<T extends Node = Node> = {
        readonly nullable: T;
      };

      export type Either<T extends readonly [Node, Node, ...Node[]] = readonly [Node, Node, ...Node[]]> = {
        readonly either: T;
      };

      export type Array<T extends Node = Node> = readonly [T];

      export type Node =
        | Primitive
        | Literal<LiteralValue>
        | Optional<any>
        | Nullable<any>
        | Either<any>
        | Array<any>
        | { readonly [key: string]: any; };

      type InferOptional<T> = ({
        [K in keyof T as T[K] extends Optional<any> ? never : K]: Infer<T[K]>;
      } & {
        [K in keyof T as T[K] extends Optional<any> ? K : never]?: Infer<T[K]>;
      });

      /**
       * Infers the TypeScript static type from a Template AST.
       * Object properties wrapped in OptionalTemplate automatically become optional keys (?:).
       */
      export type Infer<T> =
        0 extends (1 & T) ? any :
        T extends "string" ? string :
        T extends "number" ? number :
        T extends "boolean" ? boolean :
        T extends "null" ? null :
        T extends "unknown" ? unknown :
        T extends Literal<infer L> ? L :
        T extends Optional<infer Inner> ? Infer<Inner> | undefined :
        T extends Nullable<infer Inner> ? Infer<Inner> | null :
        T extends Either<infer Members> ? (Members extends readonly (infer M)[] ? Infer<M> : never) :
        T extends readonly [infer Item extends Node] ? globalThis.Array<Infer<Item>> :
        T extends Record<string, any> ? Plain<InferOptional<T>> : never;

      export const string = (): "string" => "string";
      export const number = (): "number" => "number";
      export const boolean = (): "boolean" => "boolean";
      export const nullLiteral = (): "null" => "null";
      export const unknown = (): "unknown" => "unknown";

      export const literal = <T extends LiteralValue>(val: T): Literal<T> => ({ literal: val });
      export const optional = <T extends Node>(inner: T): Optional<T> => ({ optional: inner });
      export const nullable = <T extends Node>(inner: T): Nullable<T> => ({ nullable: inner });
      export const either = <T extends readonly [Node, Node, ...Node[]]>(...members: T): Either<T> => ({ either: members });
      export const array = <T extends Node>(item: T): Array<T> => [item];
      export const object = <T extends Record<string, Node>>(shape: T): T => shape;

      export function serialize(template: Node): string
      {
        return JSON.stringify(template);
      }

      export function parse(raw: string): Attempt<Node>
      {
        try
        {
          const parsed = JSON.parse(raw);
          const validation = validateNode(parsed);
          return validation.isSuccess ? Results.success(parsed as Node) : Results.failure(validation.value);
        } 
        catch (err)
        {
          return Results.failure(err instanceof Error ? err : new Error(String(err)));
        }
      }

      function validateNode(node: unknown, path = "root"): Attempt<void>
      {
        if (typeof node === "string")
        {
          const primitives = ["string", "number", "boolean", "null", "unknown"];
          if (primitives.includes(node)) return Results.success(undefined);
          return Results.failure(new Error(`Invalid template primitive '${node}' at '${path}'`));
        }

        if (Array.isArray(node))
        {
          if (node.length !== 1)
          {
            return Results.failure(new Error(`Array template at '${path}' must contain exactly one element`));
          }
          return validateNode(node[0], `${path}[0]`);
        }

        if (typeof node === "object" && node !== null)
        {
          if ("optional" in node)
          {
            return validateNode((node as Optional).optional, `${path}.optional`);
          }
          if ("nullable" in node)
          {
            return validateNode((node as Nullable).nullable, `${path}.nullable`);
          }
          if ("either" in node)
          {
            const members = (node as Either).either;
            if (!Array.isArray(members) || members.length < 2)
            {
              return Results.failure(new Error(`Either template at '${path}.either' must contain an array of at least 2 templates`));
            }
            for (let i = 0; i < members.length; i++)
            {
              const check = validateNode(members[i], `${path}.either[${i}]`);
              if (check.isFailure) return check;
            }
            return Results.success(undefined);
          }
          if ("literal" in node)
          {
            const val = (node as Literal).literal;
            if (typeof val === "string" || typeof val === "number" || typeof val === "boolean")
            {
              return Results.success(undefined);
            }
            return Results.failure(new Error(`Literal value at '${path}.literal' must be primitive`));
          }

          for (const [key, val] of Object.entries(node))
          {
            const check = validateNode(val, `${path}.${key}`);
            if (check.isFailure) return check;
          }
          return Results.success(undefined);
        }

        return Results.failure(new Error(`Invalid template node at '${path}'`));
      }

      export function compile<T extends Node>(template: T): Schema<Infer<T>>
      {
        if (typeof template === "string")
        {
          switch (template)
          {
            case "string": return Schema.string() as any;
            case "number": return Schema.number() as any;
            case "boolean": return Schema.boolean() as any;
            case "null": return Schema.literal(null as any) as any;
            case "unknown": return Schema.unknown() as any;
          }
        }

        if (Array.isArray(template))
        {
          const itemSchema = compile(template[0] as Node);
          return Schema.array(itemSchema) as any;
        }

        if (typeof template === "object" && template !== null)
        {
          if ("optional" in template)
          {
            return Schema.optional(compile((template as Optional).optional)) as any;
          }
          if ("nullable" in template)
          {
            return Schema.nullable(compile((template as Nullable).nullable)) as any;
          }
          if ("either" in template)
          {
            const memberSchemas = (template as Either).either.map((m) => compile(m as Node));
            return Schema.either(...(memberSchemas as [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]])) as any;
          }
          if ("literal" in template)
          {
            return Schema.literal((template as Literal).literal) as any;
          }

          const shapeSchemas: Record<string, Schema<unknown>> = {};
          for (const [key, val] of Object.entries(template))
          {
            shapeSchemas[key] = compile(val as Node) as Schema<unknown>;
          }
          return Schema.object(shapeSchemas) as any;
        }

        throw new Error(`Unsupported template structure: ${JSON.stringify(template)}`);
      }
    }

    /**
     * Standard .NET-inspired GUID format specifiers (`"N"`, `"D"`, `"B"`, `"P"`, `"X"`, case-insensitive).
     *
     * - `"D"`: 32 digits separated by hyphens (`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).
     * - `"N"`: 32 digits (`xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`).
     * - `"B"`: 32 digits separated by hyphens, enclosed in braces (`{...}`).
     * - `"P"`: 32 digits separated by hyphens, enclosed in parentheses (`(...)`).
     * - `"X"`: Four hexadecimal values enclosed in braces (`{0x...,0x...,0x...,{0x.., ...}}`).
     */
    export type GuidFormat = "N" | "D" | "B" | "P" | "X" | "n" | "d" | "b" | "p" | "x";

    /**
     * Branded 16-byte `Uint8Array` representing a universally unique identifier (RFC 4122 UUID).
     */
    export type Guid = Brand<Uint8Array> & Formattable & Equatable & Comparable & Hashable;

    export namespace Guid
    {
        export type Format = GuidFormat;

        const GUID_MARKER = Symbol("Guid.marker");

        const FORMAT_N = /^([0-9a-f]{32})$/i;
        const FORMAT_D = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/i;
        const FORMAT_B = /^\{([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\}$/i;
        const FORMAT_P = /^\(([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\)$/i;
        const FORMAT_X = /^\{0x([0-9a-f]{8}),0x([0-9a-f]{4}),0x([0-9a-f]{4}),\{((?:0x[0-9a-f]{2},){7}0x[0-9a-f]{2})\}\}$/i;

        /**
         * When `true` (default), {@link Guid.generate} throws if `crypto.getRandomValues` is unavailable.
         * Set to `false` to allow falling back to {@link Guid.byteGeneratorFallback}.
         */
        export let requireCrypto: boolean = true;

        /**
         * Fallback byte generator used by {@link Guid.generate} when `crypto.getRandomValues` is
         * unavailable and {@link Guid.requireCrypto} is `false`. Defaults to `Math.random()`.
         */
        export let byteGeneratorFallback: (length: number) => Uint8Array = (length: number): Uint8Array =>
        {
            const bytes = new Uint8Array(length);
            for (let i = 0; i < length; i++)
            {
                bytes[i] = Math.floor(Math.random() * 256);
            }
            return bytes;
        };

        function isNormalizedFormat(upper: string): upper is "N" | "D" | "B" | "P" | "X"
        {
            return upper === "N" || upper === "D" || upper === "B" || upper === "P" || upper === "X";
        }

        function bytesToHex(bytes: Uint8Array): string
        {
            let hex = "";
            for (let i = 0; i < 16; i++)
            {
                hex += bytes[i].toString(16).padStart(2, "0");
            }
            return hex;
        }

        function hexToBytes(hex: string): Uint8Array
        {
            const bytes = new Uint8Array(16);
            for (let i = 0; i < 16; i++)
            {
                bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
            }
            return bytes;
        }

        function isGuid(value: unknown): value is Guid
        {
            return value instanceof Uint8Array &&
                value.length === 16 &&
                (value as unknown as Record<symbol, unknown>)[GUID_MARKER] === true;
        }

        function brandBytes(bytes: Uint8Array): Guid
        {
            Object.defineProperties(bytes, {
                [GUID_MARKER]: {
                    value: true,
                    writable: false,
                    enumerable: false,
                    configurable: false,
                },
                [Formattable.format]: {
                    value(this: Guid, format?: string): string | undefined
                    {
                        if (format === undefined)
                        {
                            return Guid.toString(this, "D");
                        }
                        const upper = format.toUpperCase();
                        if (!isNormalizedFormat(upper))
                        {
                            return undefined;
                        }
                        return Guid.toString(this, upper);
                    },
                    writable: false,
                    enumerable: false,
                    configurable: false,
                },
                [Equatable.equals]: {
                    value(this: Guid, other: unknown): boolean
                    {
                        return isGuid(other) && Guid.equals(this, other);
                    },
                    writable: false,
                    enumerable: false,
                    configurable: false,
                },
                [Comparable.compare]: {
                    value(this: Guid, other: unknown): number
                    {
                        if (!isGuid(other))
                        {
                            throw new TypeError("Cannot compare Guid with a non-Guid value.");
                        }
                        return Guid.compare(this, other);
                    },
                    writable: false,
                    enumerable: false,
                    configurable: false,
                },
                [Hashable.hash]: {
                    value(this: Guid): number
                    {
                        return Guid.hash(this);
                    },
                    writable: false,
                    enumerable: false,
                    configurable: false,
                },
            });

            return bytes as Guid;
        }

        function extractHexForFormat(value: string, format: "N" | "D" | "B" | "P" | "X"): string | null
        {
            switch (format)
            {
                case "N":
                {
                    const match = FORMAT_N.exec(value);
                    return match ? match[1] : null;
                }
                case "D":
                {
                    const match = FORMAT_D.exec(value);
                    return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
                }
                case "B":
                {
                    const match = FORMAT_B.exec(value);
                    return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
                }
                case "P":
                {
                    const match = FORMAT_P.exec(value);
                    return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
                }
                case "X":
                {
                    const match = FORMAT_X.exec(value);
                    if (!match)
                    {
                        return null;
                    }
                    const tail = match[4].split(",").map((part) => part.slice(2)).join("");
                    return `${match[1]}${match[2]}${match[3]}${tail}`;
                }
            }
        }

        /** The canonical 16-byte all-zero empty GUID. */
        export const Empty: Guid = brandBytes(new Uint8Array(16));

        /**
         * Generates a new random RFC 4122 v4 {@link Guid}.
         */
        export function generate(): Guid
        {
            let bytes: Uint8Array;

            if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function")
            {
                const randomBytes = new Uint8Array(16);
                crypto.getRandomValues(randomBytes);
                bytes = randomBytes;
            }
            else if (requireCrypto)
            {
                throw new Error("Cryptographically secure random generation (crypto.getRandomValues) is unavailable.");
            }
            else
            {
                const fallbackBytes = byteGeneratorFallback(16);
                if (!(fallbackBytes instanceof Uint8Array) || fallbackBytes.length !== 16)
                {
                    throw new Error(`Invalid Guid byteGeneratorFallback output: expected 16-byte Uint8Array, got length ${fallbackBytes?.length}.`);
                }
                bytes = new Uint8Array(fallbackBytes);
            }

            bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
            bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10xx

            return brandBytes(bytes);
        }

        /**
         * Validates and clones a 16-byte `Uint8Array` into a branded {@link Guid}.
         */
        export function fromBytes(bytes: Uint8Array): Attempt<Guid>
        {
            if (bytes.length !== 16)
            {
                return Results.failure(new Error(`Invalid Guid byte length: ${bytes.length}. Expected 16 bytes.`));
            }
            return Results.success(brandBytes(new Uint8Array(bytes)));
        }

        /**
         * Returns a defensive 16-byte `Uint8Array` copy of the {@link Guid}.
         */
        export function toBytes(guid: Guid): Uint8Array
        {
            return new Uint8Array(guid);
        }

        /**
         * Checks whether a candidate string is a valid GUID in any standard .NET format (`N`, `D`, `B`, `P`, or `X`).
         */
        export function isValid(value: string): boolean
        {
            return FORMAT_D.test(value) ||
                FORMAT_N.test(value) ||
                FORMAT_B.test(value) ||
                FORMAT_P.test(value) ||
                FORMAT_X.test(value);
        }

        /**
         * Parses a string in any standard .NET GUID format (`N`, `D`, `B`, `P`, or `X`) into a {@link Guid}.
         */
        export function parse(value: string): Attempt<Guid>
        {
            const formats: readonly ("D" | "N" | "B" | "P" | "X")[] = ["D", "N", "B", "P", "X"];
            for (const format of formats)
            {
                const hex = extractHexForFormat(value, format);
                if (hex !== null)
                {
                    return Results.success(brandBytes(hexToBytes(hex)));
                }
            }
            return Results.failure(new Error(`Invalid Guid format: "${value}"`));
        }

        /**
         * Parses a string strictly according to the specified .NET {@link GuidFormat} (`"N"`, `"D"`, `"B"`, `"P"`, or `"X"`).
         */
        export function parseExact(value: string, format: GuidFormat): Attempt<Guid>
        {
            const upper = format.toUpperCase();
            if (!isNormalizedFormat(upper))
            {
                return Results.failure(new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`));
            }

            const hex = extractHexForFormat(value, upper);
            if (hex === null)
            {
                return Results.failure(new Error(`Input "${value}" does not match exact Guid format "${upper}".`));
            }

            return Results.success(brandBytes(hexToBytes(hex)));
        }

        /**
         * Checks byte-for-byte equality between two {@link Guid} values.
         */
        export function equals(left: Guid, right: Guid): boolean
        {
            return BytesComparer.default.equals(left, right);
        }

        /**
         * Compares two {@link Guid} values lexicographically byte-by-byte (`-1`, `0`, or `1`).
         */
        export function compare(left: Guid, right: Guid): -1 | 0 | 1
        {
            return BytesComparer.default.compare(left, right) as -1 | 0 | 1;
        }

        /**
         * Computes a deterministic unsigned 32-bit hash code for a {@link Guid}.
         */
        export function hash(guid: Guid): number
        {
            return BytesComparer.default.hash(guid);
        }

        /**
         * Formats a {@link Guid} into its string representation using a standard .NET format specifier
         * (`"N"`, `"D"`, `"B"`, `"P"`, or `"X"`, defaulting to `"D"`).
         *
         * Note: `"X"` uses big-endian RFC 4122 byte layout (`bytes[0..3]`, `bytes[4..5]`, `bytes[6..7]`, `bytes[8..15]`).
         */
        export function toString(guid: Guid, format: GuidFormat = "D"): string
        {
            const upper = format.toUpperCase();
            if (!isNormalizedFormat(upper))
            {
                throw new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`);
            }

            const hex = bytesToHex(guid);

            if (upper === "N")
            {
                return hex;
            }

            const hyphenated = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
            switch (upper)
            {
                case "D":
                    return hyphenated;
                case "B":
                    return `{${hyphenated}}`;
                case "P":
                    return `(${hyphenated})`;
                case "X":
                {
                    const tail: string[] = [];
                    for (let i = 8; i < 16; i++)
                    {
                        tail.push(`0x${guid[i].toString(16).padStart(2, "0")}`);
                    }
                    return `{0x${hex.slice(0, 8)},0x${hex.slice(8, 12)},0x${hex.slice(12, 16)},{${tail.join(",")}}}`;
                }
            }
        }
    }

    /**
     * Branded number representing a UTC epoch timestamp in milliseconds.
     */
    export type Timestamp = number & { readonly __brand: unique symbol; };

    export namespace Timestamp
    {
      /** The Unix epoch (`0` ms). */
      export const Epoch: Timestamp = 0 as Timestamp;

      /**
       * Returns the current UTC timestamp in milliseconds.
       */
      export function now(): Timestamp
      {
        return Date.now() as Timestamp;
      }

      /**
       * Validates and brands a raw millisecond number as a {@link Timestamp}.
       */
      export function fromMilliseconds(ms: number): Attempt<Timestamp>
      {
        if (!Number.isFinite(ms) || !Number.isInteger(ms) || ms < 0)
        {
          return Results.failure(new Error(`Invalid Timestamp milliseconds: ${ms}. Expected a non-negative integer.`));
        }
        return Results.success(ms as Timestamp);
      }

      /**
       * Creates a {@link Timestamp} from a JavaScript `Date` instance.
       */
      export function fromDate(date: Date): Attempt<Timestamp>
      {
        return fromMilliseconds(date.getTime());
      }

      /**
       * Converts a {@link Timestamp} into a JavaScript `Date` instance.
       */
      export function toDate(timestamp: Timestamp): Date
      {
        return new Date(timestamp);
      }

      /**
       * Compares two timestamps (`-1` if `left < right`, `0` if equal, `1` if `left > right`).
       */
      export function compare(left: Timestamp, right: Timestamp): -1 | 0 | 1
      {
        if (left < right) return -1;
        if (left > right) return 1;
        return 0;
      }
    }

    // Base type to keep configurations DRY across all 3 levels

    /**
     * Base configuration options shared across all three configuration levels
     * (Application, Context, and Request).
     * Options defined at lower (more specific) levels override those defined at higher levels.
     */
    export type HttpOptions = {
        /** Hook to intercept and modify the request before it is sent.
         * Useful for injecting dynamic headers like Authentication tokens.
         */
        requestInterceptor?: (url: string, options: RequestInit) => Promise<RequestInit> | RequestInit;
        /** Hook to intercept and modify the raw fetch Response before it is handled.
         * Useful for global error logging or refreshing expired tokens.
         */
        responseInterceptor?: (response: Response) => Promise<Response> | Response;
        /** Custom handler to parse the final response. 
         * Defaults to throwing on non-ok statuses and parsing JSON.
         */
        responseHandler?: (response: Response) => Promise<any>;
        /** Standard fetch RequestInit options (e.g., headers, mode, credentials). */
        init?: RequestInit;
    };

    /** Options applied at the root Application level. */
    export type HttpClientConfigurationOptions = HttpOptions & {
        /** The base URL prepended to all relative endpoint paths. */
        baseUrl: string;
    };
    /** Options applied at the specific Context level (e.g., a specific domain service). */
    export type HttpClientOptions = HttpOptions & {
        /** The URL suffix to be used on top of `baseUrl`. Normally attributed to a Controller */
        urlSuffix?: string;
    };
    /** Options applied to a single, specific HTTP request. */
    export type RequestOptions = HttpOptions;

    /**
     * The core HTTP Client interface exposing standard REST methods.
     */
    export type HttpClient = {
        /** Sends a GET request to the specified endpoint. */
        get: <TResult = void>(endpoint?: string, options?: RequestOptions) => Promise<TResult>;
        /** Sends a POST request with an optional body. */
        post: <TResult = void>(endpoint?: string, body?: any, options?: RequestOptions) => Promise<TResult>;
        /** Sends a PUT request with an optional body. */
        put: <TResult = void>(endpoint?: string, body?: any, options?: RequestOptions) => Promise<TResult>;
        /** Sends a DELETE request with an optional body. */
        delete: <TResult = void>(endpoint?: string, body?: any, options?: RequestOptions) => Promise<TResult>;
        /** Sends a PATCH request with an optional body. */
        patch: <TResult = void>(endpoint?: string, body?: any, options?: RequestOptions) => Promise<TResult>;
    }

    /**
     * Level 1: Application (Definition)
     * 
     * **PURPOSE:**
     * This is the highest level of the configuration cascade. It establishes global HTTP 
     * behaviors that should apply uniformly across your entire application. By defining 
     * settings here (such as injecting global Authorization tokens, setting up global 
     * error logging, or defining a primary API base URL), you keep your codebase DRY 
     * and prevent repetitive configuration.
     * 
     * **HOW THE CASCADE WORKS:**
     * Settings provided at this Level 1 act as the ultimate fallback. They are inherited 
     * by every client created through the returned factory. However, any setting defined 
     * here can be cleanly overridden by providing a more specific configuration at Level 2 
     * (Context) or Level 3 (Request).
     * @param configurationOptions - Global fallback configurations (e.g., universal headers, root base URL).
     * @returns A factory function (Level 2) tailored to create context-specific clients.
     */
    function configureHttpClient(configurationOptions: HttpClientConfigurationOptions): (contextOptions?: HttpClientOptions) => HttpClient {

        if (configurationOptions.baseUrl || configurationOptions.baseUrl.trim() === "") {
            throw new Error("A baseUrl is required to send requests.");
        }

        async function defaultResponseHandler(response: Response): Promise<any> {
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
            }
            // Handle 204 No Content or empty bodies safely
            const text = await response.text();
            return text ? JSON.parse(text) : null;
        }

        // Merge App Level and Context Level (Context wins)
        const mergeOptions = (appConfig: HttpClientConfigurationOptions) => (ctxConfig?: HttpClientOptions) => ({
            requestInterceptor: ctxConfig?.requestInterceptor ?? appConfig?.requestInterceptor,
            responseInterceptor: ctxConfig?.responseInterceptor ?? appConfig?.responseInterceptor,
            responseHandler: ctxConfig?.responseHandler ?? appConfig?.responseHandler,
            requestOptions: {
                ...appConfig?.init,
                ...ctxConfig?.init,
                headers: {
                    ...appConfig?.init?.headers,
                    ...ctxConfig?.init?.headers,
                }
            }
        });

        // Helper to merge Context Level and Request Level (Request wins)
        const resolveConfig = (ctxConfig?: HttpClientOptions) => (reqOptions?: RequestOptions) => {
            return {
                requestInterceptor: reqOptions?.requestInterceptor ?? ctxConfig?.requestInterceptor,
                responseInterceptor: reqOptions?.responseInterceptor ?? ctxConfig?.responseInterceptor,
                responseHandler: reqOptions?.responseHandler ?? ctxConfig?.responseHandler ?? defaultResponseHandler,
                requestOptions: {
                    ...ctxConfig?.init,
                    ...reqOptions?.init,
                    headers: {
                        ...ctxConfig?.init?.headers,
                        ...reqOptions?.init?.headers,
                    }
                }
            };
        };

        /**
         * Level 2: Context (Factory)
         * 
         * **PURPOSE:**
         * This function instantiates the actual HTTP client object (exposing `get`, `post`, etc.). 
         * It is designed to represent a specific "Context" or "Domain" within your application—for 
         * example, creating a dedicated `UsersClient` that always hits `/users`, or a `BillingClient` 
         * that requires a unique set of headers.
         * 
         * **HOW THE CASCADE WORKS:**
         * Settings provided at this Level 2 sit in the middle of the cascade. They will automatically 
         * override any overlapping configurations inherited from Level 1 (Application). In turn, 
         * these Context settings act as the default values for Level 3 (individual Requests), meaning 
         * a one-off request can still override them if needed.
         * 
         * * **Note:** If your application is small and doesn't require global (Level 1) configuration, 
         * you can bypass `defineHttpClient` and use this function directly to create your client.
         * 
         * @param contextConfig - Configurations bound to this specific domain/service.
         * @returns An initialized `HttpClient` ready to execute network requests.
         */
        return function createClient(clientOptions?: HttpClientOptions): HttpClient {

            const mergedOptions = mergeOptions(configurationOptions)(clientOptions);

            /**
             * Level 3: Request (Execution)
             * Core execution pipeline for all HTTP methods. Handles configuration resolution,
             * URL construction, headers merging, and interceptor execution.
             */
            async function request<TResult = any>(method: string, endpoint?: string, body?: any, reqOptions?: RequestOptions): Promise<TResult> {

                const config = resolveConfig(mergedOptions)(reqOptions);

                // Clean up URL concatenation to prevent double slashes
                const baseUrl = configurationOptions.baseUrl?.replace(/\/$/, '') ?? '';
                const controller = clientOptions?.urlSuffix ? `/${clientOptions.urlSuffix.replace(/^\/|\/$/g, '')}` : '';
                const path = endpoint ? `/${endpoint.replace(/^\//, '')}` : '';
                const url = `${baseUrl}${controller}${path}`;

                const headers = new Headers(config.requestOptions?.headers);

                // Auto-inject JSON content type if sending a body
                if (body && !headers.has('Content-Type')) {
                    headers.set('Content-Type', 'application/json');
                }

                let fetchOptions: RequestInit = {
                    method,
                    ...config.requestOptions,
                    headers,
                    body: body ? JSON.stringify(body) : undefined,
                };

                // 1. Run Request Interceptor (if defined)
                if (config.requestInterceptor) {
                    fetchOptions = await config.requestInterceptor(url, fetchOptions);
                }

                // 2. Execute Request
                let response = await fetch(url, fetchOptions);

                // 3. Run Response Interceptor (if defined)
                if (config.responseInterceptor) {
                    response = await config.responseInterceptor(response);
                }

                // 4. Handle and parse the final response
                return await config.responseHandler(response);
            }

            return {
                get: <TResult = any>(endpoint?: string, options?: RequestOptions) => request<TResult>("GET", endpoint, undefined, options),
                post: <TResult = any>(endpoint?: string, body?: any, options?: RequestOptions) => request<TResult>("POST", endpoint, body, options),
                put: <TResult = any>(endpoint?: string, body?: any, options?: RequestOptions) => request<TResult>("PUT", endpoint, body, options),
                delete: <TResult = any>(endpoint?: string, body?: any, options?: RequestOptions) => request<TResult>("DELETE", endpoint, body, options),
                patch: <TResult = any>(endpoint?: string, body?: any, options?: RequestOptions) => request<TResult>("PATCH", endpoint, body, options)
            };
        }
    }

    export const HttpClient = {
        configure: configureHttpClient
    }

    const TIMEOUT_LIMIT = 2147483647 as const;

    export type UserIdentity<TClaims extends Record<string, any>> = {
        claims: TClaims;
        token: string;
        expiration?: Date;
    };

    export type TokenStorage = {
        get: () => string | null;
        put: (token: string) => void;
        clear: () => void;
    }

    export type IdentityServiceOptions<TClaims extends Record<string, any>> = {
        onUserChange?: (state: UserIdentity<TClaims> | null) => void;
    };

    export type IdentityServiceConfigurationOptions<TClaims extends Record<string, any>> = {
        onUserChange?: (state: UserIdentity<TClaims> | null) => void;
        onFailedParsing?: (error: any) => void;
        parser?: (token: string) => TClaims;
        hydrator?: (tokenBody: any) => TClaims;
        storage: TokenStorage;
        useStandardJwtExp?: boolean;
    }

    export type IdentityService<TClaims extends Record<string, any>> = {
        user: UserIdentity<TClaims> | null;
        setToken: (token: string, expiration?: Date) => void;
        clearToken: () => void;
    };

    // Level 1: Application (Definition)
    function configureIdentityService<TClaims extends Record<string, any>>
        (configurationOptions: IdentityServiceConfigurationOptions<TClaims>)
        : (serviceOptions?: IdentityServiceOptions<TClaims>) => IdentityService<TClaims> {
        
        if (!configurationOptions.parser && !configurationOptions.hydrator) {
            throw new Error("At least one of 'parser' or 'hydrator' must be defined");
        }

        let user: UserIdentity<TClaims> | null = null;
        let timeoutId: number | null = null;

        function parseClaims(jwtToken: string | null): TClaims | null {
            if (jwtToken === null) return null;
            
            try {
                if (configurationOptions.parser) {
                    return configurationOptions.parser(jwtToken);
                }

                // Base64 padding safety
                let tokenBody = jwtToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
                const pad = tokenBody.length % 4;
                if (pad) tokenBody += "=".repeat(4 - pad);

                const bytes = Uint8Array.from(atob(tokenBody), (m) => m.codePointAt(0)!);
                const jsonString = new TextDecoder().decode(bytes);
                const jsonObj = jsonString ? JSON.parse(jsonString) : jsonString;

                if (configurationOptions.hydrator) {
                    return configurationOptions.hydrator(jsonObj);
                }
                throw new Error("Invalid state. Either tokenParser or userHydrator must be defined");
            } catch (error) {
                if (configurationOptions.onFailedParsing) {
                    configurationOptions.onFailedParsing(error);
                }
                return null;
            }
        }
        
        // Level 2: Context (Factory)
        return function createService(serviceOptions?: IdentityServiceOptions<TClaims>): IdentityService<TClaims> {

            function internalSetToken (token: string | null, expiration?: Date): void {
                if (token === user?.token) {
                    return;
                }
                const claims = parseClaims(token);
                if (!token || !claims) {
                    user = null;
                    setExpiration(undefined);
                    configurationOptions.storage.clear();
                }
                else {
                    user = {token, claims};
                    let finalExpiration = expiration;
                    if (configurationOptions.useStandardJwtExp && !finalExpiration && typeof (claims as any).exp === 'number') {
                        finalExpiration = new Date((claims as any).exp * 1000);
                    }
                    setExpiration(finalExpiration);
                    configurationOptions.storage.put(token);
                }
                if (serviceOptions?.onUserChange) {
                    serviceOptions.onUserChange(user);
                }
                if (configurationOptions.onUserChange) {
                    configurationOptions.onUserChange(user);
                }
            }
        
            function setExpiration(expiration?: Date) {
        
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                if (!expiration) {
                    timeoutId = null;
                    return;
                };
        
                const expirationMillis = expiration.getTime();
                const now = Date.now();
        
                if (expirationMillis < now) {
                    internalSetToken(null);
                    return;
                }
        
                let timeout = expirationMillis - now;
                
                if (timeout > TIMEOUT_LIMIT) {
                    timeoutId = setTimeout(() => setExpiration(expiration), TIMEOUT_LIMIT);
                    return;
                }
                
                if (user) {
                    user.expiration = new Date(now + timeout);
                }
        
                timeoutId = setTimeout(() => internalSetToken(null), timeout);
            }
            return {
                get user(): UserIdentity<TClaims> | null {
                    return user;
                },
                setToken: internalSetToken,
                clearToken: () => internalSetToken(null),
            };
        }
    }

    export const IdentityService = {
        configure: configureIdentityService,
    }

    /**
     * Branded string type representing a storage key bound to the stored value type `S`.
     */
    export type StorageKey<S extends Serializable> = string & { __type: S; };

    /**
     * Creates a strongly typed `StorageKey<S>` from a plain string key.
     */
    export function StorageKey<S extends Serializable>(value: string): StorageKey<S> {
        return value as StorageKey<S>;
    }

    export type StorageKeys = Record<string, StorageKey<Serializable>>;

    export type StorageServiceOptions<TKeys extends StorageKeys = {}> = {
        /** The desired Storage implementation (e.g., `localStorage`, `sessionStorage`, or a custom `Storage`). */
        storageProvider: Storage;
        /** Prefix automatically prepended to all keys in the storage provider. */
        keyPrefix?: string;
        /** Dictionary of strongly typed keys exposed on the service instance. */
        keys?: TKeys;
    };

    export namespace StorageService
    {
        export type Options = StorageServiceOptions;
        export type Keys = StorageKeys;
    }

    /**
     * Provides a strongly typed wrapper on top of a `Storage` provider,
     * such as `window.localStorage` or `window.sessionStorage`.
     */
    export type StorageService<TKeys extends StorageKeys> = {
        /** Attempts to retrieve the value from the store. Returns `null` if nothing was found or parsing fails. */
        get: <S extends Serializable>(key: StorageKey<S> | string) => S | null;

        /** Updates the value of the key in the store, overwriting any existing value. */
        put: <S extends Serializable>(key: StorageKey<S> | string, value: S) => void;

        /** Attempts to remove the key from the store. Returns `true` if a value existed and was removed, `false` otherwise. */
        remove: (key: StorageKey<Serializable> | string) => boolean;

        /**
         * Attempts to add the value into the storage.
         * If a value is already present for the key, nothing is changed and `false` is returned.
         * Otherwise, the value is inserted and `true` is returned.
         */
        tryPut: <S extends Serializable>(key: StorageKey<S> | string, value: S) => boolean;

        /**
         * Attempts to retrieve the value and immediately remove it from the store.
         * Returns `null` if no value was found.
         */
        acquire: <S extends Serializable>(key: StorageKey<S> | string) => S | null;

        /** Adds the value and schedules a timeout to remove it after `removeAfter` milliseconds. */
        putUntil: <S extends Serializable>(key: StorageKey<S> | string, value: S, removeAfter: number) => void;

        /** Dictionary of strongly typed keys configured for this service. */
        keys: TKeys;
    };

    export function StorageService<TKeys extends StorageKeys = {}>(options: StorageServiceOptions<TKeys>): StorageService<TKeys>
    {
        const _storage = options.storageProvider;
        const _prefix = options.keyPrefix ?? "";
        const _keys: TKeys = options.keys ?? ({} as TKeys);

        const _key = (key: StorageKey<Serializable> | string): string => _prefix + key;

        function get<S extends Serializable>(key: StorageKey<S> | string): S | null
        {
            try
            {
                const value = _storage.getItem(_key(key));
                return value !== null ? JSON.parse(value) : null;
            }
            catch
            {
                return null;
            }
        }

        function put<S extends Serializable>(key: StorageKey<S> | string, value: S): void
        {
            _storage.setItem(_key(key), JSON.stringify(value));
        }

        function remove(key: StorageKey<Serializable> | string): boolean
        {
            const fullKey = _key(key);
            if (_storage.getItem(fullKey) === null)
            {
                return false;
            }
            _storage.removeItem(fullKey);
            return true;
        }

        function tryPut<S extends Serializable>(key: StorageKey<S> | string, value: S): boolean
        {
            const fullKey = _key(key);
            if (_storage.getItem(fullKey) !== null)
            {
                return false;
            }
            _storage.setItem(fullKey, JSON.stringify(value));
            return true;
        }

        function acquire<S extends Serializable>(key: StorageKey<S> | string): S | null
        {
            const value = get(key);
            remove(key);
            return value;
        }

        function putUntil<S extends Serializable>(key: StorageKey<S> | string, value: S, removeAtMillis: number): void
        {
            put(key, value);
            setTimeout(() => remove(key), removeAtMillis);
        }

        return {
            get,
            put,
            remove,
            tryPut,
            acquire,
            putUntil,
            keys: _keys,
        };
    }

    export type ResourceEntry<K extends string = string, V = unknown> = {
      [P in K]: Record<P, V> & {
        [Q in Exclude<K, P>]?: never;
      };
    }[K];

    export const ResourceEntry = {
        getKey: function <K extends string, V>(entry: ResourceEntry<K, V>): K {
            return Object.keys(entry)[0] as K;
        }
    };

    export type ResourceManagerConfigurationOptions<
        TSchema,
        TNamespaces extends string,
        TDefault extends TNamespaces,
        TFallback extends TNamespaces,
    > = {
        default: ResourceEntry<TDefault, TSchema>;
        fallback?: ResourceEntry<TFallback, Partial<TSchema>>;
        others?: Record<Exclude<TNamespaces, TDefault | TFallback>, Partial<TSchema>>;
        onNamespaceChange?: (namespace: TNamespaces) => void;
    }

    export type ResourceManagerOptions<TNamespaces extends string> = {
        onNamespaceChange?: (namespace: TNamespaces) => void;
    }

    /**
     * The Consumer API
     * Note the use of `readonly` for the getter property, and the generic 
     * TNamespaces union which eliminates magic strings.
     */
    export type ResourceManager<TSchema, TNamespaces extends string> = {
        get: <TKey extends keyof TSchema>(key: TKey) => TSchema[TKey];
        readonly currentNamespace: TNamespaces;
        setNamespace: (namespace: TNamespaces) => void;
    };

    export namespace Infer {
        /**
         * Extracts the union of all valid namespaces from a configured resource manager.
         */
        export type Namespaces<T> = T extends ResourceManagerConfigurationOptions<
            any, infer TNamespaces, any, any> ? TNamespaces : never;

        /**
         * Extracts the strict schema definition from the configuration.
         */
        export type Schema<T> = T extends ResourceManagerConfigurationOptions<
            infer TSchema, any, any, any> ? TSchema : never;

        export type Default<T> = T extends ResourceManagerConfigurationOptions<
            any, any, infer TDefault, any> ? TDefault : never;

        export type Fallback<T> = T extends ResourceManagerConfigurationOptions<
            any, any, any, infer TFallback> ? TFallback : never;
    };

    function configureResourceManager<
        TSchema,
        TNamespaces extends string,
        TDefault extends TNamespaces,
        TFallback extends TNamespaces,
    >(configurationOptions: ResourceManagerConfigurationOptions<TSchema, TNamespaces, TDefault, TFallback>) {
        
        let currentNamespace: TNamespaces = ResourceEntry.getKey(configurationOptions.default);
        type OtherNamespaces = Exclude<TNamespaces, TDefault | TFallback>;

        /**
         * The Consuming Layer (Parameterless Factory)
         */
        return function useResourceManager(contextOptions?: ResourceManagerOptions<TNamespaces>): ResourceManager<TSchema, TNamespaces> {
            return {
                get: <TKey extends keyof TSchema>(key: TKey): TSchema[TKey] => {

                    const currentValue = configurationOptions.others 
                        ? configurationOptions.others[currentNamespace as OtherNamespaces][key] 
                        : undefined;
                    if (currentValue !== undefined) {
                        return currentValue;
                    }

                    const fallbackValue = configurationOptions.fallback 
                        ? configurationOptions.fallback[ResourceEntry.getKey(configurationOptions.fallback)][key] 
                        : undefined;
                    if (fallbackValue !== undefined) {
                        return fallbackValue;
                    }

                    return configurationOptions.default[ResourceEntry.getKey(configurationOptions.default)]![key];
                },
                
                setNamespace: (namespace: TNamespaces) => {
                    if (currentNamespace === namespace) {
                        return;
                    }
                    currentNamespace = namespace;
                    contextOptions?.onNamespaceChange?.(namespace);
                    configurationOptions.onNamespaceChange?.(namespace);
                },
                
                // Implementing the getter
                get currentNamespace() {
                    return currentNamespace;
                },
            };

        };
    }

    export const ResourceManager = {
        configure: configureResourceManager,
    }

    /**
     * The Configuration Builder
     * 1. Takes TSchema explicitly.
     * 2. Returns a function that infers the string literal keys from the object.
     */
    function defineSchema<TSchema>() {
        return function inferNamespaces<
            TDefault extends string,
            TFallback extends string = never,
            TOthers extends string = never
        >(config: {
            default: ResourceEntry<TDefault, TSchema>;
            fallback?: ResourceEntry<TFallback, Partial<TSchema>>;
            others?: Record<TOthers, Partial<TSchema>>;
        }): ResourceManagerConfigurationOptions<TSchema, TDefault | TFallback | TOthers, TDefault, TFallback> {
            return config as any; 
        }
    }

    function defineResources<
        TSchema,
        TDefault extends string,
        TFallback extends string = never,
        TOthers extends string = never
    >(config: {
        default: ResourceEntry<TDefault, TSchema>;
        fallback?: ResourceEntry<TFallback, Partial<TSchema>>;
        others?: Record<TOthers, Partial<TSchema>>;
    }): ResourceManagerConfigurationOptions<TSchema, TDefault | TFallback | TOthers, TDefault, TFallback> {
        return config as any; 
    }

    export type Resources = never;

    export const Resources = {
        define: defineResources,
        defineSchema,
    }

    /**
     * Sources the value only at the first request, caching it for subsequent ones.
     * @template TSettings The type of the settings object.
     */
    export type SettingsSnapshot<TSettings> = {
        /**
         * The fetched settings.
         */
        readonly value: TSettings;
    }

    /**
     * Sources the value only at the first request asynchronously, caching it for subsequent ones.
     * @template TSettings The type of the settings object.
     */
    export type AsyncSettingsSnapshot<TSettings> = {
        /**
         * The promised fetched settings.
         */
        readonly value: Promise<TSettings>;
    }

    /**
     * Sources the value at every request, guaranteeing a fresh one every time.
     * @template TSettings The type of the settings object.
     */
    export type SettingsProvider<TSettings> = {
        /**
         * The freshly fetched settings.
         */
        readonly value: TSettings;
        /**
         * Allows retrieving values with a custom name indexer.
         * @param name - The specific name or section to retrieve.
         */
        readonly getValue: (name: string) => TSettings;
    }

    /**
     * Sources the value at every request asynchronously, guaranteeing a fresh one every time.
     * @template TSettings The type of the settings object.
     */
    export type AsyncSettingsProvider<TSettings> = {
        /**
         * The freshly fetched settings.
         */
        readonly value: Promise<TSettings>;
        /**
         * Allows retrieving values with a custom name indexer asynchronously.
         * @param name - The specific name or section to retrieve.
         */
        readonly getValue: (name: string) => Promise<TSettings>;
    }

    /**
     * Attaches a string discriminator to the settings type and allows identifying it 
     * strongly from within the manager.
     * @template TSettings The type of the settings object bound to this key.
     */
    export type SettingsKey<TSettings> = string & { __type: TSettings };

    export namespace SettingsKey {
        /**
         * Creates a strongly-typed settings key.
         * @param value - The unique string identifier for the setting.
         * @returns A strongly-typed SettingsKey.
         */
        export function of<TSettings>(value: string): SettingsKey<TSettings> {
            return value as SettingsKey<TSettings>;
        }
    }

    /**
     * Responsible for fetching the settings synchronously.
     * 
     * Allows specifying a simple validator that's expected to throw on errors.
     * @template TSettings The type of the settings object.
     */
    export type SettingsSource<TSettings> = {
        /**
         * Loads the settings synchronously.
         * @param name - An optional name or section identifier.
         */
        load: (name?: string) => TSettings;
        /**
         * Validates the loaded settings. Should throw an error if invalid.
         */
        validator?: (settings: TSettings) => void;
    }

    /**
     * Responsible for fetching the settings asynchronously.
     * Allows specifying a simple validator that's expected to throw on errors.
     * @template TSettings The type of the settings object.
     */
    export type AsyncSettingsSource<TSettings> = {
        /**
         * Loads the settings asynchronously.
         * @param name - An optional name or section identifier.
         */
        load: (name?: string) => Promise<TSettings>;
        /**
         * Validates the loaded settings. Should throw an error if invalid.
         */
        validator?: (settings: TSettings) => void;
    }

    /**
     * Strongly typed provider and snapshot source for synchronous settings.
     * @template TSettings The type of the settings object.
     */
    export type SettingsConsumer<TSettings> = {
        /** Gets the cached value or sources it if none was already requested. */
        readonly value: TSettings;
        /** Gets a factory for fresh settings on every call. */
        provider: () => SettingsProvider<TSettings>;
        /** Gets a factory for cached settings. */
        snapshot: () => SettingsSnapshot<TSettings>;
    }

    /**
     * Strongly typed provider and snapshot source for asynchronous settings.
     * @template TSettings The type of the settings object.
     */
    export type AsyncSettingsConsumer<TSettings> = {
        /** Gets the cached value or asynchornously sources it if none was already requested. */
        readonly value: Promise<TSettings>;
        /** Gets a factory for fresh asynchronous settings on every call. */
        provider: () => AsyncSettingsProvider<TSettings>;
        /** Gets a factory for cached asynchronous settings. */
        snapshot: () => AsyncSettingsSnapshot<TSettings>;
    }

    /**
     * The singleton manager responsible for registering and resolving settings.
     */
    export type SettingsManager = {
        /** Registers a synchronous settings source. */
        register: <TSettings>(key: SettingsKey<TSettings> | string, source: SettingsSource<TSettings>) => SettingsConsumer<TSettings>;
        /** Registers an asynchronous settings source. */
        asyncRegister: <TSettings>(key: SettingsKey<TSettings> | string, source: AsyncSettingsSource<TSettings>) => AsyncSettingsConsumer<TSettings>;
        /** Forces the load and caching of a specific setting, bypassing lazy evaluation. */
        forceLoad: <TSettings>(key: SettingsKey<TSettings> | string) => Promise<TSettings>;
        /** Retrieves a cached synchronous setting value. Throws if not loaded. */
        value: <TSettings>(key: SettingsKey<TSettings> | string) => TSettings;
        /** Retrieves a cached asynchronous setting value, or triggers the load if not cached. */
        asyncValue: <TSettings>(key: SettingsKey<TSettings> | string) => Promise<TSettings>;
        /** Retrieves a synchronous provider for the given key. */
        provider: <TSettings>(key: SettingsKey<TSettings> | string) => SettingsProvider<TSettings>;
        /** Retrieves an asynchronous provider for the given key. */
        asyncProvider: <TSettings>(key: SettingsKey<TSettings> | string) => AsyncSettingsProvider<TSettings>;
        /** Retrieves a synchronous snapshot for the given key. */
        snapshot: <TSettings>(key: SettingsKey<TSettings> | string) => SettingsSnapshot<TSettings>;
        /** Retrieves an asynchronous snapshot for the given key. */
        asyncSnapshot: <TSettings>(key: SettingsKey<TSettings> | string) => AsyncSettingsSnapshot<TSettings>;
    }

    type SettingsCache<TSettings> = {
        value: TSettings, 
        loaded: boolean, 
        promise: Promise<TSettings> | undefined,
    }

    export const SettingsManager = {
        /**
         * Creates a new instance of the SettingsManager.
         * @returns A fully initialized SettingsManager.
         */
        create(): SettingsManager {

            const _syncSources: Record<SettingsKey<any> | string, SettingsSource<any>> = {};
            const _asyncSources: Record<SettingsKey<any> | string, AsyncSettingsSource<any>> = {};
            const _cache: Record<SettingsKey<any> | string, SettingsCache<any>> = {};

            function value<TSettings>(key: SettingsKey<TSettings> | string): TSettings {

                const cache = _cache[key];
                if (cache === undefined) {
                    throw new Error(`No settings was registered for key '${key}'`);
                }
                if (cache.loaded) return cache.value;
                
                const source = _syncSources[key];
                if (source === undefined) {
                    throw new Error(`No synchronous source was configured for settings with key '${key}'`);
                }

                const value = source.load();
                if (source.validator !== undefined) {
                    source.validator(value);
                }
                cache.value = value;
                cache.loaded = true;

                return cache.value;
            }

            async function asyncValue<TSettings>(key: SettingsKey<TSettings> | string): Promise<TSettings> {

                const cache = _cache[key];
                if (cache === undefined) {
                    throw new Error(`No settings was registered for key '${key}'`);
                }
                if (cache.loaded) return Promise.resolve(cache.value);

                const source = _asyncSources[key];
                if (source === undefined) {
                    throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
                }

                if (cache.promise !== undefined) return cache.promise;

                cache.promise = source.load();
                const value = await cache.promise;
                if (source.validator !== undefined) {
                    source.validator(value);
                }
                cache.value = value;
                cache.loaded = true;

                return cache.value;
            }

            function provider<TSettings>(key: SettingsKey<TSettings> | string): SettingsProvider<TSettings> {
                const _source = _syncSources[key];
                if (_source === undefined) {
                    throw new Error(`No synchronous source was configured for settings with key '${key}'`);
                }
                function valueGetter(name?: string): TSettings {
                    const value = _source.load(name);
                    if (_source.validator !== undefined) {
                        _source.validator(value);
                    }
                    return value;
                }
                return {
                    get value() {
                        return valueGetter();
                    },
                    getValue(name: string) {
                        return valueGetter(name);
                    }
                }
            }

            function snapshot<TSettings>(key: SettingsKey<TSettings> | string): SettingsSnapshot<TSettings> {
                const _source = _syncSources[key];
                if (_source === undefined) {
                    throw new Error(`No synchronous source was configured for settings with key '${key}'`);
                }

                let _loaded: boolean = false;
                let _value: TSettings = undefined!;

                return {
                    get value() {

                        if (_loaded) return _value;

                        _value = _source.load();
                        if (_source.validator !== undefined) {
                            _source.validator(_value);
                        }

                        _loaded = true;
                        return _value;
                    }
                }
            }

            function register<TSettings>(key: SettingsKey<TSettings> | string, source: SettingsSource<TSettings>): SettingsConsumer<TSettings> {
                if (_syncSources[key] !== undefined || _asyncSources[key] !== undefined) {
                    console.warn(`Settings for key '${key}' is being overwritten.`);
                }
                _syncSources[key] = source;
                _cache[key] = { value: undefined, loaded: false, promise: undefined };
                return {
                    get value() {
                        return value<TSettings>(key);
                    },
                    provider: () => provider<TSettings>(key),
                    snapshot: () => snapshot<TSettings>(key),
                }
            }

            function asyncProvider<TSettings>(key: SettingsKey<TSettings> | string): AsyncSettingsProvider<TSettings> {
                const _source = _asyncSources[key];
                if (_source === undefined) {
                    throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
                }
                async function valueGetter(name?: string): Promise<TSettings> {
                    const value = await _source.load(name);
                    if (_source.validator !== undefined) {
                        _source.validator(value);
                    }
                    return value;
                }
                return {
                    get value() {
                        return valueGetter();
                    },
                    getValue(name: string) {
                        return valueGetter(name);
                    }
                }
            }
            function asyncSnapshot<TSettings>(key: SettingsKey<TSettings> | string): AsyncSettingsSnapshot<TSettings> {
                const _source = _asyncSources[key];
                if (_source === undefined) {
                    throw new Error(`No asynchronous source was configured for settings with key '${key}'`);
                }

                let _promise: Promise<TSettings> = undefined!;
                let _loaded: boolean = false;
                let _value: TSettings = undefined!;

                async function valueGetter(): Promise<TSettings> {
                    _value = await _source.load();
                    if (_source.validator !== undefined) {
                        _source.validator(_value);
                    }
                    _loaded = true;
                    return _value;
                }

                return {
                    get value() {
                        if (_loaded) return Promise.resolve(_value);
                        if (_promise !== undefined) return _promise;
                        _promise = valueGetter();
                        return _promise;
                    }
                }
            }

            function asyncRegister<TSettings>(key: SettingsKey<TSettings> | string, source: AsyncSettingsSource<TSettings>): AsyncSettingsConsumer<TSettings> {
                _asyncSources[key] = source;
                _cache[key] = { value: undefined, loaded: false, promise: undefined };
                if (_asyncSources[key]) {
                    console.warn(`Settings for key '${key}' is being overwritten.`);
                }
                return {
                    get value () {
                        return asyncValue<TSettings>(key);
                    },
                    provider: () => asyncProvider<TSettings>(key),
                    snapshot: () => asyncSnapshot<TSettings>(key),
                }
            }

            async function forceLoad<TSettings>(key: SettingsKey<TSettings> | string): Promise<TSettings> {

                const cache = _cache[key];
                if (cache === undefined) {
                    throw new Error(`No settings was registered for key '${key}'`);
                }

                const syncSource = _syncSources[key];
                if (syncSource !== undefined) {
                    const value = syncSource.load();
                    if (syncSource.validator !== undefined) {
                        syncSource.validator(value);
                    }
                    cache.value = value;
                    cache.loaded = true;
                    return cache.value;
                }

                const asyncSource = _asyncSources[key];
                if (asyncSource !== undefined) {
                    cache.promise = cache.promise ?? asyncSource.load();
                    const value = await cache.promise;
                    if (asyncSource.validator !== undefined) {
                        asyncSource.validator(value);
                    }
                    cache.value = value;
                    cache.loaded = true;
                    return cache.value;
                }
                
                throw new Error(`No source was configured for settings with key '${key}'`);
            }

            return {
                register,
                asyncRegister,
                value,
                asyncValue,
                provider,
                asyncProvider,
                snapshot,
                asyncSnapshot,
                forceLoad,
            }
        }
    }

    /**
     * Options for configuring a static fetcher source.
     * @template TSettings The type of the expected settings object.
     */
    export type StaticFetchSourceOptions<TSettings> = {
        /** The path or URL to the static JSON configuration file. */
        filePath: string;
        /** An optional validation function that throws if the loaded configuration is invalid. */
        validator?: (settings: TSettings) => void;
    }

    /**
     * An asynchronous source designed to fetch static configuration via the Fetch API.
     * @template TSettings The type of the settings object.
     */
    export type StaticFetchSource<TSettings> = AsyncSettingsSource<TSettings>;

    export const StaticFetchSource = {
        /**
         * Creates a new StaticFetchSource.  
         * @param options - Configuration options for the fetch source.
         * @returns An initialized asynchronous settings source.
         */
        create<TSettings>(options: StaticFetchSourceOptions<TSettings>): StaticFetchSource<TSettings> {

            const _options = options;
            let _fixedFilePath: string | null = null;

            async function load(): Promise<TSettings> {
                try {
                    const response = await fetch(_fixedFilePath ?? _options.filePath, {
                        cache: 'no-store' // Prevents the browser from serving a stale config
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const settings = await response.json();
                    if (!settings) {
                        throw new Error("Initialization Error: Response returned with an empty body.");
                    }
                    if (!_fixedFilePath) {
                        _fixedFilePath = new URL(_options.filePath, window.location.origin).href;
                    }
                    return settings;
                } catch (error) {
                    console.error('Failed to load configuration at: ', _fixedFilePath ?? _options.filePath);
                    throw error;
                }
            }

            return {
                load,
                validator: _options.validator,
            }
        }
    }

    /**
     * Represents the severity level of a log message.
     */
    export type LogLevel = "trace" | "debug" | "info" | "warning" | "error" | "fatal";

    /**
     * Provides constants and utility functions for interacting with log levels.
     */
    export namespace LogLevel {

        export const Trace = "trace" as const;
        export const Debug = "debug" as const;
        export const Info = "info" as const;
        export const Warning = "warning" as const;
        export const Error = "error" as const;
        export const Fatal = "fatal" as const;

        /**
         * Converts a LogLevel to a compact, 3-character display string (e.g. "INF", "ERR").
         * @param level - The log level to display.
         * @returns The compact string representation of the log level.
         */
        export function display(level: LogLevel) {
            switch (level) {
                case Trace:   return "TRC";
                case Debug:   return "DBG";
                case Info:    return "INF";
                case Warning: return "WAR";
                case Error:   return "ERR";
                case Fatal:   return "FTL";
                default:
                    const _exhaustiveCheck: never = level;
                    return _exhaustiveCheck;
            }
        }

        /**
         * Gets the numeric weight of a LogLevel for comparison purposes.
         * Higher numbers represent higher severities.
         * @param level - The log level.
         * @returns A numeric weight corresponding to the severity.
         */
        export function value(level: LogLevel): number {
            switch (level) {
                case LogLevel.Trace:   return 0;
                case LogLevel.Debug:   return 1;
                case LogLevel.Info:    return 2;
                case LogLevel.Warning: return 3;
                case LogLevel.Error:   return 4;
                case LogLevel.Fatal:   return 5;
                default:
                    const _exhaustiveCheck: never = level;
                    return _exhaustiveCheck;
            }
        }

        /**
         * Compares two LogLevels based on their numeric weight.
         * @param left - The first LogLevel to compare.
         * @param right - The second LogLevel to compare.
         * @returns A positive number if `left` is more severe, a negative number if `right` is more severe, or 0 if they are equal.
         */
        export function compare(left: LogLevel, right: LogLevel): number {
            return value(left) - value(right);
        }
    }

    /**
     * Represents a structured message state payload passed to StateLoggers.
     */
    export type LogMessage = {
        /** The raw message template string containing placeholders. */
        message: string;
        /** The arguments provided to hydrate the message template, if any. */
        arguments?: Record<string, unknown> | unknown[];
    };

    /**
     * A callback function responsible for taking a payload state and optionally 
     * an Error, and formatting it into a final readable string.
     */
    export type MessageFormatter<State> = (state: State, error: Error | null) => string;

    /**
     * Contains standard built-in message formatters.
     */
    export namespace MessageFormatter {

        /**
         * A formatter inspired by the semantics of `Microsoft.Extensions.Logging`.
         * It correctly resolves positional arrays (left-to-right replacement) and 
         * named objects (by key lookup, stripping .NET alignment/formatting options).
         * Supports double-brace escaping (e.g. `{{` outputs `{`).
         * 
         * @param state - The LogMessage containing the template and arguments.
         * @param error - An optional error to append to the end of the message.
         * @returns The fully interpolated log string.
         */
        export function Default(state: LogMessage, error: Error | null): string {
            const parameters = state.arguments;
            let message: string;

            if (Array.isArray(parameters)) {
                message = Format.positional(state.message, parameters);
            } else if (parameters && typeof parameters === 'object') {
                message = Format.named(state.message, parameters);
            } else {
                message = Format.positional(state.message, []);
            }

            return error ? `${message}\n${error.stack ?? error.message}` : message;
        }

        /**
         * A generic fallback formatter that simply JSON.stringifies objects.
         * 
         * @param state - The arbitrary state object.
         * @param error - An optional error. If provided, the state is ignored and the error is printed.
         * @returns A simple serialized string representation.
         */
        export function Generic<State>(state: State, error: Error | null): string {
            if (error) {
                return JSON.stringify(error);
            }
            return typeof state === 'object' ? JSON.stringify(state) : String(state);
        }
    }

    /**
     * Defines a suite of ergonomic extension methods for logging string messages, 
     * inspired by `Microsoft.Extensions.Logging`. Implementations of this interface 
     * transparently map these calls down to the underlying `StateLogger`.
     */
    export type MessageLogger = {
        /**
         * Logs a formatted message.
         * @param level - The severity level.
         * @param message - The message template containing placeholders (e.g., `{UserName}`).
         * @param args - A named object mapping properties to the placeholders.
         */
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        
        /**
         * Logs a formatted message.
         * @param level - The severity level.
         * @param message - The message template containing placeholders (e.g., `{0}` or `{UserName}`).
         * @param args - Positional arguments resolved left-to-right.
         */
        log(level: LogLevel, message: string, ...args: any[]): void;

        /** Logs a trace-level message. */
        logTrace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        logTrace(message: string, ...args: any[]): void;

        /** Logs a debug-level message. */
        logDebug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        logDebug(message: string, ...args: any[]): void;

        /** Logs an info-level message. */
        logInfo(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        logInfo(message: string, ...args: any[]): void;

        /** Logs a warning-level message. */
        logWarning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        logWarning(message: string, ...args: any[]): void;

        /** Logs an error-level message. */
        logError(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        logError(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, ...args: any[]): void;

        /** Logs a fatal-level message. */
        logFatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        logFatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, ...args: any[]): void;
    }

    /**
     * Namespace containing utility types for StateLogger.
     */
    export namespace StateLogger {
        /**
         * A callback function to end the scope initialized by a logger.
         */
        export type EndScope = () => void;
    }

    /**
     * Defines the core contract that custom logging providers must implement.
     * This interface works directly with raw state and formatters rather than plain strings.
     * @template Category - A literal type indicating the component or module category.
     */
    export type StateLogger<Category extends string> = {
        /** The category name associated with this logger. */
        readonly category: Category;
        
        /**
         * Begins a logical operation scope.
         * @param state - The state associated with the scope.
         * @returns A callback to end the scope.
         */
        beginScope<State>(state: State): StateLogger.EndScope;

        /**
         * Logs a raw state object using the provided LogLevel and MessageFormatter.
         * @param logLevel - The severity of the log entry.
         * @param state - The state data or payload to log.
         * @param error - An optional error associated with this log.
         * @param formatter - The formatting function to resolve the state into a string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;

        /**
         * Checks if a given log level is enabled for this logger.
         * @param logLevel - The log level to check.
         * @returns `true` if enabled, otherwise `false`.
         */
        isEnabled(logLevel: LogLevel): boolean;
    }

    /**
     * The unified Logger interface exposed to application consumers.
     * It combines the core StateLogger implementation with the ergonomic extension methods 
     * from MessageLogger (e.g., `logInfo`, `logError`).
     * @template Category - A literal type indicating the component or module category.
     */
    export type Logger<Category extends string> = StateLogger<Category> & MessageLogger;

    /**
     * A factory function type responsible for instantiating a StateLogger for a specific category.
     * Used internally by the LoggerFactory to construct loggers.
     */
    export type LoggerProvider = <Category extends string>(categoryName: Category) => StateLogger<Category>;

    /**
     * An aggregate logger that delegates logging operations to multiple underlying StateLoggers.
     * This is primarily used by the LoggerFactory to broadcast log calls to all registered providers.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class GroupLogger<Category extends string> implements StateLogger<Category> {

        /**
         * Initializes a new instance of GroupLogger.
         * @param category - The logging category associated with these loggers.
         * @param loggers - An array of configured StateLoggers to proxy calls to.
         */
        public constructor (
            public readonly category: Category,
            public readonly loggers: StateLogger<Category>[]
        ) { }

        /**
         * Begins a logical operation scope across all registered loggers.
         * @param state - The scope context.
         * @returns A composite callback that ends the scope on all internal loggers.
         */
        beginScope<State>(state: State): StateLogger.EndScope {
            const scopes = this.loggers.map(l => l.beginScope(state));
            return () => scopes.forEach(endScope => endScope());
        }

        /**
         * Dispatches the log payload to every internal logger that has the given log level enabled.
         * @param logLevel - The severity of the log entry.
         * @param state - The state data or payload to log.
         * @param error - An optional error associated with this log.
         * @param formatter - The formatting function to resolve the state into a string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void {
            for (const logger of this.loggers) {
                if (logger.isEnabled(logLevel)) {
                    logger.log(logLevel, state, error, formatter);
                }
            }
        }

        /**
         * Checks if the given log level is enabled for at least one registered logger.
         * @param logLevel - The log level to check.
         * @returns `true` if any internal logger has this level enabled, otherwise `false`.
         */
        isEnabled(logLevel: LogLevel): boolean {
            return this.loggers.some(l => l.isEnabled(logLevel));
        }

    }

    /**
     * A wrapper class that elevates any `StateLogger` to the full `Logger` interface.
     * It provides the translation logic necessary to convert ergonomic message extension 
     * method calls (e.g. `logInfo`, `logError`) into structured `LogMessage` payloads 
     * delivered to the underlying core state provider.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class ExtendedLogger<Category extends string> implements Logger<Category> {

        /**
         * Initializes a new instance of ExtendedLogger.
         * @param core - The underlying `StateLogger` instance responsible for the actual output.
         */
        public constructor (private readonly core: StateLogger<Category>) { }

        /** Gets the underlying logger's category. */
        get category(): Category { return this.core.category; }

        /** Proxies the scope creation to the underlying logger. */
        beginScope<State>(state: State): StateLogger.EndScope { return this.core.beginScope(state); }

        /** Proxies the level-check to the underlying logger. */
        isEnabled(logLevel: LogLevel): boolean { return this.core.isEnabled(logLevel); }

        /** Core logging method handling both explicit state structures and standard message strings. */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;
        /** Logs a formatted message. */
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        /** Logs a formatted message. */
        log(level: LogLevel, message: string, ...args: any[]): void;
        log(level: LogLevel, stateOrMessage: unknown, ...args: unknown[]): void {
            if (typeof stateOrMessage === 'string') {
                this.logMessage(level, { message: stateOrMessage, arguments: this.parseArgs(args) }, null);
            } else {
                const error = args[0] instanceof Error ? args[0] : null;
                const formatter = args[1] ? args[1] as MessageFormatter<unknown> : MessageFormatter.Generic;
                this.core.log(level, stateOrMessage as any, error, formatter);
            }
        }

        /** Helper to funnel plain string-messages into a LogMessage state struct handled by the core logger. */
        private logMessage(level: LogLevel, message: LogMessage, error: Error | null) {
            if (this.core.isEnabled(level)) {
                const endScope = this.core.beginScope(message);
                this.core.log(level, message, error, MessageFormatter.Default);
                endScope();
            }
        }

        /** Extracts standard arguments from the generic Rest parameter list for MessageFormatter interpolation. */
        private parseArgs(args: unknown[]): Record<string, unknown> | unknown[] | undefined {
            if (args.length === 0) return undefined;
            if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && !Array.isArray(args[0])) {
                return args[0] as Record<string, unknown>;
            }
            return args;
        }

        /** Logs a trace-level message. */
        logTrace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        logTrace(message: string, ...args: any[]): void;
        logTrace(message: string, ...args: unknown[]): void {
            this.logMessage("trace", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs a debug-level message. */
        logDebug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        logDebug(message: string, ...args: any[]): void;
        logDebug(message: string, ...args: unknown[]): void {
            this.logMessage("debug", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs an info-level message. */
        logInfo(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        logInfo(message: string, ...args: any[]): void;
        logInfo(message: string, ...args: unknown[]): void {
            this.logMessage("info", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs a warning-level message. */
        logWarning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        logWarning(message: string, ...args: any[]): void;
        logWarning(message: string, ...args: unknown[]): void {
            this.logMessage("warning", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs an error-level message. */
        logError(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        logError(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, ...args: any[]): void;
        logError(...args: unknown[]): void {
            if (args[0] instanceof Error) {
                const [error, message, ...rest] = args as [Error, string, ...unknown[]];
                this.logMessage("error", { message, arguments: this.parseArgs(rest) }, error);
            } else {
                const [message, ...rest] = args as [string, ...unknown[]];
                this.logMessage("error", { message, arguments: this.parseArgs(rest) }, null);
            }
        }

        /** Logs a fatal-level message. */
        logFatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        logFatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, ...args: any[]): void;
        logFatal(...args: unknown[]): void {
            if (args[0] instanceof Error) {
                const [error, message, ...rest] = args as [Error, string, ...unknown[]];
                this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, error);
            } else {
                const [message, ...rest] = args as [string, ...unknown[]];
                this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, null);
            }
        }
    }

    /**
     * A silent, empty implementation of the `Logger` interface.
     * It is used as the default placeholder for the global `Log` facade to safely 
     * prevent null-reference errors prior to proper application initialization.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class NoOpLogger<Category extends string> implements Logger<Category> {
        
        /**
         * Initializes a new instance of NoOpLogger.
         * @param category - The logging category (typically ignored since this logs nothing).
         */
        public constructor (public readonly category: Category) { }

        /**
         * Returns an empty, do-nothing scope closure.
         */
        beginScope<State>(_state: State): StateLogger.EndScope { return () => { }; }

        /**
         * Always returns false to instantly reject any logging attempt.
         */
        isEnabled(_logLevel: LogLevel): boolean { return false; }

        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        log(level: LogLevel, message: string, ...args: any[]): void;
        log(_level: LogLevel, _stateOrMessage: unknown, ..._args: unknown[]): void { }

        logTrace(_message: string, ..._args: unknown[]): void { }
        logDebug(_message: string, ..._args: unknown[]): void { }
        logInfo(_message: string, ..._args: unknown[]): void { }
        logWarning(_message: string, ..._args: unknown[]): void { }
        logError(..._args: unknown[]): void { }
        logFatal(..._args: unknown[]): void { }
    }

    /**
     * Defines a factory capable of producing a unified `Logger` given a category name 
     * and a list of underlying logger providers.
     */
    export type LoggerFactory = <Category extends string>(categoryName: Category, providers: NonEmptyArray<LoggerProvider>) => Logger<Category>;

    /**
     * Provides the default implementation for the LoggerFactory.
     */
    export namespace LoggerFactory {
        /**
         * The default LoggerFactory logic. It groups the resulting provider instances 
         * and automatically wraps them in an ExtendedLogger, thereby adding the full 
         * MessageLogger capability set to any core StateLogger.
         * 
         * @param categoryName - The name of the category to associate with the created loggers.
         * @param providers - An array of one or more LoggerProviders to initialize.
         * @returns A unified `Logger` instance.
         */
        export const Default: LoggerFactory = <Category extends string>(categoryName: Category, providers: NonEmptyArray<LoggerProvider>): Logger<Category> => {
            const loggers = providers.map(provider => provider(categoryName));
            const groupLogger = new GroupLogger(categoryName, loggers);
            return new ExtendedLogger(groupLogger);
        };
    }

    /**
     * A basic implementation of StateLogger that outputs formatted logs 
     * directly to the system console (`console.info`, `console.error`, etc.).
     * @template Category - A literal type indicating the component or module category.
     */
    export class ConsoleLogger<Category extends string> implements StateLogger<Category> {

        /**
         * Initializes a new instance of ConsoleLogger.
         * @param category - The logging category (typically a class or module name).
         * @param minLevel - The threshold level below which logs are ignored.
         */
        public constructor(
            public readonly category: Category,
            private readonly minLevel: LogLevel = LogLevel.Trace
        ) {}

        /**
         * Begins a logical operation scope. (No-op in this simple console implementation).
         * @param _state - The scope context.
         * @returns A callback to end the scope.
         */
        beginScope<State>(_state: State): StateLogger.EndScope {
            return () => {};
        }

        /**
         * Evaluates whether a given level meets the configured minimum threshold.
         * @param logLevel - The level to check.
         * @returns `true` if it meets or exceeds the threshold.
         */
        isEnabled(logLevel: LogLevel): boolean {
            return LogLevel.compare(logLevel, this.minLevel) >= 0;
        }

        /**
         * Helper to format the current time as `HH:mm:ss.SSS`.
         * @returns The exact current timestamp.
         */
        private getTimestamp(): string {
            const now = new Date();
            const hh = now.getHours().toString().padStart(2, '0');
            const mm = now.getMinutes().toString().padStart(2, '0');
            const ss = now.getSeconds().toString().padStart(2, '0');
            const ms = now.getMilliseconds().toString().padStart(3, '0');
            return `${hh}:${mm}:${ss}.${ms}`;
        }

        /**
         * Logs the state to the console using the standard environment log streams.
         * @param logLevel - Severity level of the log.
         * @param state - The payload to be formatted.
         * @param error - Optional error.
         * @param formatter - Formatter function to resolve the state into a printable string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void {
            if (!this.isEnabled(logLevel)) {
                return;
            }

            const message = formatter(state, error);
            
            // Includes the timestamp in the prefix
            const prefix = `[${this.getTimestamp()}][${LogLevel.display(logLevel)}][${this.category}]`;

            switch (logLevel) {
                case LogLevel.Trace:
                case LogLevel.Debug:
                    console.debug(`${prefix} ${message}`);
                    break;
                case LogLevel.Info:
                    console.info(`${prefix} ${message}`);
                    break;
                case LogLevel.Warning:
                    console.warn(`${prefix} ${message}`);
                    break;
                case LogLevel.Error:
                case LogLevel.Fatal:
                    console.error(`${prefix} ${message}`);
                    break;
            }
        }
    }

    /**
     * A central namespace containing built-in LoggerProvider factories.
     */
    export namespace LogTo {
        /**
         * Creates a standard LoggerProvider that outputs logs to the browser or Node console.
         * @param minLevel - The minimum severity level required for a message to be logged (defaults to `trace`).
         * @returns A factory function that constructs `ConsoleLogger` instances per category.
         */
        export function Console(minLevel: LogLevel = LogLevel.Trace): LoggerProvider {
            return <Category extends string>(categoryName: Category) => new ConsoleLogger(categoryName, minLevel);
        }
    }

    /**
     * A static global facade for the logging system.
     * By default, this is initialized to a `NoOpLogger` meaning no output is generated. 
     * Assign a fully configured `Logger` from `LoggerFactory.Default` to `Log.logger` 
     * to wire the entire application to your providers.
     */
    export namespace Log {

        /** 
         * The global logger instance used by all static methods in this namespace. 
         */
        export let logger: Logger<any> = new NoOpLogger("Global");

        /** Logs a formatted message using an explicit log level. */
        export function message(level: LogLevel, message: string, args?: Record<string, any>): void;
        /** Logs a formatted message using an explicit log level. */
        export function message(level: LogLevel, message: string, ...args: any[]): void;
        export function message(level: LogLevel, message: string, ...args: unknown[]): void {
            (logger.log as any)(level, message, ...args);
        }

        /** Logs a trace-level message. */
        export function trace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        export function trace(message: string, ...args: any[]): void;
        export function trace(message: string, ...args: unknown[]): void {
            (logger.logTrace as any)(message, ...args);
        }

        /** Logs a debug-level message. */
        export function debug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        export function debug(message: string, ...args: any[]): void;
        export function debug(message: string, ...args: unknown[]): void {
            (logger.logDebug as any)(message, ...args);
        }

        /** Logs an info-level message. */
        export function info(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        export function info(message: string, ...args: any[]): void;
        export function info(message: string, ...args: unknown[]): void {
            (logger.logInfo as any)(message, ...args);
        }

        /** Logs a warning-level message. */
        export function warning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        export function warning(message: string, ...args: any[]): void;
        export function warning(message: string, ...args: unknown[]): void {
            (logger.logWarning as any)(message, ...args);
        }

        /** Logs an error-level message. */
        export function error(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        export function error(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        export function error(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        export function error(error: Error, message: string, ...args: any[]): void;
        export function error(...args: unknown[]): void {
            (logger.logError as any)(...args);
        }

        /** Logs a fatal-level message. */
        export function fatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        export function fatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        export function fatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        export function fatal(error: Error, message: string, ...args: any[]): void;
        export function fatal(...args: unknown[]): void {
            (logger.logFatal as any)(...args);
        }
    }

    /**
     * Represents a unique string discriminator key used to differentiate multiple implementations
     * of the same `ServiceType` token in keyed registrations.
     */
    export type ServiceKey = string;

    /**
     * Defines the lifecycle policy governing how a service is created, cached, and shared within the DI container.
     * 
     * - `'singleton'`: Instantiated once per root container. Shared globally across all scopes and singletons.
     * - `'scoped'`: Instantiated once per `ServiceScope`. Shared locally within the active scope, and invalid to resolve from the root container.
     * - `'transient'`: Instantiated upon every resolution request. Never cached.
     */
    export type ServiceLifetime = 'singleton' | 'transient' | 'scoped';

    /**
     * A branded symbol uniquely representing a service contract, preserving compile-time type information.
     *
     * @template T The expected type of the resolved service.
     */
    export type ServiceType<T> = symbol & { readonly __type: T; };

    /**
     * Creates a strongly-typed `ServiceType` token branded to `TService` and registers its metadata.
     *
     * @template TService The contract type resolved by this token.
     * @param name The service's descriptive name, for better tracing.
     * @returns The branded `ServiceType<TService>` token.
     */
    export function ServiceType<TService>(name?: string): ServiceType<TService>;

    /**
     * Creates a strongly-typed `ServiceType` token branded to `TService` and registers its metadata.
     *
     * @template TService The contract type resolved by this token.
     * @param options Optional metadata (name, description, module, etc.).
     * @returns The branded `ServiceType<TService>` token.
     */
    export function ServiceType<TService>(options?: ServiceTypeOptions): ServiceType<TService>;

    export function ServiceType<TService>(optionsOrName?: ServiceTypeOptions | string): ServiceType<TService>
    {
        const options = typeof optionsOrName === "string"
            ? { name: optionsOrName }
            : optionsOrName;
        const type = Symbol(options?.name) as ServiceType<TService>;
        ServiceTypeMetadata.register({ typeId: type, ...options })
        return type;
    }

    export namespace ServiceType {
        export type Options = ServiceTypeOptions;
        export type Metadata = ServiceTypeMetadata;
        export const Metadata = ServiceTypeMetadata;
    }

    /**
     * Factory function responsible for instantiating a non-keyed service.
     *
     * @template T The service interface or class type being produced.
     * @param sp The active `ServiceProvider` instance used to resolve dependencies.
     * @returns The instantiated service instance.
     */
    export type ServiceFactory<T> = (sp: ServiceProvider) => T;

    /**
     * Factory function responsible for instantiating a keyed service.
     *
     * @template T The service interface or class type being produced.
     * @param sp The active `ServiceProvider` instance used to resolve dependencies.
     * @param key The discriminator key passed during resolution or registration.
     * @returns The instantiated service instance.
     */
    export type KeyedServiceFactory<T> = (sp: ServiceProvider, key: ServiceKey) => T;

    /**
     * Represents the configuration and registration blueprint of a service within the container.
     * 
     * @template T The service contract type.
     */
    export type ServiceDescriptor<T> = {
        /** The token uniquely identifying the service type. */
        type: ServiceType<T>;
        /** Optional discriminator key for keyed services, or null for non-keyed default services. */
        key: ServiceKey | null;
        /** Cached instance for singletons, or null if uninstantiated / non-singleton. */
        instance: T | null;
        /** Lifetime policy governing instantiation and caching. */
        lifetime: ServiceLifetime;
        /** Factory responsible for creating instances of the service. */
        factory: ServiceFactory<T> | KeyedServiceFactory<T>;
    };

    export namespace ServiceDescriptor {

        /**
         * Creates a service descriptor with an explicit lifetime and factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param lifetime The service lifetime ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the service.
         * @returns A configured `ServiceDescriptor`.
         */
        export function create<TService>(
            type: ServiceType<TService>,
            lifetime: ServiceLifetime,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: lifetime,
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a singleton service descriptor with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param instance The singleton service instance.
         * @returns A singleton `ServiceDescriptor`.
         */
        export function singleton<TService>(
            type: ServiceType<TService>,
            instance: TService,
        ): ServiceDescriptor<TService>;

        /**
         * Creates a singleton service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the singleton.
         * @returns A singleton `ServiceDescriptor`.
         */
        export function singleton<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService>;

        export function singleton<TService>(
            type: ServiceType<TService>,
            instanceOrFactory: TService | ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            const [factory, instance] = typeof instanceOrFactory === "function"
                ? [instanceOrFactory, null]
                : [() => instanceOrFactory, instanceOrFactory];
            return {
                type: type,
                key: null,
                lifetime: "singleton",
                factory: factory as ServiceFactory<TService>,
                instance: instance,
            };
        }

        /**
         * Creates a scoped service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the scoped service.
         * @returns A scoped `ServiceDescriptor`.
         */
        export function scoped<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: "scoped",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a transient service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the transient service.
         * @returns A transient `ServiceDescriptor`.
         */
        export function transient<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: "transient",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed service descriptor with an explicit lifetime and keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param lifetime The service lifetime ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the keyed service.
         * @returns A keyed `ServiceDescriptor`.
         */
        export function createKeyed<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            lifetime: ServiceLifetime,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: lifetime,
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed singleton service descriptor with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param instance The singleton service instance.
         * @returns A keyed singleton `ServiceDescriptor`.
         */
        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            instance: TService,
        ): ServiceDescriptor<TService>;

        /**
         * Creates a keyed singleton service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed singleton.
         * @returns A keyed singleton `ServiceDescriptor`.
         */
        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService>;

        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            instanceOrFactory: TService | KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            const [factory, instance] = typeof instanceOrFactory === "function"
                ? [instanceOrFactory, null]
                : [() => instanceOrFactory, instanceOrFactory];
            return {
                type: type,
                key: key,
                lifetime: "singleton",
                factory: factory as KeyedServiceFactory<TService>,
                instance: instance,
            };
        }

        /**
         * Creates a keyed scoped service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed scoped service.
         * @returns A keyed scoped `ServiceDescriptor`.
         */
        export function keyedScoped<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: "scoped",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed transient service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed transient service.
         * @returns A keyed transient `ServiceDescriptor`.
         */
        export function keyedTransient<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: "transient",
                factory: factory,
                instance: null,
            };
        }
    }

    /**
     * Represents an isolated lifetime boundary for scoped services.
     * 
     * Implements both synchronous `Disposable` and asynchronous `AsyncDisposable` contracts.
     * Disposing the scope tears down all instantiated scoped services in reverse resolution order.
     */
    export type ServiceScope = Disposable & AsyncDisposable & {
        /**
         * The scoped `ServiceProvider` instance whose resolutions are isolated to this scope.
         */
        readonly provider: ServiceProvider;
    };

    export namespace ServiceScope {
        /**
         * Built-in token representing the active `ServiceScope`.
         * Resolves to `null` if queried directly from the root container.
         */
        export const Type = ServiceType<ServiceScope>({ 
            name: "ServiceScope", 
            description: "Current lifetime scope for scoped dependencies", 
            module: "DependencyInjection" 
        });
    }

    /**
     * Factory service responsible for spawning new lifetime scopes.
     * Typically resolved via `ServiceType.ServiceScopeFactory`.
     */
    export type ServiceScopeFactory = {
        /**
         * Creates a new `ServiceScope`.
         * Scoped services resolved through the returned scope's provider are isolated to this scope.
         *
         * @returns A fresh `ServiceScope` instance.
         */
        createScope: () => ServiceScope;
    };

    export namespace ServiceScopeFactory {
        /**
         * Built-in token representing the `ServiceScopeFactory`.
         */
        export const Type = ServiceType<ServiceScopeFactory>({ 
            name: "ServiceScopeFactory", 
            description: "Factory used to create new ServiceScopes", 
            module: "DependencyInjection" 
        });
    }

    /**
     * The core service resolution interface responsible for locating and instantiating dependencies.
     */
    export type ServiceProvider = {

        /**
         * Resolves all registered implementations of a given service type.
         * Returns an empty array if no implementations are registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns An array containing all resolved service instances in order of registration.
         */
        getAll<T>(type: ServiceType<T>): T[];

        /**
         * Attempts to resolve a keyed service.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @param key The discriminator key.
         * @returns The resolved service instance, or `null` if not registered.
         */
        findKeyed<T>(type: ServiceType<T>, key: ServiceKey): T | null;

        /**
         * Resolves a required keyed service. Throws if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @param key The discriminator key.
         * @returns The resolved service instance.
         * @throws {Error} If the keyed service is not registered.
         */
        getKeyed<T>(type: ServiceType<T>, key: ServiceKey): T;

        /**
         * Returns a `KeyedServiceProvider` view where all resolutions default to using the specified key.
         *
         * @param key The discriminator key to bind to the view.
         * @returns A keyed service provider view.
         */
        withKey(key: ServiceKey): KeyedServiceProvider;

        /**
         * Attempts to resolve a service. Returns `null` if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns The resolved service instance, or `null`.
         */
        find<T>(type: ServiceType<T>): T | null;

        /**
         * Attempts to resolve 2 services simultaneously as a positional tuple.
         *
         * @returns A tuple of resolved instances, where missing services are `null`.
         */
        find<T1, T2>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>)
            : [T1 | null, T2 | null];

        /** Attempts to resolve 3 services simultaneously as a positional tuple. */
        find<T1, T2, T3>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>)
            : [T1 | null, T2 | null, T3 | null];

        /** Attempts to resolve 4 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>)
            : [T1 | null, T2 | null, T3 | null, T4 | null];

        /** Attempts to resolve 5 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null];

        /** Attempts to resolve 6 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null];

        /** Attempts to resolve 7 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null];

        /** Attempts to resolve 8 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7, T8>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null];

        /** Attempts to resolve 9 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7, T8, T9>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>,
            type9: ServiceType<T9>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null, T9 | null];
        
        /**
         * Resolves a required service. Throws if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns The resolved service instance.
         * @throws {Error} If the service is not registered.
         */
        get<T>(type: ServiceType<T>): T;

        /**
         * Resolves 2 required services simultaneously as a positional tuple.
         *
         * @returns A strongly-typed tuple containing both resolved services.
         * @throws {Error} If any of the services are not registered.
         */
        get<T1, T2>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>)
            : [T1, T2];

        /** Resolves 3 required services simultaneously as a positional tuple. */
        get<T1, T2, T3>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>)
            : [T1, T2, T3];

        /** Resolves 4 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>)
            : [T1, T2, T3, T4];

        /** Resolves 5 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>)
            : [T1, T2, T3, T4, T5];

        /** Resolves 6 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>)
            : [T1, T2, T3, T4, T5, T6];

        /** Resolves 7 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>)
            : [T1, T2, T3, T4, T5, T6, T7];

        /** Resolves 8 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7, T8>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>)
            : [T1, T2, T3, T4, T5, T6, T7, T8];

        /** Resolves 9 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7, T8, T9>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>,
            type9: ServiceType<T9>)
            : [T1, T2, T3, T4, T5, T6, T7, T8, T9];
    };

    /**
     * A `ServiceProvider` view bound to a specific `ServiceKey`.
     * Calls to `find` and `get` resolve implementations registered with this key.
     */
    export type KeyedServiceProvider = {

        /** Resolves all registered implementations matching this key. */
        getAll<T>(type: ServiceType<T>): T[];

        /** Attempts to resolve a service with the bound key. Returns `null` if not found. */
        find<T>(type: ServiceType<T>): T | null;
        find<T1, T2>(type1: ServiceType<T1>, type2: ServiceType<T2>): [T1 | null, T2 | null];
        find<T1, T2, T3>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>): [T1 | null, T2 | null, T3 | null];
        find<T1, T2, T3, T4>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>): [T1 | null, T2 | null, T3 | null, T4 | null];
        find<T1, T2, T3, T4, T5>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null];
        find<T1, T2, T3, T4, T5, T6>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null];
        find<T1, T2, T3, T4, T5, T6, T7>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null];
        find<T1, T2, T3, T4, T5, T6, T7, T8>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null];
        find<T1, T2, T3, T4, T5, T6, T7, T8, T9>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>, type9: ServiceType<T9>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null, T9 | null];
        
        /** Resolves a required service with the bound key. Throws if not found. */
        get<T>(type: ServiceType<T>): T;
        get<T1, T2>(type1: ServiceType<T1>, type2: ServiceType<T2>): [T1, T2];
        get<T1, T2, T3>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>): [T1, T2, T3];
        get<T1, T2, T3, T4>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>): [T1, T2, T3, T4];
        get<T1, T2, T3, T4, T5>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>): [T1, T2, T3, T4, T5];
        get<T1, T2, T3, T4, T5, T6>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>): [T1, T2, T3, T4, T5, T6];
        get<T1, T2, T3, T4, T5, T6, T7>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>): [T1, T2, T3, T4, T5, T6, T7];
        get<T1, T2, T3, T4, T5, T6, T7, T8>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>): [T1, T2, T3, T4, T5, T6, T7, T8];
        get<T1, T2, T3, T4, T5, T6, T7, T8, T9>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>, type9: ServiceType<T9>): [T1, T2, T3, T4, T5, T6, T7, T8, T9];
    };

    function formatService(type: ServiceType<any>, key?: ServiceKey | null): string {
        const meta = ServiceType.Metadata.get(type);
        const name = meta?.name ?? type.description ?? "UnknownService";
        const mod = meta?.module ? ` in [${meta.module}]` : "";
        const keyStr = key ? ` (keyed: '${key}')` : "";
        return `'${name}'${keyStr}${mod}`;
    }

    // TODO: add options (i.e. optionally validate creation of every type once during provider creation)
    function createProvider(descriptors: ServiceDescriptor<unknown>[]): ServiceProvider {

        function createScope(isRoot: boolean): ServiceScope {

            const _descriptors = descriptors;
            const _resolutionStack = new Set<string>();
            const _scopedCache = new Map<ServiceDescriptor<unknown>, unknown>();
            const _scopedInstances: unknown[] = [];

            let scopeInstance: ServiceScope;

            const _serviceScopeFactoryInstance: ServiceScopeFactory = {
                createScope: () => createScope(false),
            };

            function findDescriptor<T>(typeId: symbol, key?: ServiceKey | null): ServiceDescriptor<T> | null {
                if (key !== undefined && key !== null) {
                    for (let i = _descriptors.length - 1; i >= 0; i--) {
                        const d = _descriptors[i];
                        if (d.type === typeId && d.key === key) {
                            return d as ServiceDescriptor<T>;
                        }
                    }
                    return null;
                }

                let fallbackKeyed: ServiceDescriptor<T> | null = null;
                for (let i = _descriptors.length - 1; i >= 0; i--) {
                    const d = _descriptors[i];
                    if (d.type === typeId) {
                        if (d.key === null) {
                            return d as ServiceDescriptor<T>;
                        }
                        if (fallbackKeyed === null) {
                            fallbackKeyed = d as ServiceDescriptor<T>;
                        }
                    }
                }

                return fallbackKeyed;
            }

            function findAllDescriptors<T>(typeId: symbol, key?: ServiceKey | null): ServiceDescriptor<T>[] {
                const matches: ServiceDescriptor<T>[] = [];
                for (let i = 0; i < _descriptors.length; i++) {
                    const d = _descriptors[i];
                    if (key !== undefined && key !== null) {
                        if (d.type === typeId && d.key === key) {
                            matches.push(d as ServiceDescriptor<T>);
                        }
                    } else {
                        if (d.type === typeId) {
                            matches.push(d as ServiceDescriptor<T>);
                        }
                    }
                }
                return matches;
            }

            function instantiateDescriptor<T>(descriptor: ServiceDescriptor<T>, currentProvider: ServiceProvider): T {
                const resolutionKey = descriptor.key !== null 
                    ? `${String(descriptor.type)}#${descriptor.key}` 
                    : String(descriptor.type);

                if (_resolutionStack.has(resolutionKey)) {
                    const chain = Array.from(_resolutionStack).join(' -> ');
                    throw new Error(`Circular dependency detected: ${chain} -> ${resolutionKey}`);
                }

                function instantiate(trackInScoped: boolean): T {
                    _resolutionStack.add(resolutionKey);

                    let created: T;
                    if (descriptor.key === null) {
                        created = (descriptor.factory as ServiceFactory<T>)(currentProvider);
                    } else {
                        created = (descriptor.factory as KeyedServiceFactory<T>)(currentProvider, descriptor.key);
                    }

                    _resolutionStack.delete(resolutionKey);

                    if (trackInScoped) {
                        _scopedInstances.push(created);
                    }

                    return created;
                }

                if (descriptor.lifetime === "singleton") {
                    if (descriptor.instance !== null) return descriptor.instance;
                    descriptor.instance = instantiate(false);
                    return descriptor.instance;
                }

                if (descriptor.lifetime === "scoped") {
                    if (isRoot) {
                        throw new Error(`Cannot resolve scoped service ${formatService(descriptor.type, descriptor.key)} from the root ServiceProvider.`);
                    }
                    if (_scopedCache.has(descriptor as any)) {
                        return _scopedCache.get(descriptor as any) as T;
                    }
                    const created = instantiate(true);
                    _scopedCache.set(descriptor as any, created);
                    return created;
                }

                return instantiate(false);
            }

            function getService<T>(typeId: symbol, currentProvider: ServiceProvider, key?: ServiceKey | null): T | null {
                if (typeId === ServiceScopeFactory.Type) {
                    return _serviceScopeFactoryInstance as unknown as T;
                }
                if (typeId === ServiceScope.Type) {
                    return isRoot ? null : (scopeInstance as unknown as T);
                }
                if (typeId === ServiceProvider.Type) {
                    return currentProvider as unknown as T;
                }

                const descriptor = findDescriptor<T>(typeId, key);
                if (!descriptor) return null;

                return instantiateDescriptor(descriptor, currentProvider);
            }

            function getAllServices<T>(typeId: symbol, currentProvider: ServiceProvider, key?: ServiceKey | null): T[] {
                const matchedDescriptors = findAllDescriptors<T>(typeId, key);
                return matchedDescriptors.map(d => instantiateDescriptor(d, currentProvider));
            }

            function createProviderView(fixedKey: ServiceKey | null): ServiceProvider {

                const view: ServiceProvider = {

                    find: ((...types: ServiceType<any>[]): any => {
                        if (types.length === 1) {
                            return getService(types[0], view, fixedKey);
                        }
                        return types.map(t => getService(t, view, fixedKey));
                    }) as any,

                    findKeyed: <T>(type: ServiceType<T>, key: ServiceKey): T | null => {
                        return getService<T>(type, view, key);
                    },

                    get: ((...types: ServiceType<any>[]): any => {
                        const resolveSingle = (t: ServiceType<any>, key: ServiceKey | null) => {
                            const service = getService(t, view, key);
                            if (!service) {
                                throw new Error(`Service ${formatService(t, key)} not registered.`);
                            }
                            return service;
                        };

                        if (types.length === 1) {
                            return resolveSingle(types[0], fixedKey);
                        }
                        return types.map(t => resolveSingle(t, fixedKey));
                    }) as any,

                    getKeyed: <T>(type: ServiceType<T>, key: ServiceKey): T => {
                        const service = getService<T>(type, view, key);
                        if (!service) {
                            throw new Error(`Service ${formatService(type, key)} not registered.`);
                        }
                        return service;
                    },

                    getAll: <T>(type: ServiceType<T>): T[] => {
                        return getAllServices(type, view, fixedKey);
                    },

                    withKey: (key: ServiceKey): KeyedServiceProvider => {
                        return createProviderView(key);
                    },
                };

                return view;
            }

            const provider = createProviderView(null);

            const dispose = () => {
                for (let i = _scopedInstances.length - 1; i >= 0; i--) {
                    Disposable.tryDispose(_scopedInstances[i]);
                }
            };

            const disposeAsync = async () => {
                for (let i = _scopedInstances.length - 1; i >= 0; i--) {
                    await AsyncDisposable.tryDisposeAsync(_scopedInstances[i]);
                }
            };

            scopeInstance = {
                provider,
                [Disposable.dispose]: dispose,
                [AsyncDisposable.disposeAsync]: disposeAsync,
            };
            return scopeInstance;
        }

        return createScope(true).provider;
    }

    export namespace ServiceProvider {
        /**
         * Compiles an array of service descriptors into a root `ServiceProvider`.
         *
         * @param descriptors The configured service descriptors.
         * @returns The root `ServiceProvider` instance.
         */
        export const create = createProvider;

        /**
         * Built-in token representing the active `ServiceProvider`.
         */
        export const Type = ServiceType<ServiceProvider>({ 
            name: "ServiceProvider", 
            description: "The active dependency injection container", 
            module: "DependencyInjection" 
        });
    };

    /**
     * Fluent builder used to configure and register service descriptors before compiling a `ServiceProvider`.
     */
    export type ServiceCollection = {

        /** The list of registered service descriptors configured so far. */
        descriptors: ServiceDescriptor<unknown>[];

        /**
         * Compiles the collection of service descriptors into a root `ServiceProvider`.
         *
         * @returns A new root `ServiceProvider`.
         */
        build: () => ServiceProvider;

        /**
         * Appends an existing `ServiceDescriptor` to the collection.
         *
         * @template TService The service contract type.
         * @param descriptor The descriptor to register.
         * @returns The collection builder instance for chaining.
         */
        add<TService>(descriptor: ServiceDescriptor<TService>): ServiceCollection;

        /**
         * Registers a service with an explicit lifetime policy and factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param lifetime The lifetime policy ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the service.
         * @returns The collection builder instance for chaining.
         */
        add<TService>(type: ServiceType<TService>, lifetime: ServiceLifetime, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a singleton service with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param instance The singleton instance.
         * @returns The collection builder instance for chaining.
         */
        addSingleton<TService>(type: ServiceType<TService>, instance: TService): ServiceCollection;

        /**
         * Registers a singleton service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the singleton.
         * @returns The collection builder instance for chaining.
         */
        addSingleton<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a scoped service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the scoped service.
         * @returns The collection builder instance for chaining.
         */
        addScoped<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a transient service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the transient service.
         * @returns The collection builder instance for chaining.
         */
        addTransient<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed service with an explicit lifetime policy and keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param lifetime The lifetime policy ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the keyed service.
         * @returns The collection builder instance for chaining.
         */
        addKeyed<TService>(type: ServiceType<TService>, key: ServiceKey, lifetime: ServiceLifetime, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed singleton service with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param instance The singleton instance.
         * @returns The collection builder instance for chaining.
         */
        addKeyedSingleton<TService>(type: ServiceType<TService>, key: ServiceKey, instance: TService): ServiceCollection;

        /**
         * Registers a keyed singleton service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed singleton.
         * @returns The collection builder instance for chaining.
         */
        addKeyedSingleton<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed scoped service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed scoped service.
         * @returns The collection builder instance for chaining.
         */
        addKeyedScoped<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed transient service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed transient service.
         * @returns The collection builder instance for chaining.
         */
        addKeyedTransient<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;
    };

    function createCollection(): ServiceCollection {

        const _descriptors: ServiceDescriptor<unknown>[] = [];

        function addInternal(descriptorOrType: any, lifetime: any, factory: any) {
            if (typeof descriptorOrType === "symbol") {
                _descriptors.push(ServiceDescriptor.create(descriptorOrType as ServiceType<unknown>, lifetime, factory));
            }
            else {
                _descriptors.push(descriptorOrType);
            }
            return builder;
        };

        const builder: ServiceCollection = {
            descriptors: _descriptors,

            add: addInternal as any,

            addSingleton(type, instanceOrFactory) {
                _descriptors.push(ServiceDescriptor.singleton(type, instanceOrFactory));
                return this;
            },

            addScoped(type, factory) {
                _descriptors.push(ServiceDescriptor.scoped(type, factory));
                return this;
            },

            addTransient(type, factory) {
                _descriptors.push(ServiceDescriptor.transient(type, factory));
                return this;
            },

            addKeyed(type, key, lifetime, factory) {
                _descriptors.push(ServiceDescriptor.createKeyed(type, key, lifetime, factory));
                return this;
            },

            addKeyedSingleton(type, key, instanceOrFactory) {
                _descriptors.push(ServiceDescriptor.keyedSingleton(type, key, instanceOrFactory));
                return this;
            },

            addKeyedScoped(type, key, factory) {
                _descriptors.push(ServiceDescriptor.keyedScoped(type, key, factory));
                return this;
            },

            addKeyedTransient(type, key, factory) {
                _descriptors.push(ServiceDescriptor.keyedTransient(type, key, factory));
                return this;
            },

            build: () => ServiceProvider.create(_descriptors),
        };

        return builder as ServiceCollection;
    }

    export namespace ServiceCollection {
        /**
         * Creates a new, empty `ServiceCollection` to begin configuring service registrations.
         *
         * @returns An empty `ServiceCollection` instance.
         */
        export const create = createCollection;
    }

    export type Validation<T> = (entry: T, context?: Validation.Context) => Validation.Result;

    export namespace Validation {

        export type ErrorLike = string | ErrorDefinition | Error;

        export type ErrorDefinition = {
            message: string;
            property?: string;
            code?: string;
            attempted?: any;
            state?: any;
            severity?: Severity;
        }

        export type Error = {
            /** The error message */
            readonly message: string;
            /** The name of the property */
            readonly property?: string;
            /** The property value that caused the failure */
            readonly attempted?: unknown;
            /** Custom state associated with the failure */
            readonly state?: unknown;
            /** Custom severity level associated with the failure */
            readonly severity: Severity;
            /** The code that uniquely identifies the error type */
            readonly code?: string;
        }

        export type Result = {
            readonly errors: Error[];
            readonly isValid: boolean;
        }

        export type Severity = "error" | "warning" | "info";

        export type MessageFormatter = (error: Error) => string | void;
        export type ErrorInterceptor = (error: Error) => Error | void;
        export type ResultInterceptor = (error: Result) => Result | void;

        export type Unsubscriber = () => void;

        /**
         * The pipeline should always be 'message formatter' -> 'error interceptor' -> 'result interceptor'
         */
        export type Context = {

            failure(error: ErrorLike, ...errors: ErrorLike[]): Result;
            failure(errors: ErrorLike[]): Result;

            /** User defined state to allow identifying and managing multiple contexts */
            readonly state: unknown;

            readonly addFormatter: (formatter: MessageFormatter) => Unsubscriber;
            readonly addErrorInterceptor: (interceptor: ErrorInterceptor) => Unsubscriber;
            readonly addResultInterceptor: (interceptor: ResultInterceptor) => Unsubscriber;

            readonly messageFor: (error: Error) => string;
            readonly errorFor: (error: Error) => Error;
            readonly resultFor: (error: Result) => Result;

            readonly success: () => Result;
            readonly error: (def: ErrorDefinition | string) => Error
        }

        export type GlobalContext = Validation.Context & {
            createContext: (state: unknown) => Validation.Context;
        };
    }

    const createContext = (state: unknown): Validation.Context => {

        const _formatters: Set<Validation.MessageFormatter> = new Set();
        const _errorInterceptors: Set<Validation.ErrorInterceptor> = new Set();
        const _resultInterceptors: Set<Validation.ResultInterceptor> = new Set();

        function addFormatter(formatter: Validation.MessageFormatter): Validation.Unsubscriber {
            _formatters.add(formatter);
            return () => _formatters.delete(formatter);
        }
        function addErrorInterceptor(interceptor: Validation.ErrorInterceptor): Validation.Unsubscriber {
            _errorInterceptors.add(interceptor);
            return () => _errorInterceptors.delete(interceptor);
        }
        function addResultInterceptor(interceptor: Validation.ResultInterceptor): Validation.Unsubscriber {
            _resultInterceptors.add(interceptor);
            return () => _resultInterceptors.delete(interceptor);
        }

        function messageFor(error: Validation.Error): string {
            for (const formatter of _formatters) {
                const msg = formatter(error);
                if (msg !== undefined && msg !== null) {
                    return msg;
                }
            }
            return error.message;
        }
        function errorFor(error: Validation.Error): Validation.Error {
            for (const interceptor of _errorInterceptors) {
                const intercepted = interceptor(error);
                if (intercepted !== undefined && intercepted !== null) {
                    return intercepted;
                }
            }
            return error;
        }
        function resultFor(result: Validation.Result): Validation.Result {
            for (const interceptor of _resultInterceptors) {
                const intercepted = interceptor(result);
                if (intercepted !== undefined && intercepted !== null) {
                    return intercepted;
                }
            }
            return result;
        }

        function createResult(errors: Validation.Error[]): Validation.Result {
            return resultFor({
                errors,
                get isValid() { return errors.length === 0; }
            });
        }

        function createFailure(error: Validation.ErrorLike | Validation.ErrorLike[], ...errors: Validation.ErrorLike[]): Validation.Result {

            const allErrors: Validation.ErrorLike[] = [];

            if (Array.isArray(error)) {
                // TODO: Verify this constraint
                if (error.length === 0) {
                    throw new Error("Cannot create a failed validation result without errors");
                }
                allErrors.push(...error);
            }
            else {
                allErrors.push(error);
            }

            allErrors.push(...errors);

            return createResult(allErrors.map(createError));
        }

        function createSuccess(): Validation.Result {
            return createResult([]);
        };

        function createError(def: Validation.ErrorLike): Validation.Error {
            const base: Validation.ErrorDefinition = {
                message: "",
                severity: "error",
            };
            if (typeof def === 'string') {
                base.message = def;
            }
            else {
                base.message = def.message;
                base.property = def.property;
                base.attempted = def.attempted;
                base.state = def.state;
                base.code = def.code;
                base.severity = def.severity ?? base.severity;
            }
            base.message = messageFor(base as Validation.Error);
            return errorFor(base as Validation.Error);
        };

        return {

            state,

            addFormatter,
            addErrorInterceptor,
            addResultInterceptor,

            messageFor,
            errorFor,
            resultFor,

            failure: createFailure,
            success: createSuccess,
            error: createError,

        };
    }

    /** 
     * A global `Validation.Context`.
     * Used as fallback when no other is specified at the Validation<T> level.
     * Exposes a `createContext` method to create custom ones with a unique state as identifier.
     */
    export const Validation: Validation.GlobalContext = {
        ...createContext(undefined),
        createContext,
    } as const;

    type ValidatorComplement = {
        readonly CODE: string;
    };

    function withCode<T extends Function>(
        validator: T,
        code: string
    ): T & ValidatorComplement {
        return Object.defineProperty(validator, "CODE", {
            value: code,
            writable: false,
            enumerable: true,
        }) as T & ValidatorComplement;
    }

    /**
     * Aggregated namespace of all built-in {@link Validation} validators and combinators.
     */
    export namespace Validate {
        export const email = withCode(validation_email, EMAIL_VALIDATION_ERROR_CODE);
        export const inRange = withCode(validation_inRange, IN_RANGE_VALIDATION_ERROR_CODE);
        export const ipAddress = withCode(validation_ipAddress, IP_ADDRESS_VALIDATION_ERROR_CODE);
        export const length = withCode(validation_length, LENGTH_VALIDATION_ERROR_CODE);
        export const noneOf = withCode(validation_noneOf, NONE_OF_VALIDATION_ERROR_CODE);
        export const notEmpty = withCode(validation_notEmpty, NOT_EMTPY_VALIDATION_ERROR_CODE);
        export const oneOf = withCode(validation_oneOf, ONE_OF_VALIDATION_ERROR_CODE);
        export const required = withCode(validation_required, REQUIRED_VALIDATION_ERROR_CODE);

        export const all = validation_all;
        export const filter = validation_filter;
        export const first = validation_first;
        export const forEach = validation_forEach;
        export const field = validation_field;
        export const select = validation_select;
    }

}

export import TypeMetadata = Stb.TypeMetadata;
export import Type = Stb.Type;
export import TypeRegistry = Stb.TypeRegistry;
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
export import Time = Stb.Time;
export import Toggle = Stb.Toggle;
export import assert = Stb.assert;
export import assertFalse = Stb.assertFalse;
export import Observer = Stb.Observer;
export import Formatter = Stb.Formatter;
export import DefaultStringBuffer = Stb.DefaultStringBuffer;
export import ArrayStringBuffer = Stb.ArrayStringBuffer;
export import Uint8StringBuffer = Stb.Uint8StringBuffer;
export import Uint16StringBuffer = Stb.Uint16StringBuffer;
export import StringBuffer = Stb.StringBuffer;
export import StringBuilder = Stb.StringBuilder;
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
export import HttpClient = Stb.HttpClient;
export import IdentityService = Stb.IdentityService;
export import StorageKey = Stb.StorageKey;
export import StorageService = Stb.StorageService;
export import ResourceEntry = Stb.ResourceEntry;
export import ResourceManager = Stb.ResourceManager;
export import Resources = Stb.Resources;
export import SettingsManager = Stb.SettingsManager;
export import StaticFetchSource = Stb.StaticFetchSource;
export import GroupLogger = Stb.GroupLogger;
export import ExtendedLogger = Stb.ExtendedLogger;
export import NoOpLogger = Stb.NoOpLogger;
export import ConsoleLogger = Stb.ConsoleLogger;
export import ServiceType = Stb.ServiceType;
export import Validation = Stb.Validation;
export import Disposable = Stb.Disposable;
export import AsyncDisposable = Stb.AsyncDisposable;
export import Enum = Stb.Enum;
export import Check = Stb.Check;
export import Assert = Stb.Assert;
export import Serializer = Stb.Serializer;
export import Serialize = Stb.Serialize;
export import Formattable = Stb.Formattable;
export import Format = Stb.Format;
export import Maybe = Stb.Maybe;
export import Attempt = Stb.Attempt;
export import Results = Stb.Results;
export import Nest = Stb.Nest;
export import Schema = Stb.Schema;
export import Template = Stb.Template;
export import Guid = Stb.Guid;
export import Timestamp = Stb.Timestamp;
export import SettingsKey = Stb.SettingsKey;
export import LogLevel = Stb.LogLevel;
export import MessageFormatter = Stb.MessageFormatter;
export import LoggerFactory = Stb.LoggerFactory;
export import LogTo = Stb.LogTo;
export import Log = Stb.Log;
export import ServiceDescriptor = Stb.ServiceDescriptor;
export import ServiceScope = Stb.ServiceScope;
export import ServiceScopeFactory = Stb.ServiceScopeFactory;
export import ServiceProvider = Stb.ServiceProvider;
export import ServiceCollection = Stb.ServiceCollection;
export import Validate = Stb.Validate;
export type TypeMetadataRegistrationOptions<TBase = any> = Stb.TypeMetadataRegistrationOptions<TBase>;
export type TypePrimitive = Stb.TypePrimitive;
export type PrototypeSource<T = any> = Stb.PrototypeSource<T>;
export type Typed<T = unknown> = Stb.Typed<T>;
export type TypeOptions<TBase = any> = Stb.TypeOptions<TBase>;
export type TypeRegistryMatch<TValue> = Stb.TypeRegistryMatch<TValue>;
export type TypeRegistryResolveOptions = Stb.TypeRegistryResolveOptions;
export type ValueComparer<T> = Stb.ValueComparer<T>;
export type LocaleStringComparer = Stb.LocaleStringComparer;
export type NonEmptyArray<T> = Stb.NonEmptyArray<T>;
export type PrimitiveType = Stb.PrimitiveType;
export type NonPrimitiveType = Stb.NonPrimitiveType;
export type Switch = Stb.Switch;
export interface ToggleModule extends Stb.ToggleModule {}
export type Listener<T> = Stb.Listener<T>;
export type Unsubscribe = Stb.Unsubscribe;
export type ObserverOptions<T> = Stb.ObserverOptions<T>;
export type Serializable = Stb.Serializable;
export type FormatMissingPolicy = Stb.FormatMissingPolicy;
export type FormatProvider = Stb.FormatProvider;
export type FormatOptions = Stb.FormatOptions;
export type StringBuilderBufferType = Stb.StringBuilderBufferType;
export type StringBuilderOptions = Stb.StringBuilderOptions;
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
export type Brand<TOriginal, TGeneric = unknown> = Stb.Brand<TOriginal, TGeneric>;
export type Plain<T> = Stb.Plain<T>;
export type Flat<T> = Stb.Flat<T>;
export type Ref<T> = Stb.Ref<T>;
export type NestedKeyOf<TObject extends object> = Stb.NestedKeyOf<TObject>;
export type NestedValueOf<TObject, TPath extends string> = Stb.NestedValueOf<TObject, TPath>;
export type GuidFormat = Stb.GuidFormat;
export type HttpOptions = Stb.HttpOptions;
export type HttpClientConfigurationOptions = Stb.HttpClientConfigurationOptions;
export type HttpClientOptions = Stb.HttpClientOptions;
export type RequestOptions = Stb.RequestOptions;
export type UserIdentity<TClaims extends Record<string, any>> = Stb.UserIdentity<TClaims>;
export type TokenStorage = Stb.TokenStorage;
export type IdentityServiceOptions<TClaims extends Record<string, any>> = Stb.IdentityServiceOptions<TClaims>;
export type IdentityServiceConfigurationOptions<TClaims extends Record<string, any>> = Stb.IdentityServiceConfigurationOptions<TClaims>;
export type StorageKeys = Stb.StorageKeys;
export type StorageServiceOptions<TKeys extends StorageKeys = {}> = Stb.StorageServiceOptions<TKeys>;
export type ResourceManagerConfigurationOptions<
    TSchema,
    TNamespaces extends string,
    TDefault extends TNamespaces,
    TFallback extends TNamespaces,
> = Stb.ResourceManagerConfigurationOptions<TSchema, TNamespaces, TDefault, TFallback>;
export type ResourceManagerOptions<TNamespaces extends string> = Stb.ResourceManagerOptions<TNamespaces>;
export type SettingsSnapshot<TSettings> = Stb.SettingsSnapshot<TSettings>;
export type AsyncSettingsSnapshot<TSettings> = Stb.AsyncSettingsSnapshot<TSettings>;
export type SettingsProvider<TSettings> = Stb.SettingsProvider<TSettings>;
export type AsyncSettingsProvider<TSettings> = Stb.AsyncSettingsProvider<TSettings>;
export type SettingsSource<TSettings> = Stb.SettingsSource<TSettings>;
export type AsyncSettingsSource<TSettings> = Stb.AsyncSettingsSource<TSettings>;
export type SettingsConsumer<TSettings> = Stb.SettingsConsumer<TSettings>;
export type AsyncSettingsConsumer<TSettings> = Stb.AsyncSettingsConsumer<TSettings>;
export type StaticFetchSourceOptions<TSettings> = Stb.StaticFetchSourceOptions<TSettings>;
export type LogMessage = Stb.LogMessage;
export type MessageLogger = Stb.MessageLogger;
export type StateLogger<Category extends string> = Stb.StateLogger<Category>;
export type Logger<Category extends string> = Stb.Logger<Category>;
export type LoggerProvider = Stb.LoggerProvider;
export type ServiceKey = Stb.ServiceKey;
export type ServiceLifetime = Stb.ServiceLifetime;
export type ServiceFactory<T> = Stb.ServiceFactory<T>;
export type KeyedServiceFactory<T> = Stb.KeyedServiceFactory<T>;
export type KeyedServiceProvider = Stb.KeyedServiceProvider;

export default Stb;
