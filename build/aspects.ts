import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const aspectsBundle: BundleDefinition = {
    name: "stb.aspects",
    dependencies: [],
    files: [
        "lib/common/NonEmptyArray.ts",
        "lib/results/Exception.ts",
        "lib/results/CompositeException.ts",
        "lib/results/Maybe.ts",
        "lib/results/Attempt.ts",
        "lib/results/Results.ts",
        "lib/aspects/Brand.ts",
        "lib/aspects/Plain.ts",
        "lib/aspects/Ref.ts",
        "lib/aspects/Nest.ts",
        "lib/aspects/Schema.ts",
        "lib/aspects/Template.ts",
    ],
};

export function buildAspects(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...aspectsBundle, outDir } : aspectsBundle);
}

if (import.meta.main) {
    buildAspects();
}
