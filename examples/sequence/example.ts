import { Sequence, SequenceExtensions } from "../../lib/sequence/index";

// Destructure extensions from SequenceExtensions for fluent, concise pipelines
const { flatMap, filter, map, peek, toArray, take, first } = SequenceExtensions;

// 1. Lazy pipeline with chained .apply(...)
const numbers = Sequence.create(["1,2", "", "3,4,5"])
    .apply(flatMap((text) => text.split(",")))
    .apply(filter((text) => text !== ""))
    .apply(map((text) => Number(text)))
    .apply(peek((n) => console.log("Processed:", n)));

// Nothing has executed yet; materializing with toArray() pulls elements on demand
const materialized = numbers.apply(toArray());
console.log("Materialized:", materialized);

// 2. Unbounded Sequence.generate capped with take()
const powersOfTwo = Sequence.generate(1, (n) => n * 2)
    .apply(take(5))
    .apply(toArray());
console.log("Powers of two:", powersOfTwo);

// 3. Safe terminal operator returning Maybe<T> and native for..of interop
const firstEven = Sequence.range(1, 10)
    .apply(filter((n) => n % 2 === 0))
    .apply(first());

console.log("First even:", firstEven.unwrapOr(-1));

for (const value of Sequence.of("a", "b", "c"))
{
    console.log("Iterated:", value);
}
