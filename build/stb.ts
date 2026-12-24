import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";
import { aspectsBundle } from "./aspects";
import { functionalBundle } from "./functional";
import { loggingBundle } from "./logging";
import { servicesBundle } from "./services";
import { validationBundle } from "./validation";

export const stbBundle: BundleDefinition = {
    name: "stb",
    dependencies: [
        ...(servicesBundle.dependencies ?? []),
        ...(functionalBundle.dependencies ?? []),
        ...(validationBundle.dependencies ?? []),
    ],
    files: [
        // 1. Foundational & Lightweight Submodules
        "lib/comparisons/Equatable.ts",
        "lib/comparisons/Comparable.ts",
        "lib/comparisons/Hashable.ts",
        "lib/comparisons/Comparer.ts",
        "lib/comparisons/EqualityComparer.ts",
        "lib/comparisons/Hasher.ts",
        "lib/comparisons/HashComparer.ts",
        "lib/comparisons/comparers/StringComparer.ts",
        "lib/comparisons/comparers/DateComparer.ts",
        "lib/comparisons/comparers/NumberComparer.ts",
        "lib/comparisons/comparers/BytesComparer.ts",
        "lib/common/NonEmptyArray.ts",
        "lib/disposing/Disposable.ts",
        "lib/disposing/AsyncDisposable.ts",
        "lib/enum/Enums.ts",
        "lib/time/Time.ts",
        "lib/toggle/Toggle.ts",
        "lib/assertions/asserts.ts",
        "lib/assertions/Check.ts",
        "lib/assertions/Assert.ts",
        "lib/observer/Observer.ts",
        "lib/serialization/Serializable.ts",
        "lib/serialization/Serialize.ts",
        "lib/formatting/Formattable.ts",
        "lib/formatting/FormatOptions.ts",
        "lib/formatting/Format.ts",
        "lib/formatting/Formatter.ts",
        "lib/string-builder/StringBuilderBufferType.ts",
        "lib/string-builder/StringBuilderOptions.ts",
        "lib/string-builder/DefaultStringBuffer.ts",
        "lib/string-builder/ArrayStringBuffer.ts",
        "lib/string-builder/Uint8StringBuffer.ts",
        "lib/string-builder/Uint16StringBuffer.ts",
        "lib/string-builder/StringBuffer.ts",
        "lib/string-builder/StringBuilder.ts",

        // 2. Functional (Results & Sequence) & Aspects Submodules
        ...functionalBundle.files,
        ...aspectsBundle.files,
        "lib/common/Guid.ts",
        "lib/common/Timestamp.ts",

        // 3. Infrastructure & Service Submodules
        "lib/http/HttpClient.ts",
        "lib/identity/IdentityService.ts",
        "lib/storage/StorageKey.ts",
        "lib/storage/StorageKeys.ts",
        "lib/storage/StorageServiceOptions.ts",
        "lib/storage/StorageService.ts",
        "lib/resources/ResourceManager.ts",
        "lib/settings/SettingsManager.ts",
        "lib/settings/StaticFetchSource.ts",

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
