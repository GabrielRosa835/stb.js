import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";
import { resultsBundle } from "./results";

export const aspectsBundle: BundleDefinition = {
    name: "stb.aspects",
    dependencies: [
        "lib/common/NonEmptyArray.ts",
        ...resultsBundle.files,
    ],
    files: [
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
