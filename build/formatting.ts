import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const formattingBundle: BundleDefinition = {
    name: "stb.formatting",
    dependencies: [],
    files: [
        "lib/formatting/Formattable.ts",
        "lib/formatting/FormatOptions.ts",
        "lib/formatting/Format.ts",
        "lib/formatting/Formatter.ts",
    ],
};

export function buildFormatting(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...formattingBundle, outDir } : formattingBundle);
}

if (import.meta.main) {
    buildFormatting();
}
