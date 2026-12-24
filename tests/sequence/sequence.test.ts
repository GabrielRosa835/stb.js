import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { Disposable } from "../../lib/disposing";
import type { Extension, FluentExtension } from "../../lib/extensions";
import {
    ArrayEnumerator,
    IterableEnumerator,
    Sequence,
    SequenceEnumerator,
    SequenceExtensions,
} from "../../lib/collections";

const {
    all,
    any,
    append,
    chunk,
    concat,
    contains,
    count,
    distinct,
    elementAt,
    filter,
    first,
    flatMap,
    flatten,
    forEach,
    join,
    last,
    map,
    max,
    min,
    orderBy,
    peek,
    reduce,
    reverse,
    sequenceEqual,
    single,
    skip,
    skipWhile,
    take,
    takeWhile,
    toArray,
    toMap,
    toSet,
    zip,
} = SequenceExtensions;

describe("Sequence Module — Contract & Integrated Pipeline Suite", () => {

    const assertDeepEquals = <T>(actual: T, expected: T): void => {
        Assert.equals(JSON.stringify(actual), JSON.stringify(expected));
    };

    test("Deferred execution, single-pass evaluation, and re-iterability via chained .apply()", () => {
        const trace: string[] = [];

        const pipeline = Sequence(["1,2", "", "3,4,5"])
            .apply(flatMap((text) => text.split(",")))
            .apply(filter((text) => text !== ""))
            .apply(map((text) => Number(text)))
            .apply(peek((n) => trace.push(`seen:${n}`)));

        // Zero work performed before a terminal operator or iteration
        Assert.equals(trace.length, 0);

        const firstPass = pipeline.apply(toArray());
        assertDeepEquals(firstPass, [1, 2, 3, 4, 5]);
        assertDeepEquals(trace, ["seen:1", "seen:2", "seen:3", "seen:4", "seen:5"]);

        // Re-iterable: second pass via native for..of / spread produces identical results
        const secondPass = [...pipeline];
        assertDeepEquals(secondPass, [1, 2, 3, 4, 5]);
        Assert.equals(trace.length, 10);
    });

    test("Unbounded & bounded Sequence.generate, Sequence.repeat, and Sequence.range with short-circuiting and disposal", () => {
        // 1. Sequence.generate capped with take()
        const powers = Sequence.generate(1, (n) => n * 2)
            .apply(take(5))
            .apply(toArray());
        assertDeepEquals(powers, [1, 2, 4, 8, 16]);

        // 1b. Sequence.generate terminated via Sequence.EndGenerator sentinel
        const bounded = Sequence.generate(1, (n) => n < 8 ? n * 2 : Sequence.EndGenerator)
            .apply(toArray());
        assertDeepEquals(bounded, [1, 2, 4, 8]);

        // 2. Sequence.repeat (infinite vs finite)
        assertDeepEquals(Sequence.repeat("x", 3).apply(toArray()), ["x", "x", "x"]);
        assertDeepEquals(Sequence.repeat("y").apply(take(2)).apply(toArray()), ["y", "y"]);

        // 3. Sequence.range with custom step
        assertDeepEquals(Sequence.range(10, 4, -2).apply(toArray()), [10, 8, 6, 4]);

        // 4. Deterministic disposal of upstream generator on short-circuit (take, first, for..of break)
        let disposedCount = 0;
        const trackedSource = Sequence(function* ()
        {
            try
            {
                let i = 0;
                while (true)
                {
                    yield i++;
                }
            }
            finally
            {
                disposedCount++;
            }
        });

        assertDeepEquals(trackedSource.apply(take(3)).apply(toArray()), [0, 1, 2]);
        Assert.equals(disposedCount, 1);

        const firstOverFive = trackedSource
            .apply(filter((n) => n > 5))
            .apply(first());
        Assert.equals(firstOverFive.unwrap(), 6);
        Assert.equals(disposedCount, 2);

        for (const n of trackedSource)
        {
            if (n === 2)
            {
                break;
            }
        }
        Assert.equals(disposedCount, 3);
    });

    test("Partitioning, combining, deduplication, and ordering operators", () => {
        const partitioned = Sequence.range(1, 10)
            .apply(skip(2))
            .apply(takeWhile((n) => n < 8))
            .apply(skipWhile((n) => n < 5))
            .apply(toArray());
        assertDeepEquals(partitioned, [5, 6, 7]);

        const combined = Sequence.of(1, 2)
            .apply(concat([3, 4]))
            .apply(concat(new Set([4, 5])))
            .apply(append(5, 6))
            .apply(distinct())
            .apply(chunk(2))
            .apply(toArray());
        assertDeepEquals(combined, [[1, 2], [3, 4], [5, 6]]);

        // flatten one level of nested SequenceIterables
        assertDeepEquals(
            Sequence(combined).apply(flatten()).apply(toArray()),
            [1, 2, 3, 4, 5, 6]
        );

        // Custom EqualityComparer with distinct
        const users = Sequence.of(
            { id: 1, name: "Alice" },
            { id: 2, name: "Bob" },
            { id: 1, name: "Alice-dup" }
        ).apply(distinct((a, b) => a.id === b.id));
        assertDeepEquals(
            users.apply(map((u) => u.name)).apply(toArray()),
            ["Alice", "Bob"]
        );

        // zip, orderBy, reverse
        const zipped = Sequence.of("a", "b", "c")
            .apply(zip(Sequence.range(1, 5), (ch, num) => `${ch}${num}`))
            .apply(reverse())
            .apply(toArray());
        assertDeepEquals(zipped, ["c3", "b2", "a1"]);

        const sorted = Sequence.of(3, 1, 4, 1, 5)
            .apply(orderBy())
            .apply(toArray());
        assertDeepEquals(sorted, [1, 1, 3, 4, 5]);
    });

    test("Terminal operators, Maybe<T> element access, custom Extensible extensions, and JS Iterable interop", () => {
        const setSeq = Sequence(new Set([10, 20, 30]));
        Assert.equals(setSeq.apply(count()), 3);
        Assert.equals(setSeq.apply(count((n) => n >= 20)), 2);
        Assert.equals(setSeq.apply(reduce((acc, n) => acc + n, 0)), 60);
        Assert.equals(setSeq.apply(join("-")), "10-20-30");

        assert(setSeq.apply(any((n) => n === 20)));
        assertFalse(setSeq.apply(any((n) => n === 99)));
        assert(setSeq.apply(all((n) => n >= 10)));
        assertFalse(setSeq.apply(all((n) => n > 10)));
        assert(setSeq.apply(contains(30)));
        assert(setSeq.apply(sequenceEqual([10, 20, 30])));
        assertFalse(setSeq.apply(sequenceEqual([10, 20])));

        // Materialization to Set & Map & forEach
        const visited: number[] = [];
        setSeq.apply(forEach((n) => visited.push(n)));
        assertDeepEquals(visited, [10, 20, 30]);
        Assert.equals(setSeq.apply(toSet()).size, 3);
        const mapped = setSeq.apply(toMap((n) => `k${n}`, (n) => n * 2));
        Assert.equals(mapped.get("k20"), 40);

        // Maybe<T> terminal operators
        Assert.equals(setSeq.apply(first()).unwrap(), 10);
        Assert.equals(setSeq.apply(last()).unwrap(), 30);
        Assert.equals(setSeq.apply(elementAt(1)).unwrap(), 20);
        assert(setSeq.apply(elementAt(99)).isEmpty);
        Assert.equals(setSeq.apply(min()).unwrap(), 10);
        Assert.equals(setSeq.apply(max()).unwrap(), 30);

        // single() semantics
        Assert.equals(Sequence.of(42).apply(single()).unwrap(), 42);
        assert(Sequence.empty<number>().apply(single()).isEmpty);
        let threwOnMultiple = false;
        try
        {
            Sequence.of(1, 2).apply(single());
        }
        catch
        {
            threwOnMultiple = true;
        }
        assert(threwOnMultiple, "Expected single() to throw when sequence has more than one element");

        // Empty sequence Maybe<T> returns & shared Sequence.Empty singleton
        const empty = Sequence.empty<number>();
        Assert.equals(empty, Sequence.Empty);
        assert(empty.apply(first()).isEmpty);
        assert(empty.apply(last()).isEmpty);
        assert(empty.apply(min()).isEmpty);
        assert(empty.apply(max()).isEmpty);

        // Consumer-defined FluentExtension & Extension interoperability
        const scale = (factor: number): FluentExtension<Sequence<number>, Sequence<number>> =>
            (seq) => Sequence(function* () {
                for (const value of seq) {
                    yield value * factor;
                }
            });
        const sum: Extension<Sequence<number>, number> = (seq) =>
            seq.apply(reduce((acc, n) => acc + n, 0));

        Assert.equals(Sequence.of(1, 2, 3).apply(scale(10)).apply(sum), 60);

        // String as globalThis.Iterable<string> + standalone SequenceEnumerator / ArrayEnumerator / IterableEnumerator
        const chars = Sequence("abc").apply(toArray());
        assertDeepEquals(chars, ["a", "b", "c"]);
        const iter = SequenceEnumerator(["x", "y"]);
        assert(iter.moveNext());
        Assert.equals(iter.current, "x");
        assertDeepEquals(Sequence(iter).apply(toArray()), ["y"]);
        Disposable.tryDispose(iter);
        assertFalse(iter.moveNext());

        const arrEnum = ArrayEnumerator([10, 20]);
        assert(arrEnum.moveNext());
        Assert.equals(arrEnum.current, 10);
        const itEnum = IterableEnumerator(new Set(["p", "q"]));
        assert(itEnum.moveNext());
        Assert.equals(itEnum.current, "p");
    });
});
