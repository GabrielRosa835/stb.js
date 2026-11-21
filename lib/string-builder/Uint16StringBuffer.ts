import { StringBuffer } from "./StringBuffer";

const STRING_BUILDER_CHUNK_SIZE = 16384;

export type Uint16StringBuffer = StringBuffer;

export function Uint16StringBuffer(initialCapacity: number): Uint16StringBuffer
{
    let _buffer = new Uint16Array(initialCapacity);
    let _position: number = 0;

    function ensureCapacity(requiredUnits: number): void
    {
        if (requiredUnits <= _buffer.length)
        {
            return;
        }
        const nextCapacity = Math.max(_buffer.length * 2, requiredUnits);
        const nextBuffer = new Uint16Array(nextCapacity);
        nextBuffer.set(_buffer.subarray(0, _position));
        _buffer = nextBuffer;
    }

    function append(value: string): void
    {
        if (value.length === 0)
        {
            return;
        }
        ensureCapacity(_position + value.length);
        for (let i = 0; i < value.length; i++)
        {
            _buffer[_position++] = value.charCodeAt(i);
        }
    }

    function insert(index: number, value: string): void
    {
        if (value.length === 0)
        {
            return;
        }
        ensureCapacity(_position + value.length);
        _buffer.copyWithin(index + value.length, index, _position);
        for (let i = 0; i < value.length; i++)
        {
            _buffer[index + i] = value.charCodeAt(i);
        }
        _position += value.length;
    }

    function remove(startIndex: number, length: number): void
    {
        if (length === 0)
        {
            return;
        }
        _buffer.copyWithin(startIndex, startIndex + length, _position);
        _position -= length;
    }

    function clear(): void
    {
        _position = 0;
    }

    function charAt(index: number): string
    {
        if (index < 0 || index >= _position)
        {
            return "";
        }
        return String.fromCharCode(_buffer[index]);
    }

    function toString(startIndex: number = 0, length: number = _position - startIndex): string
    {
        if (length === 0)
        {
            return "";
        }
        const end = startIndex + length;
        if (length <= STRING_BUILDER_CHUNK_SIZE)
        {
            return String.fromCharCode(..._buffer.subarray(startIndex, end));
        }
        const parts: string[] = [];
        for (let offset = startIndex; offset < end; offset += STRING_BUILDER_CHUNK_SIZE)
        {
            const chunkEnd = Math.min(offset + STRING_BUILDER_CHUNK_SIZE, end);
            parts.push(String.fromCharCode(..._buffer.subarray(offset, chunkEnd)));
        }
        return parts.join("");
    }

    return {
        get length() { return _position; },
        get capacity() { return _buffer.length; },
        append,
        insert,
        remove,
        clear,
        charAt,
        toString,
    };
}
