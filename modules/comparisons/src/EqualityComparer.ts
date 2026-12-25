import { Equatable } from "./Equatable";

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