import { Attempt } from "./Attempt";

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
        merge<T2>(other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>)): Maybe<T | T2>;

        /**
         * Merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
         * When this Maybe is empty, returns the candidate Maybe.
         */
        merge<T2, T3>(
            other: Maybe<T2> | ((prev: T | undefined) => Maybe<T2>),
            merger: (original: T, next: T2) => T3
        ): Maybe<T | T2 | T3>;

        /**
         * Asynchronously merges this Maybe with another Maybe (or provider), picking the present instance.
         * When both are present, keeps the original instance (`this`).
         * When this Maybe is empty, returns the candidate Maybe.
         */
        mergeAsync<T2>(
            other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>)
        ): Promise<Maybe<T | T2>>;

        /**
         * Asynchronously merges this Maybe with another Maybe (or provider), combining both values with `merger` when both are present.
         * When this Maybe is empty, returns the candidate Maybe.
         */
        mergeAsync<T2, T3>(
            other: Promise<Maybe<T2>> | ((prev: T | undefined) => Promise<Maybe<T2>>),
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
        unwrapOr<Fallback>(fallback: Fallback): T | Fallback;

        /** Extracts the value, or returns the provided fallback if empty. */
        unwrapOr<Fallback>(fallbackProvider: () => Fallback): T | Fallback;

        /** 
         * Filters the Maybe. If it is empty, or if the predicate returns false for the value, 
         * it returns Empty. Otherwise, returns the original Some.
         */
        filter(predicate: (value: T) => boolean): Maybe<T>;

        /** Converts this Maybe into an Attempt, producing an undefined Failure if empty. */
        toAttempt(): Attempt<T, void>;

        /** Converts this Maybe into an Attempt, using the provided fallback failure if empty. */
        toAttempt<F = Error>(fallback: F): Attempt<T, F>;

        /** Converts this Maybe into an Attempt, invoking the fallback provider if empty. */
        toAttempt<F = Error>(fallbackProvider: () => F): Attempt<T, F>;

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
