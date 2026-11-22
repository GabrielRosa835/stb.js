export namespace Stb {

    export type NonEmptyArray<T> = [T, ...T[]];

    export class Exception extends Error
    {
        public readonly code?: string;
        public readonly innerError?: Error;

        public constructor (message?: string, inner?: Error, code?: string)
        {
            super(message);
            this.code = code;
            this.innerError = inner;
        }
    }

    export class CompositeException extends Exception
    {
        public static readonly Code = "COMPOSITE";
        public readonly innerErrors: Error[];

        public constructor (message?: string, errors: Error[] = [])
        {
            super(message, errors.length > 0 ? errors[0] : undefined, CompositeException.Code);
            this.innerErrors = errors;
        }
    }

    /** 
     * A discriminated union representing an operation that may or may not return a desired value.
     * Useful for avoiding null or undefined checks sprinkled throughout the codebase.
     */
    export type Maybe<T> = (Maybe.Some<T> | Maybe.None) & Maybe.Extensions<T>;

    export namespace Maybe
    {
        /** Represents a state where a value is present. */
        export type Some<T> = {
            readonly isPresent: true;
            readonly isEmpty: false;
            readonly value: T;
        };

        export function Some<T>(value: T): Maybe<T>
        {
            const some: Some<T> = {
                isPresent: true,
                isEmpty: false,
                value: value,
            };
            return new ExtensionsImpl(some) as Maybe<T>;
        }

        /** Represents a state where a value is absent. */
        export type None = {
            readonly isPresent: false;
            readonly isEmpty: true;
        };

        export function None<T>(): Maybe<T>
        {
            return NONE;
        }

        export function either<T, R>(maybe: Maybe.Some<T> | Maybe.None, onSome: (value: T) => R, onEmpty: () => R): R
        {
            if (maybe.isPresent)
            {
                return onSome(maybe.value);
            }
            else
            {
                return onEmpty();
            }
        }

        export interface Extensions<T>
        {
            /**
             * Extracts a single value from the Maybe by applying one of two functions 
             * based on whether it has a value or is empty.
             */
            either<R>(onSome: (value: T) => R, onEmpty: () => R): R;

            /** Transforms the present value, bypassing empty states. */
            map<T2>(mapper: (value: T) => T2): Maybe<T2>;

            /** Asynchronously transforms the present value, bypassing empty states. */
            mapAsync<T2>(mapper: (value: T) => Promise<T2>): Promise<Maybe<T2>>;

            /** Transforms an empty Maybe into a present Maybe using the provided function, bypassing present states. */
            mapEmpty<T2>(mapper: () => T2): Maybe<T | T2>;

            /** Asynchronously transforms an empty Maybe into a present Maybe using the provided function, bypassing present states. */
            mapEmptyAsync<T2>(mapper: () => Promise<T2>): Promise<Maybe<T | T2>>;

            /** Chains another Maybe-returning operation, bypassing empty states. */
            bind<T2>(mapper: (value: T) => Maybe<T2>): Maybe<T2>;

            /** Asynchronously chains another Maybe-returning operation, bypassing empty states. */
            bindAsync<T2>(mapper: (value: T) => Promise<Maybe<T2>>): Promise<Maybe<T2>>;

            /** Chains a fallback Maybe-returning operation if the current Maybe is empty, bypassing present states. */
            bindEmpty<T2>(mapper: () => Maybe<T2>): Maybe<T | T2>;

            /** Asynchronously chains a fallback Maybe-returning operation if the current Maybe is empty, bypassing present states. */
            bindEmptyAsync<T2>(mapper: () => Promise<Maybe<T2>>): Promise<Maybe<T | T2>>;

            /**
             * Merges this Maybe with another Maybe (or provider), picking the present instance.
             * When both are present, keeps the original instance (`this`).
             * When this Maybe is empty, returns the candidate Maybe.
             */
            merge<T2>(other: Maybe<T2> | ((prev: T) => Maybe<T2>)): Maybe<T | T2>;

            /**
             * Merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
             * When this Maybe is empty, returns the candidate Maybe.
             */
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T) => Maybe<T2>),
                merger: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), picking the present instance.
             * When both are present, keeps the original instance (`this`).
             * When this Maybe is empty, returns the candidate Maybe.
             */
            mergeAsync<T2>(
                other: Promise<Maybe<T2>> | ((prev: T) => Promise<Maybe<T2>>)
            ): Promise<Maybe<T | T2>>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
             * When this Maybe is empty, returns the candidate Maybe.
             */
            mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T) => Promise<Maybe<T2>>),
                merger: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>;

            /**
             * Merges this Maybe with another Maybe (or provider), picking the empty instance.
             * When this Maybe is present and the candidate is empty, returns the empty candidate; otherwise keeps `this`.
             */
            mergeEmpty<T2>(other: Maybe<T2> | (() => Maybe<T2>)): Maybe<T | T2>;

            /**
             * Asynchronously merges this Maybe with another Maybe (or provider), picking the empty instance.
             * When this Maybe is present and the candidate is empty, returns the empty candidate; otherwise keeps `this`.
             */
            mergeEmptyAsync<T2>(other: Promise<Maybe<T2>> | (() => Promise<Maybe<T2>>)): Promise<Maybe<T | T2>>;

            /** Executes a side-effect on the present value and returns the same Maybe instance. */
            peek(peeker: (value: T) => void): Maybe<T>;

            /** Asynchronously executes a side-effect on the present value and returns the same Maybe instance. */
            peekAsync(peeker: (value: T) => Promise<void>): Promise<Maybe<T>>;

            /** Executes a side-effect when the Maybe is empty and returns the same Maybe instance. */
            peekEmpty(peeker: () => void): Maybe<T>;

            /** Asynchronously executes a side-effect when the Maybe is empty and returns the same Maybe instance. */
            peekEmptyAsync(peeker: () => Promise<void>): Promise<Maybe<T>>;

            /** Extracts the value, throwing an error if empty. Use with caution. */
            unwrap(): T;

            /** Extracts the value, or returns the provided fallback if empty. */
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): T | Fallback;

            /** Extracts the value, or returns the provided fallback if empty. */
            unwrapOr<Fallback>(fallback: Fallback): T | Fallback;

            /** 
             * Filters the Maybe. If it is empty, or if the predicate returns false for the value, 
             * it returns Empty. Otherwise, returns the original Some.
             */
            filter(predicate: (value: T) => boolean): Maybe<T>;

            /** Converts this Maybe into an Attempt, producing an undefined Failure if empty. */
            toAttempt(): Attempt<T, void>;

            /** Converts this Maybe into an Attempt, invoking the fallback provider if empty. */
            toAttempt<F = Error>(fallbackProvider: () => F): Attempt<T, F>;

            /** Converts this Maybe into an Attempt, using the provided fallback failure if empty. */
            toAttempt<F = Error>(fallback: F): Attempt<T, F>;

            /** Asynchronously converts this Maybe into an Attempt, awaiting the fallback provider if empty. */
            toAttemptAsync<F = Error>(fallbackProvider: () => Promise<F>): Promise<Attempt<T, F>>;
        }

        class ExtensionsImpl<T> implements Extensions<T>
        {
            private readonly instance: Maybe.Some<T> | Maybe.None;

            get isPresent(): boolean { return this.instance.isPresent; }
            get isEmpty(): boolean { return this.instance.isEmpty; }
            get value(): T | void { return (this.instance as any).value; }

            constructor (maybe: Maybe.Some<T> | Maybe.None)
            {
                this.instance = maybe;
            }

            either<R>(onSome: (value: T) => R, onEmpty: () => R): R
            {
                return either(this.instance, onSome, onEmpty);
            }

            map<T2>(mapper: (value: T) => T2): Maybe<T2>
            {
                return either(this.instance, s => Some(mapper(s)), () => None<T2>());
            }

            async mapAsync<T2>(mapper: (value: T) => Promise<T2>): Promise<Maybe<T2>>
            {
                if (this.instance.isPresent)
                {
                    return Some(await mapper(this.instance.value));
                }
                return None<T2>();
            }

            mapEmpty<T2>(mapper: () => T2): Maybe<T | T2>
            {
                return either(
                    this.instance,
                    () => this as unknown as Maybe<T | T2>,
                    () => Some<T | T2>(mapper())
                );
            }

            async mapEmptyAsync<T2>(mapper: () => Promise<T2>): Promise<Maybe<T | T2>>
            {
                if (this.instance.isPresent)
                {
                    return this as unknown as Maybe<T | T2>;
                }
                return Some<T | T2>(await mapper());
            }

            bind<T2>(mapper: (value: T) => Maybe<T2>): Maybe<T2>
            {
                return either(this.instance, s => mapper(s), () => None<T2>());
            }

            async bindAsync<T2>(mapper: (value: T) => Promise<Maybe<T2>>): Promise<Maybe<T2>>
            {
                if (this.instance.isPresent)
                {
                    return await mapper(this.instance.value);
                }
                return None<T2>();
            }

            bindEmpty<T2>(mapper: () => Maybe<T2>): Maybe<T | T2>
            {
                return either(
                    this.instance,
                    () => this as unknown as Maybe<T | T2>,
                    () => mapper()
                );
            }

            async bindEmptyAsync<T2>(mapper: () => Promise<Maybe<T2>>): Promise<Maybe<T | T2>>
            {
                if (this.instance.isPresent)
                {
                    return this as unknown as Maybe<T | T2>;
                }
                return await mapper();
            }

            merge<T2>(other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>)): Maybe<T | T2>;
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>),
                merger: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>;
            merge<T2, T3>(
                other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>),
                merger?: (original: T, next: T2) => T3
            ): Maybe<T | T2 | T3>
            {
                const candidate = typeof other === "function"
                    ? other(this.instance.isPresent ? this.instance.value : undefined)
                    : other;

                if (this.instance.isEmpty)
                {
                    return candidate;
                }

                if (candidate.isPresent && merger)
                {
                    return Some(merger(this.instance.value, candidate.value));
                }

                return this as unknown as Maybe<T | T2 | T3>;
            }

            mergeAsync<T2>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>)
            ): Promise<Maybe<T | T2>>;
            mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>),
                merger: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>;
            async mergeAsync<T2, T3>(
                other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>),
                merger?: (original: T, next: T2) => T3 | Promise<T3>
            ): Promise<Maybe<T | T2 | T3>>
            {
                const candidate = typeof other === "function"
                    ? await other(this.instance.isPresent ? this.instance.value : undefined)
                    : await other;

                if (this.instance.isEmpty)
                {
                    return candidate;
                }

                if (candidate.isPresent && merger)
                {
                    return Some(await merger(this.instance.value, candidate.value));
                }

                return this as unknown as Maybe<T | T2 | T3>;
            }

            mergeEmpty<T2>(other: Maybe<T2> | (() => Maybe<T2>)): Maybe<T | T2>
            {
                const candidate = typeof other === "function" ? other() : other;

                if (this.instance.isPresent)
                {
                    return candidate.isEmpty
                        ? (candidate as Maybe<T | T2>)
                        : (this as unknown as Maybe<T | T2>);
                }

                return this as unknown as Maybe<T | T2>;
            }

            async mergeEmptyAsync<T2>(other: Promise<Maybe<T2>> | (() => Promise<Maybe<T2>>)): Promise<Maybe<T | T2>>
            {
                const candidate = typeof other === "function" ? await other() : await other;

                if (this.instance.isPresent)
                {
                    return candidate.isEmpty
                        ? (candidate as Maybe<T | T2>)
                        : (this as unknown as Maybe<T | T2>);
                }

                return this as unknown as Maybe<T | T2>;
            }

            peek(peeker: (value: T) => void): Maybe<T>
            {
                if (this.instance.isPresent)
                {
                    peeker(this.instance.value);
                }
                return this as unknown as Maybe<T>;
            }

            async peekAsync(peeker: (value: T) => Promise<void>): Promise<Maybe<T>>
            {
                if (this.instance.isPresent)
                {
                    await peeker(this.instance.value);
                }
                return this as unknown as Maybe<T>;
            }

            peekEmpty(peeker: () => void): Maybe<T>
            {
                if (this.instance.isEmpty)
                {
                    peeker();
                }
                return this as unknown as Maybe<T>;
            }

            async peekEmptyAsync(peeker: () => Promise<void>): Promise<Maybe<T>>
            {
                if (this.instance.isEmpty)
                {
                    await peeker();
                }
                return this as unknown as Maybe<T>;
            }

            unwrap(): T
            {
                return either(this.instance, s => s, () => { throw new Error("Cannot retrieve value of Maybe. It's empty"); });
            }

            unwrapOr<Fallback>(fallback: Fallback): T | Fallback;
            unwrapOr<Fallback>(fallbackProvider: () => Fallback): T | Fallback;
            unwrapOr<Fallback>(_fallback: unknown): T | Fallback
            {
                return either(this.instance, s => s, () => typeof _fallback === "function" ? (_fallback as any)() : _fallback as any);
            }

            filter(predicate: (value: T) => boolean): Maybe<T>
            {
                return either(this.instance, s => predicate(s) ? (this as unknown as Maybe<T>) : None<T>(), () => None<T>());
            }

            toAttempt(): Attempt<T, void>;
            toAttempt<F = Error>(fallback: F): Attempt<T, F>;
            toAttempt<F = Error>(fallbackProvider: () => F): Attempt<T, F>;
            toAttempt<F = void>(_fallback?: unknown): Attempt<T, F>
            {
                return either(
                    this.instance,
                    s => Attempt.Success<T, F>(s),
                    () => Attempt.Failure<T, F>(typeof _fallback === "function" ? (_fallback as any)() : (_fallback as F))
                );
            }

            async toAttemptAsync<F = Error>(fallbackProvider: () => Promise<F>): Promise<Attempt<T, F>>
            {
                if (this.instance.isPresent)
                {
                    return Attempt.Success<T, F>(this.instance.value);
                }
                return Attempt.Failure<T, F>(await fallbackProvider());
            }
        }

        const NONE: Maybe<any> = new ExtensionsImpl({
            isEmpty: true,
            isPresent: false,
        } as None) as Maybe<any>;
    }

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

    export namespace Results
    {
        /** Creates a successful Attempt with a value. */
        export function success<S = void, F = Error>(value: S): Attempt<S, F>;
        /** Creates a successful Attempt without a value (void context). */
        export function success<F = Error>(): Attempt<void, F>;

        export function success(value?: any)
        {
            return Attempt.Success(value);
        }

        /** Creates a failed Attempt with an error value. */
        export function failure<S = void, F = Error>(value: F): Attempt<S, F>;

        /** Creates a failed Attempt without a specific error value. */
        export function failure<S = void>(): Attempt<S, void>;

        export function failure(value?: any)
        {
            return Attempt.Failure(value);
        }

        /** Creates a Maybe containing a value. */
        export function some<T>(value: T): Maybe<T>;

        export function some<T>(value: T): Maybe<T>
        {
            return Maybe.Some(value);
        }

        /** Creates an empty Maybe. */
        export function empty<T>(): Maybe<T>;

        export function empty<T>(): Maybe<T>
        {
            return Maybe.None();
        }

        /** Returns `Some` if the value is defined, `None` otherwise. */
        export function perhaps<T>(value: T | null | undefined): Maybe<NonNullable<T>>
        {
            return value !== null && value !== undefined
                ? some(value as NonNullable<typeof value>)
                : empty();
        }
    }

    export type Brand<TOriginal, TGeneric = unknown> = TOriginal &
    {
        readonly __brand: unique symbol;
        readonly __generic: TGeneric;
    };

    /**
     * Flattens any record type into its corresponding fields/values recursively.
     */
    export type Plain<T> = T extends Record<string, unknown> ? {
        [K in keyof T]: Plain<T[K]>;
    } : T;

    /**
     * Flattens any record type into its corresponding fields/values.
     */
    export type Flat<T> = T extends Record<string, unknown> ? {
        [K in keyof T]: T[K];
    } : T;

    export type Ref<T> = { value: T; };

    export type NestedKeyOf<TObject extends object> = {
      [Key in keyof TObject & (string | number)]: TObject[Key] extends object
        ? `${Key}` | `${Key}.${NestedKeyOf<TObject[Key]>}`
        : `${Key}`;
    }[keyof TObject & (string | number)];
    
    // Infers the exact type at the end of the dot-notation path
    export type NestedValueOf<TObject, TPath extends string> = 
      // Base case: If the path is a direct key (e.g., 'id' or 'profile')
      TPath extends keyof TObject 
        ? TObject[TPath] 
        // Recursive case: If the path has a dot (e.g., 'profile.name')
        : TPath extends `${infer Key}.${infer Rest}`
          ? Key extends keyof TObject
            ? NestedValueOf<TObject[Key], Rest>
            : never
          : never;
    
    export type Nest<TObject extends object> = TObject & {
      [Path in NestedKeyOf<TObject>]: NestedValueOf<TObject, Path>;
    };
    
    const RAW_TARGET = Symbol('RAW_TARGET');
    
    function traverse(prop: string, target: any) {
      const parts = prop.split('.');
      let current = target;
      const traversed: string[] = [];
    
      for (let i = 0; i < parts.length; i++) {
    
        if (current == null || current == undefined) {
          const failedPath = traversed.join('.');
          throw new TypeError(
            `Nested-Proxy Error: Failed to resolve path '${prop}'. The property '${failedPath}' evaluated to ${String(current)}.`
          );
        }
    
        traversed.push(parts[i]);
        current = current[parts[i]];
      }
    
      return current;
    }
    
    export namespace Nest {
      export function of<TObject extends object>(obj: TObject): Nest<TObject> {
        return new Proxy(obj as any, {
          get(target, prop) {
            if (prop === RAW_TARGET) {
              return target;
            }
            if (typeof prop === 'string' && prop.includes('.')) {
              return traverse(prop, target);
            }
            return Reflect.get(target, prop);
          }
        });
      }
      export function unwrap<TObject extends object>(nestObj: Nest<TObject>): TObject {
        return (nestObj as any)[RAW_TARGET];
      }
    };

    export type Schema<T = any> = {
      isValid: (value: unknown) => boolean;
      validate: Schema.Validator<T>;
    }

    export namespace Schema {

      export type Validator<T> = (value: unknown, path?: string) => Attempt<T, NonEmptyArray<Error>>;

      export type Infer<S> = S extends Schema<infer T> ? T : never;

      function toSchema<T>(validator: Validator<T>): Schema<T> {
        return {
          validate: validator,
          isValid: (val) => validator(val).isSuccess,
        }
      }

      export const string = () => toSchema(stringValidator);
      const stringValidator: Validator<string> = (val, path = "") => typeof val === "string"
        ? Results.success(val)
        : Results.failure([new Error(`Expected string at '${path || "root"}', received ${typeof val}`)]);

      export const number = () => toSchema(numberValidator);
      const numberValidator: Validator<number> = (val, path = "") => typeof val === "number" && !Number.isNaN(val)
        ? Results.success(val)
        : Results.failure([new Error(`Expected valid number at '${path || "root"}', received ${typeof val}`)]);

      export const boolean = () => toSchema(booleanValidator);
      const booleanValidator: Validator<boolean> = (val, path = "") => typeof val === "boolean"
        ? Results.success(val)
        : Results.failure([new Error(`Expected boolean at '${path || "root"}', received ${typeof val}`)]);

      export const unknown = () => toSchema(unknownValidator);
      const unknownValidator: Validator<unknown> = (val) => Results.success(val);

      export const literal = <T extends string | number | boolean>(expected: T) => toSchema(literalValidator(expected));
      const literalValidator = <T extends string | number | boolean>(expected: T): Validator<T> => (val, path = "") => val === expected
        ? Results.success(val as T)
        : Results.failure([new Error(`Expected literal '${String(expected)}' at '${path || "root"}', received '${String(val)}'`)]);

      export const optional = <T>(inner: Schema<T>) => toSchema(optionalValidator(inner));
      const optionalValidator = <T>(inner: Schema<T>): Validator<T | undefined> => (val, path = "") => {
        if (val === undefined) return Results.success(undefined);
        return inner.validate(val, path);
      };

      export const nullable = <T>(inner: Schema<T>) => toSchema(nullableValidator(inner));
      const nullableValidator = <T>(inner: Schema<T>): Validator<T | null> => (val, path = "") => {
        if (val === null) return Results.success(null);
        return inner.validate(val, path);
      }

      export const object = <T extends Record<string, Schema<unknown>>>(shape: T) => toSchema(objectValidator(shape));
      const objectValidator = <T extends Record<string, Schema<unknown>>>(shape: T): Validator<{ [K in keyof T]: Infer<T[K]>; }> => (val, path = "") => {
        if (typeof val !== "object" || val === null || Array.isArray(val)) {
          return Results.failure([new Error(`Expected object at '${path || "root"}', received ${typeof val}`)]);
        }
        const record = val as Record<string, unknown>;
        const result: Record<string, unknown> = {};

        const failures: NonEmptyArray<Error> = [] as any;
        for (const [key, propSchema] of Object.entries(shape)) {
          const propPath = path ? `${path}.${key}` : key;
          const check = propSchema.validate(record[key], propPath);
          if (check.isFailure) {
            failures.push(...check.value);
          }
          else {
            result[key] = check.value;
          }
        }
        if (failures.length > 0) {
          return Results.failure(failures);
        }
        return Results.success(result as {
          [K in keyof T]: Infer<T[K]>;
        });
      };

      export const array = <T>(itemSchema: Schema<T>) => toSchema(arrayValidator(itemSchema));
      const arrayValidator = <T>(itemSchema: Schema<T>): Validator<T[]> => (val, path = "") => {
        if (!Array.isArray(val)) {
          return Results.failure([new Error(`Expected array at '${path || "root"}', received ${typeof val}`)]);
        }
        const items: T[] = [];
        const failures: NonEmptyArray<Error> = [] as any;
        for (let i = 0; i < val.length; i++) {
          const check = itemSchema.validate(val[i], `${path}[${i}]`);
          if (check.isFailure) {
            failures.push(...check.value);
          }
          else {
            items.push(check.value);
          }
        }
        if (failures.length > 0) {
          return Results.failure(failures);
        }
        return Results.success(items);
      };

      export const either = <T extends readonly [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]]>(...schemas: T) => toSchema(eitherValidator(...schemas))
      const eitherValidator = <T extends readonly [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]]>(
        ...schemas: T
      ): Validator<{ [K in keyof T]: Infer<T[K]> }[number]> => (val, path = "") => {
        const errors: Error[] = [];
        for (let i = 0; i < schemas.length; i++) {
          const check = schemas[i].validate(val, path);
          if (check.isSuccess) {
            return check as any;
          }
          errors.push(...check.value);
        }
        const generalError = new Error(`Expected value at '${path || "root"}' to match one of the candidate schemas. Failures: [${errors.map((e) => e.message).join("; ")}]`);
        return Results.failure([generalError, ...errors]);
      };
    }

    export type Template = Template.Node;

    export namespace Template
    {
      export type Primitive =
        | "string"
        | "number"
        | "boolean"
        | "null"
        | "unknown";

      export type LiteralValue = string | number | boolean;

      export type Literal<T extends LiteralValue = LiteralValue> = {
        readonly literal: T;
      };

      export type Optional<T extends Node = Node> = {
        readonly optional: T;
      };

      export type Nullable<T extends Node = Node> = {
        readonly nullable: T;
      };

      export type Either<T extends readonly [Node, Node, ...Node[]] = readonly [Node, Node, ...Node[]]> = {
        readonly either: T;
      };

      export type Array<T extends Node = Node> = readonly [T];

      export type Node =
        | Primitive
        | Literal<LiteralValue>
        | Optional<any>
        | Nullable<any>
        | Either<any>
        | Array<any>
        | { readonly [key: string]: any; };

      type InferOptional<T> = ({
        [K in keyof T as T[K] extends Optional<any> ? never : K]: Infer<T[K]>;
      } & {
        [K in keyof T as T[K] extends Optional<any> ? K : never]?: Infer<T[K]>;
      });

      /**
       * Infers the TypeScript static type from a Template AST.
       * Object properties wrapped in OptionalTemplate automatically become optional keys (?:).
       */
      export type Infer<T> =
        0 extends (1 & T) ? any :
        T extends "string" ? string :
        T extends "number" ? number :
        T extends "boolean" ? boolean :
        T extends "null" ? null :
        T extends "unknown" ? unknown :
        T extends Literal<infer L> ? L :
        T extends Optional<infer Inner> ? Infer<Inner> | undefined :
        T extends Nullable<infer Inner> ? Infer<Inner> | null :
        T extends Either<infer Members> ? (Members extends readonly (infer M)[] ? Infer<M> : never) :
        T extends readonly [infer Item extends Node] ? globalThis.Array<Infer<Item>> :
        T extends Record<string, any> ? Plain<InferOptional<T>> : never;

      export const string = (): "string" => "string";
      export const number = (): "number" => "number";
      export const boolean = (): "boolean" => "boolean";
      export const nullLiteral = (): "null" => "null";
      export const unknown = (): "unknown" => "unknown";

      export const literal = <T extends LiteralValue>(val: T): Literal<T> => ({ literal: val });
      export const optional = <T extends Node>(inner: T): Optional<T> => ({ optional: inner });
      export const nullable = <T extends Node>(inner: T): Nullable<T> => ({ nullable: inner });
      export const either = <T extends readonly [Node, Node, ...Node[]]>(...members: T): Either<T> => ({ either: members });
      export const array = <T extends Node>(item: T): Array<T> => [item];
      export const object = <T extends Record<string, Node>>(shape: T): T => shape;

      export function serialize(template: Node): string
      {
        return JSON.stringify(template);
      }

      export function parse(raw: string): Attempt<Node>
      {
        try
        {
          const parsed = JSON.parse(raw);
          const validation = validateNode(parsed);
          return validation.isSuccess ? Results.success(parsed as Node) : Results.failure(validation.value);
        } 
        catch (err)
        {
          return Results.failure(err instanceof Error ? err : new Error(String(err)));
        }
      }

      function validateNode(node: unknown, path = "root"): Attempt<void>
      {
        if (typeof node === "string")
        {
          const primitives = ["string", "number", "boolean", "null", "unknown"];
          if (primitives.includes(node)) return Results.success(undefined);
          return Results.failure(new Error(`Invalid template primitive '${node}' at '${path}'`));
        }

        if (Array.isArray(node))
        {
          if (node.length !== 1)
          {
            return Results.failure(new Error(`Array template at '${path}' must contain exactly one element`));
          }
          return validateNode(node[0], `${path}[0]`);
        }

        if (typeof node === "object" && node !== null)
        {
          if ("optional" in node)
          {
            return validateNode((node as Optional).optional, `${path}.optional`);
          }
          if ("nullable" in node)
          {
            return validateNode((node as Nullable).nullable, `${path}.nullable`);
          }
          if ("either" in node)
          {
            const members = (node as Either).either;
            if (!Array.isArray(members) || members.length < 2)
            {
              return Results.failure(new Error(`Either template at '${path}.either' must contain an array of at least 2 templates`));
            }
            for (let i = 0; i < members.length; i++)
            {
              const check = validateNode(members[i], `${path}.either[${i}]`);
              if (check.isFailure) return check;
            }
            return Results.success(undefined);
          }
          if ("literal" in node)
          {
            const val = (node as Literal).literal;
            if (typeof val === "string" || typeof val === "number" || typeof val === "boolean")
            {
              return Results.success(undefined);
            }
            return Results.failure(new Error(`Literal value at '${path}.literal' must be primitive`));
          }

          for (const [key, val] of Object.entries(node))
          {
            const check = validateNode(val, `${path}.${key}`);
            if (check.isFailure) return check;
          }
          return Results.success(undefined);
        }

        return Results.failure(new Error(`Invalid template node at '${path}'`));
      }

      export function compile<T extends Node>(template: T): Schema<Infer<T>>
      {
        if (typeof template === "string")
        {
          switch (template)
          {
            case "string": return Schema.string() as any;
            case "number": return Schema.number() as any;
            case "boolean": return Schema.boolean() as any;
            case "null": return Schema.literal(null as any) as any;
            case "unknown": return Schema.unknown() as any;
          }
        }

        if (Array.isArray(template))
        {
          const itemSchema = compile(template[0] as Node);
          return Schema.array(itemSchema) as any;
        }

        if (typeof template === "object" && template !== null)
        {
          if ("optional" in template)
          {
            return Schema.optional(compile((template as Optional).optional)) as any;
          }
          if ("nullable" in template)
          {
            return Schema.nullable(compile((template as Nullable).nullable)) as any;
          }
          if ("either" in template)
          {
            const memberSchemas = (template as Either).either.map((m) => compile(m as Node));
            return Schema.either(...(memberSchemas as [Schema<unknown>, Schema<unknown>, ...Schema<unknown>[]])) as any;
          }
          if ("literal" in template)
          {
            return Schema.literal((template as Literal).literal) as any;
          }

          const shapeSchemas: Record<string, Schema<unknown>> = {};
          for (const [key, val] of Object.entries(template))
          {
            shapeSchemas[key] = compile(val as Node) as Schema<unknown>;
          }
          return Schema.object(shapeSchemas) as any;
        }

        throw new Error(`Unsupported template structure: ${JSON.stringify(template)}`);
      }
    }

}

export import Exception = Stb.Exception;
export import CompositeException = Stb.CompositeException;
export import Maybe = Stb.Maybe;
export import Attempt = Stb.Attempt;
export import Results = Stb.Results;
export import Nest = Stb.Nest;
export import Schema = Stb.Schema;
export import Template = Stb.Template;
export type NonEmptyArray<T> = Stb.NonEmptyArray<T>;
export type Brand<TOriginal, TGeneric = unknown> = Stb.Brand<TOriginal, TGeneric>;
export type Plain<T> = Stb.Plain<T>;
export type Flat<T> = Stb.Flat<T>;
export type Ref<T> = Stb.Ref<T>;
export type NestedKeyOf<TObject extends object> = Stb.NestedKeyOf<TObject>;
export type NestedValueOf<TObject, TPath extends string> = Stb.NestedValueOf<TObject, TPath>;

export default Stb;
