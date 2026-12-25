import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";
import { aspectsBundle } from "../../aspects/build/aspects";
import { functionalBundle } from "../../functional/build/functional";
import { loggingBundle } from "../../logging/build/logging";
import { servicesBundle } from "../../services/build/services";
import { typesBundle } from "../../types/build/types";
import { validationBundle } from "../../validation/build/validation";

export const stbBundle: BundleDefinition = {
    name: "stb",
    dependencies: [
        ...(servicesBundle.dependencies ?? []),
        ...(functionalBundle.dependencies ?? []),
        ...(validationBundle.dependencies ?? []),
    ],
    files: [
        // 1. Foundational & Lightweight Submodules
        ...typesBundle.files,
        "modules/comparisons/src/Equatable.ts",
        "modules/comparisons/src/Comparable.ts",
        "modules/comparisons/src/Hashable.ts",
        "modules/comparisons/src/Comparer.ts",
        "modules/comparisons/src/EqualityComparer.ts",
        "modules/comparisons/src/Hasher.ts",
        "modules/comparisons/src/HashComparer.ts",
        "modules/comparisons/src/comparers/StringComparer.ts",
        "modules/comparisons/src/comparers/DateComparer.ts",
        "modules/comparisons/src/comparers/NumberComparer.ts",
        "modules/comparisons/src/comparers/BytesComparer.ts",
        "modules/common/src/NonEmptyArray.ts",
        "modules/disposing/src/Disposable.ts",
        "modules/disposing/src/AsyncDisposable.ts",
        "modules/enum/src/Enums.ts",
        "modules/time/src/Time.ts",
        "modules/toggle/src/Toggle.ts",
        "modules/assertions/src/asserts.ts",
        "modules/assertions/src/Check.ts",
        "modules/assertions/src/Assert.ts",
        "modules/observer/src/Observer.ts",
        "modules/serialization/src/Serializable.ts",
        "modules/serialization/src/Serialize.ts",
        "modules/formatting/src/Formattable.ts",
        "modules/formatting/src/FormatOptions.ts",
        "modules/formatting/src/Format.ts",
        "modules/formatting/src/Formatter.ts",
        "modules/string-builder/src/StringBuilderBufferType.ts",
        "modules/string-builder/src/StringBuilderOptions.ts",
        "modules/string-builder/src/DefaultStringBuffer.ts",
        "modules/string-builder/src/ArrayStringBuffer.ts",
        "modules/string-builder/src/Uint8StringBuffer.ts",
        "modules/string-builder/src/Uint16StringBuffer.ts",
        "modules/string-builder/src/StringBuffer.ts",
        "modules/string-builder/src/StringBuilder.ts",

        // 2. Functional (Results & Sequence) & Aspects Submodules
        ...functionalBundle.files,
        ...aspectsBundle.files,
        "modules/common/src/Guid.ts",
        "modules/common/src/Timestamp.ts",

        // 3. Infrastructure & Service Submodules
        "modules/http/src/HttpClient.ts",
        "modules/identity/src/IdentityService.ts",
        "modules/storage/src/StorageKey.ts",
        "modules/storage/src/StorageKeys.ts",
        "modules/storage/src/StorageServiceOptions.ts",
        "modules/storage/src/StorageService.ts",
        "modules/resources/src/ResourceManager.ts",
        "modules/settings/src/SettingsManager.ts",
        "modules/settings/src/StaticFetchSource.ts",

        // 4. Logging, Services (DI), & Validation Submodules
        ...loggingBundle.files,
        ...servicesBundle.files,
        ...validationBundle.files,
    ],
};

export function buildStb(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...stbBundle, outDir } : stbBundle);
}

if (import.meta.main) {
    buildStb();
}
