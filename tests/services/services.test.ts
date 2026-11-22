import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { AsyncDisposable, Disposable } from "../../lib/disposing";
import {
    ServiceCollection,
    ServiceDescriptor,
    ServiceProvider,
    ServiceScope,
    ServiceScopeFactory,
    ServiceType,
} from "../../lib/services";

describe("Services Module — Contract & Integrated DI Container Suite", () => {

    test("Multi-lifetime dependency graph & scope isolation contract (Singleton, Scoped, Transient, and root scoped guard)", () => {
        let singletonCreations = 0;
        let scopedCreations = 0;
        let transientCreations = 0;

        type AppConfig = { readonly env: string; readonly instanceId: number };
        const AppConfigType = ServiceType<AppConfig>({
            name: "AppConfig",
            description: "Global application configuration",
            module: "Core",
        });

        type UnitOfWork = { readonly scopeId: number; readonly config: AppConfig };
        const UnitOfWorkType = ServiceType<UnitOfWork>({
            name: "UnitOfWork",
            description: "Scoped transactional context",
            module: "Persistence",
        });

        type OperationHandler = {
            readonly handlerId: number;
            readonly uow: UnitOfWork;
            readonly config: AppConfig;
        };
        const OperationHandlerType = ServiceType<OperationHandler>({
            name: "OperationHandler",
            module: "Application",
        });

        const rootProvider = ServiceCollection.create()
            .addSingleton(AppConfigType, () => ({
                env: "production",
                instanceId: ++singletonCreations,
            }))
            .addScoped(UnitOfWorkType, sp => ({
                scopeId: ++scopedCreations,
                config: sp.get(AppConfigType),
            }))
            .addTransient(OperationHandlerType, sp => {
                const [uow, config] = sp.get(UnitOfWorkType, AppConfigType);
                return {
                    handlerId: ++transientCreations,
                    uow,
                    config,
                };
            })
            .build();

        // Resolving a scoped service directly from the root container is forbidden by contract
        let rootScopedThrew = false;
        try {
            rootProvider.get(UnitOfWorkType);
        } catch (err: any) {
            rootScopedThrew = err instanceof Error && err.message.includes("UnitOfWork");
        }
        assert(rootScopedThrew, "Expected resolving a scoped service from the root ServiceProvider to throw");

        // Built-in tokens on root vs child scopes
        Assert.equals(rootProvider.get(ServiceProvider.Type), rootProvider);
        Assert.isNull(rootProvider.find(ServiceScope.Type));

        const scopeFactory = rootProvider.get(ServiceScopeFactory.Type);
        const scope1 = scopeFactory.createScope();
        const scope2 = scopeFactory.createScope();

        Assert.equals(scope1.provider.get(ServiceScope.Type), scope1);
        Assert.equals(scope1.provider.get(ServiceProvider.Type), scope1.provider);
        Assert.notEquals(scope1.provider, scope2.provider);

        // Resolve multiple transient handlers across two isolated scopes
        const [h1a, h1b] = scope1.provider.get(OperationHandlerType, OperationHandlerType);
        const h2a = scope2.provider.get(OperationHandlerType);

        // Singletons are created once and shared everywhere
        Assert.equals(singletonCreations, 1);
        Assert.equals(h1a.config, h1b.config);
        Assert.equals(h1a.config, h2a.config);

        // Scoped services are created once per scope and shared within the same scope
        Assert.equals(scopedCreations, 2);
        Assert.equals(h1a.uow, h1b.uow);
        Assert.notEquals(h1a.uow, h2a.uow);

        // Transient services are created freshly on every resolution
        Assert.equals(transientCreations, 3);
        Assert.notEquals(h1a.handlerId, h1b.handlerId);
        Assert.notEquals(h1b.handlerId, h2a.handlerId);
    });

    test("Keyed services, withKey() views, multi-registration getAll(), and last-registration-wins override contract", () => {
        type NotificationChannel = { readonly channel: string; readonly endpoint: string; send: (msg: string) => string };
        const NotificationChannelType = ServiceType<NotificationChannel>({
            name: "NotificationChannel",
            module: "Notifications",
        });

        type AuditSink = { readonly key: string; readonly prefix: string };
        const AuditSinkType = ServiceType<AuditSink>({
            name: "AuditSink",
            module: "Auditing",
        });

        const provider = ServiceCollection.create()
            .add(ServiceDescriptor.singleton(NotificationChannelType, {
                channel: "default-v1",
                endpoint: "smtp://v1.local",
                send: msg => `[v1] ${msg}`,
            }))
            .addSingleton(NotificationChannelType, {
                channel: "default-v2",
                endpoint: "smtp://v2.local",
                send: msg => `[v2] ${msg}`,
            })
            .addKeyedSingleton(NotificationChannelType, "email", (_sp, key) => ({
                channel: key,
                endpoint: "smtp://mail.local",
                send: msg => `[${key}] ${msg}`,
            }))
            .addKeyedScoped(NotificationChannelType, "sms", (_sp, key) => ({
                channel: key,
                endpoint: "https://sms.local",
                send: msg => `[${key}] ${msg}`,
            }))
            .addKeyedTransient(AuditSinkType, "sms", (_sp, key) => ({
                key,
                prefix: `AUDIT:${key.toUpperCase()}`,
            }))
            .build();

        // Unkeyed get() returns the latest unkeyed registration (last-registration-wins)
        const defaultChannel = provider.get(NotificationChannelType);
        Assert.equals(defaultChannel.channel, "default-v2");

        // getAll() on the root provider returns all non-scoped registrations in registration order
        const scope = provider.get(ServiceScopeFactory.Type).createScope();
        const allChannels = scope.provider.getAll(NotificationChannelType);
        Assert.equals(allChannels.length, 4);
        Assert.equals(
            allChannels.map(c => c.channel).join(","),
            "default-v1,default-v2,email,sms"
        );

        // Keyed resolution via getKeyed / findKeyed and bound withKey() view
        const emailChannel = scope.provider.getKeyed(NotificationChannelType, "email");
        Assert.equals(emailChannel.send("welcome"), "[email] welcome");
        Assert.isNull(scope.provider.findKeyed(NotificationChannelType, "push"));

        const smsView = scope.provider.withKey("sms");
        const [smsChannel, smsAudit] = smsView.get(NotificationChannelType, AuditSinkType);
        Assert.equals(smsChannel.channel, "sms");
        Assert.equals(smsAudit.prefix, "AUDIT:SMS");
        Assert.equals(smsView.getAll(NotificationChannelType).length, 1);

        const [foundSms, missingSink] = smsView.find(
            NotificationChannelType,
            ServiceType<{ unknown: true }>({ name: "MissingSink" })
        );
        Assert.isNotNull(foundSms);
        Assert.isNull(missingSink);
    });

    test("Deterministic LIFO scope disposal contract for sync (Disposable) and async (AsyncDisposable) scoped services", async () => {
        const teardownOrder: string[] = [];

        type StepService = Disposable & AsyncDisposable & { readonly name: string };
        const StepAType = ServiceType<StepService>({ name: "StepA" });
        const StepBType = ServiceType<StepService>({ name: "StepB" });
        const StepCType = ServiceType<StepService>({ name: "StepC" });
        const RootSingletonType = ServiceType<StepService>({ name: "RootSingleton" });

        const makeStep = (name: string): StepService => ({
            name,
            [Disposable.dispose]: () => { teardownOrder.push(`sync:${name}`); },
            [AsyncDisposable.disposeAsync]: async () => { teardownOrder.push(`async:${name}`); },
        });

        const rootProvider = ServiceCollection.create()
            .addSingleton(RootSingletonType, () => makeStep("RootSingleton"))
            .addScoped(StepAType, () => makeStep("StepA"))
            .addScoped(StepBType, sp => {
                sp.get(StepAType); // Ensure StepA is instantiated first
                return makeStep("StepB");
            })
            .addScoped(StepCType, sp => {
                sp.get(StepBType); // Ensure StepB is instantiated second
                return makeStep("StepC");
            })
            .build();

        // Instantiate singleton and verify scope contracts
        const rootSingleton = rootProvider.get(RootSingletonType);
        assert(Disposable.canDispose(rootSingleton));
        assert(AsyncDisposable.canDispose(rootSingleton));

        const scopeFactory = rootProvider.get(ServiceScopeFactory.Type);

        // 1. Synchronous disposal tears down scoped instances in reverse resolution order (StepC -> StepB -> StepA)
        const syncScope = scopeFactory.createScope();
        assert(Disposable.canDispose(syncScope));
        syncScope.provider.get(StepCType);
        Disposable.tryDispose(syncScope);

        Assert.equals(teardownOrder.join(" -> "), "sync:StepC -> sync:StepB -> sync:StepA");

        // 2. Asynchronous disposal awaits disposeAsync in reverse resolution order and leaves root singletons untouched
        teardownOrder.length = 0;
        const asyncScope = scopeFactory.createScope();
        assert(AsyncDisposable.canDispose(asyncScope));
        asyncScope.provider.get(StepCType);
        await AsyncDisposable.tryDisposeAsync(asyncScope);

        Assert.equals(teardownOrder.join(" -> "), "async:StepC -> async:StepB -> async:StepA");
    });

    test("Error & metadata contracts: circular dependency detection, missing service diagnostics, and ServiceType metadata registry", () => {
        const NodeAType = ServiceType<unknown>({ name: "NodeA", module: "Graph", description: "Graph node A" });
        const NodeBType = ServiceType<unknown>({ name: "NodeB", module: "Graph" });
        const NodeCType = ServiceType<unknown>({ name: "NodeC", module: "Graph" });
        const UnregisteredType = ServiceType<unknown>({ name: "PaymentGateway", module: "Billing" });

        // Metadata registry contract
        const metaA = ServiceType.Metadata.get(NodeAType);
        Assert.isNotNull(metaA);
        Assert.equals(metaA!.name, "NodeA");
        Assert.equals(metaA!.module, "Graph");
        Assert.equals(metaA!.description, "Graph node A");
        assert(ServiceType.Metadata.all().some(m => m.typeId === NodeAType));

        const provider = ServiceCollection.create()
            .addTransient(NodeAType, sp => sp.get(NodeBType))
            .addTransient(NodeBType, sp => sp.get(NodeCType))
            .addTransient(NodeCType, sp => sp.get(NodeAType))
            .build();

        // Circular dependency detection contract
        let circularError: Error | null = null;
        try {
            provider.get(NodeAType);
        } catch (err: any) {
            circularError = err;
        }
        Assert.isNotNull(circularError);
        assert(
            circularError!.message.includes("Circular dependency detected"),
            `Expected circular dependency message, got: ${circularError!.message}`
        );

        // Missing service diagnostic contract (find returns null, get throws formatted message with name & module)
        Assert.isNull(provider.find(UnregisteredType));
        let missingError: Error | null = null;
        try {
            provider.get(UnregisteredType);
        } catch (err: any) {
            missingError = err;
        }
        Assert.isNotNull(missingError);
        assert(
            missingError!.message.includes("'PaymentGateway'") && missingError!.message.includes("[Billing]"),
            `Expected missing service error to include metadata, got: ${missingError!.message}`
        );
        assertFalse(provider.getAll(UnregisteredType).length > 0);
    });
});
