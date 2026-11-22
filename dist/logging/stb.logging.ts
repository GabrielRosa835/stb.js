/**
 * Extensible protocol for objects that support custom format specifiers
 * via `[Formattable.format](format?)` when interpolated by {@link Format} or {@link Formatter}.
 */
interface Formattable
{
    [Formattable.format](format?: string): string | undefined;
}

namespace Formattable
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

/**
 * Policy controlling how {@link Formatter} handles missing or out-of-bounds placeholders.
 *
 * - `"preserve"`: Keeps the original placeholder token (e.g., `"{0}"` or `"{UnknownKey}"`).
 * - `"empty"`: Replaces missing placeholders with an empty string `""`.
 * - `"throw"`: Throws a `Error` when a placeholder cannot be resolved.
 */
type FormatMissingPolicy = "preserve" | "empty" | "throw";

/**
 * Formats a resolved placeholder value using a raw `:format` specifier.
 * Return `undefined` to fall back to standard `stringify` serialization.
 */
type FormatProvider = (value: unknown, format: string) => string | undefined;

/**
 * Configuration options for template string formatting.
 */
type FormatOptions = {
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
        // Delegate to objects implementing the Formattable.format protocol before numeric checks
        if (Formattable.canFormat(value))
        {
            return Formattable.tryFormat(value, format);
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
    const formatted = Formattable.tryFormat(value);
    if (formatted !== undefined)
    {
        return formatted;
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

namespace Format
{
    export const text = format;
    export const withOptions = formatWithOptions;
    export const indexed = formatIndexed;
    export const positional = formatPositional;
    export const named = formatNamed;
}

export namespace Stb {

    export type NonEmptyArray<T> = [T, ...T[]];

    /**
     * Represents the severity level of a log message.
     */
    export type LogLevel = "trace" | "debug" | "info" | "warning" | "error" | "fatal";

    /**
     * Provides constants and utility functions for interacting with log levels.
     */
    export namespace LogLevel {

        export const Trace = "trace" as const;
        export const Debug = "debug" as const;
        export const Info = "info" as const;
        export const Warning = "warning" as const;
        export const Error = "error" as const;
        export const Fatal = "fatal" as const;

        /**
         * Converts a LogLevel to a compact, 3-character display string (e.g. "INF", "ERR").
         * @param level - The log level to display.
         * @returns The compact string representation of the log level.
         */
        export function display(level: LogLevel) {
            switch (level) {
                case Trace:   return "TRC";
                case Debug:   return "DBG";
                case Info:    return "INF";
                case Warning: return "WAR";
                case Error:   return "ERR";
                case Fatal:   return "FTL";
                default:
                    const _exhaustiveCheck: never = level;
                    return _exhaustiveCheck;
            }
        }

        /**
         * Gets the numeric weight of a LogLevel for comparison purposes.
         * Higher numbers represent higher severities.
         * @param level - The log level.
         * @returns A numeric weight corresponding to the severity.
         */
        export function value(level: LogLevel): number {
            switch (level) {
                case LogLevel.Trace:   return 0;
                case LogLevel.Debug:   return 1;
                case LogLevel.Info:    return 2;
                case LogLevel.Warning: return 3;
                case LogLevel.Error:   return 4;
                case LogLevel.Fatal:   return 5;
                default:
                    const _exhaustiveCheck: never = level;
                    return _exhaustiveCheck;
            }
        }

        /**
         * Compares two LogLevels based on their numeric weight.
         * @param left - The first LogLevel to compare.
         * @param right - The second LogLevel to compare.
         * @returns A positive number if `left` is more severe, a negative number if `right` is more severe, or 0 if they are equal.
         */
        export function compare(left: LogLevel, right: LogLevel): number {
            return value(left) - value(right);
        }
    }

    /**
     * Represents a structured message state payload passed to StateLoggers.
     */
    export type LogMessage = {
        /** The raw message template string containing placeholders. */
        message: string;
        /** The arguments provided to hydrate the message template, if any. */
        arguments?: Record<string, unknown> | unknown[];
    };

    /**
     * A callback function responsible for taking a payload state and optionally 
     * an Error, and formatting it into a final readable string.
     */
    export type MessageFormatter<State> = (state: State, error: Error | null) => string;

    /**
     * Contains standard built-in message formatters.
     */
    export namespace MessageFormatter {

        /**
         * A formatter inspired by the semantics of `Microsoft.Extensions.Logging`.
         * It correctly resolves positional arrays (left-to-right replacement) and 
         * named objects (by key lookup, stripping .NET alignment/formatting options).
         * Supports double-brace escaping (e.g. `{{` outputs `{`).
         * 
         * @param state - The LogMessage containing the template and arguments.
         * @param error - An optional error to append to the end of the message.
         * @returns The fully interpolated log string.
         */
        export function Default(state: LogMessage, error: Error | null): string {
            const parameters = state.arguments;
            let message: string;

            if (Array.isArray(parameters)) {
                message = Format.positional(state.message, parameters);
            } else if (parameters && typeof parameters === 'object') {
                message = Format.named(state.message, parameters);
            } else {
                message = Format.positional(state.message, []);
            }

            return error ? `${message}\n${error.stack ?? error.message}` : message;
        }

        /**
         * A generic fallback formatter that simply JSON.stringifies objects.
         * 
         * @param state - The arbitrary state object.
         * @param error - An optional error. If provided, the state is ignored and the error is printed.
         * @returns A simple serialized string representation.
         */
        export function Generic<State>(state: State, error: Error | null): string {
            if (error) {
                return JSON.stringify(error);
            }
            return typeof state === 'object' ? JSON.stringify(state) : String(state);
        }
    }

    /**
     * Defines a suite of ergonomic extension methods for logging string messages, 
     * inspired by `Microsoft.Extensions.Logging`. Implementations of this interface 
     * transparently map these calls down to the underlying `StateLogger`.
     */
    export type MessageLogger = {
        /**
         * Logs a formatted message.
         * @param level - The severity level.
         * @param message - The message template containing placeholders (e.g., `{UserName}`).
         * @param args - A named object mapping properties to the placeholders.
         */
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        
        /**
         * Logs a formatted message.
         * @param level - The severity level.
         * @param message - The message template containing placeholders (e.g., `{0}` or `{UserName}`).
         * @param args - Positional arguments resolved left-to-right.
         */
        log(level: LogLevel, message: string, ...args: any[]): void;

        /** Logs a trace-level message. */
        logTrace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        logTrace(message: string, ...args: any[]): void;

        /** Logs a debug-level message. */
        logDebug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        logDebug(message: string, ...args: any[]): void;

        /** Logs an info-level message. */
        logInfo(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        logInfo(message: string, ...args: any[]): void;

        /** Logs a warning-level message. */
        logWarning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        logWarning(message: string, ...args: any[]): void;

        /** Logs an error-level message. */
        logError(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        logError(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, ...args: any[]): void;

        /** Logs a fatal-level message. */
        logFatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        logFatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, ...args: any[]): void;
    }

    /**
     * Namespace containing utility types for StateLogger.
     */
    export namespace StateLogger {
        /**
         * A callback function to end the scope initialized by a logger.
         */
        export type EndScope = () => void;
    }

    /**
     * Defines the core contract that custom logging providers must implement.
     * This interface works directly with raw state and formatters rather than plain strings.
     * @template Category - A literal type indicating the component or module category.
     */
    export type StateLogger<Category extends string> = {
        /** The category name associated with this logger. */
        readonly category: Category;
        
        /**
         * Begins a logical operation scope.
         * @param state - The state associated with the scope.
         * @returns A callback to end the scope.
         */
        beginScope<State>(state: State): StateLogger.EndScope;

        /**
         * Logs a raw state object using the provided LogLevel and MessageFormatter.
         * @param logLevel - The severity of the log entry.
         * @param state - The state data or payload to log.
         * @param error - An optional error associated with this log.
         * @param formatter - The formatting function to resolve the state into a string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;

        /**
         * Checks if a given log level is enabled for this logger.
         * @param logLevel - The log level to check.
         * @returns `true` if enabled, otherwise `false`.
         */
        isEnabled(logLevel: LogLevel): boolean;
    }

    /**
     * The unified Logger interface exposed to application consumers.
     * It combines the core StateLogger implementation with the ergonomic extension methods 
     * from MessageLogger (e.g., `logInfo`, `logError`).
     * @template Category - A literal type indicating the component or module category.
     */
    export type Logger<Category extends string> = StateLogger<Category> & MessageLogger;

    /**
     * A factory function type responsible for instantiating a StateLogger for a specific category.
     * Used internally by the LoggerFactory to construct loggers.
     */
    export type LoggerProvider = <Category extends string>(categoryName: Category) => StateLogger<Category>;

    /**
     * An aggregate logger that delegates logging operations to multiple underlying StateLoggers.
     * This is primarily used by the LoggerFactory to broadcast log calls to all registered providers.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class GroupLogger<Category extends string> implements StateLogger<Category> {

        /**
         * Initializes a new instance of GroupLogger.
         * @param category - The logging category associated with these loggers.
         * @param loggers - An array of configured StateLoggers to proxy calls to.
         */
        public constructor (
            public readonly category: Category,
            public readonly loggers: StateLogger<Category>[]
        ) { }

        /**
         * Begins a logical operation scope across all registered loggers.
         * @param state - The scope context.
         * @returns A composite callback that ends the scope on all internal loggers.
         */
        beginScope<State>(state: State): StateLogger.EndScope {
            const scopes = this.loggers.map(l => l.beginScope(state));
            return () => scopes.forEach(endScope => endScope());
        }

        /**
         * Dispatches the log payload to every internal logger that has the given log level enabled.
         * @param logLevel - The severity of the log entry.
         * @param state - The state data or payload to log.
         * @param error - An optional error associated with this log.
         * @param formatter - The formatting function to resolve the state into a string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void {
            for (const logger of this.loggers) {
                if (logger.isEnabled(logLevel)) {
                    logger.log(logLevel, state, error, formatter);
                }
            }
        }

        /**
         * Checks if the given log level is enabled for at least one registered logger.
         * @param logLevel - The log level to check.
         * @returns `true` if any internal logger has this level enabled, otherwise `false`.
         */
        isEnabled(logLevel: LogLevel): boolean {
            return this.loggers.some(l => l.isEnabled(logLevel));
        }

    }

    /**
     * A wrapper class that elevates any `StateLogger` to the full `Logger` interface.
     * It provides the translation logic necessary to convert ergonomic message extension 
     * method calls (e.g. `logInfo`, `logError`) into structured `LogMessage` payloads 
     * delivered to the underlying core state provider.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class ExtendedLogger<Category extends string> implements Logger<Category> {

        /**
         * Initializes a new instance of ExtendedLogger.
         * @param core - The underlying `StateLogger` instance responsible for the actual output.
         */
        public constructor (private readonly core: StateLogger<Category>) { }

        /** Gets the underlying logger's category. */
        get category(): Category { return this.core.category; }

        /** Proxies the scope creation to the underlying logger. */
        beginScope<State>(state: State): StateLogger.EndScope { return this.core.beginScope(state); }

        /** Proxies the level-check to the underlying logger. */
        isEnabled(logLevel: LogLevel): boolean { return this.core.isEnabled(logLevel); }

        /** Core logging method handling both explicit state structures and standard message strings. */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;
        /** Logs a formatted message. */
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        /** Logs a formatted message. */
        log(level: LogLevel, message: string, ...args: any[]): void;
        log(level: LogLevel, stateOrMessage: unknown, ...args: unknown[]): void {
            if (typeof stateOrMessage === 'string') {
                this.logMessage(level, { message: stateOrMessage, arguments: this.parseArgs(args) }, null);
            } else {
                const error = args[0] instanceof Error ? args[0] : null;
                const formatter = args[1] ? args[1] as MessageFormatter<unknown> : MessageFormatter.Generic;
                this.core.log(level, stateOrMessage as any, error, formatter);
            }
        }

        /** Helper to funnel plain string-messages into a LogMessage state struct handled by the core logger. */
        private logMessage(level: LogLevel, message: LogMessage, error: Error | null) {
            if (this.core.isEnabled(level)) {
                const endScope = this.core.beginScope(message);
                this.core.log(level, message, error, MessageFormatter.Default);
                endScope();
            }
        }

        /** Extracts standard arguments from the generic Rest parameter list for MessageFormatter interpolation. */
        private parseArgs(args: unknown[]): Record<string, unknown> | unknown[] | undefined {
            if (args.length === 0) return undefined;
            if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && !Array.isArray(args[0])) {
                return args[0] as Record<string, unknown>;
            }
            return args;
        }

        /** Logs a trace-level message. */
        logTrace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        logTrace(message: string, ...args: any[]): void;
        logTrace(message: string, ...args: unknown[]): void {
            this.logMessage("trace", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs a debug-level message. */
        logDebug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        logDebug(message: string, ...args: any[]): void;
        logDebug(message: string, ...args: unknown[]): void {
            this.logMessage("debug", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs an info-level message. */
        logInfo(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        logInfo(message: string, ...args: any[]): void;
        logInfo(message: string, ...args: unknown[]): void {
            this.logMessage("info", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs a warning-level message. */
        logWarning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        logWarning(message: string, ...args: any[]): void;
        logWarning(message: string, ...args: unknown[]): void {
            this.logMessage("warning", { message, arguments: this.parseArgs(args) }, null);
        }

        /** Logs an error-level message. */
        logError(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        logError(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        logError(error: Error, message: string, ...args: any[]): void;
        logError(...args: unknown[]): void {
            if (args[0] instanceof Error) {
                const [error, message, ...rest] = args as [Error, string, ...unknown[]];
                this.logMessage("error", { message, arguments: this.parseArgs(rest) }, error);
            } else {
                const [message, ...rest] = args as [string, ...unknown[]];
                this.logMessage("error", { message, arguments: this.parseArgs(rest) }, null);
            }
        }

        /** Logs a fatal-level message. */
        logFatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        logFatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        logFatal(error: Error, message: string, ...args: any[]): void;
        logFatal(...args: unknown[]): void {
            if (args[0] instanceof Error) {
                const [error, message, ...rest] = args as [Error, string, ...unknown[]];
                this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, error);
            } else {
                const [message, ...rest] = args as [string, ...unknown[]];
                this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, null);
            }
        }
    }

    /**
     * A silent, empty implementation of the `Logger` interface.
     * It is used as the default placeholder for the global `Log` facade to safely 
     * prevent null-reference errors prior to proper application initialization.
     * 
     * @template Category - A literal type indicating the component or module category.
     */
    export class NoOpLogger<Category extends string> implements Logger<Category> {
        
        /**
         * Initializes a new instance of NoOpLogger.
         * @param category - The logging category (typically ignored since this logs nothing).
         */
        public constructor (public readonly category: Category) { }

        /**
         * Returns an empty, do-nothing scope closure.
         */
        beginScope<State>(_state: State): StateLogger.EndScope { return () => { }; }

        /**
         * Always returns false to instantly reject any logging attempt.
         */
        isEnabled(_logLevel: LogLevel): boolean { return false; }

        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void;
        log(level: LogLevel, message: string, args?: Record<string, any>): void;
        log(level: LogLevel, message: string, ...args: any[]): void;
        log(_level: LogLevel, _stateOrMessage: unknown, ..._args: unknown[]): void { }

        logTrace(_message: string, ..._args: unknown[]): void { }
        logDebug(_message: string, ..._args: unknown[]): void { }
        logInfo(_message: string, ..._args: unknown[]): void { }
        logWarning(_message: string, ..._args: unknown[]): void { }
        logError(..._args: unknown[]): void { }
        logFatal(..._args: unknown[]): void { }
    }

    /**
     * Defines a factory capable of producing a unified `Logger` given a category name 
     * and a list of underlying logger providers.
     */
    export type LoggerFactory = <Category extends string>(categoryName: Category, providers: NonEmptyArray<LoggerProvider>) => Logger<Category>;

    /**
     * Provides the default implementation for the LoggerFactory.
     */
    export namespace LoggerFactory {
        /**
         * The default LoggerFactory logic. It groups the resulting provider instances 
         * and automatically wraps them in an ExtendedLogger, thereby adding the full 
         * MessageLogger capability set to any core StateLogger.
         * 
         * @param categoryName - The name of the category to associate with the created loggers.
         * @param providers - An array of one or more LoggerProviders to initialize.
         * @returns A unified `Logger` instance.
         */
        export const Default: LoggerFactory = <Category extends string>(categoryName: Category, providers: NonEmptyArray<LoggerProvider>): Logger<Category> => {
            const loggers = providers.map(provider => provider(categoryName));
            const groupLogger = new GroupLogger(categoryName, loggers);
            return new ExtendedLogger(groupLogger);
        };
    }

    /**
     * A basic implementation of StateLogger that outputs formatted logs 
     * directly to the system console (`console.info`, `console.error`, etc.).
     * @template Category - A literal type indicating the component or module category.
     */
    export class ConsoleLogger<Category extends string> implements StateLogger<Category> {

        /**
         * Initializes a new instance of ConsoleLogger.
         * @param category - The logging category (typically a class or module name).
         * @param minLevel - The threshold level below which logs are ignored.
         */
        public constructor(
            public readonly category: Category,
            private readonly minLevel: LogLevel = LogLevel.Trace
        ) {}

        /**
         * Begins a logical operation scope. (No-op in this simple console implementation).
         * @param _state - The scope context.
         * @returns A callback to end the scope.
         */
        beginScope<State>(_state: State): StateLogger.EndScope {
            return () => {};
        }

        /**
         * Evaluates whether a given level meets the configured minimum threshold.
         * @param logLevel - The level to check.
         * @returns `true` if it meets or exceeds the threshold.
         */
        isEnabled(logLevel: LogLevel): boolean {
            return LogLevel.compare(logLevel, this.minLevel) >= 0;
        }

        /**
         * Helper to format the current time as `HH:mm:ss.SSS`.
         * @returns The exact current timestamp.
         */
        private getTimestamp(): string {
            const now = new Date();
            const hh = now.getHours().toString().padStart(2, '0');
            const mm = now.getMinutes().toString().padStart(2, '0');
            const ss = now.getSeconds().toString().padStart(2, '0');
            const ms = now.getMilliseconds().toString().padStart(3, '0');
            return `${hh}:${mm}:${ss}.${ms}`;
        }

        /**
         * Logs the state to the console using the standard environment log streams.
         * @param logLevel - Severity level of the log.
         * @param state - The payload to be formatted.
         * @param error - Optional error.
         * @param formatter - Formatter function to resolve the state into a printable string.
         */
        log<State>(logLevel: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void {
            if (!this.isEnabled(logLevel)) {
                return;
            }

            const message = formatter(state, error);
            
            // Includes the timestamp in the prefix
            const prefix = `[${this.getTimestamp()}][${LogLevel.display(logLevel)}][${this.category}]`;

            switch (logLevel) {
                case LogLevel.Trace:
                case LogLevel.Debug:
                    console.debug(`${prefix} ${message}`);
                    break;
                case LogLevel.Info:
                    console.info(`${prefix} ${message}`);
                    break;
                case LogLevel.Warning:
                    console.warn(`${prefix} ${message}`);
                    break;
                case LogLevel.Error:
                case LogLevel.Fatal:
                    console.error(`${prefix} ${message}`);
                    break;
            }
        }
    }

    /**
     * A central namespace containing built-in LoggerProvider factories.
     */
    export namespace LogTo {
        /**
         * Creates a standard LoggerProvider that outputs logs to the browser or Node console.
         * @param minLevel - The minimum severity level required for a message to be logged (defaults to `trace`).
         * @returns A factory function that constructs `ConsoleLogger` instances per category.
         */
        export function Console(minLevel: LogLevel = LogLevel.Trace): LoggerProvider {
            return <Category extends string>(categoryName: Category) => new ConsoleLogger(categoryName, minLevel);
        }
    }

    /**
     * A static global facade for the logging system.
     * By default, this is initialized to a `NoOpLogger` meaning no output is generated. 
     * Assign a fully configured `Logger` from `LoggerFactory.Default` to `Log.logger` 
     * to wire the entire application to your providers.
     */
    export namespace Log {

        /** 
         * The global logger instance used by all static methods in this namespace. 
         */
        export let logger: Logger<any> = new NoOpLogger("Global");

        /** Logs a formatted message using an explicit log level. */
        export function message(level: LogLevel, message: string, args?: Record<string, any>): void;
        /** Logs a formatted message using an explicit log level. */
        export function message(level: LogLevel, message: string, ...args: any[]): void;
        export function message(level: LogLevel, message: string, ...args: unknown[]): void {
            (logger.log as any)(level, message, ...args);
        }

        /** Logs a trace-level message. */
        export function trace(message: string, args?: Record<string, any>): void;
        /** Logs a trace-level message. */
        export function trace(message: string, ...args: any[]): void;
        export function trace(message: string, ...args: unknown[]): void {
            (logger.logTrace as any)(message, ...args);
        }

        /** Logs a debug-level message. */
        export function debug(message: string, args?: Record<string, any>): void;
        /** Logs a debug-level message. */
        export function debug(message: string, ...args: any[]): void;
        export function debug(message: string, ...args: unknown[]): void {
            (logger.logDebug as any)(message, ...args);
        }

        /** Logs an info-level message. */
        export function info(message: string, args?: Record<string, any>): void;
        /** Logs an info-level message. */
        export function info(message: string, ...args: any[]): void;
        export function info(message: string, ...args: unknown[]): void {
            (logger.logInfo as any)(message, ...args);
        }

        /** Logs a warning-level message. */
        export function warning(message: string, args?: Record<string, any>): void;
        /** Logs a warning-level message. */
        export function warning(message: string, ...args: any[]): void;
        export function warning(message: string, ...args: unknown[]): void {
            (logger.logWarning as any)(message, ...args);
        }

        /** Logs an error-level message. */
        export function error(message: string, args?: Record<string, any>): void;
        /** Logs an error-level message. */
        export function error(message: string, ...args: any[]): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        export function error(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs an error-level message alongside an Exception/Error instance. */
        export function error(error: Error, message: string, ...args: any[]): void;
        export function error(...args: unknown[]): void {
            (logger.logError as any)(...args);
        }

        /** Logs a fatal-level message. */
        export function fatal(message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message. */
        export function fatal(message: string, ...args: any[]): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        export function fatal(error: Error, message: string, args?: Record<string, any>): void;
        /** Logs a fatal-level message alongside an Exception/Error instance. */
        export function fatal(error: Error, message: string, ...args: any[]): void;
        export function fatal(...args: unknown[]): void {
            (logger.logFatal as any)(...args);
        }
    }

}

export import GroupLogger = Stb.GroupLogger;
export import ExtendedLogger = Stb.ExtendedLogger;
export import NoOpLogger = Stb.NoOpLogger;
export import ConsoleLogger = Stb.ConsoleLogger;
export import LogLevel = Stb.LogLevel;
export import MessageFormatter = Stb.MessageFormatter;
export import LoggerFactory = Stb.LoggerFactory;
export import LogTo = Stb.LogTo;
export import Log = Stb.Log;
export type NonEmptyArray<T> = Stb.NonEmptyArray<T>;
export type LogMessage = Stb.LogMessage;
export type MessageLogger = Stb.MessageLogger;
export type StateLogger<Category extends string> = Stb.StateLogger<Category>;
export type Logger<Category extends string> = Stb.Logger<Category>;
export type LoggerProvider = Stb.LoggerProvider;

export default Stb;
