import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const resultsBundle: BundleDefinition = {
    name: "stb.results",
    dependencies: [],
    files: [
        "lib/results/Exception.ts",
        "lib/results/CompositeException.ts",
        "lib/results/Maybe.ts",
        "lib/results/Attempt.ts",
        "lib/results/Results.ts",
    ],
};

export function buildResults(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...resultsBundle, outDir } : resultsBundle);
}

if (import.meta.main) {
    buildResults();
}
