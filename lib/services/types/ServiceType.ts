import { ServiceTypeMetadata } from "./ServiceTypeMetadata";
import { ServiceTypeOptions } from "./ServiceTypeOptions";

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