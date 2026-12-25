import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const validationBundle: BundleDefinition = {
    name: "stb.validation",
    dependencies: [
        "modules/validation/src/Validators/all.ts",
        "modules/validation/src/Validators/email.ts",
        "modules/validation/src/Validators/field.ts",
        "modules/validation/src/Validators/filter.ts",
        "modules/validation/src/Validators/first.ts",
        "modules/validation/src/Validators/forEach.ts",
        "modules/validation/src/Validators/inRange.ts",
        "modules/validation/src/Validators/ipAddress.ts",
        "modules/validation/src/Validators/length.ts",
        "modules/validation/src/Validators/noneOf.ts",
        "modules/validation/src/Validators/notEmpty.ts",
        "modules/validation/src/Validators/oneOf.ts",
        "modules/validation/src/Validators/required.ts",
        "modules/validation/src/Validators/select.ts",
    ],
    files: [
        "modules/comparisons/src/Equatable.ts",
        "modules/comparisons/src/EqualityComparer.ts",
        "modules/validation/src/Validation.ts",
        "modules/validation/src/Validate.ts",
    ],
};

export function buildValidation(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...validationBundle, outDir } : validationBundle);
}

if (import.meta.main) {
    buildValidation();
}
