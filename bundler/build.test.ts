import { describe, test } from "bun:test";
import * as Files from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
    Bundler,
    aspectsBundle,
    bundleAll,
    functionalBundle,
    loggingBundle,
} from ".";
import * as ModulesIndex from "../modules";
import { Assert, assert, assertFalse } from "../modules/assertions";

describe("Build Pipeline — Single-File & Submodule Bundling Suite (DEC_002 & PEN_001)", () => {

    // Ensure bundles/*/dist/ artifacts are freshly built before running verification scenarios
    const buildResults = bundleAll();

    test("Full build sequence emits self-contained .ts and .js artifacts with zero remaining import statements", async () => {
        Assert.equals(buildResults.length, 9);

        const expectedTargets = [
            "stb",
            "stb.logging",
            "stb.services",
            "stb.validation",
            "stb.functional",
            "stb.collections",
            "stb.aspects",
            "stb.formatting",
            "stb.types",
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

        // Verify monolithic bundles/stb/dist/stb.ts and bundles/stb/dist/stb.js export the exact same runtime surface as modules/index.ts plus unified Stb namespace
        const stbTsMod = await import("../bundles/stb/dist/stb.ts");
        const stbJsMod = await import("../bundles/stb/dist/stb.js");

        const libKeys = Object.keys(ModulesIndex).sort();
        const expectedTopLevelKeys = [...libKeys, "Stb", "default"].sort();
        const stbTsKeys = Object.keys(stbTsMod).sort();
        const stbJsKeys = Object.keys(stbJsMod).sort();
        const stbTsNamespaceKeys = Object.keys(stbTsMod.Stb).sort();
        const stbJsNamespaceKeys = Object.keys(stbJsMod.Stb).sort();

        Assert.equals(stbTsKeys.length, expectedTopLevelKeys.length);
        Assert.equals(stbJsKeys.length, expectedTopLevelKeys.length);
        Assert.equals(stbTsKeys.join(","), expectedTopLevelKeys.join(","));
        Assert.equals(stbJsKeys.join(","), expectedTopLevelKeys.join(","));
        Assert.equals(stbTsNamespaceKeys.join(","), libKeys.join(","));
        Assert.equals(stbJsNamespaceKeys.join(","), libKeys.join(","));
        Assert.equals(stbTsMod.default, stbTsMod.Stb);
        Assert.equals(stbJsMod.default, stbJsMod.Stb);
    });

    test("Public surfaced dependencies vs. internal module-private helpers & Stb namespace across all bundles", async () => {
        const aspectsJs = await import("../bundles/aspects/dist/stb.aspects.js");
        const loggingJs = await import("../bundles/logging/dist/stb.logging.js");
        const servicesJs = await import("../bundles/services/dist/stb.services.js");
        const validationJs = await import("../bundles/validation/dist/stb.validation.js");
        const functionalJs = await import("../bundles/functional/dist/stb.functional.js");
        const collectionsJs = await import("../bundles/collections/dist/stb.collections.js");
        const formattingJs = await import("../bundles/formatting/dist/stb.formatting.js");
        const typesJs = await import("../bundles/types/dist/stb.types.js");

        // 0. Every bundle exports the unified `Stb` namespace (both named and default)
        Assert.isNotNull(aspectsJs.Stb);
        Assert.equals(aspectsJs.default, aspectsJs.Stb);
        Assert.isNotNull(loggingJs.Stb);
        Assert.equals(loggingJs.default, loggingJs.Stb);
        Assert.isNotNull(servicesJs.Stb);
        Assert.equals(servicesJs.default, servicesJs.Stb);
        Assert.isNotNull(validationJs.Stb);
        Assert.equals(validationJs.default, validationJs.Stb);
        Assert.isNotNull(functionalJs.Stb);
        Assert.equals(functionalJs.default, functionalJs.Stb);
        Assert.isNotNull(collectionsJs.Stb);
        Assert.equals(collectionsJs.default, collectionsJs.Stb);
        Assert.isNotNull(formattingJs.Stb);
        Assert.equals(formattingJs.default, formattingJs.Stb);
        Assert.isNotNull(formattingJs.Format);
        Assert.isNotNull(formattingJs.Formatter);
        Assert.isNotNull(formattingJs.Stb.Format);
        Assert.isNotNull(typesJs.Stb);
        Assert.equals(typesJs.default, typesJs.Stb);
        Assert.isNotNull(typesJs.Type);
        Assert.isNotNull(typesJs.TypeMetadata);
        Assert.isNotNull(typesJs.TypeRegistry);
        Assert.isNotNull(typesJs.Stb.Type);
        Assert.isNotNull(typesJs.Stb.TypeMetadata);
        Assert.isNotNull(typesJs.Stb.TypeRegistry);

        // 1. stb.aspects publicly exports Schema, Template, Nest AND surfaced Results types/values
        Assert.isNotNull(aspectsJs.Schema);
        Assert.isNotNull(aspectsJs.Template);
        Assert.isNotNull(aspectsJs.Nest);
        Assert.isNotNull(aspectsJs.Results);
        Assert.isNotNull(aspectsJs.Attempt);
        Assert.isNotNull(aspectsJs.Maybe);
        Assert.isNotNull(aspectsJs.Exception);
        Assert.isNotNull(aspectsJs.CompositeException);
        Assert.isNotNull(aspectsJs.Stb.Schema);
        Assert.isNotNull(aspectsJs.Stb.Results);

        // 2. stb.functional & stb.collections publicly export Results, Collections, Sequence, SequenceExtensions, Comparers (while keeping internal extensions private)
        Assert.isNotNull(functionalJs.Results);
        Assert.isNotNull(functionalJs.Attempt);
        Assert.isNotNull(functionalJs.Maybe);
        Assert.isNotNull(functionalJs.Exception);
        Assert.isNotNull(functionalJs.CompositeException);
        Assert.isNotNull(functionalJs.Sequence);
        Assert.isNotNull(functionalJs.SequenceIterable);
        Assert.isNotNull(functionalJs.ArraySequence);
        Assert.isNotNull(functionalJs.SequenceExtensions);
        Assert.isNotNull(functionalJs.SequenceEnumerator);
        Assert.isNotNull(functionalJs.ArrayEnumerator);
        Assert.isNotNull(functionalJs.IterableEnumerator);
        Assert.isNotNull(functionalJs.Comparer);
        Assert.isNotNull(functionalJs.EqualityComparer);
        Assert.isNotNull(functionalJs.HashComparer);
        Assert.isNotNull(functionalJs.Collection);
        Assert.isNotNull(functionalJs.ArrayList);
        Assert.isNotNull(functionalJs.List);
        Assert.isNotNull(functionalJs.UniqueSet);
        Assert.isNotNull(functionalJs.NativeSet);
        Assert.isNotNull(functionalJs.HashSet);
        Assert.isNotNull(functionalJs.ArraySet);
        Assert.isNotNull(functionalJs.Dictionary);
        Assert.isNotNull(functionalJs.NativeDictionary);
        Assert.isNotNull(functionalJs.HashDictionary);
        Assert.isNotNull(functionalJs.ArrayDictionary);
        Assert.isNotNull(functionalJs.KeyValuePair);
        Assert.isNotNull(functionalJs.ReadonlyCollection);
        Assert.isNotNull(functionalJs.ReadonlyList);
        Assert.isNotNull(functionalJs.ReadonlyUniqueSet);
        Assert.isNotNull(functionalJs.ReadonlyDictionary);
        Assert.isNotNull(functionalJs.CollectionExtensions);
        Assert.isNotNull(functionalJs.ListExtensions);
        Assert.isNotNull(functionalJs.SetExtensions);
        Assert.isNotNull(functionalJs.DictionaryExtensions);
        Assert.isNotNull(functionalJs.Stb.Results);
        Assert.isNotNull(functionalJs.Stb.SequenceExtensions);
        Assert.isNull((functionalJs as any).sequence_map);
        Assert.isNull((functionalJs as any).sequence_toArray);
        Assert.isNull((functionalJs as any).sequence_toList);

        Assert.isNotNull(collectionsJs.Collection);
        Assert.isNotNull(collectionsJs.SequenceIterable);
        Assert.isNotNull(collectionsJs.ArraySequence);
        Assert.isNotNull(collectionsJs.ArrayList);
        Assert.isNotNull(collectionsJs.List);
        Assert.isNotNull(collectionsJs.UniqueSet);
        Assert.isNotNull(collectionsJs.NativeSet);
        Assert.isNotNull(collectionsJs.HashSet);
        Assert.isNotNull(collectionsJs.ArraySet);
        Assert.isNotNull(collectionsJs.Dictionary);
        Assert.isNotNull(collectionsJs.NativeDictionary);
        Assert.isNotNull(collectionsJs.HashDictionary);
        Assert.isNotNull(collectionsJs.ArrayDictionary);
        Assert.isNotNull(collectionsJs.KeyValuePair);
        Assert.isNotNull(collectionsJs.HashComparer);
        Assert.isNotNull(collectionsJs.Sequence);
        Assert.isNotNull(collectionsJs.SequenceExtensions);
        Assert.isNotNull(collectionsJs.CollectionExtensions);
        Assert.isNotNull(collectionsJs.ListExtensions);
        Assert.isNotNull(collectionsJs.SetExtensions);
        Assert.isNotNull(collectionsJs.DictionaryExtensions);
        Assert.isNull((collectionsJs as any).sequence_toDictionary);
        Assert.isNull((collectionsJs as any).ListIndexing);

        // 3. Verify TypeScript source bundles wrap public APIs in `export namespace Stb` and keep truly internal helpers private
        const aspectsTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/aspects/dist/stb.aspects.ts"), "utf-8");
        const loggingTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/logging/dist/stb.logging.ts"), "utf-8");
        const servicesTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/services/dist/stb.services.ts"), "utf-8");
        const validationTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/validation/dist/stb.validation.ts"), "utf-8");
        const functionalTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/functional/dist/stb.functional.ts"), "utf-8");
        const typesTsSource = Files.readFileSync(join(import.meta.dir, "../bundles/types/dist/stb.types.ts"), "utf-8");

        assert(/^export\s+type\s+NonEmptyArray\b/m.test(aspectsTsSource));
        assert(/^export\s+type\s+NonEmptyArray\b/m.test(loggingTsSource));
        assertFalse(/^export\s+namespace\s+Format\b/m.test(loggingTsSource));
        assert(/^namespace\s+Format\b/m.test(loggingTsSource));

        assert(/^export\s+import\s+Disposable\s*=\s*Stb\.Disposable;/m.test(servicesTsSource));
        assert(/^export\s+import\s+AsyncDisposable\s*=\s*Stb\.AsyncDisposable;/m.test(servicesTsSource));
        assertFalse(/^export\s+type\s+ServiceTypeOptions\b/m.test(servicesTsSource));
        assertFalse(/^export\s+namespace\s+ServiceTypeMetadata\b/m.test(servicesTsSource));

        assert(/^export\s+import\s+EqualityComparer\s*=\s*Stb\.EqualityComparer;/m.test(validationTsSource));
        assertFalse(/^export\s+function\s+validate_required\b/m.test(validationTsSource));

        assert(/^export\s+import\s+Disposable\s*=\s*Stb\.Disposable;/m.test(functionalTsSource));
        assert(/^export\s+import\s+Comparer\s*=\s*Stb\.Comparer;/m.test(functionalTsSource));
        assert(/^export\s+import\s+EqualityComparer\s*=\s*Stb\.EqualityComparer;/m.test(functionalTsSource));
        assert(/^export\s+import\s+SequenceExtensions\s*=\s*Stb\.SequenceExtensions;/m.test(functionalTsSource));
        assert(/^export\s+type\s+Extension<TSubject, TResult>\s*=\s*Stb\.Extension<TSubject, TResult>;/m.test(functionalTsSource));
        assert(/^export\s+interface\s+Extensible<TSelf>\s+extends\s+Stb\.Extensible<TSelf>\s*\{\}/m.test(functionalTsSource));
        assert(/^export\s+interface\s+SequenceBase<T, TSelf extends Sequence<T>>\s+extends\s+Stb\.SequenceBase<T, TSelf>\s*\{\}/m.test(functionalTsSource));
        assert(/^export\s+interface\s+ListBase<T, TSelf extends List<T>>\s+extends\s+Stb\.ListBase<T, TSelf>\s*\{\}/m.test(functionalTsSource));
        assert(/^export\s+type\s+FluentExtension<TSubject, TResult extends Extensible<any>>\s*=\s*Stb\.FluentExtension<TSubject, TResult>;/m.test(functionalTsSource));
        assertFalse(/^export\s+function\s+sequence_map\b/m.test(functionalTsSource));

        assert(/^export\s+import\s+TypeMetadata\s*=\s*Stb\.TypeMetadata;/m.test(typesTsSource));
        assert(/^export\s+import\s+Type\s*=\s*Stb\.Type;/m.test(typesTsSource));
        assert(/^export\s+import\s+TypeRegistry\s*=\s*Stb\.TypeRegistry;/m.test(typesTsSource));
        assert(/^export\s+type\s+TypeOptions</m.test(typesTsSource));
        assert(/^export\s+type\s+TypeMetadataRegistrationOptions</m.test(typesTsSource));
        assert(/^export\s+type\s+TypeRegistryMatch</m.test(typesTsSource));

        // 4. Verify each standalone bundle exposes its expected public runtime keys (plus Stb & default)
        Assert.equals(
            Object.keys(servicesJs).sort().join(","),
            "AsyncDisposable,Disposable,ServiceCollection,ServiceDescriptor,ServiceProvider,ServiceScope,ServiceScopeFactory,ServiceType,Stb,default"
        );
        Assert.equals(
            Object.keys(loggingJs).sort().join(","),
            "ConsoleLogger,ExtendedLogger,GroupLogger,Log,LogLevel,LogTo,LoggerFactory,MessageFormatter,NoOpLogger,Stb,default"
        );
        Assert.equals(
            Object.keys(typesJs).sort().join(","),
            "Stb,Type,TypeMetadata,TypeRegistry,default"
        );
        Assert.isNotNull(validationJs.Validation);
        Assert.isNotNull(validationJs.Validate);
        Assert.isNotNull(validationJs.EqualityComparer);
        Assert.isNotNull(validationJs.Stb.Validate);
    });

    test("Multi-bundle coexistence & end-to-end behavioral parity across .ts and .js bundles", async () => {
        // Import standalone .js bundles side-by-side in the same module scope (using both named & Stb namespace imports)
        const { Results, CompositeException, Sequence, SequenceExtensions, Stb: FunctionalStb } = await import("../bundles/functional/dist/stb.functional.js");
        const { List, HashSet, Dictionary, HashComparer, SequenceExtensions: CollectionSeqExt } = await import("../bundles/collections/dist/stb.collections.js");
        const { Template, Nest } = await import("../bundles/aspects/dist/stb.aspects.js");
        const { LoggerFactory, LogLevel } = await import("../bundles/logging/dist/stb.logging.js");
        const { Disposable, ServiceCollection, ServiceScopeFactory, ServiceType } = await import("../bundles/services/dist/stb.services.js");
        const { Validate } = await import("../bundles/validation/dist/stb.validation.js");
        const { Type, TypeMetadata, TypeRegistry } = await import("../bundles/types/dist/stb.types.js");

        // Also import from the monolithic .ts bundle to verify cross-format behavioral parity
        const MonolithicTs = await import("../bundles/stb/dist/stb.ts");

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
        const AuditServiceType = ServiceType<AuditService>({ name: "AuditService", module: "Audit" });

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
                    [Disposable.dispose]() {
                        disposedCount++;
                    },
                };
            })
            .build();

        const scopeFactory = rootProvider.get(ServiceScopeFactory.Type);
        const scope = scopeFactory.createScope();
        const audit = scope.provider.get(AuditServiceType);
        audit.record("BundleVerified");
        Disposable.tryDispose(scope);

        Assert.equals(capturedLogs.length, 1);
        Assert.equals(capturedLogs[0], "[INF][Audit] Action executed: BundleVerified");
        Assert.equals(disposedCount, 1);

        // 4. Functional standalone bundle (Results + Sequence + Stb namespace) vs Monolithic .ts bundle parity
        const standaloneMerged = Results.failure<number>(new Error("err-1"))
            .merge(Results.failure<number>(new Error("err-2")));
        const monolithicMerged = MonolithicTs.Stb.Results.failure<number>(new Error("err-1"))
            .merge(MonolithicTs.Stb.Results.failure<number>(new Error("err-2")));

        assert(standaloneMerged.isFailure);
        assert(monolithicMerged.isFailure);
        assert(standaloneMerged.unwrapFailure() instanceof CompositeException);
        assert(monolithicMerged.unwrapFailure() instanceof MonolithicTs.Stb.CompositeException);
        Assert.equals(standaloneMerged.unwrapFailure().innerErrors.length, 2);
        Assert.equals(monolithicMerged.unwrapFailure().innerErrors.length, 2);

        const seqSum = Sequence([1, 2, 3, 4])
            .apply(
                FunctionalStb.SequenceExtensions.filter(n => n % 2 === 0),
            )
            .apply(
                SequenceExtensions.map(n => n * 10),
            )
            .apply(
                SequenceExtensions.reduce((acc, n) => acc + n, 0)
            );
        const monolithicSeqFirst = MonolithicTs.Stb.Sequence([10, 20, 30])
            .apply(MonolithicTs.Stb.SequenceExtensions.first(n => n > 15));
        Assert.equals(seqSum, 60);
        assert(monolithicSeqFirst.isPresent);
        Assert.equals(monolithicSeqFirst.unwrap(), 20);

        // 5. Collections standalone bundle parity with monolithic .ts bundle
        const bundledList = List.of(1, 2, 3, 4)
            .apply(CollectionSeqExt.filter((n: number) => n > 1))
            .apply(CollectionSeqExt.toList());
        Assert.equals(bundledList.count, 3);
        Assert.equals(bundledList[0], 2);

        const ciHash = HashComparer.create(
            (a: string, b: string) => a.toLowerCase() === b.toLowerCase(),
            (s: string) => s.toLowerCase().length
        );
        const bundledSet = HashSet(ciHash, ["Ada", "ada"]);
        Assert.equals(bundledSet.count, 1);

        const bundledDict = Dictionary.fromRecord({ a: 10, b: 20 });
        Assert.equals(bundledDict.get("a").unwrap(), 10);

        const monolithicDict = MonolithicTs.Stb.Dictionary.fromRecord({ a: 10, b: 20 });
        Assert.equals(monolithicDict.get("b").unwrap(), 20);

        // 6. Types standalone bundle coexistence & cross-bundle protocol parity with monolithic .ts bundle
        Assert.equals(Type.get, MonolithicTs.Stb.Type.get);
        const EntityType = Type({ name: "CoexistEntity", extends: [Type.object] });
        const UserType = Type({ name: "CoexistUser", extends: [EntityType] });
        const userObj = Type.assign({ id: "u1", name: "Ada" }, UserType);
        assert(TypeMetadata.isAssignableTo(UserType, Type.object));
        Assert.equals(Type.of(userObj), UserType);
        Assert.equals(MonolithicTs.Stb.Type.of(userObj), UserType);

        const typeReg = TypeRegistry();
        typeReg.register(EntityType, "entity-handler");
        Assert.equals(typeReg.resolve(userObj)?.value, "entity-handler");
    });

    test("Custom selective multi-module bundle deduplicates shared files and promotes target exports", async () => {
        const tempDir = Files.mkdtempSync(join(tmpdir(), "stb-custom-build-"));

        try {
            // Combine `functional` + `aspects` + `logging` as public targets
            const customResult = Bundler.build({
                name: "stb.custom",
                outDir: tempDir,
                dependencies: [
                    ...(functionalBundle.dependencies ?? []),
                    ...(aspectsBundle.dependencies ?? []),
                    ...(loggingBundle.dependencies ?? []),
                ],
                files: [
                    ...functionalBundle.files,
                    ...aspectsBundle.files,
                    ...loggingBundle.files,
                ],
            });

            // Only the 32 sequence extensions + 2 formatting files remain private dependencies; shared files in `files` are deduplicated
            Assert.equals(
                customResult.dependencyCount,
                (functionalBundle.dependencies?.length ?? 0) + (loggingBundle.dependencies?.length ?? 0)
            );

            const customMod = await import(customResult.jsPath);

            // `functional`, `aspects`, `logging`, and unified `Stb` namespace are publicly exported
            Assert.isNotNull(customMod.Schema);
            Assert.isNotNull(customMod.Template);
            Assert.isNotNull(customMod.Results);
            Assert.isNotNull(customMod.Attempt);
            Assert.isNotNull(customMod.Maybe);
            Assert.isNotNull(customMod.Sequence);
            Assert.isNotNull(customMod.SequenceExtensions);
            Assert.isNotNull(customMod.Log);
            Assert.isNotNull(customMod.LoggerFactory);
            Assert.isNotNull(customMod.Stb.SequenceExtensions);
        } finally {
            Files.rmSync(tempDir, { recursive: true, force: true });
        }
    });
});
