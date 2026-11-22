import { describe, test } from "bun:test";
import * as Files from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
    Bundler,
    aspectsBundle,
    bundleAll,
    loggingBundle,
    resultsBundle,
} from "../../build";
import * as LibIndex from "../../lib";
import { Assert, assert, assertFalse } from "../../lib/assertions";

describe("Build Pipeline — Single-File & Submodule Bundling Suite (DEC_002 & PEN_001)", () => {

    // Ensure dist/ artifacts are freshly built before running verification scenarios
    const buildResults = bundleAll("./dist");

    test("Full build sequence emits self-contained .ts and .js artifacts with zero remaining import statements", async () => {
        Assert.equals(buildResults.length, 6);

        const expectedTargets = [
            "stb",
            "stb.logging",
            "stb.services",
            "stb.validation",
            "stb.results",
            "stb.aspects",
        ];

        const importStatementPattern = /^import\s+(?:type\s+)?(?:\{[\s\S]*?\}|.+?)\s+from\s+['"].+?['"];?/m;

        for (const targetName of expectedTargets) {
            const result = buildResults.find(r => r.name === targetName);
            const verifiedResult = Assert.isNotNull(result, `Expected bundle result for '${targetName}'`);

            assert(Files.existsSync(verifiedResult.tsPath), `Expected ${verifiedResult.tsPath} to exist`);
            assert(Files.existsSync(verifiedResult.jsPath), `Expected ${verifiedResult.jsPath} to exist`);

            Assert.isGreaterThan(verifiedResult.tsBytes, 0);
            Assert.isGreaterThan(verifiedResult.jsBytes, 0);

            const tsContent = Files.readFileSync(verifiedResult.tsPath, "utf-8");
            const jsContent = Files.readFileSync(verifiedResult.jsPath, "utf-8");

            assertFalse(
                importStatementPattern.test(tsContent),
                `Expected ${verifiedResult.tsPath} to contain zero import statements`
            );
            assertFalse(
                importStatementPattern.test(jsContent),
                `Expected ${verifiedResult.jsPath} to contain zero import statements`
            );
        }

        // Verify monolithic dist/stb.ts and dist/stb.js export the exact same runtime surface as lib/index.ts
        const stbTsMod = await import("../../dist/stb.ts");
        const stbJsMod = await import("../../dist/stb.js");

        const libKeys = Object.keys(LibIndex).sort();
        const stbTsKeys = Object.keys(stbTsMod).sort();
        const stbJsKeys = Object.keys(stbJsMod).sort();

        Assert.equals(stbTsKeys.length, libKeys.length);
        Assert.equals(stbJsKeys.length, libKeys.length);
        Assert.equals(stbTsKeys.join(","), libKeys.join(","));
        Assert.equals(stbJsKeys.join(","), libKeys.join(","));
    });

    test("Module-private transitive dependency encapsulation contract (PEN_001 Option A)", async () => {
        const aspectsJs = await import("../../dist/stb.aspects.js");
        const loggingJs = await import("../../dist/stb.logging.js");
        const servicesJs = await import("../../dist/stb.services.js");
        const validationJs = await import("../../dist/stb.validation.js");
        const resultsJs = await import("../../dist/stb.results.js");

        // 1. stb.aspects inlines lib/results and lib/common/NonEmptyArray as module-private:
        // It must export Schema, Template, Nest, but NOT Results, Attempt, Maybe, Exception, or CompositeException
        Assert.isNotNull(aspectsJs.Schema);
        Assert.isNotNull(aspectsJs.Template);
        Assert.isNotNull(aspectsJs.Nest);
        Assert.isNull((aspectsJs as any).Results);
        Assert.isNull((aspectsJs as any).Attempt);
        Assert.isNull((aspectsJs as any).Maybe);
        Assert.isNull((aspectsJs as any).Exception);
        Assert.isNull((aspectsJs as any).CompositeException);

        // 2. stb.results exports Results, Attempt, Maybe, Exception, CompositeException
        Assert.isNotNull(resultsJs.Results);
        Assert.isNotNull(resultsJs.Attempt);
        Assert.isNotNull(resultsJs.Maybe);
        Assert.isNotNull(resultsJs.Exception);
        Assert.isNotNull(resultsJs.CompositeException);

        // 3. Verify TypeScript source bundles strip `export` from inlined internal dependency declarations
        const aspectsTsSource = Files.readFileSync("./dist/stb.aspects.ts", "utf-8");
        const loggingTsSource = Files.readFileSync("./dist/stb.logging.ts", "utf-8");
        const servicesTsSource = Files.readFileSync("./dist/stb.services.ts", "utf-8");
        const validationTsSource = Files.readFileSync("./dist/stb.validation.ts", "utf-8");

        assertFalse(/^export\s+type\s+NonEmptyArray\b/m.test(aspectsTsSource));
        assertFalse(/^export\s+namespace\s+Results\b/m.test(aspectsTsSource));
        assertFalse(/^export\s+class\s+Exception\b/m.test(aspectsTsSource));
        assert(/^type\s+NonEmptyArray\b/m.test(aspectsTsSource));
        assert(/^namespace\s+Results\b/m.test(aspectsTsSource));

        assertFalse(/^export\s+type\s+NonEmptyArray\b/m.test(loggingTsSource));
        assert(/^type\s+NonEmptyArray\b/m.test(loggingTsSource));

        assertFalse(/^export\s+type\s+Disposable\b/m.test(servicesTsSource));
        assertFalse(/^export\s+type\s+AsyncDisposable\b/m.test(servicesTsSource));
        assert(/^type\s+Disposable\b/m.test(servicesTsSource));
        assert(/^type\s+AsyncDisposable\b/m.test(servicesTsSource));

        assertFalse(/^export\s+type\s+EqualityComparer\b/m.test(validationTsSource));
        assert(/^type\s+EqualityComparer\b/m.test(validationTsSource));

        // 4. Verify each standalone bundle only exposes its own public runtime keys
        Assert.equals(
            Object.keys(servicesJs).sort().join(","),
            "ServiceCollection,ServiceDescriptor,ServiceProvider,ServiceScope,ServiceScopeFactory,ServiceType"
        );
        Assert.equals(
            Object.keys(loggingJs).sort().join(","),
            "ConsoleLogger,ExtendedLogger,GroupLogger,Log,LogLevel,LogTo,LoggerFactory,MessageFormatter,NoOpLogger"
        );
        Assert.isNotNull(validationJs.Validation);
        Assert.isNotNull(validationJs.Validate);
    });

    test("Multi-bundle coexistence & end-to-end behavioral parity across .ts and .js bundles", async () => {
        // Import standalone .js bundles side-by-side in the same module scope
        const { Results, CompositeException } = await import("../../dist/stb.results.js");
        const { Template, Nest } = await import("../../dist/stb.aspects.js");
        const { LoggerFactory, LogLevel } = await import("../../dist/stb.logging.js");
        const { ServiceCollection, ServiceScopeFactory, ServiceType } = await import("../../dist/stb.services.js");
        const { Validate } = await import("../../dist/stb.validation.js");

        // Also import from the monolithic .ts bundle to verify cross-format behavioral parity
        const MonolithicTs = await import("../../dist/stb.ts");

        // 1. Aspects + inlined Results: compile a Template into a Schema and validate payloads
        const userTemplate = Template.object({
            id: Template.number(),
            email: Template.string(),
            profile: Template.object({
                role: Template.either(Template.literal("admin"), Template.literal("member")),
            }),
        });
        const userSchema = Template.compile(userTemplate);

        const validPayload = { id: 42, email: "ada@stb.js", profile: { role: "admin" as const } };
        const schemaCheck = userSchema.validate(validPayload);
        assert(schemaCheck.isSuccess);
        Assert.equals(Nest.of(schemaCheck.unwrap())["profile.role"], "admin");

        const invalidSchemaCheck = userSchema.validate({ id: "bad", email: 123, profile: { role: "guest" } });
        assert(invalidSchemaCheck.isFailure);
        Assert.equals(invalidSchemaCheck.unwrapFailure().length, 5);

        // 2. Validation standalone bundle: validate domain rules on the parsed payload
        const validatePayload = Validate.all(
            Validate.field("email", Validate.all(Validate.required(), Validate.email())),
            Validate.field("id", Validate.inRange({ min: 1, max: 100 }))
        );
        assert(validatePayload(validPayload).isValid);
        assertFalse(validatePayload({ id: 500, email: "invalid-email", profile: { role: "admin" } }).isValid);

        // 3. Services + Logging standalone bundles: wire DI container with scoped logger & disposable tracker
        const capturedLogs: string[] = [];
        let disposedCount = 0;

        type AuditService = {
            record: (action: string) => void;
            dispose: () => void;
        };
        const AuditServiceType = ServiceType.of<AuditService>({ name: "AuditService", module: "Audit" });

        const customProvider = (category: string) => ({
            category,
            beginScope: () => () => {},
            isEnabled: (level: string) => LogLevel.compare(level as any, LogLevel.Info) >= 0,
            log: <S>(level: string, state: S, error: Error | null, formatter: (s: S, e: Error | null) => string) => {
                capturedLogs.push(`[${LogLevel.display(level as any)}][${category}] ${formatter(state, error)}`);
            },
        });

        const rootProvider = ServiceCollection.create()
            .addScoped(AuditServiceType, () => {
                const logger = LoggerFactory.Default("Audit", [customProvider]);
                return {
                    record(action: string) {
                        logger.logInfo("Action executed: {Action}", { Action: action });
                    },
                    dispose() {
                        disposedCount++;
                    },
                };
            })
            .build();

        const scopeFactory = rootProvider.get(ServiceScopeFactory.Type);
        const scope = scopeFactory.createScope();
        const audit = scope.provider.get(AuditServiceType);
        audit.record("BundleVerified");
        scope.dispose();

        Assert.equals(capturedLogs.length, 1);
        Assert.equals(capturedLogs[0], "[INF][Audit] Action executed: BundleVerified");
        Assert.equals(disposedCount, 1);

        // 4. Results standalone bundle vs Monolithic .ts bundle parity
        const standaloneMerged = Results.failure<number>(new Error("err-1"))
            .merge(Results.failure<number>(new Error("err-2")));
        const monolithicMerged = MonolithicTs.Results.failure<number>(new Error("err-1"))
            .merge(MonolithicTs.Results.failure<number>(new Error("err-2")));

        assert(standaloneMerged.isFailure);
        assert(monolithicMerged.isFailure);
        assert(standaloneMerged.unwrapFailure() instanceof CompositeException);
        assert(monolithicMerged.unwrapFailure() instanceof MonolithicTs.CompositeException);
        Assert.equals(standaloneMerged.unwrapFailure().innerErrors.length, 2);
        Assert.equals(monolithicMerged.unwrapFailure().innerErrors.length, 2);
    });

    test("Custom selective multi-module bundle deduplicates shared files and promotes target exports (PEN_001 Option C)", async () => {
        const tempDir = Files.mkdtempSync(join(tmpdir(), "stb-custom-build-"));

        try {
            // Combine `aspects` (which lists `results` in dependencies) AND `results` + `logging` as public targets
            const customResult = Bundler.build({
                name: "stb.custom",
                outDir: tempDir,
                dependencies: [
                    ...(aspectsBundle.dependencies ?? []),
                    ...(loggingBundle.dependencies ?? []),
                ],
                files: [
                    ...resultsBundle.files,
                    ...aspectsBundle.files,
                    ...loggingBundle.files,
                ],
            });

            // Only `lib/common/NonEmptyArray.ts` and `lib/formatting/*` remain private dependencies because `results` was promoted to `files`
            Assert.equals(customResult.dependencyCount, 3);
            Assert.equals(
                customResult.fileCount,
                resultsBundle.files.length + aspectsBundle.files.length + loggingBundle.files.length
            );

            const customMod = await import(customResult.jsPath);

            // Both `aspects`, `results`, and `logging` symbols are publicly exported and functional
            Assert.isNotNull(customMod.Schema);
            Assert.isNotNull(customMod.Template);
            Assert.isNotNull(customMod.Results);
            Assert.isNotNull(customMod.Attempt);
            Assert.isNotNull(customMod.Maybe);
            Assert.isNotNull(customMod.Log);
            Assert.isNotNull(customMod.LoggerFactory);
        } finally {
            Files.rmSync(tempDir, { recursive: true, force: true });
        }
    });
});
