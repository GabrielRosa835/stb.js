import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const validationBundle: BundleDefinition = {
    name: "stb.validation",
    dependencies: [
        "lib/validation/Validators/all.ts",
        "lib/validation/Validators/email.ts",
        "lib/validation/Validators/field.ts",
        "lib/validation/Validators/filter.ts",
        "lib/validation/Validators/first.ts",
        "lib/validation/Validators/forEach.ts",
        "lib/validation/Validators/inRange.ts",
        "lib/validation/Validators/ipAddress.ts",
        "lib/validation/Validators/length.ts",
        "lib/validation/Validators/noneOf.ts",
        "lib/validation/Validators/notEmpty.ts",
        "lib/validation/Validators/oneOf.ts",
        "lib/validation/Validators/required.ts",
        "lib/validation/Validators/select.ts",
    ],
    files: [
        "lib/comparisons/Equatable.ts",
        "lib/comparisons/EqualityComparer.ts",
        "lib/validation/Validation.ts",
        "lib/validation/Validate.ts",
    ],
};

export function buildValidation(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...validationBundle, outDir } : validationBundle);
}

if (import.meta.main) {
    buildValidation();
}
