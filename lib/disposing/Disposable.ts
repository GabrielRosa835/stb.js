// TODO: Exchange for interface + symbol

export type Disposable = { dispose: () => void; };

export namespace Disposable
{
    export function canDispose(value: unknown): value is Disposable
    {
        return typeof value === "object" && value !== null && typeof (value as Disposable).dispose === "function";
    }

    export function dispose(disposable: unknown): void
    {
        if (canDispose(disposable))
        {
            disposable.dispose();
        }
    }
}