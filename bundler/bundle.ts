import { join } from "node:path";
import { type BundleResult } from "./Bundler";
import { buildAspects } from "../bundles/aspects/build/aspects";
import { buildCollections } from "../bundles/collections/build/collections";
import { buildFormatting } from "../bundles/formatting/build/formatting";
import { buildFunctional } from "../bundles/functional/build/functional";
import { buildLogging } from "../bundles/logging/build/logging";
import { buildServices } from "../bundles/services/build/services";
import { buildStb } from "../bundles/stb/build/stb";
import { buildTypes } from "../bundles/types/build/types";
import { buildValidation } from "../bundles/validation/build/validation";

/**
 * Executes the full stb.js build pipeline, emitting both the monolithic `stb`
 * bundle and all standalone bundles (`logging`, `services`, `validation`,
 * `functional`, `collections`, `aspects`, `formatting`, `types`) in `.ts` and `.js` formats
 * inside each bundle's `bundles/<name>/dist/` directory (or under a custom `outDir`).
 */
export function bundleAll(outDir?: string): BundleResult[] {
    console.log("🚀 [stb.js bundler] Starting full build sequence...");

    const target = (folder: string) => (outDir ? join(outDir, folder, "dist") : undefined);

    const results: BundleResult[] = [
        buildStb(target("stb")),
        buildLogging(target("logging")),
        buildServices(target("services")),
        buildValidation(target("validation")),
        buildFunctional(target("functional")),
        buildCollections(target("collections")),
        buildAspects(target("aspects")),
        buildFormatting(target("formatting")),
        buildTypes(target("types")),
    ];

    console.log(`✨ [stb.js bundler] Completed ${results.length} bundle targets (${results.length * 2} artifacts${outDir ? ` in ${outDir}` : ""}).`);
    return results;
}

if (import.meta.main) {
    bundleAll();
}
