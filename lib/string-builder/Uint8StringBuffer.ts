import { StringBuffer } from "./StringBuffer";

const sharedTextEncoder = new TextEncoder();
const sharedTextDecoder = new TextDecoder();

export type Uint8StringBuffer = StringBuffer;

export function Uint8StringBuffer(initialCapacity: number): Uint8StringBuffer
{
    let _buffer = new Uint8Array(initialCapacity);
    let _bytePosition: number = 0;
    let _length: number = 0;

    function ensureCapacity(requiredBytes: number): void
    {
        if (requiredBytes <= _buffer.length)
        {
            return;
        }
        const nextCapacity = Math.max(_buffer.length * 2, requiredBytes);
        const nextBuffer = new Uint8Array(nextCapacity);
        nextBuffer.set(_buffer.subarray(0, _bytePosition));
        _buffer = nextBuffer;
    }

    function append(value: string): void
    {
        if (value.length === 0)
        {
            return;
        }
        // Any UTF-16 code unit encodes to at most 3 UTF-8 bytes (surrogate pairs: 2 units -> 4 bytes <= 6).
        ensureCapacity(_bytePosition + value.length * 3);
        const { written } = sharedTextEncoder.encodeInto(value, _buffer.subarray(_bytePosition));
        _bytePosition += written;
        _length += value.length;
    }

    function clear(): void
    {
        _bytePosition = 0;
        _length = 0;
    }

    function charAt(index: number): string
    {
        if (index < 0 || index >= _length)
        {
            return "";
        }
        return toString().charAt(index);
    }

    function toString(startIndex?: number, length?: number): string
    {
        if (_bytePosition === 0)
        {
            return "";
        }
        const decoded = sharedTextDecoder.decode(_buffer.subarray(0, _bytePosition));
        return StringBuffer.sliceRange(decoded, startIndex, length);
    }

    return {
        get length() { return _length; },
        get capacity() { return _buffer.length; },
        append,
        clear,
        charAt,
        toString,
    };
}
