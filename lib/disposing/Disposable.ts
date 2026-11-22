/**
 * Contract for objects that release synchronous resources via `[Disposable.dispose]()`.
 */
export interface Disposable
{
    [Disposable.dispose](): void;
}

export namespace Disposable
{
    /** Symbol key for synchronous resource disposal (`Symbol("Disposable.dispose")`). */
    export const dispose = Symbol("Disposable.dispose");

    /**
     * Type guard checking whether `value` implements {@link Disposable}.
     */
    export function canDispose(value: unknown): value is Disposable
    {
        return typeof value === "object" &&
            value !== null &&
            typeof (value as Record<symbol, unknown>)[Disposable.dispose] === "function";
    }

    /**
     * Safely invokes `[Disposable.dispose]()` if `disposable` implements {@link Disposable}.
     */
    export function tryDispose(disposable: unknown): void
    {
        if (canDispose(disposable))
        {
            disposable[Disposable.dispose]();
        }
    }
}
