import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const functionalBundle: BundleDefinition = {
    name: "stb.functional",
    dependencies: [
        "lib/sequence/extensions/terminal/toArray.ts",
        "lib/sequence/extensions/terminal/any.ts",
        "lib/sequence/extensions/terminal/all.ts",
        "lib/sequence/extensions/terminal/contains.ts",
        "lib/sequence/extensions/terminal/count.ts",
        "lib/sequence/extensions/terminal/elementAt.ts",
        "lib/sequence/extensions/terminal/first.ts",
        "lib/sequence/extensions/terminal/forEach.ts",
        "lib/sequence/extensions/terminal/join.ts",
        "lib/sequence/extensions/terminal/last.ts",
        "lib/sequence/extensions/terminal/max.ts",
        "lib/sequence/extensions/terminal/min.ts",
        "lib/sequence/extensions/terminal/reduce.ts",
        "lib/sequence/extensions/terminal/sequenceEqual.ts",
        "lib/sequence/extensions/terminal/single.ts",
        "lib/sequence/extensions/terminal/toMap.ts",
        "lib/sequence/extensions/terminal/toSet.ts",
        "lib/sequence/extensions/deferred/append.ts",
        "lib/sequence/extensions/deferred/chunk.ts",
        "lib/sequence/extensions/deferred/concat.ts",
        "lib/sequence/extensions/deferred/distinct.ts",
        "lib/sequence/extensions/deferred/filter.ts",
        "lib/sequence/extensions/deferred/flatMap.ts",
        "lib/sequence/extensions/deferred/map.ts",
        "lib/sequence/extensions/deferred/orderBy.ts",
        "lib/sequence/extensions/deferred/peek.ts",
        "lib/sequence/extensions/deferred/reverse.ts",
        "lib/sequence/extensions/deferred/skip.ts",
        "lib/sequence/extensions/deferred/skipWhile.ts",
        "lib/sequence/extensions/deferred/take.ts",
        "lib/sequence/extensions/deferred/takeWhile.ts",
        "lib/sequence/extensions/deferred/zip.ts",
    ],
    files: [
        "lib/disposing/Disposable.ts",
        "lib/comparisons/Equatable.ts",
        "lib/comparisons/Comparable.ts",
        "lib/comparisons/Hashable.ts",
        "lib/comparisons/Comparer.ts",
        "lib/comparisons/EqualityComparer.ts",
        "lib/comparisons/Hasher.ts",
        "lib/comparisons/HashComparer.ts",
        "lib/comparisons/comparers/StringComparer.ts",
        "lib/comparisons/comparers/DateComparer.ts",
        "lib/comparisons/comparers/NumberComparer.ts",
        "lib/comparisons/comparers/BytesComparer.ts",
        "lib/extensions/Extension.ts",
        "lib/extensions/Extensible.ts",
        "lib/extensions/FluentExtension.ts",
        "lib/results/Exception.ts",
        "lib/results/CompositeException.ts",
        "lib/results/Maybe.ts",
        "lib/results/Attempt.ts",
        "lib/results/Results.ts",
        "lib/sequence/Enumerators.ts",
        "lib/sequence/Enumerator.ts",
        "lib/sequence/Sequence.ts",
        "lib/sequence/extensions/SequenceExtensions.ts",
    ],
};

export function buildFunctional(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...functionalBundle, outDir } : functionalBundle);
}

if (import.meta.main) {
    buildFunctional();
}
