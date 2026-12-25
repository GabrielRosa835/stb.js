import { Comparer } from "../Comparer";
import { EqualityComparer } from "../EqualityComparer";
import { ValueComparer } from "../HashComparer";
import { Hasher } from "../Hasher";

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
