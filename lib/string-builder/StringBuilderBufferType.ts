/**
 * Supported backing storage strategies for {@link StringBuilder}.
 *
 * - `"default"`: Single `string` with `+=` concatenation (fastest for small-to-medium builds via engine ConsStrings/ropes).
 * - `"array"`: `string[]` buffer joined once on `toString()` (ideal for very large builds with many appends).
 * - `"uint8"`: Growable `Uint8Array` storing UTF-8 bytes via `TextEncoder`/`TextDecoder`.
 * - `"uint16"`: Growable `Uint16Array` storing UTF-16 code units with in-place `copyWithin` edits.
 */
export type StringBuilderBufferType = "default" | "array" | "uint8" | "uint16";
