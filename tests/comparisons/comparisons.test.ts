import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { Guid } from "../../lib/common";
import {
    BytesComparer,
    Comparable,
    Comparer,
    DateComparer,
    Equatable,
    EqualityComparer,
    Hashable,
    HashComparer,
    Hasher,
    NumberComparer,
    StringComparer,
} from "../../lib/comparisons";
import { Sequence, SequenceExtensions } from "../../lib/sequence";

const { distinct, orderBy, contains, sequenceEqual, min, max, toArray } = SequenceExtensions;

function assertThrowsRangeError(fn: () => unknown, message: string): void
{
    let threw = false;
    try
    {
        fn();
    }
    catch (error)
    {
        threw = error instanceof RangeError;
    }
    assert(threw, message);
}

describe("Comparisons Module — Symbol Protocols, Hasher & Explicit Comparers Contract Suite", () =>
{
    test("Default primitives contract: SameValueZero equality, total ordering, and consistent 32-bit hashing", () =>
    {
        const eq = EqualityComparer.default<unknown>();
        const cmp = Comparer.default<unknown>();
        const hash = Hasher.default<unknown>();

        // 1. SameValueZero & NaN / -0 / +0 invariants
        assert(eq(NaN, NaN));
        assert(eq(-0, +0));
        assert(eq(42, 42));
        assert(eq("hello", "hello"));
        assert(eq(100n, 100n));
        assert(eq(null, null));
        assert(eq(undefined, undefined));
        assertFalse(eq(null, undefined));
        assertFalse(eq(0, false));
        assertFalse(eq(1, "1"));

        // Hash invariants: equal values produce identical unsigned 32-bit hashes
        Assert.equals(hash(-0), hash(+0));
        Assert.equals(hash(NaN), hash(NaN));
        Assert.equals(hash(3.14159), hash(3.14159));
        Assert.equals(hash(9007199254740993n), hash(9007199254740993n));
        assert(hash(10n) !== hash(-10n));
        Assert.equals(hash(Symbol.for("stb.test.sym")), hash(Symbol.for("stb.test.sym")));

        const localA = Symbol("local");
        const localB = Symbol("local");
        Assert.equals(hash(localA), hash(localA));
        assert(hash(localA) !== hash(localB));

        // Plain untagged objects use reference equality and stable WeakMap identity hashing
        const objA = { id: 1 };
        const objB = { id: 1 };
        assert(eq(objA, objA));
        assertFalse(eq(objA, objB));
        Assert.equals(hash(objA), hash(objA));
        assert(hash(objA) !== hash(objB));

        // 2. Total ordering aligned with Array.prototype.sort: null < NaN < -Infinity < finite numbers < Infinity < undefined
        const ordered = [Infinity, 10, null, -5, NaN, undefined, -Infinity, 0];
        const sorted = [...ordered].sort(cmp);
        Assert.equals(sorted[0], null);
        assert(Number.isNaN(sorted[1] as number));
        Assert.equals(sorted[2], -Infinity);
        Assert.equals(sorted[3], -5);
        Assert.equals(sorted[4], 0);
        Assert.equals(sorted[5], 10);
        Assert.equals(sorted[6], Infinity);
        Assert.equals(sorted[7], undefined);
        Assert.equals(cmp(NaN, NaN), 0);
        Assert.equals(cmp(null, undefined), -1);
        Assert.equals(cmp(Infinity, undefined), -1);
        Assert.equals(cmp(undefined, Infinity), 1);
    });

    test("Symbol protocols contract: DEC_004 bare factory objects, Object.create(null), symmetry & strict bypass", () =>
    {
        type Money = {
            readonly currency: string;
            readonly cents: number;
        } & Equatable & Comparable & Hashable;

        const MONEY_MARKER = Symbol("Money");

        function isMoney(value: unknown): value is Money
        {
            return value !== null &&
                typeof value === "object" &&
                (value as Record<symbol, unknown>)[MONEY_MARKER] === true;
        }

        function Money(currency: string, cents: number): Money
        {
            return {
                [MONEY_MARKER]: true,
                currency,
                cents,
                [Equatable.equals](other: unknown): boolean
                {
                    return isMoney(other) && other.currency === currency && other.cents === cents;
                },
                [Comparable.compare](other: unknown): number
                {
                    if (!isMoney(other))
                    {
                        throw new TypeError("Cannot compare Money with non-Money");
                    }
                    if (currency !== other.currency)
                    {
                        return currency < other.currency ? -1 : 1;
                    }
                    return cents < other.cents ? -1 : cents > other.cents ? 1 : 0;
                },
                [Hashable.hash](): number
                {
                    return Hasher.combine(Hasher.hash(currency), Hasher.hash(cents));
                },
            } as Money;
        }

        const usd500a = Money("USD", 500);
        const usd500b = Money("USD", 500);
        const usd900 = Money("USD", 900);
        const eur100 = Money("EUR", 100);

        // Protocol guards & default dispatch
        assert(Equatable.isEquatable(usd500a));
        assert(Comparable.isComparable(usd500a));
        assert(Hashable.isHashable(usd500a));

        assert(EqualityComparer.equals(usd500a, usd500b));
        assertFalse(EqualityComparer.equals(usd500a, usd900));
        assertFalse(EqualityComparer.equals(usd500a, { currency: "USD", cents: 500 } as unknown));

        // Strict comparer bypasses Equatable protocol
        assertFalse(EqualityComparer.strict()(usd500a, usd500b));
        assert(EqualityComparer.strict()(usd500a, usd500a));

        // Ordering & hashing consistency
        Assert.equals(Comparer.compare(usd500a, usd500b), 0);
        Assert.equals(Comparer.compare(usd500a, usd900), -1);
        Assert.equals(Comparer.compare(usd900, usd500a), 1);
        Assert.equals(Comparer.compare(eur100, usd500a), -1);
        Assert.equals(Hasher.hash(usd500a), Hasher.hash(usd500b));

        // Null-prototype object implementing Symbol protocols
        const nullProtoA = Object.assign(Object.create(null), {
            tag: "alpha",
            [Equatable.equals](other: unknown): boolean
            {
                return other !== null && typeof other === "object" && (other as { tag?: string }).tag === "alpha";
            },
            [Comparable.compare](other: unknown): number
            {
                const otherTag = (other as { tag?: string }).tag ?? "";
                return "alpha" < otherTag ? -1 : "alpha" > otherTag ? 1 : 0;
            },
            [Hashable.hash](): number
            {
                return Hasher.hash("alpha");
            },
        });
        const plainTwin = { tag: "alpha" };
        const plainBeta = { tag: "beta" };

        // Symmetry & anti-symmetry when only right side implements protocol
        assert(EqualityComparer.equals(nullProtoA, plainTwin));
        assert(EqualityComparer.equals(plainTwin, nullProtoA));
        Assert.equals(Comparer.compare(nullProtoA, plainBeta), -1);
        Assert.equals(Comparer.compare(plainBeta, nullProtoA), 1);
        Assert.equals(Hasher.hash(nullProtoA), Hasher.hash("alpha"));
    });

    test("Built-in explicit comparers: StringComparer, DateComparer, NumberComparer, and BytesComparer", () =>
    {
        // 1. StringComparer
        assert(StringComparer.ordinal.equals("abc", "abc"));
        assertFalse(StringComparer.ordinal.equals("abc", "ABC"));
        assert(StringComparer.ordinal.compare("A", "a") < 0);

        assert(StringComparer.ordinalIgnoreCase.equals("Hello", "hELLo"));
        Assert.equals(StringComparer.ordinalIgnoreCase.compare("Hello", "hELLo"), 0);
        Assert.equals(
            StringComparer.ordinalIgnoreCase.hash("Hello"),
            StringComparer.ordinalIgnoreCase.hash("hELLo")
        );

        const baseLocale = StringComparer.locale("en", { sensitivity: "base" });
        assert(baseLocale.equals("café", "CAFE"));
        Assert.equals(baseLocale.compare("café", "CAFE"), 0);

        // 2. DateComparer
        const d1 = new Date("2026-12-24T08:00:00.000Z");
        const d2 = new Date("2026-12-24T08:00:00.000Z");
        const d3 = new Date("2026-12-24T22:30:00.000Z");
        const dNext = new Date("2026-12-25T00:00:00.000Z");
        const invalidA = new Date("invalid");
        const invalidB = new Date(Number.NaN);

        assert(DateComparer.default.equals(d1, d2));
        assertFalse(DateComparer.default.equals(d1, d3));
        Assert.equals(DateComparer.default.hash(d1), DateComparer.default.hash(d2));
        Assert.equals(DateComparer.default.compare(d1, d3), -1);
        assert(DateComparer.default.equals(invalidA, invalidB));
        Assert.equals(DateComparer.default.hash(invalidA), DateComparer.default.hash(invalidB));
        Assert.equals(DateComparer.default.compare(invalidA, d1), -1);

        assert(DateComparer.utcDate.equals(d1, d3));
        Assert.equals(DateComparer.utcDate.compare(d1, d3), 0);
        Assert.equals(DateComparer.utcDate.hash(d1), DateComparer.utcDate.hash(d3));
        Assert.equals(DateComparer.utcDate.compare(d3, dNext), -1);

        const localMorning = new Date(2026, 11, 24, 9, 0, 0);
        const localEvening = new Date(2026, 11, 24, 21, 45, 0);
        assert(DateComparer.localDate.equals(localMorning, localEvening));
        Assert.equals(DateComparer.localDate.hash(localMorning), DateComparer.localDate.hash(localEvening));

        const within1s = DateComparer.within(1000);
        assert(within1s(new Date(10_000), new Date(10_750)));
        assertFalse(within1s(new Date(10_000), new Date(11_001)));
        assertThrowsRangeError(() => DateComparer.within(-1), "Expected negative toleranceMs to throw RangeError");

        // 3. NumberComparer
        assert(NumberComparer.default.equals(-0, +0));
        Assert.equals(NumberComparer.default.hash(-0), NumberComparer.default.hash(+0));
        assert(NumberComparer.absolute.equals(-42, 42));
        Assert.equals(NumberComparer.absolute.compare(-42, 42), 0);
        Assert.equals(NumberComparer.absolute.hash(-42), NumberComparer.absolute.hash(42));
        Assert.equals(NumberComparer.absolute.compare(-5, 10), -1);

        const approx = NumberComparer.approximate(1e-9);
        assert(approx(0.1 + 0.2, 0.3));
        assertFalse(approx(0.1, 0.2));
        assert(approx(Infinity, Infinity));
        assertFalse(approx(Infinity, -Infinity));
        assertThrowsRangeError(() => NumberComparer.approximate(-0.1), "Expected negative epsilon to throw RangeError");

        // 4. BytesComparer
        const b1 = new Uint8Array([1, 2, 3]);
        const b2 = new Uint8Array([1, 2, 3]);
        const bPrefix = new Uint8Array([1, 2]);
        const bHigher = new Uint8Array([1, 2, 4]);

        assert(BytesComparer.default.equals(b1, b2));
        assertFalse(BytesComparer.default.equals(b1, bPrefix));
        Assert.equals(BytesComparer.default.hash(b1), BytesComparer.default.hash(b2));
        Assert.equals(BytesComparer.default.compare(bPrefix, b1), -1);
        Assert.equals(BytesComparer.default.compare(b1, bHigher), -1);
        Assert.equals(BytesComparer.default.compare(bHigher, b1), 1);
    });

    test("Functional combinators & end-to-end Sequence integration (Guid, StringComparer, DateComparer, HashComparer.by)", () =>
    {
        type RecordItem = { readonly group: string; readonly rank: number; readonly label: string };
        const items: RecordItem[] = [
            { group: "B", rank: 2, label: "b2" },
            { group: "a", rank: 1, label: "a1" },
            { group: "A", rank: 2, label: "a2" },
            { group: "b", rank: 1, label: "b1" },
        ];

        // Multi-key Comparer.chain + Comparer.by + Comparer.reverse
        const recordOrder = Comparer.chain<RecordItem>(
            Comparer.by((r) => r.group, StringComparer.ordinalIgnoreCase.compare),
            Comparer.reverse(Comparer.by((r: RecordItem) => r.rank))
        );
        const orderedLabels = Sequence.create(items)
            .apply(orderBy(recordOrder))
            .apply(SequenceExtensions.map((r) => r.label))
            .apply(toArray());
        Assert.equals(orderedLabels.join(","), "a2,a1,b2,b1");

        // HashComparer.by deduplicating case-insensitively by group
        const byGroup = HashComparer.by((r: RecordItem) => r.group, StringComparer.ordinalIgnoreCase);
        assert(HashComparer.isHashComparer(byGroup));
        const uniqueGroups = Sequence.create(items)
            .apply(distinct(byGroup))
            .apply(SequenceExtensions.map((r) => r.label))
            .apply(toArray());
        Assert.equals(uniqueGroups.join(","), "b2,a1");

        // Sequence distinct/contains/sequenceEqual/orderBy/min/max with Guid (Symbol protocols)
        const g1 = Guid.parse("00000000-0000-0000-0000-000000000001").unwrap();
        const g1Copy = Guid.parse("00000000-0000-0000-0000-000000000001").unwrap();
        const g2 = Guid.parse("00000000-0000-0000-0000-000000000002").unwrap();
        const g3 = Guid.parse("00000000-0000-0000-0000-000000000003").unwrap();

        const distinctGuids = Sequence.of(g3, g1, g2, g1Copy)
            .apply(distinct())
            .apply(orderBy())
            .apply(toArray());
        Assert.equals(distinctGuids.length, 3);
        assert(Sequence.create(distinctGuids).apply(sequenceEqual([g1Copy, g2, g3])));
        assert(Sequence.create(distinctGuids).apply(contains(g1Copy)));
        assert(Guid.equals(Sequence.of(g3, g1, g2).apply(min()).unwrap(), g1));
        assert(Guid.equals(Sequence.of(g3, g1, g2).apply(max()).unwrap(), g3));

        // Sequence distinct with StringComparer.ordinalIgnoreCase & DateComparer.utcDate directly
        const tags = Sequence.of("TypeScript", "typescript", "Bun", "BUN")
            .apply(distinct(StringComparer.ordinalIgnoreCase))
            .apply(toArray());
        Assert.equals(tags.join(","), "TypeScript,Bun");

        const dates = Sequence.of(
            new Date("2026-12-24T01:00:00Z"),
            new Date("2026-12-24T23:59:59Z"),
            new Date("2026-12-25T12:00:00Z")
        )
            .apply(distinct(DateComparer.utcDate))
            .apply(toArray());
        Assert.equals(dates.length, 2);

        // Array HashComparer combinator + Hasher.combine order sensitivity
        const tupleComparer = HashComparer.array<string>(StringComparer.ordinalIgnoreCase);
        assert(tupleComparer.equals(["A", "b"], ["a", "B"]));
        Assert.equals(tupleComparer.hash(["A", "b"]), tupleComparer.hash(["a", "B"]));
        assert(Hasher.combine(1, 2) !== Hasher.combine(2, 1));
    });
});
