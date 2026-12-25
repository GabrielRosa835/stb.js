import { Comparer } from "../Comparer";
import { EqualityComparer } from "../EqualityComparer";
import { ValueComparer } from "../HashComparer";
import { Hasher } from "../Hasher";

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
