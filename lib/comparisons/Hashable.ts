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
