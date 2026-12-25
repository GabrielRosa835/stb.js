import { StringBuffer } from "./StringBuffer";

export type DefaultStringBuffer = StringBuffer;

export function DefaultStringBuffer(): DefaultStringBuffer
{
    let _inner: string = "";

    function append(value: string): void
    {
        if (value.length > 0)
        {
            _inner += value;
        }
    }

    function insert(index: number, value: string): void
    {
        _inner = _inner.slice(0, index) + value + _inner.slice(index);
    };

    function remove(startIndex: number, length: number): void
    {
        _inner = _inner.slice(0, startIndex) + _inner.slice(startIndex + length);
    };

    function clear(): void
    {
        _inner = "";
    };

    function charAt(index: number): string
    {
        return _inner.charAt(index);
    }

    function toString(startIndex?: number, length?: number): string
    {
        return StringBuffer.sliceRange(_inner, startIndex, length);
    }

    return {
        get length() { return _inner.length; },
        get capacity() { return _inner.length; },
        append,
        charAt,
        clear,
        toString,
        insert,
        remove
    };
}