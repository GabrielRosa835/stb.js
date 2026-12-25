import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";
import { collectionsBundle } from "../../collections/build/collections";

export const functionalBundle: BundleDefinition = {
    name: "stb.functional",
    dependencies: [...(collectionsBundle.dependencies ?? [])],
    files: [...collectionsBundle.files],
};

export function buildFunctional(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...functionalBundle, outDir } : functionalBundle);
}

if (import.meta.main) {
    buildFunctional();
}
