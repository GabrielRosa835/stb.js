export type EqualityComparer<T> = (left: T, right: T) => boolean;

export namespace EqualityComparer
{
    export function Default<T>(): EqualityComparer<T>
    {
        return (left: T, right: T) => left === right || (Number.isNaN(left) && Number.isNaN(right));
    }
}