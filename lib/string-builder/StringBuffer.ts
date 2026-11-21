import { ArrayStringBuffer } from "./ArrayStringBuffer";
import { DefaultStringBuffer } from "./DefaultStringBuffer";
import { StringBuilderBufferType } from "./StringBuilderBufferType";
import { Uint16StringBuffer } from "./Uint16StringBuffer";
import { Uint8StringBuffer } from "./Uint8StringBuffer";

export type StringBuffer = {
    readonly length: number;
    readonly capacity: number;
    append(value: string): void;
    clear(): void;
    charAt(index: number): string;
    toString(startIndex?: number, length?: number): string;
    insert?(index: number, value: string): void;
    remove?(startIndex: number, length: number): void;
};

export function StringBuffer(bufferType: StringBuilderBufferType, initialCapacity: number): StringBuffer
{
    switch (bufferType)
    {
        case "default":
            return DefaultStringBuffer();
        case "array":
            return ArrayStringBuffer();
        case "uint8":
            return Uint8StringBuffer(initialCapacity);
        case "uint16":
            return Uint16StringBuffer(initialCapacity);
        default:
            throw new RangeError(`Unsupported StringBuilder bufferType: "${String(bufferType)}"`);
    }
}

export namespace StringBuffer
{
    export function sliceRange(source: string, startIndex?: number, length?: number): string
    {
        if (startIndex === undefined && length === undefined)
        {
            return source;
        }
        const start = startIndex ?? 0;
        const end = length === undefined ? source.length : start + length;
        return source.slice(start, end);
    }
}