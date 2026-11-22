import { Disposable } from "./Disposable";

/**
 * Contract for objects that release asynchronous resources via `[AsyncDisposable.disposeAsync]()`.
 */
export interface AsyncDisposable
{
    [AsyncDisposable.disposeAsync](): Promise<void>;
}

export namespace AsyncDisposable
{
    /** Symbol key for asynchronous resource disposal (`Symbol("AsyncDisposable.disposeAsync")`). */
    export const disposeAsync = Symbol("AsyncDisposable.disposeAsync");

    /**
     * Type guard checking whether `value` implements {@link AsyncDisposable}.
     */
    export function canDispose(value: unknown): value is AsyncDisposable
    {
        return typeof value === "object" &&
            value !== null &&
            typeof (value as Record<symbol, unknown>)[AsyncDisposable.disposeAsync] === "function";
    }

    /**
     * Safely invokes `[AsyncDisposable.disposeAsync]()` if `disposable` implements {@link AsyncDisposable},
     * falling back to {@link Disposable.tryDispose} for synchronous disposables.
     */
    export async function tryDisposeAsync(disposable: unknown): Promise<void>
    {
        if (canDispose(disposable))
        {
            await disposable[AsyncDisposable.disposeAsync]();
        }
        else if (Disposable.canDispose(disposable))
        {
            Disposable.tryDispose(disposable);
        }
    }
}
