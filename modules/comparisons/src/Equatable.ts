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
