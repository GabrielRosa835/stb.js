import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { Validate, Validation } from "../../lib/validation";

describe("Validation Module — Contract & Integrated Schema Suite", () => {

    test("Deeply nested domain validation & path composition contract (all, first, filter, field, forEach, select)", () => {
        type OrderItem = {
            sku: string;
            quantity: number;
            tags: string[];
        };

        type CheckoutPayload = {
            customer: {
                username: string;
                email: string;
                ip: string;
                role: string;
            };
            items: OrderItem[];
            couponCode?: string | null;
        };

        const validateOrderItem = Validate.all<OrderItem>(
            Validate.field("sku", Validate.first(
                Validate.required(),
                Validate.notEmpty(),
                Validate.length({ min: 4, max: 12 })
            )),
            Validate.field("quantity", Validate.all(
                Validate.required(),
                Validate.inRange({ min: 1, max: 100 })
            )),
            Validate.field("tags", Validate.all(
                Validate.notEmpty(),
                Validate.forEach(Validate.notEmpty())
            ))
        );

        const validateCheckout = Validate.all<CheckoutPayload>(
            Validate.field("customer", Validate.all(
                Validate.required(),
                Validate.field("username", Validate.all(
                    Validate.required(),
                    Validate.length({ min: 3, max: 20 }),
                    Validate.noneOf(["admin", "root", "system"])
                )),
                Validate.field("email", Validate.all(
                    Validate.required(),
                    Validate.email()
                )),
                Validate.field("ip", Validate.all(
                    Validate.required(),
                    Validate.ipAddress()
                )),
                Validate.field("role", Validate.oneOf(["buyer", "vip"]))
            )),
            Validate.field("items", Validate.all(
                Validate.required(),
                Validate.length({ min: 1, max: 5 }),
                Validate.forEach(validateOrderItem)
            )),
            Validate.field("couponCode", Validate.length({ min: 5, max: 10 })),
            Validate.select(
                payload => payload.items.reduce((sum, item) => sum + item.quantity, 0),
                Validate.inRange({ min: 1, max: 50 }),
                "summary.totalQuantity"
            )
        );

        // 1. Valid payload passes with zero errors
        const validOrder: CheckoutPayload = {
            customer: {
                username: "gabriel",
                email: "gabriel@stb.dev",
                ip: "192.168.1.10",
                role: "vip",
            },
            items: [
                { sku: "BOOK-01", quantity: 2, tags: ["programming", "ts"] },
                { sku: "MUGG-99", quantity: 1, tags: ["merch"] },
            ],
            couponCode: null, // Optional field: null is ignored by non-required validators
        };

        const validResult = validateCheckout(validOrder);
        assert(validResult.isValid, "Expected valid checkout payload to pass validation");
        Assert.equals(validResult.errors.length, 0);

        // 2. Invalid payload aggregates property paths, attempted values, and validator error codes
        const invalidOrder: CheckoutPayload = {
            customer: {
                username: "root", // Forbidden by noneOf
                email: "invalid-email",
                ip: "999.999.999.999",
                role: "guest", // Not in oneOf(["buyer", "vip"])
            },
            items: [
                {
                    sku: "   ", // Fails notEmpty in Validate.first (short-circuits before length)
                    quantity: 60, // Valid individually (<= 100), but triggers summary.totalQuantity > 50
                    tags: ["valid", ""], // Second tag fails forEach(notEmpty)
                },
            ],
            couponCode: "ABC", // Fails length({ min: 5, max: 10 })
        };

        const invalidResult = validateCheckout(invalidOrder);
        assertFalse(invalidResult.isValid, "Expected invalid checkout payload to fail validation");

        const byProp = new Map(invalidResult.errors.map(e => [e.property, e]));

        Assert.equals(byProp.get("customer.username")?.code, Validate.noneOf.CODE);
        Assert.equals(byProp.get("customer.username")?.attempted, "root");

        Assert.equals(byProp.get("customer.email")?.code, Validate.email.CODE);
        Assert.equals(byProp.get("customer.ip")?.code, Validate.ipAddress.CODE);
        Assert.equals(byProp.get("customer.role")?.code, Validate.oneOf.CODE);

        // Validate.first short-circuited on notEmpty, so only 1 error is emitted for items.[0].sku
        const skuErrors = invalidResult.errors.filter(e => e.property === "items.[0].sku");
        Assert.equals(skuErrors.length, 1);
        Assert.equals(skuErrors[0].code, Validate.notEmpty.CODE);

        Assert.equals(byProp.get("items.[0].tags.[1]")?.code, Validate.notEmpty.CODE);
        Assert.equals(byProp.get("couponCode")?.code, Validate.length.CODE);
        Assert.equals(byProp.get("summary.totalQuantity")?.code, Validate.inRange.CODE);
        Assert.equals(byProp.get("summary.totalQuantity")?.attempted, 60);
    });

    test("Context pipeline contract: MessageFormatter -> ErrorInterceptor -> ResultInterceptor, filter, and Unsubscriber isolation", () => {
        const pipelineSteps: string[] = [];
        const customCtx = Validation.createContext({ locale: "pt-BR", tenant: "acme" });

        Assert.equals((customCtx.state as any).locale, "pt-BR");

        // 1. Register formatter -> error interceptor -> result interceptor
        const unsubFormatter = customCtx.addFormatter(err => {
            pipelineSteps.push(`format:${err.code}`);
            if (err.code === Validate.required.CODE) {
                return `Campo obrigatório: ${err.property ?? "raiz"}`;
            }
        });

        const unsubError = customCtx.addErrorInterceptor(err => {
            pipelineSteps.push(`error:${err.code}:${err.message}`);
            if (err.code === Validate.length.CODE) {
                return {
                    ...err,
                    severity: "warning",
                    state: { downgraded: true },
                };
            }
        });

        const unsubResult = customCtx.addResultInterceptor(res => {
            pipelineSteps.push(`result:count=${res.errors.length}`);
            return res;
        });

        type Profile = { name: string | null; bio: string };
        const validateProfile = Validate.all<Profile>(
            Validate.field("name", Validate.required()),
            Validate.field("bio", Validate.length({ min: 10 }))
        );

        const result = validateProfile({ name: null, bio: "short" }, customCtx);
        assertFalse(result.isValid);
        Assert.equals(result.errors.length, 2);

        const nameError = result.errors.find(e => e.property === "name")!;
        const bioError = result.errors.find(e => e.property === "bio")!;

        Assert.equals(nameError.message, "Campo obrigatório: name");
        Assert.equals(nameError.severity, "error");

        Assert.equals(bioError.severity, "warning");
        Assert.equals((bioError.state as any)?.downgraded, true);

        // Verify Validate.filter can filter out warning-severity errors
        const errorsOnlyValidator = Validate.filter<Profile>(
            err => err.severity === "error",
            validateProfile
        );
        const filteredResult = errorsOnlyValidator({ name: "Alice", bio: "short" }, customCtx);
        assert(filteredResult.isValid, "Expected warning-only errors to be filtered out");

        // Verify unsubscribers cleanly detach interceptors and formatters
        unsubFormatter();
        unsubError();
        unsubResult();
        pipelineSteps.length = 0;

        const afterUnsub = validateProfile({ name: null, bio: "short" }, customCtx);
        Assert.equals(pipelineSteps.length, 0);
        Assert.equals(afterUnsub.errors.find(e => e.property === "bio")?.severity, "error");
    });

    test("Custom EqualityComparer in oneOf/noneOf and IPv6/numeric boundary contracts", () => {
        type Tag = { id: number; label: string };
        const tagById = (a: Tag, b: Tag) => a.id === b.id;

        const allowedTags: Tag[] = [{ id: 1, label: "core" }, { id: 2, label: "infra" }];
        const forbiddenTags: Tag[] = [{ id: 99, label: "deprecated" }];

        const validateTag = Validate.all<Tag>(
            Validate.oneOf(allowedTags, tagById),
            Validate.noneOf(forbiddenTags, tagById)
        );

        // Distinct object reference with matching id=1 is accepted by oneOf and not in forbiddenTags
        assert(validateTag({ id: 1, label: "core-renamed" }).isValid);

        // Distinct object reference with id=99 is rejected by noneOf (and oneOf)
        const forbiddenCheck = Validate.noneOf(forbiddenTags, tagById)({ id: 99, label: "different-ref" });
        assertFalse(forbiddenCheck.isValid);
        Assert.equals(forbiddenCheck.errors[0].code, Validate.noneOf.CODE);

        // IPv6 and NaN boundaries
        assert(Validate.ipAddress()("2001:0db8:85a3:0000:0000:8a2e:0370:7334").isValid);
        assert(Validate.ipAddress()("::1").isValid);
        assertFalse(Validate.ipAddress()("not-an-ip").isValid);
        assert(Validate.inRange({ min: 0, max: 10 })(Number.NaN).isValid);
    });
});
