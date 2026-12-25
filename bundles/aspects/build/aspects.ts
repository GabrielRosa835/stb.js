import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const aspectsBundle: BundleDefinition = {
    name: "stb.aspects",
    dependencies: [],
    files: [
        "modules/common/src/NonEmptyArray.ts",
        "modules/results/src/Exception.ts",
        "modules/results/src/CompositeException.ts",
        "modules/results/src/Maybe.ts",
        "modules/results/src/Attempt.ts",
        "modules/results/src/Results.ts",
        "modules/aspects/src/Brand.ts",
        "modules/aspects/src/Plain.ts",
        "modules/aspects/src/Ref.ts",
        "modules/aspects/src/Nest.ts",
        "modules/aspects/src/Schema.ts",
        "modules/aspects/src/Template.ts",
    ],
};

export function buildAspects(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...aspectsBundle, outDir } : aspectsBundle);
}

if (import.meta.main) {
    buildAspects();
}
