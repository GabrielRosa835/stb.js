import { EqualityComparer } from "./EqualityComparer";

/**
 * Combines an {@link EqualityComparer} with a deterministic hash-code function (`number`)
 * to enable O(1) hash-bucket lookups for custom key or element types.
 */
export type HashComparer<T> = {
    readonly equals: EqualityComparer<T>;
    readonly getHashCode: (value: T) => number;
};

type HashComparerNamespace = {
    /** Creates a {@link HashComparer} from an equality predicate and hash-code function. */
    create<T>(equals: EqualityComparer<T>, getHashCode: (value: T) => number): HashComparer<T>;
    /** Creates a {@link HashComparer} that compares and hashes values by a derived `number` key. */
    byKey<T, K extends number>(keySelector: (value: T) => K): HashComparer<T>;
    /** Type guard determining whether `value` satisfies the {@link HashComparer} contract. */
    isHashComparer<T>(value: unknown): value is HashComparer<T>;
};

export const HashComparer: HashComparerNamespace = {
    create<T>(equals: EqualityComparer<T>, getHashCode: (value: T) => number): HashComparer<T>
    {
        return { equals, getHashCode };
    },
    byKey<T, K extends number>(keySelector: (value: T) => K): HashComparer<T>
    {
        const defaultEquals = EqualityComparer.Default<K>();
        return {
            equals: (left: T, right: T) => defaultEquals(keySelector(left), keySelector(right)),
            getHashCode: keySelector,
        };
    },
    isHashComparer<T>(value: unknown): value is HashComparer<T>
    {
        return (
            typeof value === "object" &&
            value !== null &&
            typeof (value as HashComparer<T>).equals === "function" &&
            typeof (value as HashComparer<T>).getHashCode === "function"
        );
    },
};
