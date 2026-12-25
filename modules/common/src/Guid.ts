import type { Brand } from "../../aspects";
import { BytesComparer, Comparable, Equatable, Hashable } from "../../comparisons";
import { Formattable } from "../../formatting";
import { Attempt, Results } from "../../results";

/**
 * Standard .NET-inspired GUID format specifiers (`"N"`, `"D"`, `"B"`, `"P"`, `"X"`, case-insensitive).
 *
 * - `"D"`: 32 digits separated by hyphens (`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).
 * - `"N"`: 32 digits (`xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`).
 * - `"B"`: 32 digits separated by hyphens, enclosed in braces (`{...}`).
 * - `"P"`: 32 digits separated by hyphens, enclosed in parentheses (`(...)`).
 * - `"X"`: Four hexadecimal values enclosed in braces (`{0x...,0x...,0x...,{0x.., ...}}`).
 */
export type GuidFormat = "N" | "D" | "B" | "P" | "X" | "n" | "d" | "b" | "p" | "x";

/**
 * Branded 16-byte `Uint8Array` representing a universally unique identifier (RFC 4122 UUID).
 */
export type Guid = Brand<Uint8Array> & Formattable & Equatable & Comparable & Hashable;

export namespace Guid
{
    export type Format = GuidFormat;

    const GUID_MARKER = Symbol("Guid.marker");

    const FORMAT_N = /^([0-9a-f]{32})$/i;
    const FORMAT_D = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/i;
    const FORMAT_B = /^\{([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\}$/i;
    const FORMAT_P = /^\(([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\)$/i;
    const FORMAT_X = /^\{0x([0-9a-f]{8}),0x([0-9a-f]{4}),0x([0-9a-f]{4}),\{((?:0x[0-9a-f]{2},){7}0x[0-9a-f]{2})\}\}$/i;

    /**
     * When `true` (default), {@link Guid.generate} throws if `crypto.getRandomValues` is unavailable.
     * Set to `false` to allow falling back to {@link Guid.byteGeneratorFallback}.
     */
    export let requireCrypto: boolean = true;

    /**
     * Fallback byte generator used by {@link Guid.generate} when `crypto.getRandomValues` is
     * unavailable and {@link Guid.requireCrypto} is `false`. Defaults to `Math.random()`.
     */
    export let byteGeneratorFallback: (length: number) => Uint8Array = (length: number): Uint8Array =>
    {
        const bytes = new Uint8Array(length);
        for (let i = 0; i < length; i++)
        {
            bytes[i] = Math.floor(Math.random() * 256);
        }
        return bytes;
    };

    function isNormalizedFormat(upper: string): upper is "N" | "D" | "B" | "P" | "X"
    {
        return upper === "N" || upper === "D" || upper === "B" || upper === "P" || upper === "X";
    }

    function bytesToHex(bytes: Uint8Array): string
    {
        let hex = "";
        for (let i = 0; i < 16; i++)
        {
            hex += bytes[i].toString(16).padStart(2, "0");
        }
        return hex;
    }

    function hexToBytes(hex: string): Uint8Array
    {
        const bytes = new Uint8Array(16);
        for (let i = 0; i < 16; i++)
        {
            bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
        }
        return bytes;
    }

    function isGuid(value: unknown): value is Guid
    {
        return value instanceof Uint8Array &&
            value.length === 16 &&
            (value as unknown as Record<symbol, unknown>)[GUID_MARKER] === true;
    }

    function brandBytes(bytes: Uint8Array): Guid
    {
        Object.defineProperties(bytes, {
            [GUID_MARKER]: {
                value: true,
                writable: false,
                enumerable: false,
                configurable: false,
            },
            [Formattable.format]: {
                value(this: Guid, format?: string): string | undefined
                {
                    if (format === undefined)
                    {
                        return Guid.toString(this, "D");
                    }
                    const upper = format.toUpperCase();
                    if (!isNormalizedFormat(upper))
                    {
                        return undefined;
                    }
                    return Guid.toString(this, upper);
                },
                writable: false,
                enumerable: false,
                configurable: false,
            },
            [Equatable.equals]: {
                value(this: Guid, other: unknown): boolean
                {
                    return isGuid(other) && Guid.equals(this, other);
                },
                writable: false,
                enumerable: false,
                configurable: false,
            },
            [Comparable.compare]: {
                value(this: Guid, other: unknown): number
                {
                    if (!isGuid(other))
                    {
                        throw new TypeError("Cannot compare Guid with a non-Guid value.");
                    }
                    return Guid.compare(this, other);
                },
                writable: false,
                enumerable: false,
                configurable: false,
            },
            [Hashable.hash]: {
                value(this: Guid): number
                {
                    return Guid.hash(this);
                },
                writable: false,
                enumerable: false,
                configurable: false,
            },
        });

        return bytes as Guid;
    }

    function extractHexForFormat(value: string, format: "N" | "D" | "B" | "P" | "X"): string | null
    {
        switch (format)
        {
            case "N":
            {
                const match = FORMAT_N.exec(value);
                return match ? match[1] : null;
            }
            case "D":
            {
                const match = FORMAT_D.exec(value);
                return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
            }
            case "B":
            {
                const match = FORMAT_B.exec(value);
                return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
            }
            case "P":
            {
                const match = FORMAT_P.exec(value);
                return match ? `${match[1]}${match[2]}${match[3]}${match[4]}${match[5]}` : null;
            }
            case "X":
            {
                const match = FORMAT_X.exec(value);
                if (!match)
                {
                    return null;
                }
                const tail = match[4].split(",").map((part) => part.slice(2)).join("");
                return `${match[1]}${match[2]}${match[3]}${tail}`;
            }
        }
    }

    /** The canonical 16-byte all-zero empty GUID. */
    export const Empty: Guid = brandBytes(new Uint8Array(16));

    /**
     * Generates a new random RFC 4122 v4 {@link Guid}.
     */
    export function generate(): Guid
    {
        let bytes: Uint8Array;

        if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function")
        {
            const randomBytes = new Uint8Array(16);
            crypto.getRandomValues(randomBytes);
            bytes = randomBytes;
        }
        else if (requireCrypto)
        {
            throw new Error("Cryptographically secure random generation (crypto.getRandomValues) is unavailable.");
        }
        else
        {
            const fallbackBytes = byteGeneratorFallback(16);
            if (!(fallbackBytes instanceof Uint8Array) || fallbackBytes.length !== 16)
            {
                throw new Error(`Invalid Guid byteGeneratorFallback output: expected 16-byte Uint8Array, got length ${fallbackBytes?.length}.`);
            }
            bytes = new Uint8Array(fallbackBytes);
        }

        bytes[6] = (bytes[6] & 0x0f) | 0x40; // Version 4
        bytes[8] = (bytes[8] & 0x3f) | 0x80; // Variant 10xx

        return brandBytes(bytes);
    }

    /**
     * Validates and clones a 16-byte `Uint8Array` into a branded {@link Guid}.
     */
    export function fromBytes(bytes: Uint8Array): Attempt<Guid>
    {
        if (bytes.length !== 16)
        {
            return Results.failure(new Error(`Invalid Guid byte length: ${bytes.length}. Expected 16 bytes.`));
        }
        return Results.success(brandBytes(new Uint8Array(bytes)));
    }

    /**
     * Returns a defensive 16-byte `Uint8Array` copy of the {@link Guid}.
     */
    export function toBytes(guid: Guid): Uint8Array
    {
        return new Uint8Array(guid);
    }

    /**
     * Checks whether a candidate string is a valid GUID in any standard .NET format (`N`, `D`, `B`, `P`, or `X`).
     */
    export function isValid(value: string): boolean
    {
        return FORMAT_D.test(value) ||
            FORMAT_N.test(value) ||
            FORMAT_B.test(value) ||
            FORMAT_P.test(value) ||
            FORMAT_X.test(value);
    }

    /**
     * Parses a string in any standard .NET GUID format (`N`, `D`, `B`, `P`, or `X`) into a {@link Guid}.
     */
    export function parse(value: string): Attempt<Guid>
    {
        const formats: readonly ("D" | "N" | "B" | "P" | "X")[] = ["D", "N", "B", "P", "X"];
        for (const format of formats)
        {
            const hex = extractHexForFormat(value, format);
            if (hex !== null)
            {
                return Results.success(brandBytes(hexToBytes(hex)));
            }
        }
        return Results.failure(new Error(`Invalid Guid format: "${value}"`));
    }

    /**
     * Parses a string strictly according to the specified .NET {@link GuidFormat} (`"N"`, `"D"`, `"B"`, `"P"`, or `"X"`).
     */
    export function parseExact(value: string, format: GuidFormat): Attempt<Guid>
    {
        const upper = format.toUpperCase();
        if (!isNormalizedFormat(upper))
        {
            return Results.failure(new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`));
        }

        const hex = extractHexForFormat(value, upper);
        if (hex === null)
        {
            return Results.failure(new Error(`Input "${value}" does not match exact Guid format "${upper}".`));
        }

        return Results.success(brandBytes(hexToBytes(hex)));
    }

    /**
     * Checks byte-for-byte equality between two {@link Guid} values.
     */
    export function equals(left: Guid, right: Guid): boolean
    {
        return BytesComparer.default.equals(left, right);
    }

    /**
     * Compares two {@link Guid} values lexicographically byte-by-byte (`-1`, `0`, or `1`).
     */
    export function compare(left: Guid, right: Guid): -1 | 0 | 1
    {
        return BytesComparer.default.compare(left, right) as -1 | 0 | 1;
    }

    /**
     * Computes a deterministic unsigned 32-bit hash code for a {@link Guid}.
     */
    export function hash(guid: Guid): number
    {
        return BytesComparer.default.hash(guid);
    }

    /**
     * Formats a {@link Guid} into its string representation using a standard .NET format specifier
     * (`"N"`, `"D"`, `"B"`, `"P"`, or `"X"`, defaulting to `"D"`).
     *
     * Note: `"X"` uses big-endian RFC 4122 byte layout (`bytes[0..3]`, `bytes[4..5]`, `bytes[6..7]`, `bytes[8..15]`).
     */
    export function toString(guid: Guid, format: GuidFormat = "D"): string
    {
        const upper = format.toUpperCase();
        if (!isNormalizedFormat(upper))
        {
            throw new Error(`Invalid Guid format specifier: "${format}". Expected "N", "D", "B", "P", or "X".`);
        }

        const hex = bytesToHex(guid);

        if (upper === "N")
        {
            return hex;
        }

        const hyphenated = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
        switch (upper)
        {
            case "D":
                return hyphenated;
            case "B":
                return `{${hyphenated}}`;
            case "P":
                return `(${hyphenated})`;
            case "X":
            {
                const tail: string[] = [];
                for (let i = 8; i < 16; i++)
                {
                    tail.push(`0x${guid[i].toString(16).padStart(2, "0")}`);
                }
                return `{0x${hex.slice(0, 8)},0x${hex.slice(8, 12)},0x${hex.slice(12, 16)},{${tail.join(",")}}}`;
            }
        }
    }
}
