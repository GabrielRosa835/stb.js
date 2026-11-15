type NonEmptyArray<T> = [T, ...T[]];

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
        let arrayIndex = 0;

        // Match {{ for escaped {, }} for escaped }, and {key} for parameters.
        const tokenRegex = /{{|}}|{([^}]+)}/g;

        const message = state.message.replace(tokenRegex, (match, key) => {
            if (match === '{{') return '{';
            if (match === '}}') return '}';

            let value: any;

            if (Array.isArray(parameters)) {
                // Positional behavior (Array input)
                if (arrayIndex >= parameters.length) {
                    return match; // Fallback to original token if out of bounds
                }
                value = parameters[arrayIndex++];
            } else if (parameters && typeof parameters === 'object') {
                // Named behavior (Object input)
                const name = key.split(/[:,]/)[0].trim();
                value = (parameters as Record<string, any>)[name];
            } else {
                return match;
            }

            if (value === undefined) {
                return match;
            }

            if (value === null) {
                return "null";
            }

            return typeof value === 'object' ? JSON.stringify(value) : String(value);
        });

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
