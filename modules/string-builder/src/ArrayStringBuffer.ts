import { StringBuffer } from "./StringBuffer";

export type ArrayStringBuffer = StringBuffer;

export function ArrayStringBuffer(): ArrayStringBuffer
{
    const _buffer: string[] = [];
    let _length: number = 0;

    function append(value: string): void
    {
        if (value.length > 0)
        {
            _buffer.push(value);
            _length += value.length;
        }
    }

    function clear(): void
    {
        _buffer.length = 0;
        _length = 0;
    }

    function charAt(index: number): string
    {
        if (index < 0 || index >= _length)
        {
            return "";
        }
        let offset = 0;
        for (let i = 0; i < _buffer.length; i++)
        {
            const chunk = _buffer[i];
            if (index < offset + chunk.length)
            {
                return chunk.charAt(index - offset);
            }
            offset += chunk.length;
        }
        return "";
    }

    function toString(startIndex?: number, length?: number): string
    {
        const joined = _buffer.join("");
        return StringBuffer.sliceRange(joined, startIndex, length);
    }

    return {
        get length() { return _length; },
        get capacity() { return _length; },
        append,
        clear,
        charAt,
        toString,
    };
}
