import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const formattingBundle: BundleDefinition = {
    name: "stb.formatting",
    dependencies: [],
    files: [
        "modules/formatting/src/Formattable.ts",
        "modules/formatting/src/FormatOptions.ts",
        "modules/formatting/src/Format.ts",
        "modules/formatting/src/Formatter.ts",
    ],
};

export function buildFormatting(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...formattingBundle, outDir } : formattingBundle);
}

if (import.meta.main) {
    buildFormatting();
}
