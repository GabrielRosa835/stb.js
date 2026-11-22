/**
 * Internal/extensible protocol for objects that support custom format specifiers
 * via `[Formattable.symbol](format?)` when interpolated by {@link Format} or {@link Formatter}.
 */
export interface Formattable
{
    [Formattable.symbol](format?: string): string | undefined;
}

export namespace Formattable
{
    export const symbol = Symbol("Formattable");

    /**
     * Checks whether a value implements the {@link Formattable} (`[Formattable.symbol]`) protocol.
     */
    export function canFormat(value: unknown): value is Formattable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Formattable.symbol] === "function";
    }
}

