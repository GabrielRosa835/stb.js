import { Comparable } from "./Comparable";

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
