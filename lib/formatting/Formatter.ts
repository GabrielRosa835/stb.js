import { Format } from "./Format";
import { FormatMissingPolicy, FormatOptions, FormatProvider } from "./FormatOptions";

/**
 * A configured string formatter exposing unified, indexed, positional, and named formatting methods.
 */
export type Formatter = {
    text(template: string, ...args: unknown[]): string;
    text(template: string, values: Record<string, unknown>): string;
    indexed(template: string, ...args: unknown[]): string;
    positional(template: string, ...args: unknown[]): string;
    named(template: string, values: Record<string, unknown>): string;
};

/**
 * Creates a reusable {@link Formatter} bound to the given {@link FormatOptions}.
 */
export function Formatter(options?: FormatOptions): Formatter
{
    return {
        text: (template: string, ...args: unknown[]) => Format.withOptions(template, args, options),
        indexed: (template: string, ...args: unknown[]) => Format.indexed(template, args, options),
        positional: (template: string, ...args: unknown[]) => Format.positional(template, args, options),
        named: (template: string, values: Record<string, unknown>) => Format.named(template, values, options),
    };
}

export namespace Formatter
{
    export type Options = FormatOptions;
    export type MissingPolicy = FormatMissingPolicy;
    export type Provider = FormatProvider;
}