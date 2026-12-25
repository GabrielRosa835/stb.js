import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const loggingBundle: BundleDefinition = {
    name: "stb.logging",
    dependencies: [
        "modules/formatting/src/Formattable.ts",
        "modules/formatting/src/FormatOptions.ts",
        "modules/formatting/src/Format.ts",
    ],
    files: [
        "modules/common/src/NonEmptyArray.ts",
        "modules/logging/src/LogLevel.ts",
        "modules/logging/src/messages/LogMessage.ts",
        "modules/logging/src/messages/MessageFormatter.ts",
        "modules/logging/src/messages/MessageLogger.ts",
        "modules/logging/src/abstractions/StateLogger.ts",
        "modules/logging/src/abstractions/Logger.ts",
        "modules/logging/src/abstractions/LoggerProvider.ts",
        "modules/logging/src/loggers/GroupLogger.ts",
        "modules/logging/src/loggers/ExtendedLogger.ts",
        "modules/logging/src/loggers/NoOpLogger.ts",
        "modules/logging/src/abstractions/LoggerFactory.ts",
        "modules/logging/src/providers/ConsoleLoggerProvider.ts",
        "modules/logging/src/providers/LogTo.ts",
        "modules/logging/src/Log.ts",
    ],
};

export function buildLogging(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...loggingBundle, outDir } : loggingBundle);
}

if (import.meta.main) {
    buildLogging();
}
