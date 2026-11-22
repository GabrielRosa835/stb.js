import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import {
    ConsoleLogger,
    ExtendedLogger,
    GroupLogger,
    Log,
    LoggerFactory,
    LoggerProvider,
    LogLevel,
    LogTo,
    MessageFormatter,
    NoOpLogger,
    StateLogger,
} from "../../lib/logging";

type CapturedEntry = {
    category: string;
    level: LogLevel;
    formatted: string;
    error: Error | null;
    activeScopes: unknown[];
    rawState: unknown;
};

function createMemoryProvider(minLevel: LogLevel, sink: CapturedEntry[], scopeTrace?: string[]): LoggerProvider {
    return <Category extends string>(category: Category): StateLogger<Category> => {
        const scopes: unknown[] = [];
        return {
            category,
            beginScope<State>(state: State): StateLogger.EndScope {
                scopes.push(state);
                scopeTrace?.push(`enter:${category}:${typeof state === "object" && state !== null && "message" in state ? (state as any).message : String(state)}`);
                return () => {
                    scopes.pop();
                    scopeTrace?.push(`exit:${category}:${typeof state === "object" && state !== null && "message" in state ? (state as any).message : String(state)}`);
                };
            },
            isEnabled(level: LogLevel): boolean {
                return LogLevel.compare(level, minLevel) >= 0;
            },
            log<State>(level: LogLevel, state: State, error: Error | null, formatter: MessageFormatter<State>): void {
                if (!this.isEnabled(level)) return;
                sink.push({
                    category,
                    level,
                    formatted: formatter(state, error),
                    error,
                    activeScopes: [...scopes],
                    rawState: state,
                });
            },
        };
    };
}

describe("Logging Module — Contract & Integrated Pipeline Suite", () => {

    test("Multi-provider broadcasting, severity filtering, and global Log facade contract", () => {
        const auditEntries: CapturedEntry[] = [];
        const alertEntries: CapturedEntry[] = [];

        // Before configuration, Log.logger defaults to NoOpLogger and safely discards all calls
        Log.logger = new NoOpLogger("Global");
        assertFalse(Log.logger.isEnabled(LogLevel.Fatal));
        Log.info("Ignored before setup");
        Log.error(new Error("Ignored error"), "Ignored error message");

        // Configure LoggerFactory.Default with two heterogeneous providers:
        // 1. Audit provider (Info and above)
        // 2. Alert provider (Error and above)
        const appLogger = LoggerFactory.Default("OrderService", [
            createMemoryProvider(LogLevel.Info, auditEntries),
            createMemoryProvider(LogLevel.Error, alertEntries),
        ]);

        Assert.equals(appLogger.category, "OrderService");
        assertFalse(appLogger.isEnabled(LogLevel.Trace));
        assertFalse(appLogger.isEnabled(LogLevel.Debug));
        assert(appLogger.isEnabled(LogLevel.Info));
        assert(appLogger.isEnabled(LogLevel.Error));

        Log.logger = appLogger;

        try {
            // Trace and Debug are below both providers' thresholds
            Log.trace("Tracing step {0}", 1);
            Log.debug("Debugging order {OrderId}", { OrderId: 100 });

            // Info and Warning are captured only by auditEntries
            Log.info("Order {OrderId} created by {User}", { OrderId: 100, User: "alice" });
            Log.warning("Order {0} retry attempt {1}", 100, 2);
            Log.message(LogLevel.Info, "Explicit message for {0}", "OrderService");

            // Error and Fatal (with and without Error instances) are captured by BOTH providers
            const dbError = new Error("Connection reset");
            Log.error(dbError, "Failed to persist order {OrderId}", { OrderId: 100 });
            Log.error("Validation error on order {0}", 100);
            Log.fatal(new Error("Out of memory"), "Worker crashed on shard {Shard}", { Shard: "eu-west-1" });
            Log.fatal("Unrecoverable state");

            Assert.equals(auditEntries.length, 7);
            Assert.equals(alertEntries.length, 4);

            Assert.equals(auditEntries[0].level, LogLevel.Info);
            Assert.equals(auditEntries[0].formatted, "Order 100 created by alice");
            Assert.isNull(auditEntries[0].error);

            Assert.equals(auditEntries[1].level, LogLevel.Warning);
            Assert.equals(auditEntries[1].formatted, "Order 100 retry attempt 2");

            Assert.equals(auditEntries[2].formatted, "Explicit message for OrderService");

            // Verify Error attachment and formatting on alertEntries
            Assert.equals(alertEntries[0].level, LogLevel.Error);
            Assert.equals(alertEntries[0].error, dbError);
            assert(alertEntries[0].formatted.startsWith("Failed to persist order 100\n"));
            assert(alertEntries[0].formatted.includes("Connection reset"));

            Assert.equals(alertEntries[1].level, LogLevel.Error);
            Assert.isNull(alertEntries[1].error);
            Assert.equals(alertEntries[1].formatted, "Validation error on order 100");

            Assert.equals(alertEntries[2].level, LogLevel.Fatal);
            Assert.isNotNull(alertEntries[2].error);
            assert(alertEntries[2].formatted.startsWith("Worker crashed on shard eu-west-1\n"));

            Assert.equals(alertEntries[3].level, LogLevel.Fatal);
            Assert.equals(alertEntries[3].formatted, "Unrecoverable state");
        } finally {
            Log.logger = new NoOpLogger("Global");
        }
    });

    test("Template interpolation (MessageFormatter.Default & Generic) and structured state logging contract", () => {
        const entries: CapturedEntry[] = [];
        const logger = LoggerFactory.Default("FormatterTest", [
            createMemoryProvider(LogLevel.Trace, entries),
        ]);

        // 1. Positional interpolation with out-of-bounds preservation, null, and object serialization
        logger.logInfo("Values: {0}, {1}, {2}, {3}", "text", null, { nested: true });
        Assert.equals(entries[0].formatted, 'Values: text, null, {"nested":true}, {3}');

        // 2. Named interpolation with .NET format/alignment specifiers, missing key preservation, and escaped braces
        logger.logDebug(
            "Payload {{ id: {Id:D4}, total: {Total,10:F2}, missing: {UnknownKey} }}",
            { Id: 42, Total: 99.95 }
        );
        Assert.equals(entries[1].formatted, "Payload { id: 0042, total:      99.95, missing: {UnknownKey} }");

        // 3. Raw structured state logging via logger.log(level, state, error, formatter)
        logger.log(
            LogLevel.Info,
            { event: "metric_snapshot", cpu: 0.72 },
            null,
            (state) => `METRIC:${state.event}=${state.cpu}`
        );
        Assert.equals(entries[2].formatted, "METRIC:metric_snapshot=0.72");

        // 4. MessageFormatter.Generic fallback on structured state
        Assert.equals(
            MessageFormatter.Generic({ status: "ok" }, null),
            '{"status":"ok"}'
        );
        Assert.equals(MessageFormatter.Generic("plain-state", null), "plain-state");
    });

    test("Hierarchical scope lifecycle (beginScope) and single-entry message scoping contract", () => {
        const entries: CapturedEntry[] = [];
        const scopeTrace: string[] = [];

        const logger = LoggerFactory.Default("ScopedCategory", [
            createMemoryProvider(LogLevel.Info, entries, scopeTrace),
        ]);

        const endOuterScope = logger.beginScope("tx:1001");
        const endInnerScope = logger.beginScope("step:charge");

        logger.logInfo("Charging customer {0}", "cust_9");

        endInnerScope();
        endOuterScope();

        Assert.equals(entries.length, 1);
        // While logging, activeScopes contains the two manual scopes plus the single automatic LogMessage scope
        Assert.equals(entries[0].activeScopes.length, 3);
        Assert.equals(entries[0].activeScopes[0], "tx:1001");
        Assert.equals(entries[0].activeScopes[1], "step:charge");

        // Verify strict LIFO scope enter/exit without duplicate message scopes
        Assert.equals(
            scopeTrace.join(" -> "),
            "enter:ScopedCategory:tx:1001 -> enter:ScopedCategory:step:charge -> enter:ScopedCategory:Charging customer {0} -> exit:ScopedCategory:Charging customer {0} -> exit:ScopedCategory:step:charge -> exit:ScopedCategory:tx:1001"
        );
    });

    test("LogLevel ordering, display formatting, and ConsoleLogger (LogTo.Console) routing contract", () => {
        const levels: LogLevel[] = [
            LogLevel.Trace,
            LogLevel.Debug,
            LogLevel.Info,
            LogLevel.Warning,
            LogLevel.Error,
            LogLevel.Fatal,
        ];
        const expectedDisplays = ["TRC", "DBG", "INF", "WAR", "ERR", "FTL"];

        for (let i = 0; i < levels.length; i++) {
            Assert.equals(LogLevel.display(levels[i]), expectedDisplays[i]);
            Assert.equals(LogLevel.value(levels[i]), i);
            Assert.equals(LogLevel.compare(levels[i], levels[i]), 0);
            if (i > 0) {
                Assert.isGreaterThan(LogLevel.compare(levels[i], levels[i - 1]), 0);
                Assert.isSmallerThan(LogLevel.compare(levels[i - 1], levels[i]), 0);
            }
        }

        // Verify ConsoleLogger stream routing and threshold enforcement
        const consoleCalls: { stream: string; text: string }[] = [];
        const origDebug = console.debug;
        const origInfo = console.info;
        const origWarn = console.warn;
        const origError = console.error;

        console.debug = (msg: string) => consoleCalls.push({ stream: "debug", text: msg });
        console.info = (msg: string) => consoleCalls.push({ stream: "info", text: msg });
        console.warn = (msg: string) => consoleCalls.push({ stream: "warn", text: msg });
        console.error = (msg: string) => consoleCalls.push({ stream: "error", text: msg });

        try {
            const consoleLogger = new ExtendedLogger(
                new GroupLogger("Gateway", [LogTo.Console(LogLevel.Debug)("Gateway")])
            );

            // Trace is filtered out by minLevel = Debug
            consoleLogger.logTrace("hidden trace");
            consoleLogger.logDebug("debug ping");
            consoleLogger.logInfo("info ready");
            consoleLogger.logWarning("warn slow");
            consoleLogger.logError("error timeout");
            consoleLogger.logFatal("fatal crash");

            Assert.equals(consoleCalls.length, 5);
            Assert.equals(consoleCalls[0].stream, "debug");
            assert(consoleCalls[0].text.includes("[DBG][Gateway] debug ping"));

            Assert.equals(consoleCalls[1].stream, "info");
            assert(consoleCalls[1].text.includes("[INF][Gateway] info ready"));

            Assert.equals(consoleCalls[2].stream, "warn");
            assert(consoleCalls[2].text.includes("[WAR][Gateway] warn slow"));

            Assert.equals(consoleCalls[3].stream, "error");
            assert(consoleCalls[3].text.includes("[ERR][Gateway] error timeout"));

            Assert.equals(consoleCalls[4].stream, "error");
            assert(consoleCalls[4].text.includes("[FTL][Gateway] fatal crash"));
        } finally {
            console.debug = origDebug;
            console.info = origInfo;
            console.warn = origWarn;
            console.error = origError;
        }
    });
});
