import { Disposable } from "./Disposable";

// TODO: Exchange for interface + symbol

export type AsyncDisposable = { disposeAsync: () => Promise<void>; };

export namespace AsyncDisposable
{
    export function canDispose(value: unknown): value is AsyncDisposable
    {
        return typeof value === "object" && value !== null && typeof (value as AsyncDisposable).disposeAsync === "function";
    }

    export async function dispose(disposable: unknown): Promise<void>
    {
        if (canDispose(disposable))
        {
            await disposable.disposeAsync();
        }
        else if (Disposable.canDispose(disposable))
        {
            disposable.dispose();
        }
    }
}
