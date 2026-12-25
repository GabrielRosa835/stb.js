export var Stb;
((Stb) => {
  let Formattable;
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
  })(Formattable = Stb.Formattable ||= {});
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
  let Format;
  ((Format) => {
    Format.text = format;
    Format.withOptions = formatWithOptions;
    Format.indexed = formatIndexed;
    Format.positional = formatPositional;
    Format.named = formatNamed;
  })(Format = Stb.Format ||= {});
  function Formatter(options) {
    return {
      text: (template, ...args) => Format.withOptions(template, args, options),
      indexed: (template, ...args) => Format.indexed(template, args, options),
      positional: (template, ...args) => Format.positional(template, args, options),
      named: (template, values) => Format.named(template, values, options)
    };
  }
  Stb.Formatter = Formatter;
})(Stb ||= {});
export const Formatter = Stb.Formatter;
export const Formattable = Stb.Formattable;
export const Format = Stb.Format;
export default Stb;
