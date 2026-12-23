import * as Files from "node:fs";
import { type BundleResult } from "./Bundler";
import { buildAspects } from "./aspects";
import { buildCollections } from "./collections";
import { buildFormatting } from "./formatting";
import { buildFunctional } from "./functional";
import { buildLogging } from "./logging";
import { buildServices } from "./services";
import { buildStb } from "./stb";
import { buildValidation } from "./validation";

/**
 * Executes the full stb.js build pipeline, emitting both the monolithic `stb`
 * bundle and all standalone submodule bundles (`logging`, `services`, `validation`,
 * `functional`, `aspects`) in `.ts` and `.js` formats inside per-bundle subfolders.
 */
export function bundleAll(outDir: string = "./dist"): BundleResult[] {
    console.log("🚀 [stb.js bundler] Starting full build sequence...");

    if (!Files.existsSync(outDir)) {
        Files.mkdirSync(outDir, { recursive: true });
    }

    const results: BundleResult[] = [
        buildStb(outDir),
        buildLogging(outDir),
        buildServices(outDir),
        buildValidation(outDir),
        buildFunctional(outDir),
        buildCollections(outDir),
        buildAspects(outDir),
        buildFormatting(outDir),
    ];

    console.log(`✨ [stb.js bundler] Completed ${results.length} bundle targets (${results.length * 2} artifacts in ${outDir}).`);
    return results;
}

if (import.meta.main) {
    bundleAll();
}
