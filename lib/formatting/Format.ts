import { Formattable } from "./Formattable";
import { FormatMissingPolicy, FormatOptions, FormatProvider } from "./FormatOptions";

const FORMAT_TOKEN_REGEX = /\{\{|\}\}|\{([^}]+)\}/g;
const NUMERIC_PLACEHOLDER_REGEX = /^\d+$/;
const INTEGER_REGEX = /^-?\d+$/;

type ParsedPlaceholder = {
    name: string;
    alignment?: number;
    format?: string;
};

function parsePlaceholder(rawKey: string): ParsedPlaceholder
{
    const colonIndex = rawKey.indexOf(":");
    const left = colonIndex >= 0 ? rawKey.slice(0, colonIndex) : rawKey;
    const rawFormat = colonIndex >= 0 ? rawKey.slice(colonIndex + 1).trim() : undefined;
    const format = rawFormat && rawFormat.length > 0 ? rawFormat : undefined;

    const commaIndex = left.lastIndexOf(",");
    if (commaIndex >= 0)
    {
        const alignRaw = left.slice(commaIndex + 1).trim();
        if (INTEGER_REGEX.test(alignRaw))
        {
            return {
                name: left.slice(0, commaIndex).trim(),
                alignment: Number(alignRaw),
                format,
            };
        }
    }

    return {
        name: left.trim(),
        format,
    };
}

function formatDecimal(value: number, precision?: number): string
{
    const truncated = Math.trunc(value);
    const sign = truncated < 0 ? "-" : "";
    const digits = String(Math.abs(truncated));
    return sign + (precision !== undefined ? digits.padStart(precision, "0") : digits);
}

function formatFixedPoint(value: number, precision: number = 2): string
{
    return value.toFixed(precision);
}

function formatGroupedNumber(value: number, precision: number = 2, locale?: string): string
{
    return new Intl.NumberFormat(locale, {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
    }).format(value);
}

function formatPercent(value: number, precision: number = 2, locale?: string): string
{
    return new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
    }).format(value);
}

function formatHex(value: number, precision?: number, uppercase: boolean = true): string
{
    const truncated = Math.trunc(value);
    const hex = (truncated < 0 ? (truncated >>> 0) : truncated).toString(16);
    const cased = uppercase ? hex.toUpperCase() : hex.toLowerCase();
    return precision !== undefined ? cased.padStart(precision, "0") : cased;
}

function formatCurrency(value: number, precision?: number, locale?: string, currency: string = "USD"): string
{
    const intlOptions: Intl.NumberFormatOptions = {
        style: "currency",
        currency,
    };
    if (precision !== undefined)
    {
        intlOptions.minimumFractionDigits = precision;
        intlOptions.maximumFractionDigits = precision;
    }
    return new Intl.NumberFormat(locale, intlOptions).format(value);
}

function createDefaultFormatProvider(options?: FormatOptions): FormatProvider
{
    return (value: unknown, format: string): string | undefined =>
    {
        // Delegate to objects implementing the Formattable.symbol protocol before numeric checks
        if (Formattable.canFormat(value))
        {
            return value[Formattable.symbol](format);
        }

        if (typeof value !== "number" || !Number.isFinite(value) || format.length === 0)
        {
            return undefined;
        }

        const specifier = format[0];
        const precisionRaw = format.slice(1);
        let precision: number | undefined;
        if (precisionRaw.length > 0)
        {
            if (!NUMERIC_PLACEHOLDER_REGEX.test(precisionRaw))
            {
                return undefined;
            }
            precision = Number(precisionRaw);
        }

        switch (specifier)
        {
            case "D":
            case "d":
                return formatDecimal(value, precision);
            case "F":
            case "f":
                return formatFixedPoint(value, precision);
            case "N":
            case "n":
                return formatGroupedNumber(value, precision, options?.locale);
            case "P":
            case "p":
                return formatPercent(value, precision, options?.locale);
            case "X":
                return formatHex(value, precision, true);
            case "x":
                return formatHex(value, precision, false);
            case "C":
            case "c":
                return formatCurrency(value, precision, options?.locale, options?.currency);
            default:
                return undefined;
        }
    };
}

function applyAlignment(value: string, alignment?: number): string
{
    if (alignment === undefined || alignment === 0)
    {
        return value;
    }
    return alignment > 0 ? value.padStart(alignment, " ") : value.padEnd(-alignment, " ");
}

function defaultStringify(value: unknown): string
{
    if (value === null)
    {
        return "null";
    }
    if (value === undefined)
    {
        return "";
    }
    if (Formattable.canFormat(value))
    {
        const formatted = value[Formattable.symbol]();
        if (formatted !== undefined)
        {
            return formatted;
        }
    }
    if (typeof value === "object")
    {
        try
        {
            return JSON.stringify(value);
        }
        catch
        {
            return String(value);
        }
    }
    return String(value);
}

function resolveMissing(match: string, rawKey: string, onMissing: FormatMissingPolicy): string
{
    switch (onMissing)
    {
        case "preserve":
            return match;
        case "empty":
            return "";
        case "throw":
            throw new Error(`Missing format argument for placeholder "{${rawKey}}"`);
    }
}

function interpolateTemplate(
    template: string,
    resolve: (name: string) => { found: boolean; value: unknown },
    options?: FormatOptions
): string
{
    const onMissing = options?.onMissing ?? "preserve";
    const stringify = options?.stringify ?? defaultStringify;
    const defaultProvider = createDefaultFormatProvider(options);
    const provider = options?.formatProvider ? options.formatProvider(defaultProvider) : defaultProvider;

    return template.replace(FORMAT_TOKEN_REGEX, (match, rawKey: string) =>
    {
        if (match === "{{")
        {
            return "{";
        }
        if (match === "}}")
        {
            return "}";
        }
        const spec = parsePlaceholder(rawKey);
        const resolved = resolve(spec.name);
        if (!resolved.found || resolved.value === undefined)
        {
            return resolveMissing(match, rawKey, onMissing);
        }

        const formatted = spec.format !== undefined
            ? (provider(resolved.value, spec.format) ?? stringify(resolved.value))
            : stringify(resolved.value);

        return applyAlignment(formatted, spec.alignment);
    });
}

function hasOnlyNumericPlaceholders(template: string): boolean
{
    let sawPlaceholder = false;
    let allNumeric = true;

    template.replace(FORMAT_TOKEN_REGEX, (match, rawKey: string) =>
    {
        if (match !== "{{" && match !== "}}")
        {
            sawPlaceholder = true;
            if (!NUMERIC_PLACEHOLDER_REGEX.test(parsePlaceholder(rawKey).name))
            {
                allNumeric = false;
            }
        }
        return match;
    });

    return sawPlaceholder && allNumeric;
}

/**
 * Formats a template using zero-based numeric index placeholders (e.g., `"{0}"`, `"{1:D4}"`).
 * Supports reordering and repeated index references, plus `{{` / `}}` escaping.
 */
function formatIndexed(template: string, args: readonly unknown[], options?: FormatOptions): string
{
    return interpolateTemplate(template, (name) =>
    {
        if (!NUMERIC_PLACEHOLDER_REGEX.test(name))
        {
            return { found: false, value: undefined };
        }
        const index = Number(name);
        if (index < 0 || index >= args.length)
        {
            return { found: false, value: undefined };
        }
        return { found: true, value: args[index] };
    }, options);
}

/**
 * Formats a template by replacing placeholders sequentially left-to-right from `args`
 * (e.g., `"{User} logged in from {Ip}"` with `["Ada", "127.0.0.1"]`).
 */
function formatPositional(template: string, args: readonly unknown[], options?: FormatOptions): string
{
    let arrayIndex = 0;
    return interpolateTemplate(template, () =>
    {
        if (arrayIndex >= args.length)
        {
            return { found: false, value: undefined };
        }
        return { found: true, value: args[arrayIndex++] };
    }, options);
}

/**
 * Formats a template by looking up named placeholders in `values`
 * (e.g., `"{Id:D4}, {Total,10:C2}"` with `{ Id: 42, Total: 99.95 }`).
 */
function formatNamed(template: string, values: Record<string, unknown>, options?: FormatOptions): string
{
    const caseSensitive = options?.caseSensitive ?? true;
    let lowerCaseMap: Map<string, unknown> | undefined;

    return interpolateTemplate(template, (name) =>
    {
        if (!values || typeof values !== "object")
        {
            return { found: false, value: undefined };
        }
        if (Object.prototype.hasOwnProperty.call(values, name))
        {
            return { found: true, value: values[name] };
        }
        if (caseSensitive)
        {
            return { found: false, value: undefined };
        }
        if (!lowerCaseMap)
        {
            lowerCaseMap = new Map<string, unknown>();
            for (const key of Object.keys(values))
            {
                const lower = key.toLowerCase();
                if (!lowerCaseMap.has(lower))
                {
                    lowerCaseMap.set(lower, values[key]);
                }
            }
        }
        const lowerName = name.toLowerCase();
        if (!lowerCaseMap.has(lowerName))
        {
            return { found: false, value: undefined };
        }
        return { found: true, value: lowerCaseMap.get(lowerName) };
    }, options);
}

function formatWithOptions(template: string, args: readonly unknown[], options?: FormatOptions): string
{
    const isNamed = args.length === 1 &&
        args[0] !== null &&
        typeof args[0] === "object" &&
        !Array.isArray(args[0]) &&
        !(args[0] instanceof Uint8Array) &&
        !Formattable.canFormat(args[0]) &&
        !hasOnlyNumericPlaceholders(template);

    if (isNamed)
    {
        return formatNamed(template, args[0] as Record<string, unknown>, options);
    }

    if (hasOnlyNumericPlaceholders(template))
    {
        return formatIndexed(template, args, options);
    }

    return formatPositional(template, args, options);
}

/**
 * Formats a template string by auto-detecting named object, indexed positional, or named positional mode.
 */
function format(template: string, ...args: unknown[]): string
{
    return formatWithOptions(template, args);
}

export namespace Format
{
    export const text = format;
    export const withOptions = formatWithOptions;
    export const indexed = formatIndexed;
    export const positional = formatPositional;
    export const named = formatNamed;
}
