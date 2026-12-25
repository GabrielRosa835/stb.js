import { validation_all } from "./Validators/all";
import { EMAIL_VALIDATION_ERROR_CODE, validation_email } from "./Validators/email";
import { validation_field } from "./Validators/field";
import { validation_filter } from "./Validators/filter";
import { validation_first } from "./Validators/first";
import { validation_forEach } from "./Validators/forEach";
import { IN_RANGE_VALIDATION_ERROR_CODE, validation_inRange } from "./Validators/inRange";
import { IP_ADDRESS_VALIDATION_ERROR_CODE, validation_ipAddress } from "./Validators/ipAddress";
import { LENGTH_VALIDATION_ERROR_CODE, validation_length } from "./Validators/length";
import { NONE_OF_VALIDATION_ERROR_CODE, validation_noneOf } from "./Validators/noneOf";
import { NOT_EMTPY_VALIDATION_ERROR_CODE, validation_notEmpty } from "./Validators/notEmpty";
import { ONE_OF_VALIDATION_ERROR_CODE, validation_oneOf } from "./Validators/oneOf";
import { REQUIRED_VALIDATION_ERROR_CODE, validation_required } from "./Validators/required";
import { validation_select } from "./Validators/select";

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
