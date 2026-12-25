import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const typesBundle: BundleDefinition = {
    name: "stb.types",
    dependencies: [],
    files: [
        "modules/types/src/TypeMetadata.ts",
        "modules/types/src/Type.ts",
        "modules/types/src/TypeRegistry.ts",
    ],
};

export function buildTypes(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...typesBundle, outDir } : typesBundle);
}

if (import.meta.main) {
    buildTypes();
}
