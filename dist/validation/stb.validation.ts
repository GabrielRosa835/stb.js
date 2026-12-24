function validation_all<T>(...validators: Validation<T>[]): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const errors: Validation.Error[] = [];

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

function validation_email(): Validation<string> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        if (EMAIL_REGEX.test(entry)) {
            return ctx.success();
        }

        return ctx.failure({
            message: "", // TODO: Create a default message
            attempted: entry,
            code: EMAIL_VALIDATION_ERROR_CODE,
        });
    };
}

function validation_field<T extends object, K extends keyof T>(field: K, validator: Validation<T[K]>): Validation<T> {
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

        // Map errors to build the path chain (e.g., "parent.child.grandchild")
        const mappedErrors = result.errors.map(err => ({
            ...err,
            property: err.property ? `${String(field)}.${err.property}` : String(field),
            attempted: err.attempted !== undefined ? err.attempted : propertyValue,
        }));

        return ctx.failure(mappedErrors);
    };
}

type ErrorPredicate = (value: Validation.Error, index?: number, array?: Validation.Error[]) => boolean;

function validation_filter<T>(predicate: ErrorPredicate, ...validators: Validation<T>[]): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const errors: Validation.Error[] = [];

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

const validation_first = <T>(...validations: Validation<T>[]): Validation<T> => (entry, entryContext) => {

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

function validation_forEach<T>(validator: Validation<T>): Validation<T[]> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined || !Array.isArray(entry)) {
            return ctx.success();
        }

        const errors: Validation.ErrorLike[] = [];

        entry.forEach((item, index) => {
            const result = validator(item, ctx);

            if (!result.isValid) {

                // Map the errors to inject the array index into the property path
                const mappedErrors = result.errors.map(err => ({
                    ...err,
                    property: err.property ? `[${index}].${err.property}` : `[${index}]`,
                    attempted: err.attempted !== undefined ? err.attempted : item,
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

type InRangeDefinition = {
    min?: number,
    max?: number,
}

const IN_RANGE_VALIDATION_ERROR_CODE = "VALIDATION_IN_RANGE";

function validation_inRange({ min, max }: InRangeDefinition): Validation<number> {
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
            message: defaultMsg, // TODO: default message
            attempted: entry,
            code: IN_RANGE_VALIDATION_ERROR_CODE,
        });
    };
}

const IPV4_REGEX = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
const IPV6_REGEX = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|(([0-9a-fA-F]{1,4}:){1,7}:)|(([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4})|(([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2})|(([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3})|(([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4})|(([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5})|([0-9a-fA-F]{1,4}:)((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;

const IP_ADDRESS_VALIDATION_ERROR_CODE = "VALIDATION_IP_ADDRESS"

function validation_ipAddress(): Validation<string> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        if (IPV4_REGEX.test(entry) || IPV6_REGEX.test(entry)) {
            return ctx.success();
        }

        return ctx.failure({
            message: "", // TODO: default message
            attempted: entry,
            code: IP_ADDRESS_VALIDATION_ERROR_CODE,
        });
    };
}

type LengthDefinition = {
    min?: number,
    max?: number,
}

const LENGTH_VALIDATION_ERROR_CODE = "VALIDATION_LENGTH";

function validation_length<T extends string | unknown[] | undefined | null>({ min, max }: LengthDefinition): Validation<T> {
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

        // Construct a sensible default message based on provided arguments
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
            code: LENGTH_VALIDATION_ERROR_CODE,
        });
    };
}

const NONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_NONE_OF";

function validation_noneOf<T>(forbiddenValues: T[], comparer?: EqualityComparer<T>): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const isForbidden = comparer
            ? forbiddenValues.some(t => comparer(entry, t))
            : forbiddenValues.includes(entry);

        if (!isForbidden) {
            return ctx.success();
        }

        const defaultMsg = `O valor não pode ser um dos seguintes: ${forbiddenValues.join(", ")}.`;

        return ctx.failure({
            message: defaultMsg,
            attempted: entry,
            code: NONE_OF_VALIDATION_ERROR_CODE,
        });
    };
}

const NOT_EMTPY_VALIDATION_ERROR_CODE = "VALIDATION_NOT_EMPTY";

function validation_notEmpty<T extends string | unknown[]>(): Validation<T> {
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
            message: "", // TODO: default message
            attempted: entry,
            code: NOT_EMTPY_VALIDATION_ERROR_CODE,
        });
    };
}

const ONE_OF_VALIDATION_ERROR_CODE = "VALIDATION_ONE_OF";

function validation_oneOf<T>(allowedValues: T[], comparer?: EqualityComparer<T>): Validation<T> {
    return (entry, entryContext) => {

        const ctx = entryContext ?? Validation;

        if (entry === null || entry === undefined) {
            return ctx.success();
        }

        const isAllowed = comparer
            ? allowedValues.some(t => comparer(entry, t))
            : allowedValues.includes(entry);

        if (isAllowed) {
            return ctx.success();
        }

        const defaultMsg = `O valor deve ser um dos seguintes: ${allowedValues.join(", ")}.`;

        return ctx.failure({
            message: defaultMsg,
            attempted: entry,
            code: ONE_OF_VALIDATION_ERROR_CODE,
        });
    };
}

const REQUIRED_VALIDATION_ERROR_CODE = "VALIDATION_REQUIRED";

const validation_required = <T>(): Validation<T> => (entry, entryContext) => {

    const ctx = entryContext ?? Validation;

    if (entry !== null && entry !== undefined) {
        return ctx.success();
    }
    
    return ctx.failure({
        message: "", // TODO: default message
        attempted: entry,
        code: REQUIRED_VALIDATION_ERROR_CODE,
    });
};

function validation_select<T, V>(
    accessor: (entry: T) => V, 
    validator: Validation<V>,
    /** Optional pathing as the 'property' identifier */
    pathName?: string
): Validation<T> {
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

        // Map errors using the provided pathName
        const errors = result.errors.map(err => ({
            ...err,
            property: pathName ? err.property ? `${pathName}.${err.property}` : pathName : undefined,
            attempted: err.attempted !== undefined ? err.attempted : selectedValue,
        }));

        return ctx.failure(errors);
    };
}

export namespace Stb {

    /**
     * Extensible Symbol protocol for objects that define value equality via
     * `[Equatable.equals](other)` when compared by {@link EqualityComparer}.
     */
    export type Equatable = {
        [Equatable.equals](other: unknown): boolean;
    };

    const Equatable_equals = Symbol("Equatable.equals");

    /**
     * Type guard checking whether `value` implements {@link Equatable}.
     */
    function Equatable_isEquatable(value: unknown): value is Equatable
    {
        return value !== null &&
            typeof value === "object" &&
            typeof (value as Record<symbol, unknown>)[Equatable.equals] === "function";
    }

    /**
     * Safely invokes `[Equatable.equals]` if either `left` or `right` implements {@link Equatable}.
     * Checks `left` first and falls back to `right` to preserve symmetry.
     */
    function Equatable_tryEquals(left: unknown, right: unknown): boolean | undefined
    {
        if (Equatable_isEquatable(left))
        {
            return left[Equatable.equals](right);
        }
        if (Equatable_isEquatable(right))
        {
            return right[Equatable.equals](left);
        }
        return undefined;
    }

    type EquatableNamespace = {
        /** Symbol key for custom value equality (`Symbol("Equatable.equals")`). */
        readonly equals: typeof Equatable_equals;

        /**
         * Type guard checking whether `value` implements {@link Equatable}.
         */
        isEquatable(value: unknown): value is Equatable;

        /**
         * Safely invokes `[Equatable.equals]` if either `left` or `right` implements {@link Equatable}.
         * Checks `left` first and falls back to `right` to preserve symmetry.
         */
        tryEquals(left: unknown, right: unknown): boolean | undefined;
    };

    export const Equatable: EquatableNamespace = {
        equals: Equatable_equals,
        isEquatable: Equatable_isEquatable,
        tryEquals: Equatable_tryEquals,
    };

    /**
     * Pure binary predicate determining whether two values of type `T` are equal.
     */
    export type EqualityComparer<T> = (left: T, right: T) => boolean;

    const EqualityComparer_strict: EqualityComparer<unknown> = (left: unknown, right: unknown): boolean =>
    {
        return left === right || (typeof left === "number" && typeof right === "number" && Number.isNaN(left) && Number.isNaN(right));
    };

    const EqualityComparer_default: EqualityComparer<unknown> = (left: unknown, right: unknown): boolean =>
    {
        if (left === right)
        {
            return true;
        }
        if (typeof left === "number" && typeof right === "number")
        {
            return Number.isNaN(left) && Number.isNaN(right);
        }
        if (left === null || right === null || typeof left !== "object" || typeof right !== "object")
        {
            return false;
        }

        const protocolResult = Equatable.tryEquals(left, right);
        return protocolResult ?? false;
    };

    function EqualityComparer_by<T, TKey>(selector: (value: T) => TKey, comparer: EqualityComparer<TKey> = EqualityComparer_default): EqualityComparer<T>
    {
        return (left: T, right: T): boolean => comparer(selector(left), selector(right));
    };

    function EqualityComparer_array<T>(elementComparer: EqualityComparer<T> = EqualityComparer_default): EqualityComparer<readonly T[]>
    {
        return (left: readonly T[], right: readonly T[]): boolean =>
        {
            if (left === right)
            {
                return true;
            }
            if (left.length !== right.length)
            {
                return false;
            }
            for (let i = 0; i < left.length; i++)
            {
                if (!elementComparer(left[i]!, right[i]!))
                {
                    return false;
                }
            }
            return true;
        };
    };

    type EqualityComparerNamespace = {
        /**
         * Returns the default {@link EqualityComparer} for standard values:
         * uses SameValueZero (`===`, treating `NaN` as equal to `NaN` and `-0` as equal to `+0`),
         * and automatically delegates to the {@link Equatable} Symbol protocol on objects.
         */
        default<T>(): EqualityComparer<T>;

        /**
         * Compares two values using the default {@link EqualityComparer}.
         */
        equals<T>(left: T, right: T): boolean;

        /**
         * Returns a strict SameValueZero comparer (`===` plus `NaN === NaN`) that
         * does not inspect the {@link Equatable} protocol.
         */
        strict<T>(): EqualityComparer<T>;

        /**
         * Creates an {@link EqualityComparer} that compares values by a projected key.
         */
        by<T, TKey>(selector: (value: T) => TKey, comparer?: EqualityComparer<TKey>): EqualityComparer<T>;

        /**
         * Creates an {@link EqualityComparer} for arrays that compares length and
         * elements in order using `elementComparer` (defaults to {@link EqualityComparer.default}).
         */
        array<T>(elementComparer?: EqualityComparer<T>): EqualityComparer<readonly T[]>;
    };

    export const EqualityComparer: EqualityComparerNamespace = {
        default: () => EqualityComparer_default,
        strict: () => EqualityComparer_strict,
        equals: EqualityComparer_default,
        by: EqualityComparer_by,
        array: EqualityComparer_array,
    };

    export type Validation<T> = (entry: T, context?: Validation.Context) => Validation.Result;

    export namespace Validation {

        export type ErrorLike = string | ErrorDefinition | Error;

        export type ErrorDefinition = {
            message: string;
            property?: string;
            code?: string;
            attempted?: any;
            state?: any;
            severity?: Severity;
        }

        export type Error = {
            /** The error message */
            readonly message: string;
            /** The name of the property */
            readonly property?: string;
            /** The property value that caused the failure */
            readonly attempted?: unknown;
            /** Custom state associated with the failure */
            readonly state?: unknown;
            /** Custom severity level associated with the failure */
            readonly severity: Severity;
            /** The code that uniquely identifies the error type */
            readonly code?: string;
        }

        export type Result = {
            readonly errors: Error[];
            readonly isValid: boolean;
        }

        export type Severity = "error" | "warning" | "info";

        export type MessageFormatter = (error: Error) => string | void;
        export type ErrorInterceptor = (error: Error) => Error | void;
        export type ResultInterceptor = (error: Result) => Result | void;

        export type Unsubscriber = () => void;

        /**
         * The pipeline should always be 'message formatter' -> 'error interceptor' -> 'result interceptor'
         */
        export type Context = {

            failure(error: ErrorLike, ...errors: ErrorLike[]): Result;
            failure(errors: ErrorLike[]): Result;

            /** User defined state to allow identifying and managing multiple contexts */
            readonly state: unknown;

            readonly addFormatter: (formatter: MessageFormatter) => Unsubscriber;
            readonly addErrorInterceptor: (interceptor: ErrorInterceptor) => Unsubscriber;
            readonly addResultInterceptor: (interceptor: ResultInterceptor) => Unsubscriber;

            readonly messageFor: (error: Error) => string;
            readonly errorFor: (error: Error) => Error;
            readonly resultFor: (error: Result) => Result;

            readonly success: () => Result;
            readonly error: (def: ErrorDefinition | string) => Error
        }

        export type GlobalContext = Validation.Context & {
            createContext: (state: unknown) => Validation.Context;
        };
    }

    const createContext = (state: unknown): Validation.Context => {

        const _formatters: Set<Validation.MessageFormatter> = new Set();
        const _errorInterceptors: Set<Validation.ErrorInterceptor> = new Set();
        const _resultInterceptors: Set<Validation.ResultInterceptor> = new Set();

        function addFormatter(formatter: Validation.MessageFormatter): Validation.Unsubscriber {
            _formatters.add(formatter);
            return () => _formatters.delete(formatter);
        }
        function addErrorInterceptor(interceptor: Validation.ErrorInterceptor): Validation.Unsubscriber {
            _errorInterceptors.add(interceptor);
            return () => _errorInterceptors.delete(interceptor);
        }
        function addResultInterceptor(interceptor: Validation.ResultInterceptor): Validation.Unsubscriber {
            _resultInterceptors.add(interceptor);
            return () => _resultInterceptors.delete(interceptor);
        }

        function messageFor(error: Validation.Error): string {
            for (const formatter of _formatters) {
                const msg = formatter(error);
                if (msg !== undefined && msg !== null) {
                    return msg;
                }
            }
            return error.message;
        }
        function errorFor(error: Validation.Error): Validation.Error {
            for (const interceptor of _errorInterceptors) {
                const intercepted = interceptor(error);
                if (intercepted !== undefined && intercepted !== null) {
                    return intercepted;
                }
            }
            return error;
        }
        function resultFor(result: Validation.Result): Validation.Result {
            for (const interceptor of _resultInterceptors) {
                const intercepted = interceptor(result);
                if (intercepted !== undefined && intercepted !== null) {
                    return intercepted;
                }
            }
            return result;
        }

        function createResult(errors: Validation.Error[]): Validation.Result {
            return resultFor({
                errors,
                get isValid() { return errors.length === 0; }
            });
        }

        function createFailure(error: Validation.ErrorLike | Validation.ErrorLike[], ...errors: Validation.ErrorLike[]): Validation.Result {

            const allErrors: Validation.ErrorLike[] = [];

            if (Array.isArray(error)) {
                // TODO: Verify this constraint
                if (error.length === 0) {
                    throw new Error("Cannot create a failed validation result without errors");
                }
                allErrors.push(...error);
            }
            else {
                allErrors.push(error);
            }

            allErrors.push(...errors);

            return createResult(allErrors.map(createError));
        }

        function createSuccess(): Validation.Result {
            return createResult([]);
        };

        function createError(def: Validation.ErrorLike): Validation.Error {
            const base: Validation.ErrorDefinition = {
                message: "",
                severity: "error",
            };
            if (typeof def === 'string') {
                base.message = def;
            }
            else {
                base.message = def.message;
                base.property = def.property;
                base.attempted = def.attempted;
                base.state = def.state;
                base.code = def.code;
                base.severity = def.severity ?? base.severity;
            }
            base.message = messageFor(base as Validation.Error);
            return errorFor(base as Validation.Error);
        };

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
            error: createError,

        };
    }

    /** 
     * A global `Validation.Context`.
     * Used as fallback when no other is specified at the Validation<T> level.
     * Exposes a `createContext` method to create custom ones with a unique state as identifier.
     */
    export const Validation: Validation.GlobalContext = {
        ...createContext(undefined),
        createContext,
    } as const;

    type ValidatorComplement = {
        readonly CODE: string;
    };

    function withCode<T extends Function>(
        validator: T,
        code: string
    ): T & ValidatorComplement {
        return Object.defineProperty(validator, "CODE", {
            value: code,
            writable: false,
            enumerable: true,
        }) as T & ValidatorComplement;
    }

    /**
     * Aggregated namespace of all built-in {@link Validation} validators and combinators.
     */
    export namespace Validate {
        export const email = withCode(validation_email, EMAIL_VALIDATION_ERROR_CODE);
        export const inRange = withCode(validation_inRange, IN_RANGE_VALIDATION_ERROR_CODE);
        export const ipAddress = withCode(validation_ipAddress, IP_ADDRESS_VALIDATION_ERROR_CODE);
        export const length = withCode(validation_length, LENGTH_VALIDATION_ERROR_CODE);
        export const noneOf = withCode(validation_noneOf, NONE_OF_VALIDATION_ERROR_CODE);
        export const notEmpty = withCode(validation_notEmpty, NOT_EMTPY_VALIDATION_ERROR_CODE);
        export const oneOf = withCode(validation_oneOf, ONE_OF_VALIDATION_ERROR_CODE);
        export const required = withCode(validation_required, REQUIRED_VALIDATION_ERROR_CODE);

        export const all = validation_all;
        export const filter = validation_filter;
        export const first = validation_first;
        export const forEach = validation_forEach;
        export const field = validation_field;
        export const select = validation_select;
    }

}

export import Equatable = Stb.Equatable;
export import EqualityComparer = Stb.EqualityComparer;
export import Validation = Stb.Validation;
export import Validate = Stb.Validate;

export default Stb;
