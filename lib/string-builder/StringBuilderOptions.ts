import { StringBuilderBufferType } from "./StringBuilderBufferType";

/**
 * Configuration options for constructing a {@link StringBuilder}.
 */

export type StringBuilderOptions = {
    /**
     * Initial buffer capacity (in bytes for `"uint8"`, UTF-16 code units for `"uint16"`).
     * Ignored when `implementation` is `"default"` or `"array"`. Defaults to `1024`.
     */
    initialCapacity?: number;
    /** Underlying storage strategy. Defaults to `"default"`. */
    bufferType?: StringBuilderBufferType;
    /** Line terminator appended by `appendLine()`. Defaults to `"\n"`. */
    newLine?: string;
};
