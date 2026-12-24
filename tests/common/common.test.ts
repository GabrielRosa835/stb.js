import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { Guid, type GuidFormat, Timestamp } from "../../lib/common";
import { Comparable, Comparer, Equatable, EqualityComparer, Hashable, Hasher } from "../../lib/comparisons";

function assertThrowsError(fn: () => unknown, context: string): void {
    let threw = false;
    try {
        fn();
    } catch (error) {
        threw = error instanceof Error;
    }
    assert(threw, context);
}

describe("Common Module — Guid & Timestamp Contract Suite", () => {

    test("Guid contract: Empty, generate() v4 bytes, toString() .NET formats, fromBytes()/toBytes(), and equals()", () => {
        // 1. Canonical empty GUID
        assert(Guid.Empty instanceof Uint8Array, "Expected Guid.Empty to be a Uint8Array");
        Assert.equals(Guid.Empty.length, 16);
        Assert.equals(Guid.toString(Guid.Empty), "00000000-0000-0000-0000-000000000000");
        Assert.equals(Guid.toString(Guid.Empty, "N"), "00000000000000000000000000000000");
        Assert.equals(Guid.toString(Guid.Empty, "B"), "{00000000-0000-0000-0000-000000000000}");
        Assert.equals(Guid.toString(Guid.Empty, "P"), "(00000000-0000-0000-0000-000000000000)");
        Assert.equals(
            Guid.toString(Guid.Empty, "X"),
            "{0x00000000,0x0000,0x0000,{0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00}}"
        );

        // 2. Generation produces distinct 16-byte RFC 4122 v4 UUIDs
        const first = Guid.generate();
        const second = Guid.generate();
        assert(first instanceof Uint8Array);
        Assert.equals(first.length, 16);
        assertFalse(Guid.equals(first, second), "Expected consecutive generated Guids to differ");
        Assert.equals((first[6] & 0xf0), 0x40);
        Assert.equals((first[8] & 0xc0), 0x80);

        const v4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
        assert(v4Pattern.test(Guid.toString(first)), `Expected RFC 4122 v4 format, got "${Guid.toString(first)}"`);

        // 3. Lowercase/uppercase format specifiers and invalid specifier error
        Assert.equals(Guid.toString(first, "n"), Guid.toString(first, "N"));
        Assert.equals(Guid.toString(first, "d"), Guid.toString(first, "D"));
        Assert.equals(Guid.toString(first, "b"), Guid.toString(first, "B"));
        Assert.equals(Guid.toString(first, "p"), Guid.toString(first, "P"));
        Assert.equals(Guid.toString(first, "x"), Guid.toString(first, "X"));
        assertThrowsError(() => Guid.toString(first, "Z" as GuidFormat), "Expected invalid format specifier to throw Error");

        // 4. fromBytes / toBytes defensive copy & length validation
        const rawBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
        const fromBytesAttempt = Guid.fromBytes(rawBytes);
        assert(fromBytesAttempt.isSuccess);
        const fromBytesGuid = fromBytesAttempt.unwrap();
        rawBytes[0] = 255;
        Assert.equals(fromBytesGuid[0], 1);

        const copiedBytes = Guid.toBytes(fromBytesGuid);
        copiedBytes[0] = 99;
        Assert.equals(fromBytesGuid[0], 1);
        Assert.equals(
            Guid.toString(fromBytesGuid, "X"),
            "{0x01020304,0x0506,0x0708,{0x09,0x0a,0x0b,0x0c,0x0d,0x0e,0x0f,0x10}}"
        );

        assert(Guid.fromBytes(new Uint8Array(15)).isFailure);
        assert(Guid.fromBytes(new Uint8Array(17)).isFailure);

        // 5. Equatable / Comparable / Hashable protocol integration & raw Uint8Array isolation
        const low = Guid.parse("00000000-0000-0000-0000-000000000001").unwrap();
        const lowCopy = Guid.parse("00000000-0000-0000-0000-000000000001").unwrap();
        const high = Guid.parse("00000000-0000-0000-0000-000000000002").unwrap();
        const rawSameBytes = Guid.toBytes(low);

        assert(Equatable.isEquatable(low));
        assert(Comparable.isComparable(low));
        assert(Hashable.isHashable(low));

        assert(EqualityComparer.equals(low, lowCopy));
        assertFalse(EqualityComparer.equals(low, high));
        assertFalse(EqualityComparer.equals(low as unknown, rawSameBytes));
        assertFalse(EqualityComparer.equals(rawSameBytes, low as unknown));

        Assert.equals(Guid.compare(low, lowCopy), 0);
        Assert.equals(Guid.compare(low, high), -1);
        Assert.equals(Guid.compare(high, low), 1);
        Assert.equals(Comparer.compare(low, high), -1);
        Assert.equals(Hasher.hash(low), Hasher.hash(lowCopy));
        Assert.equals(Hasher.hash(low), Guid.hash(low));
        assertThrowsError(
            () => Comparer.compare(low as unknown, rawSameBytes),
            "Expected comparing Guid with raw Uint8Array to throw TypeError"
        );
    });

    test("Guid contract: isValid(), parse(), and parseExact() across all .NET formats", () => {
        const canonical = "a1b2c3d4-e5f6-4789-abcd-0123456789ef";
        const expected = Guid.parse(canonical).unwrap();

        const variants: readonly { format: GuidFormat; value: string }[] = [
            { format: "N", value: "A1B2C3D4E5F64789ABCD0123456789EF" },
            { format: "D", value: "A1B2C3D4-E5F6-4789-ABCD-0123456789EF" },
            { format: "B", value: "{A1B2C3D4-E5F6-4789-ABCD-0123456789EF}" },
            { format: "P", value: "(A1B2C3D4-E5F6-4789-ABCD-0123456789EF)" },
            { format: "X", value: "{0xA1B2C3D4,0xE5F6,0x4789,{0xAB,0xCD,0x01,0x23,0x45,0x67,0x89,0xEF}}" },
        ];

        for (const variant of variants) {
            assert(Guid.isValid(variant.value), `Expected ${variant.format} variant to be valid`);
            const parsed = Guid.parse(variant.value);
            assert(parsed.isSuccess, `Expected Guid.parse(${variant.format}) to succeed`);
            assert(Guid.equals(parsed.unwrap(), expected));

            const exact = Guid.parseExact(variant.value, variant.format);
            assert(exact.isSuccess, `Expected Guid.parseExact(${variant.format}) to succeed`);
            assert(Guid.equals(exact.unwrap(), expected));

            const wrongFormat: GuidFormat = variant.format === "N" ? "D" : "N";
            assert(Guid.parseExact(variant.value, wrongFormat).isFailure);
        }

        assert(Guid.parseExact(canonical, "Z" as GuidFormat).isFailure);

        const invalidInputs = [
            "",
            "not-a-guid",
            "00000000-0000-0000-0000-00000000000",
            "00000000-0000-0000-0000-0000000000000",
            "gggggggg-0000-0000-0000-000000000000",
            "{00000000-0000-0000-0000-000000000000)",
        ];

        for (const candidate of invalidInputs) {
            assertFalse(Guid.isValid(candidate), `Expected "${candidate}" to be invalid`);
            const failed = Guid.parse(candidate);
            assert(failed.isFailure, `Expected Guid.parse("${candidate}") to fail`);
            assert(failed.unwrapFailure() instanceof Error);
        }
    });

    test("Guid contract: requireCrypto & byteGeneratorFallback when crypto.getRandomValues is unavailable", () => {
        const originalCrypto = globalThis.crypto;
        const originalRequireCrypto = Guid.requireCrypto;
        const originalFallback = Guid.byteGeneratorFallback;

        try {
            Object.defineProperty(globalThis, "crypto", {
                value: undefined,
                configurable: true,
                writable: true,
            });

            // 1. Default requireCrypto = true throws
            Guid.requireCrypto = true;
            assertThrowsError(() => Guid.generate(), "Expected Guid.generate() to throw when requireCrypto is true");

            // 2. requireCrypto = false uses custom byteGeneratorFallback
            Guid.requireCrypto = false;
            Guid.byteGeneratorFallback = (length: number) => new Uint8Array(length).fill(0xab);
            const fallbackGuid = Guid.generate();
            Assert.equals((fallbackGuid[6] & 0xf0), 0x40);
            Assert.equals((fallbackGuid[8] & 0xc0), 0x80);
            Assert.equals(fallbackGuid[0], 0xab);

            // 3. Invalid fallback output throws
            Guid.byteGeneratorFallback = () => new Uint8Array(4);
            assertThrowsError(() => Guid.generate(), "Expected invalid fallback length to throw Error");
        } finally {
            Guid.requireCrypto = originalRequireCrypto;
            Guid.byteGeneratorFallback = originalFallback;
            Object.defineProperty(globalThis, "crypto", {
                value: originalCrypto,
                configurable: true,
                writable: true,
            });
        }
    });

    test("Timestamp contract: Epoch, now(), fromMilliseconds(), fromDate()/toDate() round-trip, and compare()", () => {
        // 1. Epoch & now()
        Assert.equals(Timestamp.Epoch, 0 as Timestamp);
        const before = Date.now();
        const current = Timestamp.now();
        const after = Date.now();
        assert(Number.isInteger(current), "Expected Timestamp.now() to be an integer");
        assert(current >= before && current <= after, "Expected Timestamp.now() within Date.now() bounds");

        // 2. fromMilliseconds validation
        const zeroAttempt = Timestamp.fromMilliseconds(0);
        assert(zeroAttempt.isSuccess);
        Assert.equals(zeroAttempt.unwrap(), Timestamp.Epoch);

        const validMs = 1_700_000_000_000;
        const validAttempt = Timestamp.fromMilliseconds(validMs);
        assert(validAttempt.isSuccess);
        Assert.equals(validAttempt.unwrap(), validMs as Timestamp);

        for (const badMs of [-1, 1.5, NaN, Infinity, -Infinity]) {
            const failed = Timestamp.fromMilliseconds(badMs);
            assert(failed.isFailure, `Expected fromMilliseconds(${badMs}) to fail`);
            assert(failed.unwrapFailure() instanceof Error);
        }

        // 3. fromDate / toDate round-trip & invalid Date handling
        const sourceDate = new Date("2026-01-15T12:30:00.000Z");
        const fromDateAttempt = Timestamp.fromDate(sourceDate);
        assert(fromDateAttempt.isSuccess);
        const ts = fromDateAttempt.unwrap();
        Assert.equals(Timestamp.toDate(ts).getTime(), sourceDate.getTime());

        const invalidDateAttempt = Timestamp.fromDate(new Date("invalid"));
        assert(invalidDateAttempt.isFailure);

        // 4. Ordering comparison
        const earlier = Timestamp.fromMilliseconds(1000).unwrap();
        const later = Timestamp.fromMilliseconds(2000).unwrap();
        Assert.equals(Timestamp.compare(earlier, later), -1);
        Assert.equals(Timestamp.compare(later, earlier), 1);
        Assert.equals(Timestamp.compare(earlier, earlier), 0);
    });
});
