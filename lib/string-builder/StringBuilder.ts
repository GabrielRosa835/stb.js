import { StringBuffer } from "./StringBuffer";
import { StringBuilderBufferType } from "./StringBuilderBufferType";
import { StringBuilderOptions } from "./StringBuilderOptions";

const STRING_BUILDER_DEFAULT_CAPACITY = 1024;

/**
 * A mutable, fluent string builder inspired by .NET's `StringBuilder`, supporting
 * selectable backing storage strategies for different performance profiles.
 */
export type StringBuilder = {
    /** Current character length (in UTF-16 code units) of the built string. */
    readonly length: number;
    /** Whether the builder currently contains zero characters. */
    readonly isEmpty: boolean;
    /** Current backing buffer capacity (in storage units for typed-array implementations). */
    readonly capacity: number;
    /** Active backing storage strategy used by this builder. */
    readonly bufferType: StringBuilderBufferType;

    /**
     * Appends the string representation of `value` to the builder.
     * `null` and `undefined` are treated as no-ops (no change is applied).
     */
    append(value: unknown): StringBuilder;

    /**
     * Appends `value` (when provided) followed by the configured `newLine` sequence.
     */
    appendLine(value?: unknown): StringBuilder;

    /**
     * Appends all items from `values`, separated by `separator`.
     */
    appendJoin(separator: string, values: Iterable<unknown>): StringBuilder;

    /**
     * Appends `value` repeated `count` times.
     */
    appendRepeat(value: string, count: number): StringBuilder;

    /**
     * Appends a formatted string replacing `{0}`, `{1}`, ... placeholders with `args`.
     * Escaped braces `{{` and `}}` are emitted as literal `{` and `}`.
     */
    appendFormat(template: string, ...args: unknown[]): StringBuilder;

    /**
     * Inserts `value` at the specified character `index`.
     */
    insert(index: number, value: unknown): StringBuilder;

    /**
     * Removes `length` characters starting at `startIndex`.
     */
    remove(startIndex: number, length: number): StringBuilder;

    /**
     * Replaces all occurrences of `searchValue` with `replaceValue`, optionally restricted
     * to the substring starting at `startIndex` of length `count`.
     */
    replace(searchValue: string, replaceValue: string, startIndex?: number, count?: number): StringBuilder;

    /**
     * Clears all characters from the builder without discarding the backing instance.
     */
    clear(): StringBuilder;

    /**
     * Returns the character at `index`, or `""` if out of bounds.
     */
    charAt(index: number): string;

    /**
     * Compares the built string content for exact equality with another {@link StringBuilder} or `string`.
     */
    equals(other: StringBuilder | string): boolean;

    /**
     * Creates an independent copy of this builder with the same content and options.
     */
    clone(): StringBuilder;

    /**
     * Materializes the built string, or a substring when `startIndex` / `length` are provided.
     */
    toString(startIndex?: number, length?: number): string;
};

export namespace StringBuilder
{
    export type BufferType = StringBuilderBufferType;
    export type Options = StringBuilderOptions;
}

/**
 * Creates a new {@link StringBuilder}.
 * @param options Optional configuration for backing storage, capacity, and line endings.
 */
export function StringBuilder(options?: StringBuilderOptions): StringBuilder;
/**
 * Creates a new {@link StringBuilder} initialized with the given string.
 * @param initialValue Initial text to append to the builder.
 * @param options Optional configuration for backing storage, capacity, and line endings.
 */
export function StringBuilder(initialValue: string, options?: StringBuilderOptions): StringBuilder;
export function StringBuilder(valueOrOptions?: string | StringBuilderOptions, options?: StringBuilderOptions): StringBuilder
{
    const initialValue = typeof valueOrOptions === "string" ? valueOrOptions : undefined;
    const resolvedOptions = typeof valueOrOptions === "string" ? options : valueOrOptions;

    const _initialCapacity = resolvedOptions?.initialCapacity ?? STRING_BUILDER_DEFAULT_CAPACITY;
    if (!Number.isInteger(_initialCapacity) || _initialCapacity < 0)
    {
        throw new RangeError(`initialCapacity must be a non-negative integer, received ${_initialCapacity}`);
    }

    const _bufferType: StringBuilderBufferType = resolvedOptions?.bufferType ?? "default";
    const _newLine = resolvedOptions?.newLine ?? "\n";
    const _buffer = StringBuffer(_bufferType, _initialCapacity);

    function assertRange(startIndex: number, length: number, operation: string): void
    {
        if (!Number.isInteger(startIndex) || startIndex < 0)
        {
            throw new RangeError(`${operation} startIndex ${startIndex} must be a non-negative integer`);
        }
        if (!Number.isInteger(length) || length < 0)
        {
            throw new RangeError(`${operation} length ${length} must be a non-negative integer`);
        }
        if (startIndex + length > _buffer.length)
        {
            throw new RangeError(
                `${operation} range [${startIndex}, ${startIndex + length}) exceeds builder length ${_buffer.length}`
            );
        }
    }

    function append(value: unknown): StringBuilder
    {
        if (value === null || value === undefined)
        {
            return builder;
        }
        const str = typeof value === "string" ? value : String(value);
        _buffer.append(str);
        return builder;
    }

    function appendLine(value?: unknown): StringBuilder
    {
        if (value !== undefined && value !== null)
        {
            append(value);
        }
        _buffer.append(_newLine);
        return builder;
    }

    function appendJoin(separator: string, values: Iterable<unknown>): StringBuilder
    {
        let first = true;
        for (const value of values)
        {
            if (!first)
            {
                _buffer.append(separator);
            }
            first = false;
            append(value);
        }
        return builder;
    }

    function appendRepeat(value: string, count: number): StringBuilder
    {
        if (!Number.isInteger(count) || count < 0)
        {
            throw new RangeError(`count must be a non-negative integer, received ${count}`);
        }
        if (count === 0 || value.length === 0)
        {
            return builder;
        }
        _buffer.append(value.repeat(count));
        return builder;
    }

    function appendFormat(template: string, ...args: unknown[]): StringBuilder
    {
        const formatted = template.replace(/\{\{|\}\}|\{(\d+)\}/g, (match, indexStr) =>
        {
            if (match === "{{")
            {
                return "{";
            }
            if (match === "}}")
            {
                return "}";
            }
            const index = Number(indexStr);
            if (index >= args.length)
            {
                throw new RangeError(`Format index {${index}} is out of range for ${args.length} arguments`);
            }
            const arg = args[index];
            return arg === null || arg === undefined ? "" : String(arg);
        });
        _buffer.append(formatted);
        return builder;
    }

    function insert(index: number, value: unknown): StringBuilder
    {
        if (!Number.isInteger(index) || index < 0 || index > _buffer.length)
        {
            throw new RangeError(`insert index ${index} is out of bounds for length ${_buffer.length}`);
        }
        if (value === null || value === undefined)
        {
            return builder;
        }
        const str = typeof value === "string" ? value : String(value);
        if (str.length === 0)
        {
            return builder;
        }
        if (index === _buffer.length)
        {
            _buffer.append(str);
            return builder;
        }
        if (_buffer.insert)
        {
            _buffer.insert(index, str);
        }
        else
        {
            const current = _buffer.toString();
            _buffer.clear();
            _buffer.append(current.slice(0, index) + str + current.slice(index));
        }
        return builder;
    }

    function remove(startIndex: number, length: number): StringBuilder
    {
        assertRange(startIndex, length, "remove");
        if (length === 0)
        {
            return builder;
        }
        if (_buffer.remove)
        {
            _buffer.remove(startIndex, length);
        }
        else
        {
            const current = _buffer.toString();
            _buffer.clear();
            _buffer.append(current.slice(0, startIndex) + current.slice(startIndex + length));
        }
        return builder;
    }

    function replace(searchValue: string, replaceValue: string, startIndex: number = 0, count?: number): StringBuilder
    {
        if (searchValue.length === 0)
        {
            throw new RangeError("searchValue cannot be empty");
        }
        const rangeLength = count ?? (_buffer.length - startIndex);
        assertRange(startIndex, rangeLength, "replace");
        if (rangeLength === 0)
        {
            return builder;
        }

        const current = _buffer.toString();
        const end = startIndex + rangeLength;
        const replaced =
            current.slice(0, startIndex) +
            current.slice(startIndex, end).replaceAll(searchValue, replaceValue) +
            current.slice(end);

        _buffer.clear();
        _buffer.append(replaced);
        return builder;
    }

    function clear(): StringBuilder
    {
        _buffer.clear();
        return builder;
    }

    function charAt(index: number): string
    {
        return _buffer.charAt(index);
    }

    function equals(other: StringBuilder | string): boolean
    {
        const otherStr = typeof other === "string" ? other : other.toString();
        if (_buffer.length !== otherStr.length)
        {
            return false;
        }
        return _buffer.toString() === otherStr;
    }

    function clone(): StringBuilder
    {
        return StringBuilder(_buffer.toString(), {
            bufferType: _bufferType,
            initialCapacity: _initialCapacity,
            newLine: _newLine,
        });
    }

    function toString(startIndex?: number, length?: number): string
    {
        if (startIndex === undefined && length === undefined)
        {
            return _buffer.toString();
        }
        const start = startIndex ?? 0;
        const len = length ?? (_buffer.length - start);
        assertRange(start, len, "toString");
        return _buffer.toString(start, len);
    }

    const builder: StringBuilder = {
        get length() { return _buffer.length; },
        get isEmpty() { return _buffer.length === 0; },
        get capacity() { return _buffer.capacity; },
        get bufferType() { return _bufferType; },
        append,
        appendLine,
        appendJoin,
        appendRepeat,
        appendFormat,
        insert,
        remove,
        replace,
        clear,
        charAt,
        equals,
        clone,
        toString,
    };

    if (initialValue !== undefined)
    {
        append(initialValue);
    }

    return builder;
}
