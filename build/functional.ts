import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const functionalBundle: BundleDefinition = {
    name: "stb.functional",
    dependencies: [
        "lib/sequence/operators/terminal/toArray.ts",
        "lib/sequence/operators/terminal/any.ts",
        "lib/sequence/operators/terminal/all.ts",
        "lib/sequence/operators/terminal/contains.ts",
        "lib/sequence/operators/terminal/count.ts",
        "lib/sequence/operators/terminal/elementAt.ts",
        "lib/sequence/operators/terminal/first.ts",
        "lib/sequence/operators/terminal/forEach.ts",
        "lib/sequence/operators/terminal/join.ts",
        "lib/sequence/operators/terminal/last.ts",
        "lib/sequence/operators/terminal/max.ts",
        "lib/sequence/operators/terminal/min.ts",
        "lib/sequence/operators/terminal/reduce.ts",
        "lib/sequence/operators/terminal/sequenceEqual.ts",
        "lib/sequence/operators/terminal/single.ts",
        "lib/sequence/operators/terminal/toMap.ts",
        "lib/sequence/operators/terminal/toSet.ts",
        "lib/sequence/operators/deferred/chunk.ts",
        "lib/sequence/operators/deferred/concat.ts",
        "lib/sequence/operators/deferred/distinct.ts",
        "lib/sequence/operators/deferred/filter.ts",
        "lib/sequence/operators/deferred/flatMap.ts",
        "lib/sequence/operators/deferred/map.ts",
        "lib/sequence/operators/deferred/orderBy.ts",
        "lib/sequence/operators/deferred/peek.ts",
        "lib/sequence/operators/deferred/reverse.ts",
        "lib/sequence/operators/deferred/skip.ts",
        "lib/sequence/operators/deferred/skipWhile.ts",
        "lib/sequence/operators/deferred/take.ts",
        "lib/sequence/operators/deferred/takeWhile.ts",
        "lib/sequence/operators/deferred/zip.ts",
    ],
    files: [
        "lib/disposing/Disposable.ts",
        "lib/comparisons/Comparer.ts",
        "lib/comparisons/EqualityComparer.ts",
        "lib/results/Exception.ts",
        "lib/results/CompositeException.ts",
        "lib/results/Maybe.ts",
        "lib/results/Attempt.ts",
        "lib/results/Results.ts",
        "lib/sequence/SequenceIterators.ts",
        "lib/sequence/Iterator.ts",
        "lib/sequence/Sequence.ts",
        "lib/sequence/operators/Seq.ts",
    ],
};

export function buildFunctional(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...functionalBundle, outDir } : functionalBundle);
}

if (import.meta.main) {
    buildFunctional();
}
