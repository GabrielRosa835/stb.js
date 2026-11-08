import { describe, test } from "bun:test";
import { Assert, assert, assertFalse, Check } from "../../lib/assertions";
import { Attempt, CompositeException, Exception, Maybe, Results } from "../../lib/results";

describe("Results Module — Contract & Integrated Pipeline Suite", () => {

    test("Synchronous end-to-end pipeline: perhaps -> filter -> map/mapEmpty -> bind/bindEmpty -> toAttempt -> bind/bindFailure -> toMaybe/toMaybeFailure -> unwrap/either", () => {
        type RawConfig = { host?: string; port?: number };
        const trace: string[] = [];

        const processConfig = (input: RawConfig | null | undefined): Attempt<string, Exception> =>
            Results.perhaps(input)
                .peek(() => trace.push("input:present"))
                .peekEmpty(() => trace.push("input:empty"))
                .mapEmpty(() => ({ host: "localhost", port: 8080 }))
                .filter(cfg => Check.isNotNullOrEmpty(cfg.host))
                .bind(cfg => cfg.port && cfg.port > 0
                    ? Results.some({ host: cfg.host!, port: cfg.port })
                    : Results.empty<{ host: string; port: number }>()
                )
                .bindEmpty(() => Results.some({ host: "fallback.local", port: 3000 }))
                .toAttempt(() => new Exception("Invalid configuration", undefined, "CFG_INVALID"))
                .map(cfg => `${cfg.host}:${cfg.port}`)
                .bind(endpoint => endpoint.startsWith("forbidden")
                    ? Results.failure<string, Exception>(new Exception("Forbidden host", undefined, "CFG_FORBIDDEN"))
                    : Results.success<string, Exception>(`https://${endpoint}`)
                );

        // 1. Valid input flows through present & success branches
        const validOutcome = processConfig({ host: "api.stb.local", port: 443 });
        assert(validOutcome.isSuccess, "Expected valid configuration to succeed");
        assertFalse(validOutcome.isFailure);
        Assert.equals(validOutcome.unwrap(), "https://api.stb.local:443");
        Assert.equals(validOutcome.unwrapFailureOr(new Exception("none")).message, "none");
        Assert.equals(validOutcome.toMaybe().unwrap(), "https://api.stb.local:443");
        assert(validOutcome.toMaybeFailure().isEmpty);

        // 2. Null input recovers via mapEmpty, while invalid port recovers via bindEmpty
        const recoveredFromNull = processConfig(null);
        Assert.equals(recoveredFromNull.unwrap(), "https://localhost:8080");

        const recoveredFromBadPort = processConfig({ host: "api.stb.local", port: -1 });
        Assert.equals(recoveredFromBadPort.unwrap(), "https://fallback.local:3000");

        // 3. Domain failure propagates through Attempt and can be recovered via bindFailure or inspected via toMaybeFailure
        const forbiddenOutcome = processConfig({ host: "forbidden.stb.local", port: 8080 });
        assert(forbiddenOutcome.isFailure, "Expected forbidden host to fail");
        Assert.equals(forbiddenOutcome.unwrapFailure().code, "CFG_FORBIDDEN");
        Assert.equals(forbiddenOutcome.unwrapOr("https://default.local"), "https://default.local");
        Assert.equals(forbiddenOutcome.unwrapOr(() => "https://lazy.local"), "https://lazy.local");
        assert(forbiddenOutcome.toMaybe().isEmpty);
        Assert.equals(forbiddenOutcome.toMaybeFailure().unwrap().code, "CFG_FORBIDDEN");

        const recoveredAttempt = forbiddenOutcome
            .mapFailure(err => new Exception(`Wrapped: ${err.message}`, err, "CFG_WRAPPED"))
            .bindFailure(err => Results.success<string, Exception>(`https://recovered.local?reason=${err.code}`));

        Assert.equals(
            recoveredAttempt.either(s => s, f => f.message),
            "https://recovered.local?reason=CFG_WRAPPED"
        );
        Assert.equals(trace.join(","), "input:present,input:empty,input:present,input:present");
    });

    test("Asynchronous pipeline: mapAsync, mapEmptyAsync, bindAsync, bindEmptyAsync, toAttemptAsync, mapFailureAsync, bindFailureAsync, and peek*Async", async () => {
        const events: string[] = [];

        const resolveUserSession = async (token: string | null): Promise<Attempt<{ user: string; role: string }, Exception>> => {
            const maybeToken = await Results.perhaps(token)
                .peekAsync(async t => { events.push(`token:${t}`); })
                .then(m => m.peekEmptyAsync(async () => { events.push("token:missing"); }))
                .then(m => m.mapEmptyAsync(async () => "guest-token"))
                .then(m => m.mapAsync(async t => t.trim()))
                .then(m => m.bindAsync(async t => t === "expired" ? Results.empty<string>() : Results.some(t)))
                .then(m => m.bindEmptyAsync(async () => Results.empty<string>()));

            const attemptToken = await maybeToken.toAttemptAsync(
                async () => new Exception("Session expired", undefined, "AUTH_EXPIRED")
            );

            return await attemptToken
                .mapAsync(async validToken => ({
                    user: validToken === "guest-token" ? "anonymous" : `user(${validToken})`,
                    role: validToken === "guest-token" ? "guest" : "member",
                }))
                .then(a => a.peekAsync(async session => { events.push(`session:${session.user}`); }))
                .then(a => a.peekFailureAsync(async err => { events.push(`error:${err.code}`); }))
                .then(a => a.mapFailureAsync(async err => new Exception(`[Async] ${err.message}`, err, err.code)));
        };

        const activeSession = await resolveUserSession("  alice  ");
        assert(activeSession.isSuccess);
        Assert.equals(activeSession.unwrap().user, "user(alice)");
        Assert.equals(activeSession.unwrap().role, "member");

        const guestSession = await resolveUserSession(null);
        assert(guestSession.isSuccess);
        Assert.equals(guestSession.unwrap().user, "anonymous");
        Assert.equals(guestSession.unwrap().role, "guest");

        const expiredSession = await resolveUserSession("expired");
        assert(expiredSession.isFailure);
        Assert.equals(expiredSession.unwrapFailure().code, "AUTH_EXPIRED");
        Assert.equals(expiredSession.unwrapFailure().message, "[Async] Session expired");

        const recoveredExpired = await expiredSession.bindFailureAsync(async err =>
            Results.success({ user: "fallback-user", role: `recovered(${err.code})` })
        );
        Assert.equals(recoveredExpired.unwrap().role, "recovered(AUTH_EXPIRED)");
        Assert.equals(
            events.join(" | "),
            "token:  alice   | session:user(alice) | token:missing | session:anonymous | token:expired | error:AUTH_EXPIRED"
        );
    });

    test("Merging contract: Maybe (merge, mergeEmpty) and Attempt (merge, mergeFailure) with combiners, prev providers, and CompositeException aggregation", async () => {
        // 1. Maybe.merge & Maybe.mergeEmpty (sync & async)
        const primary = Results.some({ retries: 3 });
        const secondary = Results.some({ timeout: 1000 });
        const empty = Results.empty<{ retries: number }>();

        // Default merge preserves original instance when both are present, or picks candidate when original is empty
        Assert.equals(primary.merge(secondary), primary);
        Assert.equals(primary.merge(empty), primary);
        Assert.equals(empty.merge(primary), primary);

        // Combiner merges values; provider receives previous value (or undefined when empty)
        const combinedMaybe = primary.merge(
            prev => {
                Assert.isNotNull(prev);
                return Results.some({ maxDelay: prev.retries * 500 });
            },
            (orig, next) => ({ ...orig, ...next })
        );
        Assert.equals((combinedMaybe.unwrap() as any).retries, 3);
        Assert.equals((combinedMaybe.unwrap() as any).maxDelay, 1500);

        const asyncCombinedMaybe = await empty.mergeAsync(
            async prev => {
                Assert.isNull(prev);
                return Results.some({ retries: 5 });
            },
            async (orig, next) => ({ retries: orig.retries + next.retries })
        );
        Assert.equals(asyncCombinedMaybe.unwrap().retries, 5);

        // mergeEmpty picks empty candidate when available
        Assert.equals(primary.mergeEmpty(secondary), primary);
        assert(primary.mergeEmpty(empty).isEmpty);
        assert((await primary.mergeEmptyAsync(async () => Results.empty())).isEmpty);

        // 2. Attempt.merge & Attempt.mergeFailure with Error aggregation into CompositeException
        const okA = Results.success<number, Error>(10);
        const okB = Results.success<number, Error>(25);
        const failErr1 = Results.failure<number, Error>(new Exception("DB timeout", undefined, "ERR_DB"));
        const failErr2 = Results.failure<number, Error>(new Exception("Cache miss", undefined, "ERR_CACHE"));
        const failErr3 = Results.failure<number, Error>(new Exception("Replica down", undefined, "ERR_REPLICA"));

        // Default merge keeps original when both succeed, or picks successful candidate when original fails
        Assert.equals(okA.merge(okB), okA);
        Assert.equals(okA.merge(failErr1), okA);
        Assert.equals(failErr1.merge(okB), okB);

        // Combiner merges both successful values
        const mergedSum = await okA.mergeAsync(
            async prev => Results.success<number, Error>((prev ?? 0) * 2),
            async (a, b) => a + b
        );
        Assert.equals(mergedSum.unwrap(), 30);

        // Merging multiple Error failures aggregates and flattens them into a single CompositeException
        const aggregatedFailure = failErr1.merge(failErr2).merge(failErr3);
        assert(aggregatedFailure.isFailure);
        const composite = aggregatedFailure.unwrapFailure();
        assert(composite instanceof CompositeException, "Expected failure to be a CompositeException");
        Assert.equals((composite as CompositeException).code, CompositeException.Code);
        Assert.equals((composite as CompositeException).innerErrors.length, 3);
        Assert.equals(
            (composite as CompositeException).innerErrors.map(e => e.message).join(" -> "),
            "DB timeout -> Cache miss -> Replica down"
        );

        // Non-Error failures fall back to keeping the original failure unless a custom merger is provided
        const codeFail1 = Results.failure<number, string>("E_FIRST");
        const codeFail2 = Results.failure<number, string>("E_SECOND");
        Assert.equals(codeFail1.merge(codeFail2), codeFail1);

        // mergeFailure picks failure over success, and combines dual failures via custom merger or CompositeException
        Assert.equals(okA.mergeFailure(failErr1), failErr1);
        Assert.equals(failErr1.mergeFailure(okA), failErr1);
        Assert.equals(okA.mergeFailure(okB), okA);

        const customFailureMerged = await codeFail1.mergeFailureAsync(
            async prev => Results.failure<number, string>(`${prev}_RETRY_FAILED`),
            async (orig, next) => `${orig} + ${next}`
        );
        Assert.equals(customFailureMerged.unwrapFailure(), "E_FIRST + E_FIRST_RETRY_FAILED");
    });

    test("Referential identity & boundary contracts: peek*, filter, and throwing unwrappers", () => {
        const someObj = Results.some({ id: 1 });
        const noneObj = Results.empty<{ id: number }>();
        const successObj = Results.success<{ id: number }, string>({ id: 1 });
        const failureObj = Results.failure<{ id: number }, string>("failed");

        // Referential identity is preserved on no-op / inspection operations
        Assert.equals(someObj.peek(() => {}), someObj);
        Assert.equals(someObj.peekEmpty(() => {}), someObj);
        Assert.equals(someObj.filter(v => v.id === 1), someObj);
        Assert.equals(noneObj, Results.empty());

        Assert.equals(successObj.peek(() => {}), successObj);
        Assert.equals(successObj.peekFailure(() => {}), successObj);
        Assert.equals(failureObj.peek(() => {}), failureObj);
        Assert.equals(failureObj.peekFailure(() => {}), failureObj);

        // Boundary throwing contracts
        let maybeThrew = false;
        try {
            noneObj.unwrap();
        } catch {
            maybeThrew = true;
        }
        assert(maybeThrew, "Expected unwrap() on empty Maybe to throw");

        let attemptUnwrapThrew = false;
        try {
            failureObj.unwrap();
        } catch (err) {
            attemptUnwrapThrew = err === "failed";
        }
        assert(attemptUnwrapThrew, "Expected unwrap() on failed Attempt to throw its failure value");

        let attemptUnwrapFailureThrew = false;
        try {
            successObj.unwrapFailure();
        } catch {
            attemptUnwrapFailureThrew = true;
        }
        assert(attemptUnwrapFailureThrew, "Expected unwrapFailure() on successful Attempt to throw");
    });
});
