import { CompositeException } from "./CompositeException";
import { Maybe } from "./Maybe";

/**
 * A discriminated union representing an operation that can either succeed or fail.
 * This pattern encourages explicit error handling and avoids throwing exceptions.
 */
export type Attempt<S = void, F = Error> = (Attempt.Success<S> | Attempt.Failure<F>) & Attempt.Extensions<S, F>;

export namespace Attempt
{
    /**
     * Computes the resulting failure type when merging two Attempts under default failure behavior.
     */
    export type MergedFailure<F1, F2> =
        [F1, F2] extends [Error, Error]
            ? CompositeException
            : F1 | F2 | ([Extract<F1, Error>, Extract<F2, Error>] extends [never, any] | [any, never] ? never : CompositeException);

    /**
     * Represents a successful outcome of an operation.
     */
    export type Success<S = void> = {
        readonly isSuccess: true;
        readonly isFailure: false;
        readonly value: S;
    };

    export function Success<S = void, F = Error>(value: S): Attempt<S, F>
    {
        const success: Success<S> = {
            isSuccess: true,
            isFailure: false,
            value: value,
        };
        return new ExtensionsImpl(success as Attempt<S, F>) as Attempt<S, F>;
    }

    /**
     * Represents a failed outcome of an operation.
     */
    export type Failure<F = Error> = {
        readonly isSuccess: false;
        readonly isFailure: true;
        readonly value: F;
    };

    export function Failure<S = void, F = Error>(value: F): Attempt<S, F>
    {
        const failure: Failure<F> = {
            isSuccess: false,
            isFailure: true,
            value: value,
        };
        return new ExtensionsImpl(failure as Attempt<S, F>) as Attempt<S, F>;
    }

    export function either<S, F, R>(attempt: Success<S> | Failure<F>, onSuccess: (value: S) => R, onFailure: (failure: F) => R): R
    {
        if (attempt.isSuccess)
        {
            return onSuccess(attempt.value);
        }
        else
        {
            return onFailure(attempt.value);
        }
    }

    function defaultMergeFailures<SOut, F1, F2>(
        originalAttempt: Attempt<SOut, any>,
        f1: F1,
        f2: F2
    ): Attempt<SOut, MergedFailure<F1, F2>>
    {
        if (f1 instanceof Error && f2 instanceof Error)
        {
            const errors: Error[] = [
                ...(f1 instanceof CompositeException ? f1.innerErrors : [f1]),
                ...(f2 instanceof CompositeException ? f2.innerErrors : [f2]),
            ];
            return Failure(
                new CompositeException("Multiple errors occurred while merging attempts.", errors)
            ) as Attempt<SOut, MergedFailure<F1, F2>>;
        }
        return originalAttempt as Attempt<SOut, MergedFailure<F1, F2>>;
    }

    export interface Extensions<S, F>
    {
        /**
         * Extracts a single value from the Attempt by applying one of two functions 
         * based on whether it is a success or a failure.
         */
        either<R>(onSuccess: (value: S) => R, onFailure: (failure: F) => R): R;

        /** 
         * Transforms the successful value using the provided function, bypassing failures. 
         */
        map<S2>(mapper: (value: S) => S2): Attempt<S2, F>;

        /**
         * Asynchronously transforms the successful value using the provided function, bypassing failures.
         */
        mapAsync<S2>(mapper: (value: S) => Promise<S2>): Promise<Attempt<S2, F>>;

        /**
         * Transforms the failure value using the provided function, bypassing successes.
         */
        mapFailure<F2>(mapper: (failure: F) => F2): Attempt<S, F2>;

        /**
         * Asynchronously transforms the failure value using the provided function, bypassing successes.
         */
        mapFailureAsync<F2>(mapper: (failure: F) => Promise<F2>): Promise<Attempt<S, F2>>;

        /** 
         * Chains another Attempt-returning operation if the current Attempt is successful, bypassing failures. 
         */
        bind<S2, F2>(mapper: (value: S) => Attempt<S2, F2>): Attempt<S2, F | F2>;

        /**
         * Asynchronously chains another Attempt-returning operation if the current Attempt is successful, bypassing failures.
         */
        bindAsync<S2, F2>(mapper: (value: S) => Promise<Attempt<S2, F2>>): Promise<Attempt<S2, F | F2>>;

        /**
         * Chains another Attempt-returning operation if the current Attempt is a failure, bypassing successes.
         */
        bindFailure<S2, F2>(mapper: (value: F) => Attempt<S2, F2>): Attempt<S | S2, F2>;

        /**
         * Asynchronously chains another Attempt-returning operation if the current Attempt is a failure, bypassing successes.
         */
        bindFailureAsync<S2, F2>(mapper: (value: F) => Promise<Attempt<S2, F2>>): Promise<Attempt<S | S2, F2>>;

        /**
         * Merges this Attempt with another Attempt (or provider), picking the successful instance.
         * When both are successful, keeps the original instance (`this`).
         * When this Attempt is a failure and the candidate is a failure, combines `Error` instances into a `CompositeException` or keeps `this`.
         */
        merge<S2, F2>(
            other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>)
        ): Attempt<S | S2, MergedFailure<F, F2>>;

        /**
         * Merges this Attempt with another Attempt (or provider), combining both success values with `merger` when both are successful.
         * When this Attempt is a failure, returns the candidate if successful, or merges the failures using default behavior.
         */
        merge<S2, F2, S3>(
            other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
            merger: (original: S, next: S2) => S3
        ): Attempt<S | S2 | S3, MergedFailure<F, F2>>;

        /**
         * Asynchronously merges this Attempt with another Attempt (or provider), picking the successful instance.
         * When both are successful, keeps the original instance (`this`).
         * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
         */
        mergeAsync<S2, F2>(
            other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>)
        ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;

        /**
         * Asynchronously merges this Attempt with another Attempt (or provider), combining both success values with `merger` when both are successful.
         * When this Attempt is a failure, returns the candidate if successful, or merges the failures using default behavior.
         */
        mergeAsync<S2, F2, S3>(
            other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
            merger: (original: S, next: S2) => S3 | Promise<S3>
        ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>;

        /**
         * Merges this Attempt with another Attempt (or provider), picking the failed instance.
         * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
         * When this Attempt is successful and the candidate is a failure, returns the candidate.
         */
        mergeFailure<S2, F2>(
            other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>)
        ): Attempt<S | S2, MergedFailure<F, F2>>;

        /**
         * Merges this Attempt with another Attempt (or provider), combining both failure values with `merger` when both are failures.
         * When this Attempt is successful and the candidate is a failure, returns the candidate.
         */
        mergeFailure<S2, F2, F3>(
            other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
            merger: (original: F, next: F2) => F3
        ): Attempt<S | S2, F | F2 | F3>;

        /**
         * Asynchronously merges this Attempt with another Attempt (or provider), picking the failed instance.
         * When both are failures, combines `Error` instances into a `CompositeException` or keeps `this`.
         * When this Attempt is successful and the candidate is a failure, returns the candidate.
         */
        mergeFailureAsync<S2, F2>(
            other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>)
        ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;

        /**
         * Asynchronously merges this Attempt with another Attempt (or provider), combining both failure values with `merger` when both are failures.
         * When this Attempt is successful and the candidate is a failure, returns the candidate.
         */
        mergeFailureAsync<S2, F2, F3>(
            other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
            merger: (original: F, next: F2) => F3 | Promise<F3>
        ): Promise<Attempt<S | S2, F | F2 | F3>>;

        /** Executes a side-effect on the successful value and returns the same Attempt instance. */
        peek(peeker: (value: S) => void): Attempt<S, F>;

        /** Asynchronously executes a side-effect on the successful value and returns the same Attempt instance. */
        peekAsync(peeker: (value: S) => Promise<void>): Promise<Attempt<S, F>>;

        /** Executes a side-effect on the failure value and returns the same Attempt instance. */
        peekFailure(peeker: (failure: F) => void): Attempt<S, F>;

        /** Asynchronously executes a side-effect on the failure value and returns the same Attempt instance. */
        peekFailureAsync(peeker: (failure: F) => Promise<void>): Promise<Attempt<S, F>>;

        /** 
         * Extracts the successful value, or throws the failure if it failed. 
         * Use with caution. 
         */
        unwrap(): S;

        /** 
         * Extracts the successful value, or returns the provided fallback if it failed. 
         */
        unwrapOr<Fallback>(fallback: Fallback): S | Fallback;

        /** 
         * Extracts the successful value, or returns the provided fallback if it failed. 
         */
        unwrapOr<Fallback>(fallbackProvider: () => Fallback): S | Fallback;

        /**
         * Extracts the failure value, or throws an error if the Attempt succeeded.
         * Use with caution.
         */
        unwrapFailure(): F;

        /**
         * Extracts the failure value, or returns the provided fallback if the Attempt succeeded.
         */
        unwrapFailureOr<Fallback>(fallback: Fallback): F | Fallback;

        /**
         * Extracts the failure value, or invokes the provided fallback provider if the Attempt succeeded.
         */
        unwrapFailureOr<Fallback>(fallbackProvider: () => Fallback): F | Fallback;

        /**
         * Converts this Attempt into a Maybe of its success value (`Some` if successful, `None` if failed).
         */
        toMaybe(): Maybe<S>;

        /**
         * Converts this Attempt into a Maybe of its failure value (`Some` if failed, `None` if successful).
         */
        toMaybeFailure(): Maybe<F>;
    }

    class ExtensionsImpl<S, F> implements Extensions<S, F>
    {
        private readonly instance: Success<S> | Failure<F>;

        constructor (attempt: Success<S> | Failure<F>)
        {
            this.instance = attempt;
        }

        get isSuccess(): boolean { return this.instance.isSuccess; }
        get isFailure(): boolean { return this.instance.isFailure; }
        get value(): S | F { return this.instance.value; }

        either<R>(onSuccess: (value: S) => R, onFailure: (failure: F) => R): R
        {
            return either(this.instance, onSuccess, onFailure);
        }

        unwrap(): S
        {
            return either(this.instance, s => s, f => { throw f; });
        }

        unwrapOr<Fallback>(fallback: Fallback): S | Fallback;
        unwrapOr<Fallback>(fallbackProvider: () => Fallback): S | Fallback;
        unwrapOr(_fallback: unknown)
        {
            return either(this.instance, s => s, () => typeof _fallback === "function" ? (_fallback as any)() : _fallback as any);
        }

        unwrapFailure(): F
        {
            return either(
                this.instance,
                () => { throw new Error("Cannot retrieve failure of Attempt. It's a success"); },
                f => f
            );
        }

        unwrapFailureOr<Fallback>(fallback: Fallback): F | Fallback;
        unwrapFailureOr<Fallback>(fallbackProvider: () => Fallback): F | Fallback;
        unwrapFailureOr<Fallback>(_fallback: unknown): F | Fallback
        {
            return either(
                this.instance,
                () => typeof _fallback === "function" ? (_fallback as any)() : (_fallback as Fallback),
                f => f
            );
        }

        map<S2>(mapper: (value: S) => S2): Attempt<S2, F>
        {
            return either(this.instance, s => Success(mapper(s)), f => Failure(f));
        }

        async mapAsync<S2>(mapper: (value: S) => Promise<S2>): Promise<Attempt<S2, F>>
        {
            if (this.instance.isSuccess)
            {
                return Success(await mapper(this.instance.value));
            }
            return Failure(this.instance.value);
        }

        mapFailure<F2>(mapper: (failure: F) => F2): Attempt<S, F2>
        {
            return either(this.instance, s => Success(s), f => Failure(mapper(f)));
        }

        async mapFailureAsync<F2>(mapper: (failure: F) => Promise<F2>): Promise<Attempt<S, F2>>
        {
            if (this.instance.isFailure)
            {
                return Failure(await mapper(this.instance.value));
            }
            return Success(this.instance.value);
        }

        bind<S2, F2>(mapper: (value: S) => Attempt<S2, F2>): Attempt<S2, F | F2>
        {
            return either(this.instance, s => mapper(s), f => Failure<S2, F | F2>(f));
        }

        async bindAsync<S2, F2>(mapper: (value: S) => Promise<Attempt<S2, F2>>): Promise<Attempt<S2, F | F2>>
        {
            if (this.instance.isSuccess)
            {
                return await mapper(this.instance.value);
            }
            return Failure<S2, F | F2>(this.instance.value);
        }

        bindFailure<S2, F2>(mapper: (value: F) => Attempt<S2, F2>): Attempt<S | S2, F2>
        {
            return either(this.instance, s => Success<S | S2, F2>(s), f => mapper(f));
        }

        async bindFailureAsync<S2, F2>(mapper: (value: F) => Promise<Attempt<S2, F2>>): Promise<Attempt<S | S2, F2>>
        {
            if (this.instance.isFailure)
            {
                return await mapper(this.instance.value);
            }
            return Success<S | S2, F2>(this.instance.value);
        }

        merge<S2, F2>(
            other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>)
        ): Attempt<S | S2, MergedFailure<F, F2>>;
        merge<S2, F2, S3>(
            other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
            merger: (original: S, next: S2) => S3
        ): Attempt<S | S2 | S3, MergedFailure<F, F2>>;
        merge<S2, F2, S3>(
            other: Attempt<S2, F2> | ((prev: S | undefined) => Attempt<S2, F2>),
            merger?: (original: S, next: S2) => S3
        ): Attempt<S | S2 | S3, MergedFailure<F, F2>>
        {
            const candidate = typeof other === "function"
                ? other(this.instance.isSuccess ? this.instance.value : undefined)
                : other;

            if (this.instance.isFailure)
            {
                if (candidate.isSuccess)
                {
                    return candidate as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
                }
                return defaultMergeFailures<S | S2 | S3, F, F2>(
                    this as unknown as Attempt<S | S2 | S3, any>,
                    this.instance.value,
                    candidate.value
                );
            }

            if (candidate.isSuccess && merger)
            {
                return Success(merger(this.instance.value, candidate.value));
            }

            return this as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
        }

        mergeAsync<S2, F2>(
            other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>)
        ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;
        mergeAsync<S2, F2, S3>(
            other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
            merger: (original: S, next: S2) => S3 | Promise<S3>
        ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>;
        async mergeAsync<S2, F2, S3>(
            other: Promise<Attempt<S2, F2>> | ((prev: S | undefined) => Promise<Attempt<S2, F2>>),
            merger?: (original: S, next: S2) => S3 | Promise<S3>
        ): Promise<Attempt<S | S2 | S3, MergedFailure<F, F2>>>
        {
            const candidate = typeof other === "function"
                ? await other(this.instance.isSuccess ? this.instance.value : undefined)
                : await other;

            if (this.instance.isFailure)
            {
                if (candidate.isSuccess)
                {
                    return candidate as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
                }
                return defaultMergeFailures<S | S2 | S3, F, F2>(
                    this as unknown as Attempt<S | S2 | S3, any>,
                    this.instance.value,
                    candidate.value
                );
            }

            if (candidate.isSuccess && merger)
            {
                return Success(await merger(this.instance.value, candidate.value));
            }

            return this as unknown as Attempt<S | S2 | S3, MergedFailure<F, F2>>;
        }

        mergeFailure<S2, F2>(
            other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>)
        ): Attempt<S | S2, MergedFailure<F, F2>>;
        mergeFailure<S2, F2, F3>(
            other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
            merger: (original: F, next: F2) => F3
        ): Attempt<S | S2, F | F2 | F3>;
        mergeFailure<S2, F2, F3>(
            other: Attempt<S2, F2> | ((prev: F | undefined) => Attempt<S2, F2>),
            merger?: (original: F, next: F2) => F3
        ): Attempt<S | S2, any>
        {
            const candidate = typeof other === "function"
                ? other(this.instance.isFailure ? this.instance.value : undefined)
                : other;

            if (this.instance.isSuccess)
            {
                if (candidate.isFailure)
                {
                    return candidate as unknown as Attempt<S | S2, any>;
                }
                return this as unknown as Attempt<S | S2, any>;
            }

            if (candidate.isFailure)
            {
                if (merger)
                {
                    return Failure(merger(this.instance.value, candidate.value));
                }
                return defaultMergeFailures<S | S2, F, F2>(
                    this as unknown as Attempt<S | S2, any>,
                    this.instance.value,
                    candidate.value
                );
            }

            return this as unknown as Attempt<S | S2, any>;
        }

        mergeFailureAsync<S2, F2>(
            other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>)
        ): Promise<Attempt<S | S2, MergedFailure<F, F2>>>;
        mergeFailureAsync<S2, F2, F3>(
            other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
            merger: (original: F, next: F2) => F3 | Promise<F3>
        ): Promise<Attempt<S | S2, F | F2 | F3>>;
        async mergeFailureAsync<S2, F2, F3>(
            other: Promise<Attempt<S2, F2>> | ((prev: F | undefined) => Promise<Attempt<S2, F2>>),
            merger?: (original: F, next: F2) => F3 | Promise<F3>
        ): Promise<Attempt<S | S2, any>>
        {
            const candidate = typeof other === "function"
                ? await other(this.instance.isFailure ? this.instance.value : undefined)
                : await other;

            if (this.instance.isSuccess)
            {
                if (candidate.isFailure)
                {
                    return candidate as unknown as Attempt<S | S2, any>;
                }
                return this as unknown as Attempt<S | S2, any>;
            }

            if (candidate.isFailure)
            {
                if (merger)
                {
                    return Failure(await merger(this.instance.value, candidate.value));
                }
                return defaultMergeFailures<S | S2, F, F2>(
                    this as unknown as Attempt<S | S2, any>,
                    this.instance.value,
                    candidate.value
                );
            }

            return this as unknown as Attempt<S | S2, any>;
        }

        peek(peeker: (value: S) => void): Attempt<S, F>
        {
            if (this.instance.isSuccess)
            {
                peeker(this.instance.value);
            }
            return this as unknown as Attempt<S, F>;
        }

        async peekAsync(peeker: (value: S) => Promise<void>): Promise<Attempt<S, F>>
        {
            if (this.instance.isSuccess)
            {
                await peeker(this.instance.value);
            }
            return this as unknown as Attempt<S, F>;
        }

        peekFailure(peeker: (failure: F) => void): Attempt<S, F>
        {
            if (this.instance.isFailure)
            {
                peeker(this.instance.value);
            }
            return this as unknown as Attempt<S, F>;
        }

        async peekFailureAsync(peeker: (failure: F) => Promise<void>): Promise<Attempt<S, F>>
        {
            if (this.instance.isFailure)
            {
                await peeker(this.instance.value);
            }
            return this as unknown as Attempt<S, F>;
        }

        toMaybe(): Maybe<S>
        {
            return either(this.instance, s => Maybe.Some(s), () => Maybe.None<S>());
        }

        toMaybeFailure(): Maybe<F>
        {
            return either(this.instance, () => Maybe.None<F>(), f => Maybe.Some(f));
        }
    }
}
