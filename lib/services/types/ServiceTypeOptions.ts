/**
 * Configuration options when declaring a `ServiceType` token.
 */

export type ServiceTypeOptions = {
    /** Human-readable display name for diagnostics and logging. */
    name?: string;
    /** Detailed description of the service's purpose. */
    description?: string;
    /** Architectural module or package that defines this service. */
    module?: string;
};
