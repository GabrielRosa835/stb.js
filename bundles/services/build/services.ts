import { Bundler, type BundleDefinition, type BundleResult } from "../../../bundler/Bundler";

export const servicesBundle: BundleDefinition = {
    name: "stb.services",
    dependencies: [
        "modules/services/src/types/ServiceTypeOptions.ts",
        "modules/services/src/types/ServiceTypeMetadata.ts",
    ],
    files: [
        "modules/disposing/src/Disposable.ts",
        "modules/disposing/src/AsyncDisposable.ts",
        "modules/services/src/ServiceKey.ts",
        "modules/services/src/ServiceLifetime.ts",
        "modules/services/src/types/ServiceType.ts",
        "modules/services/src/ServiceFactory.ts",
        "modules/services/src/ServiceDescriptor.ts",
        "modules/services/src/ServiceScope.ts",
        "modules/services/src/ServiceScopeFactory.ts",
        "modules/services/src/ServiceProvider.ts",
        "modules/services/src/ServiceCollection.ts",
    ],
};

export function buildServices(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...servicesBundle, outDir } : servicesBundle);
}

if (import.meta.main) {
    buildServices();
}
