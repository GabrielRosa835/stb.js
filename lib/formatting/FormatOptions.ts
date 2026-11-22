/**
 * Policy controlling how {@link Formatter} handles missing or out-of-bounds placeholders.
 *
 * - `"preserve"`: Keeps the original placeholder token (e.g., `"{0}"` or `"{UnknownKey}"`).
 * - `"empty"`: Replaces missing placeholders with an empty string `""`.
 * - `"throw"`: Throws a `Error` when a placeholder cannot be resolved.
 */
export type FormatMissingPolicy = "preserve" | "empty" | "throw";

/**
 * Formats a resolved placeholder value using a raw `:format` specifier.
 * Return `undefined` to fall back to standard `stringify` serialization.
 */
export type FormatProvider = (value: unknown, format: string) => string | undefined;

/**
 * Configuration options for template string formatting.
 */
export type FormatOptions = {
    /** How to handle missing or out-of-bounds placeholders. Defaults to `"preserve"`. */
    onMissing?: FormatMissingPolicy;
    /** Custom value-to-string serializer. Defaults to structured stringification (`null` -> `"null"`, objects -> `JSON.stringify`). */
    stringify?: (value: unknown) => string;
    /** Whether named object key lookup is case-sensitive. Defaults to `true`. */
    caseSensitive?: boolean;
    /** BCP 47 locale tag used by locale-aware specifiers (`:N`, `:C`, `:P`). Defaults to runtime locale. */
    locale?: string;
    /** ISO 4217 currency code used by `:C` when formatting numbers. Defaults to `"USD"`. */
    currency?: string;
    /** Optional decorator wrapping the built-in {@link FormatProvider} for custom types or specifiers. */
    formatProvider?: (defaultProvider: FormatProvider) => FormatProvider;
};
