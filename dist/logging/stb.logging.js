var Formattable;
((Formattable) => {
  Formattable.format = Symbol("Formattable.format");
  function canFormat(value) {
    return value !== null && typeof value === "object" && typeof value[Formattable.format] === "function";
  }
  Formattable.canFormat = canFormat;
  function tryFormat(formattable, formatSpec) {
    return canFormat(formattable) ? formattable[Formattable.format](formatSpec) : undefined;
  }
  Formattable.tryFormat = tryFormat;
})(Formattable ||= {});
const FORMAT_TOKEN_REGEX = /\{\{|\}\}|\{([^}]+)\}/g;
const NUMERIC_PLACEHOLDER_REGEX = /^\d+$/;
const INTEGER_REGEX = /^-?\d+$/;
function parsePlaceholder(rawKey) {
  const colonIndex = rawKey.indexOf(":");
  const left = colonIndex >= 0 ? rawKey.slice(0, colonIndex) : rawKey;
  const rawFormat = colonIndex >= 0 ? rawKey.slice(colonIndex + 1).trim() : undefined;
  const format = rawFormat && rawFormat.length > 0 ? rawFormat : undefined;
  const commaIndex = left.lastIndexOf(",");
  if (commaIndex >= 0) {
    const alignRaw = left.slice(commaIndex + 1).trim();
    if (INTEGER_REGEX.test(alignRaw)) {
      return {
        name: left.slice(0, commaIndex).trim(),
        alignment: Number(alignRaw),
        format
      };
    }
  }
  return {
    name: left.trim(),
    format
  };
}
function formatDecimal(value, precision) {
  const truncated = Math.trunc(value);
  const sign = truncated < 0 ? "-" : "";
  const digits = String(Math.abs(truncated));
  return sign + (precision !== undefined ? digits.padStart(precision, "0") : digits);
}
function formatFixedPoint(value, precision = 2) {
  return value.toFixed(precision);
}
function formatGroupedNumber(value, precision = 2, locale) {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(value);
}
function formatPercent(value, precision = 2, locale) {
  return new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(value);
}
function formatHex(value, precision, uppercase = true) {
  const truncated = Math.trunc(value);
  const hex = (truncated < 0 ? truncated >>> 0 : truncated).toString(16);
  const cased = uppercase ? hex.toUpperCase() : hex.toLowerCase();
  return precision !== undefined ? cased.padStart(precision, "0") : cased;
}
function formatCurrency(value, precision, locale, currency = "USD") {
  const intlOptions = {
    style: "currency",
    currency
  };
  if (precision !== undefined) {
    intlOptions.minimumFractionDigits = precision;
    intlOptions.maximumFractionDigits = precision;
  }
  return new Intl.NumberFormat(locale, intlOptions).format(value);
}
function createDefaultFormatProvider(options) {
  return (value, format) => {
    if (Formattable.canFormat(value)) {
      return Formattable.tryFormat(value, format);
    }
    if (typeof value !== "number" || !Number.isFinite(value) || format.length === 0) {
      return;
    }
    const specifier = format[0];
    const precisionRaw = format.slice(1);
    let precision;
    if (precisionRaw.length > 0) {
      if (!NUMERIC_PLACEHOLDER_REGEX.test(precisionRaw)) {
        return;
      }
      precision = Number(precisionRaw);
    }
    switch (specifier) {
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
        return;
    }
  };
}
function applyAlignment(value, alignment) {
  if (alignment === undefined || alignment === 0) {
    return value;
  }
  return alignment > 0 ? value.padStart(alignment, " ") : value.padEnd(-alignment, " ");
}
function defaultStringify(value) {
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return "";
  }
  const formatted = Formattable.tryFormat(value);
  if (formatted !== undefined) {
    return formatted;
  }
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}
function resolveMissing(match, rawKey, onMissing) {
  switch (onMissing) {
    case "preserve":
      return match;
    case "empty":
      return "";
    case "throw":
      throw new Error(`Missing format argument for placeholder "{${rawKey}}"`);
  }
}
function interpolateTemplate(template, resolve, options) {
  const onMissing = options?.onMissing ?? "preserve";
  const stringify = options?.stringify ?? defaultStringify;
  const defaultProvider = createDefaultFormatProvider(options);
  const provider = options?.formatProvider ? options.formatProvider(defaultProvider) : defaultProvider;
  return template.replace(FORMAT_TOKEN_REGEX, (match, rawKey) => {
    if (match === "{{") {
      return "{";
    }
    if (match === "}}") {
      return "}";
    }
    const spec = parsePlaceholder(rawKey);
    const resolved = resolve(spec.name);
    if (!resolved.found || resolved.value === undefined) {
      return resolveMissing(match, rawKey, onMissing);
    }
    const formatted = spec.format !== undefined ? provider(resolved.value, spec.format) ?? stringify(resolved.value) : stringify(resolved.value);
    return applyAlignment(formatted, spec.alignment);
  });
}
function hasOnlyNumericPlaceholders(template) {
  let sawPlaceholder = false;
  let allNumeric = true;
  template.replace(FORMAT_TOKEN_REGEX, (match, rawKey) => {
    if (match !== "{{" && match !== "}}") {
      sawPlaceholder = true;
      if (!NUMERIC_PLACEHOLDER_REGEX.test(parsePlaceholder(rawKey).name)) {
        allNumeric = false;
      }
    }
    return match;
  });
  return sawPlaceholder && allNumeric;
}
function formatIndexed(template, args, options) {
  return interpolateTemplate(template, (name) => {
    if (!NUMERIC_PLACEHOLDER_REGEX.test(name)) {
      return { found: false, value: undefined };
    }
    const index = Number(name);
    if (index < 0 || index >= args.length) {
      return { found: false, value: undefined };
    }
    return { found: true, value: args[index] };
  }, options);
}
function formatPositional(template, args, options) {
  let arrayIndex = 0;
  return interpolateTemplate(template, () => {
    if (arrayIndex >= args.length) {
      return { found: false, value: undefined };
    }
    return { found: true, value: args[arrayIndex++] };
  }, options);
}
function formatNamed(template, values, options) {
  const caseSensitive = options?.caseSensitive ?? true;
  let lowerCaseMap;
  return interpolateTemplate(template, (name) => {
    if (!values || typeof values !== "object") {
      return { found: false, value: undefined };
    }
    if (Object.prototype.hasOwnProperty.call(values, name)) {
      return { found: true, value: values[name] };
    }
    if (caseSensitive) {
      return { found: false, value: undefined };
    }
    if (!lowerCaseMap) {
      lowerCaseMap = new Map;
      for (const key of Object.keys(values)) {
        const lower = key.toLowerCase();
        if (!lowerCaseMap.has(lower)) {
          lowerCaseMap.set(lower, values[key]);
        }
      }
    }
    const lowerName = name.toLowerCase();
    if (!lowerCaseMap.has(lowerName)) {
      return { found: false, value: undefined };
    }
    return { found: true, value: lowerCaseMap.get(lowerName) };
  }, options);
}
function formatWithOptions(template, args, options) {
  const isNamed = args.length === 1 && args[0] !== null && typeof args[0] === "object" && !Array.isArray(args[0]) && !(args[0] instanceof Uint8Array) && !Formattable.canFormat(args[0]) && !hasOnlyNumericPlaceholders(template);
  if (isNamed) {
    return formatNamed(template, args[0], options);
  }
  if (hasOnlyNumericPlaceholders(template)) {
    return formatIndexed(template, args, options);
  }
  return formatPositional(template, args, options);
}
function format(template, ...args) {
  return formatWithOptions(template, args);
}
var Format;
((Format) => {
  Format.text = format;
  Format.withOptions = formatWithOptions;
  Format.indexed = formatIndexed;
  Format.positional = formatPositional;
  Format.named = formatNamed;
})(Format ||= {});
export var Stb;
((Stb) => {
  let LogLevel;
  ((LogLevel) => {
    LogLevel.Trace = "trace";
    LogLevel.Debug = "debug";
    LogLevel.Info = "info";
    LogLevel.Warning = "warning";
    LogLevel.Error = "error";
    LogLevel.Fatal = "fatal";
    function display(level) {
      switch (level) {
        case LogLevel.Trace:
          return "TRC";
        case LogLevel.Debug:
          return "DBG";
        case LogLevel.Info:
          return "INF";
        case LogLevel.Warning:
          return "WAR";
        case LogLevel.Error:
          return "ERR";
        case LogLevel.Fatal:
          return "FTL";
        default:
          const _exhaustiveCheck = level;
          return _exhaustiveCheck;
      }
    }
    LogLevel.display = display;
    function value(level) {
      switch (level) {
        case LogLevel.Trace:
          return 0;
        case LogLevel.Debug:
          return 1;
        case LogLevel.Info:
          return 2;
        case LogLevel.Warning:
          return 3;
        case LogLevel.Error:
          return 4;
        case LogLevel.Fatal:
          return 5;
        default:
          const _exhaustiveCheck = level;
          return _exhaustiveCheck;
      }
    }
    LogLevel.value = value;
    function compare(left, right) {
      return value(left) - value(right);
    }
    LogLevel.compare = compare;
  })(LogLevel = Stb.LogLevel ||= {});
  let MessageFormatter;
  ((MessageFormatter) => {
    function Default(state, error) {
      const parameters = state.arguments;
      let message;
      if (Array.isArray(parameters)) {
        message = Format.positional(state.message, parameters);
      } else if (parameters && typeof parameters === "object") {
        message = Format.named(state.message, parameters);
      } else {
        message = Format.positional(state.message, []);
      }
      return error ? `${message}
${error.stack ?? error.message}` : message;
    }
    MessageFormatter.Default = Default;
    function Generic(state, error) {
      if (error) {
        return JSON.stringify(error);
      }
      return typeof state === "object" ? JSON.stringify(state) : String(state);
    }
    MessageFormatter.Generic = Generic;
  })(MessageFormatter = Stb.MessageFormatter ||= {});

  class GroupLogger {
    category;
    loggers;
    constructor(category, loggers) {
      this.category = category;
      this.loggers = loggers;
    }
    beginScope(state) {
      const scopes = this.loggers.map((l) => l.beginScope(state));
      return () => scopes.forEach((endScope) => endScope());
    }
    log(logLevel, state, error, formatter) {
      for (const logger of this.loggers) {
        if (logger.isEnabled(logLevel)) {
          logger.log(logLevel, state, error, formatter);
        }
      }
    }
    isEnabled(logLevel) {
      return this.loggers.some((l) => l.isEnabled(logLevel));
    }
  }
  Stb.GroupLogger = GroupLogger;

  class ExtendedLogger {
    core;
    constructor(core) {
      this.core = core;
    }
    get category() {
      return this.core.category;
    }
    beginScope(state) {
      return this.core.beginScope(state);
    }
    isEnabled(logLevel) {
      return this.core.isEnabled(logLevel);
    }
    log(level, stateOrMessage, ...args) {
      if (typeof stateOrMessage === "string") {
        this.logMessage(level, { message: stateOrMessage, arguments: this.parseArgs(args) }, null);
      } else {
        const error = args[0] instanceof Error ? args[0] : null;
        const formatter = args[1] ? args[1] : MessageFormatter.Generic;
        this.core.log(level, stateOrMessage, error, formatter);
      }
    }
    logMessage(level, message, error) {
      if (this.core.isEnabled(level)) {
        const endScope = this.core.beginScope(message);
        this.core.log(level, message, error, MessageFormatter.Default);
        endScope();
      }
    }
    parseArgs(args) {
      if (args.length === 0)
        return;
      if (args.length === 1 && typeof args[0] === "object" && args[0] !== null && !Array.isArray(args[0])) {
        return args[0];
      }
      return args;
    }
    logTrace(message, ...args) {
      this.logMessage("trace", { message, arguments: this.parseArgs(args) }, null);
    }
    logDebug(message, ...args) {
      this.logMessage("debug", { message, arguments: this.parseArgs(args) }, null);
    }
    logInfo(message, ...args) {
      this.logMessage("info", { message, arguments: this.parseArgs(args) }, null);
    }
    logWarning(message, ...args) {
      this.logMessage("warning", { message, arguments: this.parseArgs(args) }, null);
    }
    logError(...args) {
      if (args[0] instanceof Error) {
        const [error, message, ...rest] = args;
        this.logMessage("error", { message, arguments: this.parseArgs(rest) }, error);
      } else {
        const [message, ...rest] = args;
        this.logMessage("error", { message, arguments: this.parseArgs(rest) }, null);
      }
    }
    logFatal(...args) {
      if (args[0] instanceof Error) {
        const [error, message, ...rest] = args;
        this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, error);
      } else {
        const [message, ...rest] = args;
        this.logMessage("fatal", { message, arguments: this.parseArgs(rest) }, null);
      }
    }
  }
  Stb.ExtendedLogger = ExtendedLogger;

  class NoOpLogger {
    category;
    constructor(category) {
      this.category = category;
    }
    beginScope(_state) {
      return () => {};
    }
    isEnabled(_logLevel) {
      return false;
    }
    log(_level, _stateOrMessage, ..._args) {}
    logTrace(_message, ..._args) {}
    logDebug(_message, ..._args) {}
    logInfo(_message, ..._args) {}
    logWarning(_message, ..._args) {}
    logError(..._args) {}
    logFatal(..._args) {}
  }
  Stb.NoOpLogger = NoOpLogger;
  let LoggerFactory;
  ((LoggerFactory) => {
    LoggerFactory.Default = (categoryName, providers) => {
      const loggers = providers.map((provider) => provider(categoryName));
      const groupLogger = new GroupLogger(categoryName, loggers);
      return new ExtendedLogger(groupLogger);
    };
  })(LoggerFactory = Stb.LoggerFactory ||= {});

  class ConsoleLogger {
    category;
    minLevel;
    constructor(category, minLevel = LogLevel.Trace) {
      this.category = category;
      this.minLevel = minLevel;
    }
    beginScope(_state) {
      return () => {};
    }
    isEnabled(logLevel) {
      return LogLevel.compare(logLevel, this.minLevel) >= 0;
    }
    getTimestamp() {
      const now = new Date;
      const hh = now.getHours().toString().padStart(2, "0");
      const mm = now.getMinutes().toString().padStart(2, "0");
      const ss = now.getSeconds().toString().padStart(2, "0");
      const ms = now.getMilliseconds().toString().padStart(3, "0");
      return `${hh}:${mm}:${ss}.${ms}`;
    }
    log(logLevel, state, error, formatter) {
      if (!this.isEnabled(logLevel)) {
        return;
      }
      const message = formatter(state, error);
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
  Stb.ConsoleLogger = ConsoleLogger;
  let LogTo;
  ((LogTo) => {
    function Console(minLevel = LogLevel.Trace) {
      return (categoryName) => new ConsoleLogger(categoryName, minLevel);
    }
    LogTo.Console = Console;
  })(LogTo = Stb.LogTo ||= {});
  let Log;
  ((Log) => {
    Log.logger = new NoOpLogger("Global");
    function message(level, message, ...args) {
      Log.logger.log(level, message, ...args);
    }
    Log.message = message;
    function trace(message, ...args) {
      Log.logger.logTrace(message, ...args);
    }
    Log.trace = trace;
    function debug(message, ...args) {
      Log.logger.logDebug(message, ...args);
    }
    Log.debug = debug;
    function info(message, ...args) {
      Log.logger.logInfo(message, ...args);
    }
    Log.info = info;
    function warning(message, ...args) {
      Log.logger.logWarning(message, ...args);
    }
    Log.warning = warning;
    function error(...args) {
      Log.logger.logError(...args);
    }
    Log.error = error;
    function fatal(...args) {
      Log.logger.logFatal(...args);
    }
    Log.fatal = fatal;
  })(Log = Stb.Log ||= {});
})(Stb ||= {});
export const GroupLogger = Stb.GroupLogger;
export const ExtendedLogger = Stb.ExtendedLogger;
export const NoOpLogger = Stb.NoOpLogger;
export const ConsoleLogger = Stb.ConsoleLogger;
export const LogLevel = Stb.LogLevel;
export const MessageFormatter = Stb.MessageFormatter;
export const LoggerFactory = Stb.LoggerFactory;
export const LogTo = Stb.LogTo;
export const Log = Stb.Log;
export default Stb;
