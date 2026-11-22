import { Bundler, type BundleDefinition, type BundleResult } from "./Bundler";

export const servicesBundle: BundleDefinition = {
    name: "stb.services",
    dependencies: [
        "lib/services/types/ServiceTypeOptions.ts",
        "lib/services/types/ServiceTypeMetadata.ts",
    ],
    files: [
        "lib/disposing/Disposable.ts",
        "lib/disposing/AsyncDisposable.ts",
        "lib/services/ServiceKey.ts",
        "lib/services/ServiceLifetime.ts",
        "lib/services/types/ServiceType.ts",
        "lib/services/ServiceFactory.ts",
        "lib/services/ServiceDescriptor.ts",
        "lib/services/ServiceScope.ts",
        "lib/services/ServiceScopeFactory.ts",
        "lib/services/ServiceProvider.ts",
        "lib/services/ServiceCollection.ts",
    ],
};

export function buildServices(outDir?: string): BundleResult {
    return Bundler.build(outDir ? { ...servicesBundle, outDir } : servicesBundle);
}

if (import.meta.main) {
    buildServices();
}
