import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const loggingBundle: BundleDefinition = {
    name: "stb.logging",
    dependencies: [
        "lib/formatting/Formattable.ts",
        "lib/formatting/FormatOptions.ts",
        "lib/formatting/Format.ts",
    ],
    files: [
        "lib/common/NonEmptyArray.ts",
        "lib/logging/LogLevel.ts",
        "lib/logging/messages/LogMessage.ts",
        "lib/logging/messages/MessageFormatter.ts",
        "lib/logging/messages/MessageLogger.ts",
        "lib/logging/abstractions/StateLogger.ts",
        "lib/logging/abstractions/Logger.ts",
        "lib/logging/abstractions/LoggerProvider.ts",
        "lib/logging/loggers/GroupLogger.ts",
        "lib/logging/loggers/ExtendedLogger.ts",
        "lib/logging/loggers/NoOpLogger.ts",
        "lib/logging/abstractions/LoggerFactory.ts",
        "lib/logging/providers/ConsoleLoggerProvider.ts",
        "lib/logging/providers/LogTo.ts",
        "lib/logging/Log.ts",
    ],
};

export function buildLogging(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...loggingBundle, outDir } : loggingBundle);
}

if (import.meta.main) {
    buildLogging();
}
