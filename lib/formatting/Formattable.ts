/**
 * Extensible protocol for objects that support custom format specifiers
 * via `[Formattable.format](format?)` when interpolated by {@link Format} or {@link Formatter}.
 */
export interface Formattable
{
    [Formattable.format](format?: string): string | undefined;
}

export namespace Formattable
{
    /** Symbol key for custom object formatting (`Symbol("Formattable.format")`). */
    export const format = Symbol("Formattable.format");

    /**
     * Type guard checking whether `value` implements {@link Formattable}.
     */
    export function canFormat(value: unknown): value is Formattable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Formattable.format] === "function";
    }

    /**
     * Safely invokes `[Formattable.format](formatSpec)` if `formattable` implements {@link Formattable}.
     */
    export function tryFormat(formattable: unknown, formatSpec?: string): string | undefined
    {
        return canFormat(formattable)
            ? formattable[Formattable.format](formatSpec)
            : undefined;
    }
}
