/**
 * Configuration options when declaring a `ServiceType` token.
 */

type ServiceTypeOptions = {
    /** Human-readable display name for diagnostics and logging. */
    name?: string;
    /** Detailed description of the service's purpose. */
    description?: string;
    /** Architectural module or package that defines this service. */
    module?: string;
};

/**
 * Immutable metadata associated with a `ServiceType` token.
 */
type ServiceTypeMetadata = {
    readonly typeId: ServiceType<unknown>;
    readonly name?: string;
    readonly description?: string;
    readonly module?: string;
};

namespace ServiceTypeMetadata
{
    const _registry: Map<ServiceType<unknown>, ServiceTypeMetadata> = new Map();

    export function register(meta: ServiceTypeMetadata): void {
        _registry.set(meta.typeId, {
            typeId: meta.typeId,
            name: meta.name,
            description: meta.description,
            module: meta.module,
        });
    }

    /**
     * Retrieves the metadata attached to a `ServiceType` token.
     *
     * @template TService The service contract type.
     * @param type The `ServiceType` token to query.
     * @returns The associated `Metadata` object, or `null` if unconfigured.
     */
    export function get<TService>(type: ServiceType<TService>): ServiceTypeMetadata | null
    {
        return _registry.get(type) ?? null;
    }

    export function all(): ReadonlyArray<ServiceTypeMetadata>
    {
        return Array.from(_registry.values());
    }
}

export namespace Stb {

    /**
     * Contract for objects that release synchronous resources via `[Disposable.dispose]()`.
     */
    export interface Disposable
    {
        [Disposable.dispose](): void;
    }

    export namespace Disposable
    {
        /** Symbol key for synchronous resource disposal (`Symbol("Disposable.dispose")`). */
        export const dispose = Symbol("Disposable.dispose");

        /**
         * Type guard checking whether `value` implements {@link Disposable}.
         */
        export function canDispose(value: unknown): value is Disposable
        {
            return typeof value === "object" &&
                value !== null &&
                typeof (value as Record<symbol, unknown>)[Disposable.dispose] === "function";
        }

        /**
         * Safely invokes `[Disposable.dispose]()` if `disposable` implements {@link Disposable}.
         */
        export function tryDispose(disposable: unknown): void
        {
            if (canDispose(disposable))
            {
                disposable[Disposable.dispose]();
            }
        }
    }

    /**
     * Contract for objects that release asynchronous resources via `[AsyncDisposable.disposeAsync]()`.
     */
    export interface AsyncDisposable
    {
        [AsyncDisposable.disposeAsync](): Promise<void>;
    }

    export namespace AsyncDisposable
    {
        /** Symbol key for asynchronous resource disposal (`Symbol("AsyncDisposable.disposeAsync")`). */
        export const disposeAsync = Symbol("AsyncDisposable.disposeAsync");

        /**
         * Type guard checking whether `value` implements {@link AsyncDisposable}.
         */
        export function canDispose(value: unknown): value is AsyncDisposable
        {
            return typeof value === "object" &&
                value !== null &&
                typeof (value as Record<symbol, unknown>)[AsyncDisposable.disposeAsync] === "function";
        }

        /**
         * Safely invokes `[AsyncDisposable.disposeAsync]()` if `disposable` implements {@link AsyncDisposable},
         * falling back to {@link Disposable.tryDispose} for synchronous disposables.
         */
        export async function tryDisposeAsync(disposable: unknown): Promise<void>
        {
            if (canDispose(disposable))
            {
                await disposable[AsyncDisposable.disposeAsync]();
            }
            else if (Disposable.canDispose(disposable))
            {
                Disposable.tryDispose(disposable);
            }
        }
    }

    /**
     * Represents a unique string discriminator key used to differentiate multiple implementations
     * of the same `ServiceType` token in keyed registrations.
     */
    export type ServiceKey = string;

    /**
     * Defines the lifecycle policy governing how a service is created, cached, and shared within the DI container.
     * 
     * - `'singleton'`: Instantiated once per root container. Shared globally across all scopes and singletons.
     * - `'scoped'`: Instantiated once per `ServiceScope`. Shared locally within the active scope, and invalid to resolve from the root container.
     * - `'transient'`: Instantiated upon every resolution request. Never cached.
     */
    export type ServiceLifetime = 'singleton' | 'transient' | 'scoped';

    /**
     * A branded symbol uniquely representing a service contract, preserving compile-time type information.
     *
     * @template T The expected type of the resolved service.
     */
    export type ServiceType<T> = symbol & { readonly __type: T; };

    /**
     * Creates a strongly-typed `ServiceType` token branded to `TService` and registers its metadata.
     *
     * @template TService The contract type resolved by this token.
     * @param name The service's descriptive name, for better tracing.
     * @returns The branded `ServiceType<TService>` token.
     */
    export function ServiceType<TService>(name?: string): ServiceType<TService>;

    /**
     * Creates a strongly-typed `ServiceType` token branded to `TService` and registers its metadata.
     *
     * @template TService The contract type resolved by this token.
     * @param options Optional metadata (name, description, module, etc.).
     * @returns The branded `ServiceType<TService>` token.
     */
    export function ServiceType<TService>(options?: ServiceTypeOptions): ServiceType<TService>;

    export function ServiceType<TService>(optionsOrName?: ServiceTypeOptions | string): ServiceType<TService>
    {
        const options = typeof optionsOrName === "string"
            ? { name: optionsOrName }
            : optionsOrName;
        const type = Symbol(options?.name) as ServiceType<TService>;
        ServiceTypeMetadata.register({ typeId: type, ...options })
        return type;
    }

    export namespace ServiceType {
        export type Options = ServiceTypeOptions;
        export type Metadata = ServiceTypeMetadata;
        export const Metadata = ServiceTypeMetadata;
    }

    /**
     * Factory function responsible for instantiating a non-keyed service.
     *
     * @template T The service interface or class type being produced.
     * @param sp The active `ServiceProvider` instance used to resolve dependencies.
     * @returns The instantiated service instance.
     */
    export type ServiceFactory<T> = (sp: ServiceProvider) => T;

    /**
     * Factory function responsible for instantiating a keyed service.
     *
     * @template T The service interface or class type being produced.
     * @param sp The active `ServiceProvider` instance used to resolve dependencies.
     * @param key The discriminator key passed during resolution or registration.
     * @returns The instantiated service instance.
     */
    export type KeyedServiceFactory<T> = (sp: ServiceProvider, key: ServiceKey) => T;

    /**
     * Represents the configuration and registration blueprint of a service within the container.
     * 
     * @template T The service contract type.
     */
    export type ServiceDescriptor<T> = {
        /** The token uniquely identifying the service type. */
        type: ServiceType<T>;
        /** Optional discriminator key for keyed services, or null for non-keyed default services. */
        key: ServiceKey | null;
        /** Cached instance for singletons, or null if uninstantiated / non-singleton. */
        instance: T | null;
        /** Lifetime policy governing instantiation and caching. */
        lifetime: ServiceLifetime;
        /** Factory responsible for creating instances of the service. */
        factory: ServiceFactory<T> | KeyedServiceFactory<T>;
    };

    export namespace ServiceDescriptor {

        /**
         * Creates a service descriptor with an explicit lifetime and factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param lifetime The service lifetime ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the service.
         * @returns A configured `ServiceDescriptor`.
         */
        export function create<TService>(
            type: ServiceType<TService>,
            lifetime: ServiceLifetime,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: lifetime,
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a singleton service descriptor with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param instance The singleton service instance.
         * @returns A singleton `ServiceDescriptor`.
         */
        export function singleton<TService>(
            type: ServiceType<TService>,
            instance: TService,
        ): ServiceDescriptor<TService>;

        /**
         * Creates a singleton service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the singleton.
         * @returns A singleton `ServiceDescriptor`.
         */
        export function singleton<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService>;

        export function singleton<TService>(
            type: ServiceType<TService>,
            instanceOrFactory: TService | ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            const [factory, instance] = typeof instanceOrFactory === "function"
                ? [instanceOrFactory, null]
                : [() => instanceOrFactory, instanceOrFactory];
            return {
                type: type,
                key: null,
                lifetime: "singleton",
                factory: factory as ServiceFactory<TService>,
                instance: instance,
            };
        }

        /**
         * Creates a scoped service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the scoped service.
         * @returns A scoped `ServiceDescriptor`.
         */
        export function scoped<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: "scoped",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a transient service descriptor with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the transient service.
         * @returns A transient `ServiceDescriptor`.
         */
        export function transient<TService>(
            type: ServiceType<TService>,
            factory: ServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: null,
                lifetime: "transient",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed service descriptor with an explicit lifetime and keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param lifetime The service lifetime ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the keyed service.
         * @returns A keyed `ServiceDescriptor`.
         */
        export function createKeyed<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            lifetime: ServiceLifetime,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: lifetime,
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed singleton service descriptor with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param instance The singleton service instance.
         * @returns A keyed singleton `ServiceDescriptor`.
         */
        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            instance: TService,
        ): ServiceDescriptor<TService>;

        /**
         * Creates a keyed singleton service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed singleton.
         * @returns A keyed singleton `ServiceDescriptor`.
         */
        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService>;

        export function keyedSingleton<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            instanceOrFactory: TService | KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            const [factory, instance] = typeof instanceOrFactory === "function"
                ? [instanceOrFactory, null]
                : [() => instanceOrFactory, instanceOrFactory];
            return {
                type: type,
                key: key,
                lifetime: "singleton",
                factory: factory as KeyedServiceFactory<TService>,
                instance: instance,
            };
        }

        /**
         * Creates a keyed scoped service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed scoped service.
         * @returns A keyed scoped `ServiceDescriptor`.
         */
        export function keyedScoped<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: "scoped",
                factory: factory,
                instance: null,
            };
        }

        /**
         * Creates a keyed transient service descriptor with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed transient service.
         * @returns A keyed transient `ServiceDescriptor`.
         */
        export function keyedTransient<TService>(
            type: ServiceType<TService>,
            key: ServiceKey,
            factory: KeyedServiceFactory<TService>,
        ): ServiceDescriptor<TService> {
            return {
                type: type,
                key: key,
                lifetime: "transient",
                factory: factory,
                instance: null,
            };
        }
    }

    /**
     * Represents an isolated lifetime boundary for scoped services.
     * 
     * Implements both synchronous `Disposable` and asynchronous `AsyncDisposable` contracts.
     * Disposing the scope tears down all instantiated scoped services in reverse resolution order.
     */
    export type ServiceScope = Disposable & AsyncDisposable & {
        /**
         * The scoped `ServiceProvider` instance whose resolutions are isolated to this scope.
         */
        readonly provider: ServiceProvider;
    };

    export namespace ServiceScope {
        /**
         * Built-in token representing the active `ServiceScope`.
         * Resolves to `null` if queried directly from the root container.
         */
        export const Type = ServiceType<ServiceScope>({ 
            name: "ServiceScope", 
            description: "Current lifetime scope for scoped dependencies", 
            module: "DependencyInjection" 
        });
    }

    /**
     * Factory service responsible for spawning new lifetime scopes.
     * Typically resolved via `ServiceType.ServiceScopeFactory`.
     */
    export type ServiceScopeFactory = {
        /**
         * Creates a new `ServiceScope`.
         * Scoped services resolved through the returned scope's provider are isolated to this scope.
         *
         * @returns A fresh `ServiceScope` instance.
         */
        createScope: () => ServiceScope;
    };

    export namespace ServiceScopeFactory {
        /**
         * Built-in token representing the `ServiceScopeFactory`.
         */
        export const Type = ServiceType<ServiceScopeFactory>({ 
            name: "ServiceScopeFactory", 
            description: "Factory used to create new ServiceScopes", 
            module: "DependencyInjection" 
        });
    }

    /**
     * The core service resolution interface responsible for locating and instantiating dependencies.
     */
    export type ServiceProvider = {

        /**
         * Resolves all registered implementations of a given service type.
         * Returns an empty array if no implementations are registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns An array containing all resolved service instances in order of registration.
         */
        getAll<T>(type: ServiceType<T>): T[];

        /**
         * Attempts to resolve a keyed service.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @param key The discriminator key.
         * @returns The resolved service instance, or `null` if not registered.
         */
        findKeyed<T>(type: ServiceType<T>, key: ServiceKey): T | null;

        /**
         * Resolves a required keyed service. Throws if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @param key The discriminator key.
         * @returns The resolved service instance.
         * @throws {Error} If the keyed service is not registered.
         */
        getKeyed<T>(type: ServiceType<T>, key: ServiceKey): T;

        /**
         * Returns a `KeyedServiceProvider` view where all resolutions default to using the specified key.
         *
         * @param key The discriminator key to bind to the view.
         * @returns A keyed service provider view.
         */
        withKey(key: ServiceKey): KeyedServiceProvider;

        /**
         * Attempts to resolve a service. Returns `null` if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns The resolved service instance, or `null`.
         */
        find<T>(type: ServiceType<T>): T | null;

        /**
         * Attempts to resolve 2 services simultaneously as a positional tuple.
         *
         * @returns A tuple of resolved instances, where missing services are `null`.
         */
        find<T1, T2>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>)
            : [T1 | null, T2 | null];

        /** Attempts to resolve 3 services simultaneously as a positional tuple. */
        find<T1, T2, T3>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>)
            : [T1 | null, T2 | null, T3 | null];

        /** Attempts to resolve 4 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>)
            : [T1 | null, T2 | null, T3 | null, T4 | null];

        /** Attempts to resolve 5 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null];

        /** Attempts to resolve 6 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null];

        /** Attempts to resolve 7 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null];

        /** Attempts to resolve 8 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7, T8>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null];

        /** Attempts to resolve 9 services simultaneously as a positional tuple. */
        find<T1, T2, T3, T4, T5, T6, T7, T8, T9>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>,
            type9: ServiceType<T9>)
            : [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null, T9 | null];
        
        /**
         * Resolves a required service. Throws if not registered.
         *
         * @template T The service contract type.
         * @param type The service type token.
         * @returns The resolved service instance.
         * @throws {Error} If the service is not registered.
         */
        get<T>(type: ServiceType<T>): T;

        /**
         * Resolves 2 required services simultaneously as a positional tuple.
         *
         * @returns A strongly-typed tuple containing both resolved services.
         * @throws {Error} If any of the services are not registered.
         */
        get<T1, T2>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>)
            : [T1, T2];

        /** Resolves 3 required services simultaneously as a positional tuple. */
        get<T1, T2, T3>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>)
            : [T1, T2, T3];

        /** Resolves 4 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>)
            : [T1, T2, T3, T4];

        /** Resolves 5 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>)
            : [T1, T2, T3, T4, T5];

        /** Resolves 6 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>)
            : [T1, T2, T3, T4, T5, T6];

        /** Resolves 7 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>)
            : [T1, T2, T3, T4, T5, T6, T7];

        /** Resolves 8 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7, T8>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>)
            : [T1, T2, T3, T4, T5, T6, T7, T8];

        /** Resolves 9 required services simultaneously as a positional tuple. */
        get<T1, T2, T3, T4, T5, T6, T7, T8, T9>(
            type1: ServiceType<T1>,
            type2: ServiceType<T2>,
            type3: ServiceType<T3>,
            type4: ServiceType<T4>,
            type5: ServiceType<T5>,
            type6: ServiceType<T6>,
            type7: ServiceType<T7>,
            type8: ServiceType<T8>,
            type9: ServiceType<T9>)
            : [T1, T2, T3, T4, T5, T6, T7, T8, T9];
    };

    /**
     * A `ServiceProvider` view bound to a specific `ServiceKey`.
     * Calls to `find` and `get` resolve implementations registered with this key.
     */
    export type KeyedServiceProvider = {

        /** Resolves all registered implementations matching this key. */
        getAll<T>(type: ServiceType<T>): T[];

        /** Attempts to resolve a service with the bound key. Returns `null` if not found. */
        find<T>(type: ServiceType<T>): T | null;
        find<T1, T2>(type1: ServiceType<T1>, type2: ServiceType<T2>): [T1 | null, T2 | null];
        find<T1, T2, T3>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>): [T1 | null, T2 | null, T3 | null];
        find<T1, T2, T3, T4>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>): [T1 | null, T2 | null, T3 | null, T4 | null];
        find<T1, T2, T3, T4, T5>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null];
        find<T1, T2, T3, T4, T5, T6>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null];
        find<T1, T2, T3, T4, T5, T6, T7>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null];
        find<T1, T2, T3, T4, T5, T6, T7, T8>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null];
        find<T1, T2, T3, T4, T5, T6, T7, T8, T9>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>, type9: ServiceType<T9>): [T1 | null, T2 | null, T3 | null, T4 | null, T5 | null, T6 | null, T7 | null, T8 | null, T9 | null];
        
        /** Resolves a required service with the bound key. Throws if not found. */
        get<T>(type: ServiceType<T>): T;
        get<T1, T2>(type1: ServiceType<T1>, type2: ServiceType<T2>): [T1, T2];
        get<T1, T2, T3>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>): [T1, T2, T3];
        get<T1, T2, T3, T4>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>): [T1, T2, T3, T4];
        get<T1, T2, T3, T4, T5>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>): [T1, T2, T3, T4, T5];
        get<T1, T2, T3, T4, T5, T6>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>): [T1, T2, T3, T4, T5, T6];
        get<T1, T2, T3, T4, T5, T6, T7>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>): [T1, T2, T3, T4, T5, T6, T7];
        get<T1, T2, T3, T4, T5, T6, T7, T8>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>): [T1, T2, T3, T4, T5, T6, T7, T8];
        get<T1, T2, T3, T4, T5, T6, T7, T8, T9>(type1: ServiceType<T1>, type2: ServiceType<T2>, type3: ServiceType<T3>, type4: ServiceType<T4>, type5: ServiceType<T5>, type6: ServiceType<T6>, type7: ServiceType<T7>, type8: ServiceType<T8>, type9: ServiceType<T9>): [T1, T2, T3, T4, T5, T6, T7, T8, T9];
    };

    function formatService(type: ServiceType<any>, key?: ServiceKey | null): string {
        const meta = ServiceType.Metadata.get(type);
        const name = meta?.name ?? type.description ?? "UnknownService";
        const mod = meta?.module ? ` in [${meta.module}]` : "";
        const keyStr = key ? ` (keyed: '${key}')` : "";
        return `'${name}'${keyStr}${mod}`;
    }

    // TODO: add options (i.e. optionally validate creation of every type once during provider creation)
    function createProvider(descriptors: ServiceDescriptor<unknown>[]): ServiceProvider {

        function createScope(isRoot: boolean): ServiceScope {

            const _descriptors = descriptors;
            const _resolutionStack = new Set<string>();
            const _scopedCache = new Map<ServiceDescriptor<unknown>, unknown>();
            const _scopedInstances: unknown[] = [];

            let scopeInstance: ServiceScope;

            const _serviceScopeFactoryInstance: ServiceScopeFactory = {
                createScope: () => createScope(false),
            };

            function findDescriptor<T>(typeId: symbol, key?: ServiceKey | null): ServiceDescriptor<T> | null {
                if (key !== undefined && key !== null) {
                    for (let i = _descriptors.length - 1; i >= 0; i--) {
                        const d = _descriptors[i];
                        if (d.type === typeId && d.key === key) {
                            return d as ServiceDescriptor<T>;
                        }
                    }
                    return null;
                }

                let fallbackKeyed: ServiceDescriptor<T> | null = null;
                for (let i = _descriptors.length - 1; i >= 0; i--) {
                    const d = _descriptors[i];
                    if (d.type === typeId) {
                        if (d.key === null) {
                            return d as ServiceDescriptor<T>;
                        }
                        if (fallbackKeyed === null) {
                            fallbackKeyed = d as ServiceDescriptor<T>;
                        }
                    }
                }

                return fallbackKeyed;
            }

            function findAllDescriptors<T>(typeId: symbol, key?: ServiceKey | null): ServiceDescriptor<T>[] {
                const matches: ServiceDescriptor<T>[] = [];
                for (let i = 0; i < _descriptors.length; i++) {
                    const d = _descriptors[i];
                    if (key !== undefined && key !== null) {
                        if (d.type === typeId && d.key === key) {
                            matches.push(d as ServiceDescriptor<T>);
                        }
                    } else {
                        if (d.type === typeId) {
                            matches.push(d as ServiceDescriptor<T>);
                        }
                    }
                }
                return matches;
            }

            function instantiateDescriptor<T>(descriptor: ServiceDescriptor<T>, currentProvider: ServiceProvider): T {
                const resolutionKey = descriptor.key !== null 
                    ? `${String(descriptor.type)}#${descriptor.key}` 
                    : String(descriptor.type);

                if (_resolutionStack.has(resolutionKey)) {
                    const chain = Array.from(_resolutionStack).join(' -> ');
                    throw new Error(`Circular dependency detected: ${chain} -> ${resolutionKey}`);
                }

                function instantiate(trackInScoped: boolean): T {
                    _resolutionStack.add(resolutionKey);

                    let created: T;
                    if (descriptor.key === null) {
                        created = (descriptor.factory as ServiceFactory<T>)(currentProvider);
                    } else {
                        created = (descriptor.factory as KeyedServiceFactory<T>)(currentProvider, descriptor.key);
                    }

                    _resolutionStack.delete(resolutionKey);

                    if (trackInScoped) {
                        _scopedInstances.push(created);
                    }

                    return created;
                }

                if (descriptor.lifetime === "singleton") {
                    if (descriptor.instance !== null) return descriptor.instance;
                    descriptor.instance = instantiate(false);
                    return descriptor.instance;
                }

                if (descriptor.lifetime === "scoped") {
                    if (isRoot) {
                        throw new Error(`Cannot resolve scoped service ${formatService(descriptor.type, descriptor.key)} from the root ServiceProvider.`);
                    }
                    if (_scopedCache.has(descriptor as any)) {
                        return _scopedCache.get(descriptor as any) as T;
                    }
                    const created = instantiate(true);
                    _scopedCache.set(descriptor as any, created);
                    return created;
                }

                return instantiate(false);
            }

            function getService<T>(typeId: symbol, currentProvider: ServiceProvider, key?: ServiceKey | null): T | null {
                if (typeId === ServiceScopeFactory.Type) {
                    return _serviceScopeFactoryInstance as unknown as T;
                }
                if (typeId === ServiceScope.Type) {
                    return isRoot ? null : (scopeInstance as unknown as T);
                }
                if (typeId === ServiceProvider.Type) {
                    return currentProvider as unknown as T;
                }

                const descriptor = findDescriptor<T>(typeId, key);
                if (!descriptor) return null;

                return instantiateDescriptor(descriptor, currentProvider);
            }

            function getAllServices<T>(typeId: symbol, currentProvider: ServiceProvider, key?: ServiceKey | null): T[] {
                const matchedDescriptors = findAllDescriptors<T>(typeId, key);
                return matchedDescriptors.map(d => instantiateDescriptor(d, currentProvider));
            }

            function createProviderView(fixedKey: ServiceKey | null): ServiceProvider {

                const view: ServiceProvider = {

                    find: ((...types: ServiceType<any>[]): any => {
                        if (types.length === 1) {
                            return getService(types[0], view, fixedKey);
                        }
                        return types.map(t => getService(t, view, fixedKey));
                    }) as any,

                    findKeyed: <T>(type: ServiceType<T>, key: ServiceKey): T | null => {
                        return getService<T>(type, view, key);
                    },

                    get: ((...types: ServiceType<any>[]): any => {
                        const resolveSingle = (t: ServiceType<any>, key: ServiceKey | null) => {
                            const service = getService(t, view, key);
                            if (!service) {
                                throw new Error(`Service ${formatService(t, key)} not registered.`);
                            }
                            return service;
                        };

                        if (types.length === 1) {
                            return resolveSingle(types[0], fixedKey);
                        }
                        return types.map(t => resolveSingle(t, fixedKey));
                    }) as any,

                    getKeyed: <T>(type: ServiceType<T>, key: ServiceKey): T => {
                        const service = getService<T>(type, view, key);
                        if (!service) {
                            throw new Error(`Service ${formatService(type, key)} not registered.`);
                        }
                        return service;
                    },

                    getAll: <T>(type: ServiceType<T>): T[] => {
                        return getAllServices(type, view, fixedKey);
                    },

                    withKey: (key: ServiceKey): KeyedServiceProvider => {
                        return createProviderView(key);
                    },
                };

                return view;
            }

            const provider = createProviderView(null);

            const dispose = () => {
                for (let i = _scopedInstances.length - 1; i >= 0; i--) {
                    Disposable.tryDispose(_scopedInstances[i]);
                }
            };

            const disposeAsync = async () => {
                for (let i = _scopedInstances.length - 1; i >= 0; i--) {
                    await AsyncDisposable.tryDisposeAsync(_scopedInstances[i]);
                }
            };

            scopeInstance = {
                provider,
                [Disposable.dispose]: dispose,
                [AsyncDisposable.disposeAsync]: disposeAsync,
            };
            return scopeInstance;
        }

        return createScope(true).provider;
    }

    export namespace ServiceProvider {
        /**
         * Compiles an array of service descriptors into a root `ServiceProvider`.
         *
         * @param descriptors The configured service descriptors.
         * @returns The root `ServiceProvider` instance.
         */
        export const create = createProvider;

        /**
         * Built-in token representing the active `ServiceProvider`.
         */
        export const Type = ServiceType<ServiceProvider>({ 
            name: "ServiceProvider", 
            description: "The active dependency injection container", 
            module: "DependencyInjection" 
        });
    };

    /**
     * Fluent builder used to configure and register service descriptors before compiling a `ServiceProvider`.
     */
    export type ServiceCollection = {

        /** The list of registered service descriptors configured so far. */
        descriptors: ServiceDescriptor<unknown>[];

        /**
         * Compiles the collection of service descriptors into a root `ServiceProvider`.
         *
         * @returns A new root `ServiceProvider`.
         */
        build: () => ServiceProvider;

        /**
         * Appends an existing `ServiceDescriptor` to the collection.
         *
         * @template TService The service contract type.
         * @param descriptor The descriptor to register.
         * @returns The collection builder instance for chaining.
         */
        add<TService>(descriptor: ServiceDescriptor<TService>): ServiceCollection;

        /**
         * Registers a service with an explicit lifetime policy and factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param lifetime The lifetime policy ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the service.
         * @returns The collection builder instance for chaining.
         */
        add<TService>(type: ServiceType<TService>, lifetime: ServiceLifetime, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a singleton service with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param instance The singleton instance.
         * @returns The collection builder instance for chaining.
         */
        addSingleton<TService>(type: ServiceType<TService>, instance: TService): ServiceCollection;

        /**
         * Registers a singleton service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the singleton.
         * @returns The collection builder instance for chaining.
         */
        addSingleton<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a scoped service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the scoped service.
         * @returns The collection builder instance for chaining.
         */
        addScoped<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a transient service with a factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param factory The factory function to construct the transient service.
         * @returns The collection builder instance for chaining.
         */
        addTransient<TService>(type: ServiceType<TService>, factory: ServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed service with an explicit lifetime policy and keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param lifetime The lifetime policy ('singleton', 'scoped', or 'transient').
         * @param factory The factory function to construct the keyed service.
         * @returns The collection builder instance for chaining.
         */
        addKeyed<TService>(type: ServiceType<TService>, key: ServiceKey, lifetime: ServiceLifetime, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed singleton service with a pre-constructed instance.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param instance The singleton instance.
         * @returns The collection builder instance for chaining.
         */
        addKeyedSingleton<TService>(type: ServiceType<TService>, key: ServiceKey, instance: TService): ServiceCollection;

        /**
         * Registers a keyed singleton service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed singleton.
         * @returns The collection builder instance for chaining.
         */
        addKeyedSingleton<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed scoped service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed scoped service.
         * @returns The collection builder instance for chaining.
         */
        addKeyedScoped<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;

        /**
         * Registers a keyed transient service with a keyed factory function.
         *
         * @template TService The service contract type.
         * @param type The service type token.
         * @param key The discriminator key identifying this implementation.
         * @param factory The factory function to construct the keyed transient service.
         * @returns The collection builder instance for chaining.
         */
        addKeyedTransient<TService>(type: ServiceType<TService>, key: ServiceKey, factory: KeyedServiceFactory<TService>): ServiceCollection;
    };

    function createCollection(): ServiceCollection {

        const _descriptors: ServiceDescriptor<unknown>[] = [];

        function addInternal(descriptorOrType: any, lifetime: any, factory: any) {
            if (typeof descriptorOrType === "symbol") {
                _descriptors.push(ServiceDescriptor.create(descriptorOrType as ServiceType<unknown>, lifetime, factory));
            }
            else {
                _descriptors.push(descriptorOrType);
            }
            return builder;
        };

        const builder: ServiceCollection = {
            descriptors: _descriptors,

            add: addInternal as any,

            addSingleton(type, instanceOrFactory) {
                _descriptors.push(ServiceDescriptor.singleton(type, instanceOrFactory));
                return this;
            },

            addScoped(type, factory) {
                _descriptors.push(ServiceDescriptor.scoped(type, factory));
                return this;
            },

            addTransient(type, factory) {
                _descriptors.push(ServiceDescriptor.transient(type, factory));
                return this;
            },

            addKeyed(type, key, lifetime, factory) {
                _descriptors.push(ServiceDescriptor.createKeyed(type, key, lifetime, factory));
                return this;
            },

            addKeyedSingleton(type, key, instanceOrFactory) {
                _descriptors.push(ServiceDescriptor.keyedSingleton(type, key, instanceOrFactory));
                return this;
            },

            addKeyedScoped(type, key, factory) {
                _descriptors.push(ServiceDescriptor.keyedScoped(type, key, factory));
                return this;
            },

            addKeyedTransient(type, key, factory) {
                _descriptors.push(ServiceDescriptor.keyedTransient(type, key, factory));
                return this;
            },

            build: () => ServiceProvider.create(_descriptors),
        };

        return builder as ServiceCollection;
    }

    export namespace ServiceCollection {
        /**
         * Creates a new, empty `ServiceCollection` to begin configuring service registrations.
         *
         * @returns An empty `ServiceCollection` instance.
         */
        export const create = createCollection;
    }

}

export import ServiceType = Stb.ServiceType;
export import Disposable = Stb.Disposable;
export import AsyncDisposable = Stb.AsyncDisposable;
export import ServiceDescriptor = Stb.ServiceDescriptor;
export import ServiceScope = Stb.ServiceScope;
export import ServiceScopeFactory = Stb.ServiceScopeFactory;
export import ServiceProvider = Stb.ServiceProvider;
export import ServiceCollection = Stb.ServiceCollection;
export type ServiceKey = Stb.ServiceKey;
export type ServiceLifetime = Stb.ServiceLifetime;
export type ServiceFactory<T> = Stb.ServiceFactory<T>;
export type KeyedServiceFactory<T> = Stb.KeyedServiceFactory<T>;
export type KeyedServiceProvider = Stb.KeyedServiceProvider;

export default Stb;
