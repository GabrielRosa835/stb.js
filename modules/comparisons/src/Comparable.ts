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
