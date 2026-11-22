import { describe, test } from "bun:test";
import { Assert, assert } from "../../lib/assertions";
import { Guid } from "../../lib/common";
import { Format, Formatter } from "../../lib/formatting";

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

describe("Formatting Module — Contract & Integrated Pipeline Suite", () => {

    test("Indexed positional formatting contract (reordering, repetition, specifiers, and brace escaping)", () => {
        Assert.equals(
            Format.indexed("{1} before {0}, repeat={0}, escaped={{0}}", ["first", "second"]),
            "second before first, repeat=first, escaped={0}"
        );

        Assert.equals(
            Format.indexed("ID={0,5:D4}, Missing={2}", [42]),
            "ID= 0042, Missing={2}"
        );

        Assert.equals(
            Format.indexed("Missing={1}", ["only-one"], { onMissing: "empty" }),
            "Missing="
        );

        assertThrowsError(
            () => Format.indexed("{0} {1}", ["only-one"], { onMissing: "throw" }),
            "indexed out-of-bounds throw"
        );
    });

    test("Named positional formatting contract (structured logging left-to-right resolution)", () => {
        Assert.equals(
            Format.positional(
                "{Method} {Path} -> {Status} ({Payload}) {Missing}",
                ["POST", "/api/users", 201, { id: 7 }]
            ),
            'POST /api/users -> 201 ({"id":7}) {Missing}'
        );

        Assert.equals(
            Format.positional("Null={Value}, Escaped={{Brace}}", [null]),
            "Null=null, Escaped={Brace}"
        );
    });

    test("Named object formatting contract (field lookup, specifiers, null/undefined, circular fallback, and caseSensitivity)", () => {
        Assert.equals(
            Format.named(
                "User {User} (id={Id:D4}, total={Total,10:F2}, meta={Meta}, missing={Unknown}, undef={Undef})",
                {
                    User: "Ada",
                    Id: 42,
                    Total: 99.95,
                    Meta: { role: "admin" },
                    Undef: undefined,
                }
            ),
            'User Ada (id=0042, total=     99.95, meta={"role":"admin"}, missing={Unknown}, undef={Undef})'
        );

        // Case-sensitive by default
        Assert.equals(
            Format.named("Hello {user} / {USER}", { User: "Ada" }),
            "Hello {user} / {USER}"
        );

        // Case-insensitive when caseSensitive: false (with exact match still preferred if both exist)
        Assert.equals(
            Format.named("Hello {user} / {USER} / {Id:D4}", { User: "Ada", id: 7 }, { caseSensitive: false }),
            "Hello Ada / Ada / 0007"
        );
        Assert.equals(
            Format.named("{Name} vs {name}", { Name: "Upper", name: "lower" }, { caseSensitive: false }),
            "Upper vs lower"
        );

        const circular: Record<string, unknown> = { name: "loop" };
        circular.self = circular;
        Assert.equals(
            Format.named("Circular={Ref}", { Ref: circular }),
            "Circular=[object Object]"
        );
    });

    test("Unified Format.text() auto-detection and Formatter(options) factory contract", () => {
        // Auto-detects indexed positional
        Assert.equals(Format.text("{1}-{0}", "A", "B"), "B-A");
        // Auto-detects indexed positional even when single arg is an object
        Assert.equals(Format.text("Obj={0}", { ok: true }), 'Obj={"ok":true}');
        // Auto-detects named positional
        Assert.equals(Format.text("{User}@{Host}", "ada", "localhost"), "ada@localhost");
        // Auto-detects named object
        Assert.equals(Format.text("Hello {Name}!", { Name: "World" }), "Hello World!");

        // Configured Formatter factory
        const strictEmpty = Formatter({
            onMissing: "empty",
            caseSensitive: false,
            stringify: (v) => `[${String(v)}]`,
        });

        Assert.equals(strictEmpty.indexed("{0}-{1}", "x"), "[x]-");
        Assert.equals(strictEmpty.positional("{A}-{B}", "x"), "[x]-");
        Assert.equals(strictEmpty.named("{a}-{b}", { A: "x" }), "[x]-");
        Assert.equals(strictEmpty.text("{a}-{b}", { A: "x" }), "[x]-");
    });

    test("Alignment, standard numeric specifiers (D, F, N, P, X/x, C), and FormatProvider decorator contract", () => {
        // Alignment (positive = right-padStart, negative = left-padEnd)
        Assert.equals(
            Format.named("|{Left,-6}|{Right,6}|", { Left: "ab", Right: 42 }),
            "|ab    |    42|"
        );

        // Standard numeric specifiers with deterministic en-US locale & USD currency
        const usFormatter = Formatter({ locale: "en-US", currency: "USD" });
        Assert.equals(usFormatter.named("{d:D4} {neg:D3}", { d: 42, neg: -7 }), "0042 -007");
        Assert.equals(usFormatter.named("{f:F2}", { f: 3.1 }), "3.10");
        Assert.equals(usFormatter.named("{n:N0}", { n: 1234567 }), "1,234,567");
        Assert.equals(usFormatter.named("{p:P1}", { p: 0.725 }), "72.5%");
        Assert.equals(usFormatter.named("{hi:X4} {lo:x2}", { hi: 255, lo: 10 }), "00FF 0a");
        Assert.equals(usFormatter.named("{c,10:C2}", { c: 99.95 }), "    $99.95");

        // FormatProvider decorator wrapping defaultProvider
        const customFormatter = Formatter({
            locale: "en-US",
            formatProvider: (defaultProvider) => (value, format) => {
                if (value instanceof Date && format === "iso-date") {
                    return value.toISOString().slice(0, 10);
                }
                return defaultProvider(value, format);
            },
        });

        Assert.equals(
            customFormatter.named("Date={When:iso-date}, Id={Id:D4}, Raw={Other:custom}", {
                When: new Date("2026-11-21T12:00:00.000Z"),
                Id: 7,
                Other: "ok",
            }),
            "Date=2026-11-21, Id=0007, Raw=ok"
        );
    });

    test("Formattable.format protocol integrates Guid .NET format specifiers across indexed, positional, and named modes", () => {
        const guid = Guid.parse("a1b2c3d4-e5f6-4789-abcd-0123456789ef").unwrap();

        Assert.equals(Format.text("{0}", guid), "a1b2c3d4-e5f6-4789-abcd-0123456789ef");
        Assert.equals(Format.text("{0:N}", guid), "a1b2c3d4e5f64789abcd0123456789ef");
        Assert.equals(Format.text("{0:B}", guid), "{a1b2c3d4-e5f6-4789-abcd-0123456789ef}");
        Assert.equals(Format.text("{0:P}", guid), "(a1b2c3d4-e5f6-4789-abcd-0123456789ef)");
        Assert.equals(
            Format.text("{0:X}", guid),
            "{0xa1b2c3d4,0xe5f6,0x4789,{0xab,0xcd,0x01,0x23,0x45,0x67,0x89,0xef}}"
        );
        Assert.equals(Format.text("ID={id:N}", guid), "ID=a1b2c3d4e5f64789abcd0123456789ef");
        Assert.equals(Format.text("ID={Id:B}", { Id: guid }), "ID={a1b2c3d4-e5f6-4789-abcd-0123456789ef}");
    });
});
