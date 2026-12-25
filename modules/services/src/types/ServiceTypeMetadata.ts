import { ServiceType } from "./ServiceType";

/**
 * Immutable metadata associated with a `ServiceType` token.
 */
export type ServiceTypeMetadata = {
    readonly typeId: ServiceType<unknown>;
    readonly name?: string;
    readonly description?: string;
    readonly module?: string;
};

export namespace ServiceTypeMetadata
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