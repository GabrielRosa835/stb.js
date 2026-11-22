export type Comparer<T> = (left: T, right: T) => number;

export namespace Comparer
{
    export function Default<T>(): Comparer<T>
    {
        return (left: T, right: T): number => left < right ? -1 : left > right ? 1 : 0;
    }
}