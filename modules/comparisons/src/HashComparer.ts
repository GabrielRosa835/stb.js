import { Comparer } from "./Comparer";
import { EqualityComparer } from "./EqualityComparer";
import { Hasher } from "./Hasher";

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
