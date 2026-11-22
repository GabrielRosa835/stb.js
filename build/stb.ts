import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";
import { aspectsBundle } from "./aspects";
import { loggingBundle } from "./logging";
import { resultsBundle } from "./results";
import { servicesBundle } from "./services";
import { validationBundle } from "./validation";

export const stbBundle: BundleDefinition = {
    name: "stb",
    dependencies: [
        "lib/services/types/ServiceTypeOptions.ts",
        "lib/services/types/ServiceTypeMetadata.ts",
        "lib/sequence/operators/terminal/toArray.ts",
        "lib/sequence/operators/terminal/any.ts",
        "lib/sequence/operators/terminal/all.ts",
        "lib/sequence/operators/terminal/contains.ts",
        "lib/sequence/operators/terminal/count.ts",
        "lib/sequence/operators/terminal/elementAt.ts",
        "lib/sequence/operators/terminal/first.ts",
        "lib/sequence/operators/terminal/forEach.ts",
        "lib/sequence/operators/terminal/join.ts",
        "lib/sequence/operators/terminal/last.ts",
        "lib/sequence/operators/terminal/max.ts",
        "lib/sequence/operators/terminal/min.ts",
        "lib/sequence/operators/terminal/reduce.ts",
        "lib/sequence/operators/terminal/sequenceEqual.ts",
        "lib/sequence/operators/terminal/single.ts",
        "lib/sequence/operators/terminal/toMap.ts",
        "lib/sequence/operators/terminal/toSet.ts",
        "lib/sequence/operators/deferred/chunk.ts",
        "lib/sequence/operators/deferred/concat.ts",
        "lib/sequence/operators/deferred/distinct.ts",
        "lib/sequence/operators/deferred/filter.ts",
        "lib/sequence/operators/deferred/flatMap.ts",
        "lib/sequence/operators/deferred/map.ts",
        "lib/sequence/operators/deferred/orderBy.ts",
        "lib/sequence/operators/deferred/peek.ts",
        "lib/sequence/operators/deferred/reverse.ts",
        "lib/sequence/operators/deferred/skip.ts",
        "lib/sequence/operators/deferred/skipWhile.ts",
        "lib/sequence/operators/deferred/take.ts",
        "lib/sequence/operators/deferred/takeWhile.ts",
        "lib/sequence/operators/deferred/zip.ts",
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
        // 1. Foundational & Lightweight Submodules
        "lib/comparisons/Comparer.ts",
        "lib/comparisons/EqualityComparer.ts",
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

        // 2. Results, Sequence & Aspects Submodules
        ...resultsBundle.files,
        "lib/sequence/SequenceIterators.ts",
        "lib/sequence/Iterator.ts",
        "lib/sequence/Sequence.ts",
        "lib/sequence/operators/Seq.ts",
        ...aspectsBundle.files,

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
