import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { StringBuilder, type StringBuilderBufferType } from "../../lib/string-builder";

const BUFFER_TYPES: StringBuilderBufferType[] = ["default", "array", "uint8", "uint16"];

function assertThrowsRangeError(fn: () => unknown, context: string): void {
    let threw = false;
    try {
        fn();
    } catch (error) {
        threw = error instanceof RangeError;
        assert(threw, `${context}: expected RangeError, got ${String(error)}`);
    }
    assert(threw, `${context}: expected function to throw RangeError`);
}

function assertThrowsError(fn: () => unknown, context: string): void {
    let threw = false;
    try {
        fn();
    } catch (error) {
        threw = error instanceof Error;
        assert(threw, `${context}: expected Error, got ${String(error)}`);
    }
    assert(threw, `${context}: expected function to throw Error`);
}

describe("StringBuilder Module — Contract & Integrated Pipeline Suite", () => {

    test("Cross-bufferType parity contract across fluent append, formatting, editing, clone, and equals", () => {
        const expectedFinal =
            "HEADER: [stb.js]\n" +
            "items=alpha,beta,,delta\n" +
            "---{ok}---\n" +
            "tail";

        for (const bufferType of BUFFER_TYPES) {
            const sb = StringBuilder("HEADER: ", {
                bufferType,
                initialCapacity: 8, // Force multiple buffer resizes on typed-array backends
                newLine: "\n",
            });

            assertFalse(sb.isEmpty, `${bufferType}: should not be empty after initialValue`);
            Assert.equals(sb.bufferType, bufferType);

            sb.append("[stb.js]")
                .append(null)
                .append(undefined)
                .appendLine()
                .append("items=")
                .appendJoin(",", ["alpha", "beta", null, "delta"])
                .appendLine()
                .appendRepeat("-", 3)
                .appendFormat("{{{0}}}", "ok")
                .appendRepeat("-", 3)
                .appendLine()
                .append("PLACEHOLDER")
                .insert(sb.length - "PLACEHOLDER".length, "pre-")
                .remove(sb.length - "PLACEHOLDER".length, "PLACEHOLDER".length)
                .append("tail")
                .replace("pre-tail", "tail");

            Assert.equals(sb.toString(), expectedFinal);
            Assert.equals(sb.length, expectedFinal.length);
            Assert.equals(sb.charAt(0), "H");
            Assert.equals(sb.charAt(sb.length - 1), "l");
            Assert.equals(sb.charAt(-1), "");
            Assert.equals(sb.charAt(sb.length), "");

            // Substring extraction & equals
            Assert.equals(sb.toString(0, 6), "HEADER");
            assert(sb.equals(expectedFinal), `${bufferType}: equals(string) should match`);

            // Clone independence
            const cloned = sb.clone();
            assert(cloned.equals(sb), `${bufferType}: clone should equal original`);
            cloned.append("!");
            assertFalse(cloned.equals(sb), `${bufferType}: mutating clone must not affect original`);
            Assert.equals(sb.toString(), expectedFinal);

            // Clear & reuse
            sb.clear().append("reused");
            Assert.equals(sb.toString(), "reused");
            Assert.equals(sb.length, 6);
            assertFalse(sb.isEmpty);

            sb.clear();
            assert(sb.isEmpty, `${bufferType}: should be empty after clear()`);
            Assert.equals(sb.toString(), "");
        }
    });

    test("Unicode, multi-byte UTF-8, surrogate pairs, and large-buffer (>100k chars) contract", () => {
        const sample = "Olá 🚀 世界 "; // ASCII + 2-byte Latin + 4-byte emoji (2 UTF-16 units) + 3-byte CJK
        const repetitions = 10_000; // 10,000 * 11 UTF-16 code units = 110,000 code units (exceeds Function.apply stack limit)
        const expected = sample.repeat(repetitions);

        for (const bufferType of BUFFER_TYPES) {
            const sb = StringBuilder({ bufferType, initialCapacity: 16 });
            for (let i = 0; i < repetitions; i++) {
                sb.append(sample);
            }

            Assert.equals(sb.length, expected.length);
            const materialized = sb.toString();
            Assert.equals(materialized.length, expected.length);
            Assert.equals(materialized, expected);

            // Verify partial replace and substring on large buffer
            Assert.equals(sb.toString(0, sample.length), sample);
        }
    });

    test("Scoped replace(searchValue, replaceValue, startIndex, count) and custom newLine contract", () => {
        for (const bufferType of BUFFER_TYPES) {
            const sb = StringBuilder({ bufferType, newLine: "\r\n" });
            sb.appendLine("foo foo").append("foo");
            Assert.equals(sb.toString(), "foo foo\r\nfoo");

            // Replace only within the first line
            sb.replace("foo", "bar", 0, 7);
            Assert.equals(sb.toString(), "bar bar\r\nfoo");

            // Insert at index 0 and end
            sb.insert(0, "[").insert(sb.length, "]");
            Assert.equals(sb.toString(), "[bar bar\r\nfoo]");
        }
    });

    test("Boundary and negative error contracts (RangeError on invalid indices, counts, and options)", () => {
        assertThrowsRangeError(
            () => StringBuilder({ initialCapacity: -1 }),
            "negative initialCapacity"
        );
        assertThrowsRangeError(
            () => StringBuilder({ initialCapacity: 1.5 }),
            "non-integer initialCapacity"
        );
        assertThrowsRangeError(
            () => StringBuilder({ bufferType: "invalid" as StringBuilderBufferType }),
            "unsupported bufferType"
        );

        for (const bufferType of BUFFER_TYPES) {
            const sb = StringBuilder("abc", { bufferType });

            assertThrowsRangeError(() => sb.insert(-1, "x"), `${bufferType}: insert(-1)`);
            assertThrowsRangeError(() => sb.insert(4, "x"), `${bufferType}: insert(>length)`);
            assertThrowsRangeError(() => sb.remove(-1, 1), `${bufferType}: remove(-1)`);
            assertThrowsRangeError(() => sb.remove(2, 2), `${bufferType}: remove(out of bounds)`);
            assertThrowsRangeError(() => sb.replace("", "x"), `${bufferType}: replace(empty search)`);
            assertThrowsRangeError(() => sb.replace("a", "b", 2, 5), `${bufferType}: replace(out of bounds)`);
            assertThrowsRangeError(() => sb.toString(1, 5), `${bufferType}: toString(out of bounds)`);
            assertThrowsRangeError(() => sb.appendRepeat("a", -1), `${bufferType}: appendRepeat(-1)`);
            assertThrowsError(() => sb.appendFormat("{0} {1}", "only-one"), `${bufferType}: appendFormat(missing arg)`);

            // State must remain intact after failed operations
            Assert.equals(sb.toString(), "abc");
        }
    });
});
