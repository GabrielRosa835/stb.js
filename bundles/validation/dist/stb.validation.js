function validation_all(...validators) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const errors = [];
    for (const validate of validators) {
      const result = validate(entry, ctx);
      if (!result.isValid) {
        errors.push(...result.errors);
      }
    }
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const EMAIL_REGEX = /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/i;
const EMAIL_VALIDATION_ERROR_CODE = "VALIDATION_EMAIL";
function validation_email() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    if (EMAIL_REGEX.test(entry)) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: EMAIL_VALIDATION_ERROR_CODE
    });
  };
}
function validation_field(field, validator) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const propertyValue = entry[field];
    const result = validator(propertyValue, ctx);
    if (result.isValid) {
      return result;
    }
    const mappedErrors = result.errors.map((err) => ({
      ...err,
      property: err.property ? `${String(field)}.${err.property}` : String(field),
      attempted: err.attempted !== undefined ? err.attempted : propertyValue
    }));
    return ctx.failure(mappedErrors);
  };
}
function validation_filter(predicate, ...validators) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const errors = [];
    for (const validate of validators) {
      const result = validate(entry, ctx);
      if (!result.isValid) {
        const filteredErrors = result.errors.filter(predicate);
        errors.push(...filteredErrors);
      }
    }
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const validation_first = (...validations) => (entry, entryContext) => {
  const ctx = entryContext ?? Validation;
  if (entry === null || entry === undefined) {
    return ctx.success();
  }
  for (const validate of validations) {
    const result = validate(entry, ctx);
    if (!result.isValid) {
      return ctx.failure(result.errors[0]);
    }
  }
  return ctx.success();
};
function validation_forEach(validator) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined || !Array.isArray(entry)) {
      return ctx.success();
    }
    const errors = [];
    entry.forEach((item, index) => {
      const result = validator(item, ctx);
      if (!result.isValid) {
        const mappedErrors = result.errors.map((err) => ({
          ...err,
          property: err.property ? `[${index}].${err.property}` : `[${index}]`,
          attempted: err.attempted !== undefined ? err.attempted : item
        }));
        errors.push(...mappedErrors);
      }
    });
    if (errors.length > 0) {
      return ctx.failure(errors);
    }
    return ctx.success();
  };
}
const IN_RANGE_VALIDATION_ERROR_CODE = "VALIDATION_IN_RANGE";
function validation_inRange({ min, max }) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined || Number.isNaN(entry)) {
      return ctx.success();
    }
    const tooSmall = min !== undefined && entry < min;
    const tooLarge = max !== undefined && entry > max;
    if (!tooSmall && !tooLarge) {
      return ctx.success();
    }
    let defaultMsg = "Valor fora do limite permitido.";
    if (min !== undefined && max !== undefined) {
      defaultMsg = `O valor deve estar entre ${min} e ${max}.`;
    } else if (min !== undefined) {
      defaultMsg = `O valor deve ser no mínimo ${min}.`;
    } else if (max !== undefined) {
      defaultMsg = `O valor deve ser no máximo ${max}.`;
    }
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: IN_RANGE_VALIDATION_ERROR_CODE
    });
  };
}
const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(([0-9a-fA-F]{1,4}:){1,7}:)|(([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})|(([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})|(([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3})|(([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4})|(([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5})|([0-9a-fA-F]{1,4}:)((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const IP_ADDRESS_VALIDATION_ERROR_CODE = "VALIDATION_IP_ADDRESS";
function validation_ipAddress() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    if (IPV4_REGEX.test(entry) || IPV6_REGEX.test(entry)) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: IP_ADDRESS_VALIDATION_ERROR_CODE
    });
  };
}
const LENGTH_VALIDATION_ERROR_CODE = "VALIDATION_LENGTH";
function validation_length({ min, max }) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const len = entry.length;
    const tooShort = min !== undefined && len < min;
    const tooLong = max !== undefined && len > max;
    if (!tooShort && !tooLong) {
      return ctx.success();
    }
    let defaultMsg = "Tamanho inválido.";
    if (min !== undefined && max !== undefined) {
      defaultMsg = `O tamanho deve estar entre ${min} e ${max}.`;
    } else if (min !== undefined) {
      defaultMsg = `O tamanho mínimo é ${min}.`;
    } else if (max !== undefined) {
      defaultMsg = `O tamanho máximo é ${max}.`;
    }
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: LENGTH_VALIDATION_ERROR_CODE
    });
  };
}
const NONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_NONE_OF";
function validation_noneOf(forbiddenValues, comparer) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const isForbidden = comparer ? forbiddenValues.some((t) => comparer(entry, t)) : forbiddenValues.includes(entry);
    if (!isForbidden) {
      return ctx.success();
    }
    const defaultMsg = `O valor não pode ser um dos seguintes: ${forbiddenValues.join(", ")}.`;
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: NONE_OF_VALIDATION_ERROR_CODE
    });
  };
}
const NOT_EMTPY_VALIDATION_ERROR_CODE = "VALIDATION_NOT_EMPTY";
function validation_notEmpty() {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    let isEmpty = false;
    if (typeof entry === "string") {
      isEmpty = entry.trim() === "";
    } else if (Array.isArray(entry)) {
      isEmpty = entry.length === 0;
    }
    if (!isEmpty) {
      return ctx.success();
    }
    return ctx.failure({
      message: "",
      attempted: entry,
      code: NOT_EMTPY_VALIDATION_ERROR_CODE
    });
  };
}
const ONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_ONE_OF";
function validation_oneOf(allowedValues, comparer) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const isAllowed = comparer ? allowedValues.some((t) => comparer(entry, t)) : allowedValues.includes(entry);
    if (isAllowed) {
      return ctx.success();
    }
    const defaultMsg = `O valor deve ser um dos seguintes: ${allowedValues.join(", ")}.`;
    return ctx.failure({
      message: defaultMsg,
      attempted: entry,
      code: ONE_OF_VALIDATION_ERROR_CODE
    });
  };
}
const REQUIRED_VALIDATION_ERROR_CODE = "VALIDATION_REQUIRED";
const validation_required = () => (entry, entryContext) => {
  const ctx = entryContext ?? Validation;
  if (entry !== null && entry !== undefined) {
    return ctx.success();
  }
  return ctx.failure({
    message: "",
    attempted: entry,
    code: REQUIRED_VALIDATION_ERROR_CODE
  });
};
function validation_select(accessor, validator, pathName) {
  return (entry, entryContext) => {
    const ctx = entryContext ?? Validation;
    if (entry === null || entry === undefined) {
      return ctx.success();
    }
    const selectedValue = accessor(entry);
    const result = validator(selectedValue, ctx);
    if (result.isValid) {
      return result;
    }
    const errors = result.errors.map((err) => ({
      ...err,
      property: pathName ? err.property ? `${pathName}.${err.property}` : pathName : undefined,
      attempted: err.attempted !== undefined ? err.attempted : selectedValue
    }));
    return ctx.failure(errors);
  };
}
export var Stb;
((Stb) => {
  const Equatable_equals = Symbol("Equatable.equals");
  function Equatable_isEquatable(value) {
    return value !== null && typeof value === "object" && typeof value[Stb.Equatable.equals] === "function";
  }
  function Equatable_tryEquals(left, right) {
    if (Equatable_isEquatable(left)) {
      return left[Stb.Equatable.equals](right);
    }
    if (Equatable_isEquatable(right)) {
      return right[Stb.Equatable.equals](left);
    }
    return;
  }
  Stb.Equatable = {
    equals: Equatable_equals,
    isEquatable: Equatable_isEquatable,
    tryEquals: Equatable_tryEquals
  };
  const EqualityComparer_strict = (left, right) => {
    return left === right || typeof left === "number" && typeof right === "number" && Number.isNaN(left) && Number.isNaN(right);
  };
  const EqualityComparer_default = (left, right) => {
    if (left === right) {
      return true;
    }
    if (typeof left === "number" && typeof right === "number") {
      return Number.isNaN(left) && Number.isNaN(right);
    }
    if (left === null || right === null || typeof left !== "object" || typeof right !== "object") {
      return false;
    }
    const protocolResult = Stb.Equatable.tryEquals(left, right);
    return protocolResult ?? false;
  };
  function EqualityComparer_by(selector, comparer = EqualityComparer_default) {
    return (left, right) => comparer(selector(left), selector(right));
  }
  function EqualityComparer_array(elementComparer = EqualityComparer_default) {
    return (left, right) => {
      if (left === right) {
        return true;
      }
      if (left.length !== right.length) {
        return false;
      }
      for (let i = 0;i < left.length; i++) {
        if (!elementComparer(left[i], right[i])) {
          return false;
        }
      }
      return true;
    };
  }
  Stb.EqualityComparer = {
    default: () => EqualityComparer_default,
    strict: () => EqualityComparer_strict,
    equals: EqualityComparer_default,
    by: EqualityComparer_by,
    array: EqualityComparer_array
  };
  const createContext = (state) => {
    const _formatters = new Set;
    const _errorInterceptors = new Set;
    const _resultInterceptors = new Set;
    function addFormatter(formatter) {
      _formatters.add(formatter);
      return () => _formatters.delete(formatter);
    }
    function addErrorInterceptor(interceptor) {
      _errorInterceptors.add(interceptor);
      return () => _errorInterceptors.delete(interceptor);
    }
    function addResultInterceptor(interceptor) {
      _resultInterceptors.add(interceptor);
      return () => _resultInterceptors.delete(interceptor);
    }
    function messageFor(error) {
      for (const formatter of _formatters) {
        const msg = formatter(error);
        if (msg !== undefined && msg !== null) {
          return msg;
        }
      }
      return error.message;
    }
    function errorFor(error) {
      for (const interceptor of _errorInterceptors) {
        const intercepted = interceptor(error);
        if (intercepted !== undefined && intercepted !== null) {
          return intercepted;
        }
      }
      return error;
    }
    function resultFor(result) {
      for (const interceptor of _resultInterceptors) {
        const intercepted = interceptor(result);
        if (intercepted !== undefined && intercepted !== null) {
          return intercepted;
        }
      }
      return result;
    }
    function createResult(errors) {
      return resultFor({
        errors,
        get isValid() {
          return errors.length === 0;
        }
      });
    }
    function createFailure(error, ...errors) {
      const allErrors = [];
      if (Array.isArray(error)) {
        if (error.length === 0) {
          throw new Error("Cannot create a failed validation result without errors");
        }
        allErrors.push(...error);
      } else {
        allErrors.push(error);
      }
      allErrors.push(...errors);
      return createResult(allErrors.map(createError));
    }
    function createSuccess() {
      return createResult([]);
    }
    function createError(def) {
      const base = {
        message: "",
        severity: "error"
      };
      if (typeof def === "string") {
        base.message = def;
      } else {
        base.message = def.message;
        base.property = def.property;
        base.attempted = def.attempted;
        base.state = def.state;
        base.code = def.code;
        base.severity = def.severity ?? base.severity;
      }
      base.message = messageFor(base);
      return errorFor(base);
    }
    return {
      state,
      addFormatter,
      addErrorInterceptor,
      addResultInterceptor,
      messageFor,
      errorFor,
      resultFor,
      failure: createFailure,
      success: createSuccess,
      error: createError
    };
  };
  Stb.Validation = {
    ...createContext(undefined),
    createContext
  };
  function withCode(validator, code) {
    return Object.defineProperty(validator, "CODE", {
      value: code,
      writable: false,
      enumerable: true
    });
  }
  let Validate;
  ((Validate) => {
    Validate.email = withCode(validation_email, EMAIL_VALIDATION_ERROR_CODE);
    Validate.inRange = withCode(validation_inRange, IN_RANGE_VALIDATION_ERROR_CODE);
    Validate.ipAddress = withCode(validation_ipAddress, IP_ADDRESS_VALIDATION_ERROR_CODE);
    Validate.length = withCode(validation_length, LENGTH_VALIDATION_ERROR_CODE);
    Validate.noneOf = withCode(validation_noneOf, NONE_OF_VALIDATION_ERROR_CODE);
    Validate.notEmpty = withCode(validation_notEmpty, NOT_EMTPY_VALIDATION_ERROR_CODE);
    Validate.oneOf = withCode(validation_oneOf, ONE_OF_VALIDATION_ERROR_CODE);
    Validate.required = withCode(validation_required, REQUIRED_VALIDATION_ERROR_CODE);
    Validate.all = validation_all;
    Validate.filter = validation_filter;
    Validate.first = validation_first;
    Validate.forEach = validation_forEach;
    Validate.field = validation_field;
    Validate.select = validation_select;
  })(Validate = Stb.Validate ||= {});
})(Stb ||= {});
export const Equatable = Stb.Equatable;
export const EqualityComparer = Stb.EqualityComparer;
export const Validation = Stb.Validation;
export const Validate = Stb.Validate;
export default Stb;
