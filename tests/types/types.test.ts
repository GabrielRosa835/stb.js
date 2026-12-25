import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { Type, TypeMetadata, TypeRegistry, type Typed } from "../../lib/types";

function expectThrowsTypeError(action: () => unknown, context: string): void
{
    let caught: unknown = null;
    try
    {
        action();
    }
    catch (err)
    {
        caught = err;
    }
    assert(caught instanceof TypeError, `Expected TypeError for ${context}, got: ${String(caught)}`);
}

function expectThrowsError(action: () => unknown, context: string): void
{
    let caught: unknown = null;
    try
    {
        action();
    }
    catch (err)
    {
        caught = err;
    }
    assert(caught instanceof Error, `Expected Error for ${context}, got: ${String(caught)}`);
}

describe("Types Module — Runtime Type Tokens, TypeMetadata DAG & Scoped TypeRegistry Suite", () =>
{
    test("Primitives & root hierarchy contract (Type.any <- Type.unknown <- primitives & Type.object <- Type.function / built-ins)", () =>
    {
        // Root hierarchy: Type.any has no supertypes; Type.unknown extends Type.any
        const anyMeta = Assert.isNotNull(TypeMetadata.get(Type.any));
        const unknownMeta = Assert.isNotNull(TypeMetadata.get(Type.unknown));
        const objectMeta = Assert.isNotNull(TypeMetadata.get(Type.object));
        const functionMeta = Assert.isNotNull(TypeMetadata.get(Type.function));

        Assert.equals(anyMeta.name, "any");
        Assert.equals(anyMeta.supertypes.size, 0);
        Assert.equals(unknownMeta.name, "unknown");
        Assert.equals(TypeMetadata.supertypes(Type.unknown).length, 1);
        Assert.equals(TypeMetadata.supertypes(Type.unknown)[0], Type.any);
        Assert.equals(TypeMetadata.supertypes(Type.object)[0], Type.unknown);
        Assert.equals(TypeMetadata.supertypes(Type.function)[0], Type.object);
        assert(objectMeta.subtypes.has(functionMeta));
        assert(anyMeta.subtypes.has(unknownMeta));

        // Type.function is a subtype of Type.object -> Type.unknown -> Type.any
        assert(Type.isAssignableTo(Type.function, Type.object));
        assert(Type.isAssignableTo(Type.function, Type.unknown));
        assert(Type.isAssignableTo(Type.function, Type.any));
        assert(Type.isAssignableFrom(Type.object, Type.function));
        assertFalse(Type.isAssignableTo(Type.object, Type.function));

        const fnAncestors = TypeMetadata.ancestors(Type.function);
        Assert.equals(fnAncestors.length, 4);
        Assert.equals(fnAncestors[0], Type.function);
        Assert.equals(fnAncestors[1], Type.object);
        Assert.equals(fnAncestors[2], Type.unknown);
        Assert.equals(fnAncestors[3], Type.any);

        // Built-in objects sit beneath Type.object
        const builtInObjectTypes: readonly Type<any>[] = [
            Type.array,
            Type.date,
            Type.regExp,
            Type.map,
            Type.set,
            Type.weakMap,
            Type.weakSet,
            Type.error,
            Type.promise,
            Type.arrayBuffer,
            Type.uint8Array,
        ];

        for (const builtInType of builtInObjectTypes)
        {
            assert(Type.isAssignableTo(builtInType, Type.object));
            assert(Type.isAssignableTo(builtInType, Type.unknown));
            assert(Type.isAssignableTo(builtInType, Type.any));
            assert(Type.isAssignableFrom(Type.object, builtInType));
            assert(Type.isAssignableFrom(Type.any, builtInType));
        }

        // Primitives contract
        const primitiveSamples: ReadonlyArray<readonly [unknown, Type<any>]> = [
            [0, Type.number],
            [-0, Type.number],
            [42, Type.number],
            [Number.NaN, Type.number],
            [Number.POSITIVE_INFINITY, Type.number],
            [123n, Type.bigint],
            ["", Type.string],
            ["stb.js", Type.string],
            [true, Type.boolean],
            [false, Type.boolean],
            [Symbol("local"), Type.symbol],
            [undefined, Type.undefined],
            [null, Type.null],
        ];

        for (const [value, expectedType] of primitiveSamples)
        {
            assert(Type.isPrimitive(value), `Expected ${String(value)} to be primitive`);
            Assert.equals(Type.getPrimitive(value as any), expectedType);
            Assert.equals(Type.of(value), expectedType);
            assertFalse(Type.isTyped(value));

            const ancestors = TypeMetadata.ancestors(expectedType);
            Assert.equals(ancestors.length, 3);
            Assert.equals(ancestors[0], expectedType);
            Assert.equals(ancestors[1], Type.unknown);
            Assert.equals(ancestors[2], Type.any);

            assert(Type.isAssignableTo(expectedType, Type.unknown));
            assert(Type.isAssignableTo(expectedType, Type.any));
            assertFalse(Type.isAssignableTo(expectedType, Type.object));
            assert(Type.isAssignableFrom(Type.any, expectedType));

            expectThrowsTypeError(
                () => Type.assign(value as any, expectedType as any),
                `Type.assign on primitive ${String(value)}`
            );
        }

        const nonPrimitives: readonly unknown[] = [
            {},
            Object.create(null),
            [],
            new Date(),
            new Number(42),
            new String("boxed"),
            new Boolean(false),
            () => { },
        ];

        for (const value of nonPrimitives)
        {
            assertFalse(Type.isPrimitive(value));
            expectThrowsTypeError(
                () => Type.getPrimitive(value as any),
                "Type.getPrimitive on non-primitive"
            );
        }
    });

    test("Append-only TypeMetadata DAG: multi-parent diamond, retroactive extend, cycle guard, and tag contract", () =>
    {
        Assert.equals(Type.Metadata, TypeMetadata);

        type Entity = { readonly id: string; };
        type Animal = Entity & { readonly species: string; };
        type Pet = Entity & { readonly nickname: string; };
        type Dog = Animal & Pet & { readonly breed: string; };

        const EntityType = Type<Entity>({ name: "Entity", tag: { category: "domain" } });
        const AnimalType = Type<Animal>({ name: "Animal", extends: [EntityType] });
        const PetType = Type<Pet>({ name: "Pet", extends: [EntityType] });
        const DogType = Type<Dog>({ name: "Dog", extends: [AnimalType, PetType], tag: "canine-leaf" });

        // Metadata lookup, all(), and consumer tag
        const entityMeta = Assert.isNotNull(TypeMetadata.get(EntityType));
        const dogMeta = Assert.isNotNull(Type.Metadata.get(DogType));
        Assert.equals(entityMeta.name, "Entity");
        Assert.equals((entityMeta.tag as { category: string; }).category, "domain");
        Assert.equals(dogMeta.name, "Dog");
        Assert.equals(dogMeta.tag, "canine-leaf");
        assert(TypeMetadata.all().some(m => m.type === DogType));

        TypeMetadata.setTag(DogType, "updated-tag");
        Assert.equals(dogMeta.tag, "updated-tag");

        // Direct supertypes & subtypes
        const dogParents = TypeMetadata.supertypes(DogType);
        Assert.equals(dogParents.length, 2);
        Assert.equals(dogParents[0], AnimalType);
        Assert.equals(dogParents[1], PetType);

        const entityChildren = TypeMetadata.subtypes(EntityType);
        Assert.equals(entityChildren.length, 2);
        Assert.equals(entityChildren[0], AnimalType);
        Assert.equals(entityChildren[1], PetType);

        // Transitive assignability (both directions)
        assert(Type.isAssignableTo(DogType, DogType));
        assert(Type.isAssignableTo(DogType, AnimalType));
        assert(Type.isAssignableTo(DogType, PetType));
        assert(Type.isAssignableTo(DogType, EntityType));
        assert(Type.isAssignableTo(DogType, Type.unknown));
        assert(Type.isAssignableTo(DogType, Type.any));
        assert(Type.isAssignableFrom(EntityType, DogType));
        assertFalse(Type.isAssignableTo(EntityType, DogType));
        assertFalse(Type.isAssignableTo(AnimalType, PetType));

        // BFS ancestors (direct parents before diamond ancestor; diamond visited once)
        const dogAncestors = TypeMetadata.ancestors(DogType);
        Assert.equals(dogAncestors.length, 6);
        Assert.equals(dogAncestors[0], DogType);
        Assert.equals(dogAncestors[1], AnimalType);
        Assert.equals(dogAncestors[2], PetType);
        Assert.equals(dogAncestors[3], EntityType);
        Assert.equals(dogAncestors[4], Type.unknown);
        Assert.equals(dogAncestors[5], Type.any);

        // BFS descendants from EntityType (diamond leaf DogType visited once)
        const entityDescendants = TypeMetadata.descendants(EntityType);
        Assert.equals(entityDescendants.length, 4);
        Assert.equals(entityDescendants[0], EntityType);
        Assert.equals(entityDescendants[1], AnimalType);
        Assert.equals(entityDescendants[2], PetType);
        Assert.equals(entityDescendants[3], DogType);

        // Retroactive extend: unparented type starts under Type.unknown; extending prunes redundant direct Type.unknown
        const ShapeType = Type<{ readonly area: number; }>({ name: "Shape", extends: [Type.object] });
        const PointType = Type<{ readonly x: number; readonly y: number; }>({ name: "RetroPoint" });

        Assert.equals(TypeMetadata.supertypes(PointType).length, 1);
        Assert.equals(TypeMetadata.supertypes(PointType)[0], Type.unknown);

        Type.extend(PointType, ShapeType);
        const pointParents = TypeMetadata.supertypes(PointType);
        Assert.equals(pointParents.length, 1);
        Assert.equals(pointParents[0], ShapeType);
        assertFalse(TypeMetadata.subtypes(Type.unknown).includes(PointType));

        const pointAncestors = TypeMetadata.ancestors(PointType);
        Assert.equals(pointAncestors.length, 5);
        Assert.equals(pointAncestors[0], PointType);
        Assert.equals(pointAncestors[1], ShapeType);
        Assert.equals(pointAncestors[2], Type.object);
        Assert.equals(pointAncestors[3], Type.unknown);
        Assert.equals(pointAncestors[4], Type.any);

        // Retroactive interface extension on an existing built-in type (Type.date)
        const ChronologicalType = Type<{ readonly timestamp: number; }>({ name: "Chronological" });
        TypeMetadata.extend(Type.date, ChronologicalType);
        assert(Type.isAssignableTo(Type.date, ChronologicalType));
        assert(Type.isAssignableTo(Type.date, Type.object));
        assert(Type.isAssignableFrom(ChronologicalType, Type.date));

        // Cycle prevention (direct self-cycle and indirect multi-hop cycle)
        expectThrowsError(() => TypeMetadata.extend(EntityType, EntityType), "self-cycle");
        expectThrowsError(() => TypeMetadata.extend(EntityType, DogType), "indirect cycle");
    });

    test("Zero prototype mutation, DEC_004 objects, class [Type.get] methods, and Type.of specificity contract", () =>
    {
        // Removed APIs are not exposed
        Assert.isNull((Type as unknown as Record<string, unknown>).chain);
        Assert.isNull((Type as unknown as Record<string, unknown>).prototypeAssign);
        Assert.isNull((Type as unknown as Record<string, unknown>).parentOf);

        // Cross-bundle / cross-realm protocol symbol identity
        Assert.equals(Type.get, Symbol.for("stb.Type.get"));

        // Built-in prototypes are never mutated
        assertFalse(Object.getOwnPropertySymbols(Object.prototype).includes(Type.get));
        assertFalse(Object.getOwnPropertySymbols(Function.prototype).includes(Type.get));
        assertFalse(Object.getOwnPropertySymbols(Date.prototype).includes(Type.get));

        // Plain & null-prototype objects
        const plain = { a: 1 };
        const bareNullProto = Object.create(null) as Record<string, unknown>;
        bareNullProto.a = 1;

        assertFalse(Type.isTyped(plain));
        assertFalse(Type.isTyped(bareNullProto));
        Assert.equals(Type.of(plain), Type.object);
        Assert.equals(Type.of(bareNullProto), Type.object);

        // DEC_004 instance tagging via Type.assign (direct token & lazy provider, non-enumerable)
        type Point = { readonly x: number; readonly y: number; };
        const PointType = Type<Point>({ name: "TaggedPoint", extends: [Type.object] });
        const point: Typed<Point> = Type.assign({ x: 3, y: 4 }, PointType);

        assert(Type.isTyped(point));
        Assert.equals(point[Type.get](), PointType);
        Assert.equals(Type.of(point), PointType);
        Assert.equals(Object.keys(point).join(","), "x,y");
        Assert.equals(Object.getOwnPropertyDescriptor(point, Type.get)?.enumerable, false);

        let providerCalls = 0;
        const nullProtoPoint = Object.create(null) as { x: number; y: number; };
        nullProtoPoint.x = 10;
        nullProtoPoint.y = 20;
        const typedNullProto = Type.assign(nullProtoPoint, () =>
        {
            providerCalls++;
            return PointType;
        });
        assert(Type.isTyped(typedNullProto));
        Assert.equals(Type.of(typedNullProto), PointType);
        Assert.equals(providerCalls, 1);

        // Functions, anonymous lambdas, and class constructors resolve to Type.function
        class UnregisteredModel { }
        const arrowFn = (x: number) => x + 1;
        function namedFn(x: number) { return x + 1; }

        for (const fn of [arrowFn, namedFn, Date, UnregisteredModel, Object, Function])
        {
            assertFalse(Type.isTyped(fn));
            Assert.equals(Type.of(fn), Type.function);
        }

        // Explicitly tagged callable resolves to its own Type
        type Predicate = (n: number) => boolean;
        const PredicateType = Type<Predicate>({ name: "Predicate", extends: [Type.function] });
        const isEven = Type.assign((n: number) => n % 2 === 0, PredicateType);
        assert(Type.isTyped(isEven));
        Assert.equals(Type.of(isEven), PredicateType);
        assert(Type.isAssignableTo(PredicateType, Type.function));
        assert(Type.isAssignableTo(PredicateType, Type.object));

        // Strict boolean hasPrototype & ofPrototype
        Assert.equals(Type.hasPrototype(Date), true);
        Assert.equals(Type.hasPrototype(Object), true);
        Assert.equals(Type.hasPrototype(Function), true);
        Assert.equals(Type.hasPrototype({ prototype: Object.create(null) }), true);
        Assert.equals(Type.hasPrototype(arrowFn), false);
        Assert.equals(Type.hasPrototype(null), false);
        Assert.equals(Type.hasPrototype(42), false);
        Assert.equals(Type.hasPrototype({ prototype: null }), false);
        Assert.equals(Type.hasPrototype({ prototype: 123 }), false);

        Assert.equals(Type.ofPrototype(Object), Type.object);
        Assert.equals(Type.ofPrototype(Function), Type.function);
        Assert.equals(Type.ofPrototype(Date), Type.date);
        Assert.equals(Type.ofPrototype(Number), Type.number);
        Assert.equals(Type.ofPrototype(Error), Type.error);
        Assert.equals(Type.ofPrototype(TypeError), Type.error);
        Assert.isNull(Type.ofPrototype(UnregisteredModel));
        Assert.equals(Type.of(new UnregisteredModel()), Type.object);

        // Pre-bound standard JS built-ins (non-invasive WeakMap, zero prototype mutation)
        const builtinSamples: ReadonlyArray<readonly [unknown, Type<any>]> = [
            [[1, 2, 3], Type.array],
            [new Date(0), Type.date],
            [/stb/i, Type.regExp],
            [new Map(), Type.map],
            [new Set(), Type.set],
            [new WeakMap(), Type.weakMap],
            [new WeakSet(), Type.weakSet],
            [new Error("err"), Type.error],
            [new TypeError("type-err"), Type.error],
            [Promise.resolve(1), Type.promise],
            [new ArrayBuffer(8), Type.arrayBuffer],
            [new Uint8Array(4), Type.uint8Array],
            [new Number(7), Type.number],
            [new String("abc"), Type.string],
            [new Boolean(true), Type.boolean],
            [Object(10n), Type.bigint],
            [Object(Symbol("s")), Type.symbol],
        ];

        for (const [instance, expectedType] of builtinSamples)
        {
            assertFalse(Type.isTyped(instance));
            Assert.equals(Type.of(instance), expectedType);
        }

        // Non-invasive Type.bindPrototype + composability (no auto-linking in TypeMetadata)
        class ExternalDecimal
        {
            readonly raw: string;
            constructor (raw: string) { this.raw = raw; }
        }
        class CurrencyDecimal extends ExternalDecimal
        {
            readonly currency: string;
            constructor (raw: string, currency: string)
            {
                super(raw);
                this.currency = currency;
            }
        }

        const DecimalType = Type<ExternalDecimal>({ name: "ExternalDecimal", extends: [Type.object] });
        const CurrencyDecimalType = Type<CurrencyDecimal>({ name: "CurrencyDecimal" });

        Type.bindPrototype(ExternalDecimal, DecimalType);
        const dec = new ExternalDecimal("1.50");
        const usd = new CurrencyDecimal("1.50", "USD");

        assertFalse(Type.isTyped(dec));
        assertFalse(Object.getOwnPropertySymbols(ExternalDecimal.prototype).includes(Type.get));
        Assert.equals(Type.of(dec), DecimalType);
        Assert.equals(Type.of(usd), DecimalType); // walks prototype chain to most specific bound prototype
        Assert.equals(Type.ofPrototype(ExternalDecimal), DecimalType);
        Assert.equals(Type.ofPrototype(CurrencyDecimal), DecimalType);

        // Binding subclass resolves Type.of(usd) to CurrencyDecimalType WITHOUT auto-linking TypeMetadata
        Type.bindPrototype(CurrencyDecimal, CurrencyDecimalType);
        Assert.equals(Type.of(usd), CurrencyDecimalType);
        assertFalse(Type.isAssignableTo(CurrencyDecimalType, DecimalType));

        // Consumer explicitly links the hierarchy when desired
        Type.extend(CurrencyDecimalType, DecimalType);
        assert(Type.isAssignableTo(CurrencyDecimalType, DecimalType));
        assert(Type.isAssignableTo(CurrencyDecimalType, Type.object));

        // Precedence: direct instance [Type.get] > user-authored class method [Type.get] > WeakMap prototype binding
        const UserMethodType = Type<UserTaggedClass>({ name: "UserMethodClass", extends: [Type.object] });
        const InstanceOverrideType = Type<UserTaggedClass>({ name: "InstanceOverride", extends: [UserMethodType] });

        class UserTaggedClass
        {
            [Type.get]()
            {
                return UserMethodType;
            }
        }

        const userInst = new UserTaggedClass();
        assert(Type.isTyped(userInst));
        Assert.equals(Type.of(userInst), UserMethodType);
        Assert.equals(Type.ofPrototype(UserTaggedClass), UserMethodType);

        const overriddenInst = Type.assign(new UserTaggedClass(), InstanceOverrideType);
        Assert.equals(Type.of(overriddenInst), InstanceOverrideType);

        // Safety guards rejecting Object.prototype, Function.prototype, and invalid prototype sources
        expectThrowsTypeError(() => Type.bindPrototype(Object as any, Type.object), "bindPrototype(Object)");
        expectThrowsTypeError(() => Type.bindPrototype(Function, Type.function), "bindPrototype(Function)");
        expectThrowsTypeError(() => Type.assign(Object.prototype as any, Type.object), "assign(Object.prototype)");
        expectThrowsTypeError(() => Type.assign(Function.prototype, Type.function), "assign(Function.prototype)");
        expectThrowsTypeError(() => Type.bindPrototype(arrowFn as any, Type.object), "bindPrototype(arrowFn)");
    });

    test("TypeRegistry contract: BFS multi-parent resolution, Type.unknown/any fallback, exact mode, fork & tombstones", () =>
    {
        type Grand = { readonly g: number; };
        type Left = Grand & { readonly l: number; };
        type Right = { readonly r: number; };
        type Leaf = Left & Right;

        const GrandType = Type<Grand>({ name: "Grand" });
        const LeftType = Type<Left>({ name: "Left", extends: [GrandType] });
        const RightType = Type<Right>({ name: "Right" });
        const LeafType = Type<Leaf>({ name: "Leaf", extends: [LeftType, RightType] });

        const leaf = Type.assign({ g: 1, l: 2, r: 3 }, LeafType);

        // 1. Multi-parent BFS specificity: direct parent Right beats grandparent Grand; Left beats Right by declaration order
        const bfsReg = TypeRegistry<string>();
        bfsReg.register(GrandType, "grand");
        bfsReg.register(RightType, "right");

        const directBeatsGrand = Assert.isNotNull(bfsReg.resolve(leaf));
        Assert.equals(directBeatsGrand.type, RightType);
        Assert.equals(directBeatsGrand.value, "right");

        bfsReg.register(LeftType, "left");
        const leftBeatsRight = Assert.isNotNull(bfsReg.resolve(leaf));
        Assert.equals(leftBeatsRight.type, LeftType);
        Assert.equals(leftBeatsRight.value, "left");

        // 2. Universal fallback (Type.unknown / Type.any) & Type.function -> Type.object fallback
        const fallbackReg = TypeRegistry<string>();
        fallbackReg.register(Type.any, "any-fallback");
        Assert.equals(fallbackReg.resolve(42)?.value, "any-fallback");
        Assert.equals(fallbackReg.resolve({})?.value, "any-fallback");
        Assert.isNull(fallbackReg.resolve(42, { exact: true }));

        fallbackReg.register(Type.unknown, "unknown-fallback");
        Assert.equals(fallbackReg.resolve(42)?.value, "unknown-fallback");
        Assert.equals(fallbackReg.resolve(() => { })?.value, "unknown-fallback");

        fallbackReg.register(Type.object, "object-fallback");
        Assert.equals(fallbackReg.resolve(() => { })?.type, Type.object);
        Assert.equals(fallbackReg.resolve(() => { })?.value, "object-fallback");
        Assert.equals(fallbackReg.resolve(42)?.value, "unknown-fallback"); // primitives do not extend Type.object

        // 3. Registration, idempotent disposer, fork, and tombstone suppression
        type Shape = { readonly kind: string; };
        type Circle = Shape & { readonly radius: number; };

        const ShapeType = Type<Shape>({ name: "RegShape", extends: [Type.object] });
        const CircleType = Type<Circle>({ name: "RegCircle", extends: [ShapeType] });

        const circle = Type.assign({ kind: "circle", radius: 5 }, CircleType);

        const root = TypeRegistry<string>();
        Assert.isNull((root as unknown as Record<string, unknown>)._lookupExact);

        const disposeShapeV1 = root.register(ShapeType, "shape-v1");
        const disposeShapeV2 = root.register(ShapeType, "shape-v2");
        assert(root.has(ShapeType));
        Assert.equals(root.get(ShapeType), "shape-v2");

        // Stale disposer does not remove newer registration; active disposer is idempotent
        disposeShapeV1();
        Assert.equals(root.get(ShapeType), "shape-v2");
        disposeShapeV2();
        disposeShapeV2();
        assertFalse(root.has(ShapeType));
        Assert.isNull(root.get(ShapeType));
        Assert.equals(root.unregister(ShapeType), false);

        root.register(ShapeType, "shape-handler");
        root.register(Type.object, "object-handler");
        root.register(Type.number, "number-handler");

        // Hierarchical resolve vs exact resolve
        const circleFromShape = Assert.isNotNull(root.resolve(circle));
        Assert.equals(circleFromShape.type, ShapeType);
        Assert.equals(circleFromShape.value, "shape-handler");
        Assert.isNull(root.resolve(circle, { exact: true }));
        Assert.equals(root.resolve(99, { exact: true })?.value, "number-handler");

        // Register Circle-specific handler on root before testing fork inheritance & tombstones
        root.register(CircleType, "circle-handler");
        Assert.equals(root.resolve(circle)?.type, CircleType);
        Assert.equals(root.resolve(circle)?.value, "circle-handler");

        // Scoped fork, overrides, and tombstones across child & grandchild
        const child = root.fork();
        const grandChild = child.fork();

        Assert.equals(child.get(CircleType), "circle-handler");
        Assert.equals(grandChild.get(CircleType), "circle-handler");

        child.register(ShapeType, "child-shape-handler");
        Assert.equals(child.get(ShapeType), "child-shape-handler");
        Assert.equals(grandChild.get(ShapeType), "child-shape-handler");
        Assert.equals(root.get(ShapeType), "shape-handler");

        // Tombstoning CircleType suppresses parent in child & grandchild without mutating root
        Assert.equals(child.unregister(CircleType), true);
        Assert.equals(child.unregister(CircleType), false);
        assertFalse(child.has(CircleType));
        Assert.isNull(child.get(CircleType));
        assertFalse(grandChild.has(CircleType));
        assert(root.has(CircleType));

        // Tombstoned CircleType falls through in BFS to child's ShapeType; exact returns undefined
        Assert.isNull(child.resolve(circle, { exact: true }));
        const childResolvedCircle = Assert.isNotNull(child.resolve(circle));
        Assert.equals(childResolvedCircle.type, ShapeType);
        Assert.equals(childResolvedCircle.value, "child-shape-handler");

        // Grandchild can override an inherited tombstone and unregister back to tombstoned state
        grandChild.register(CircleType, "grandchild-circle-handler");
        Assert.equals(grandChild.get(CircleType), "grandchild-circle-handler");
        assertFalse(child.has(CircleType));
        Assert.equals(grandChild.unregister(CircleType), true);
        assertFalse(grandChild.has(CircleType));

        // Child-only entry unregisters cleanly
        const LocalType = Type<{ local: true; }>({ name: "LocalOnly" });
        child.register(LocalType, "local-val");
        Assert.equals(child.has(LocalType), true);
        Assert.equals(root.has(LocalType), false);
        Assert.equals(child.unregister(LocalType), true);
        Assert.equals(child.has(LocalType), false);
        Assert.equals(child.unregister(LocalType), false);
    });

    test("End-to-end typed extension facades: SerializerRegistry (unary) and EqualityRegistry (binary + scoped fork)", () =>
    {
        type Point = { readonly x: number; readonly y: number; };
        const PointType = Type<Point>({ name: "FacadePoint", extends: [Type.object] });
        const makePoint = (x: number, y: number): Typed<Point> => Type.assign({ x, y }, PointType);

        class ThirdPartyDecimal
        {
            readonly amount: number;
            constructor (amount: number) { this.amount = amount; }
        }
        class MoneyDecimal extends ThirdPartyDecimal
        {
            readonly code: string;
            constructor (amount: number, code: string)
            {
                super(amount);
                this.code = code;
            }
        }

        const DecimalType = Type<ThirdPartyDecimal>({ name: "ThirdPartyDecimal", extends: [Type.object] });
        Type.bindPrototype(ThirdPartyDecimal, DecimalType);

        // 1. Strongly-typed unary SerializerRegistry facade over TypeRegistry
        type Serializer<T> = (value: T) => string;

        function createSerializerRegistry(base?: TypeRegistry<Serializer<any>>)
        {
            const registry = base ? base.fork() : TypeRegistry<Serializer<any>>();
            return {
                register<T>(type: Type<T>, serializer: Serializer<T>): () => void
                {
                    return registry.register(type, serializer);
                },
                serialize(value: unknown): string
                {
                    const match = registry.resolve(value);
                    if (!match)
                    {
                        throw new Error(`No serializer registered for ${String(Type.of(value))}`);
                    }
                    return match.value(value);
                },
                fork()
                {
                    return createSerializerRegistry(registry);
                },
            };
        }

        const serializers = createSerializerRegistry();
        serializers.register(Type.number, n => `num:${n}`);
        serializers.register(Type.string, s => `str:${JSON.stringify(s)}`);
        serializers.register(Type.date, d => `date:${d.toISOString().slice(0, 10)}`);
        serializers.register(PointType, p => `pt(${p.x},${p.y})`);
        serializers.register(DecimalType, d => `dec:${d.amount.toFixed(2)}`);

        Assert.equals(serializers.serialize(42), "num:42");
        Assert.equals(serializers.serialize("hi"), 'str:"hi"');
        Assert.equals(serializers.serialize(new Date("2026-12-25T10:30:00.000Z")), "date:2026-12-25");
        Assert.equals(serializers.serialize(makePoint(7, 9)), "pt(7,9)");
        Assert.equals(serializers.serialize(new ThirdPartyDecimal(12.5)), "dec:12.50");
        // Subclass resolves via prototype chain to DecimalType without mutating prototypes
        Assert.equals(serializers.serialize(new MoneyDecimal(99.9, "BRL")), "dec:99.90");

        // 2. Strongly-typed binary EqualityRegistry facade over TypeRegistry.resolve
        type EqualityFn<T> = (left: T, right: T) => boolean;

        function createEqualityRegistry(base?: TypeRegistry<EqualityFn<any>>)
        {
            const registry = base ? base.fork() : TypeRegistry<EqualityFn<any>>();
            return {
                register<T>(type: Type<T>, equals: EqualityFn<T>): () => void
                {
                    return registry.register(type, equals);
                },
                equals(left: unknown, right: unknown): boolean
                {
                    if (Object.is(left, right))
                    {
                        return true;
                    }
                    const match = (function ()
                    {
                        const leftHit = registry.resolve(left);
                        if (leftHit === undefined)
                        {
                            return undefined;
                        }
                        const rightHit = registry.resolve(right);
                        if (rightHit === undefined || leftHit.type !== rightHit.type)
                        {
                            return undefined;
                        }
                        return leftHit;
                    })();
                    if (!match)
                    {
                        return false;
                    }
                    return match.value(left, right);
                },
                fork()
                {
                    return createEqualityRegistry(registry);
                },
            };
        }

        const globalEq = createEqualityRegistry();
        globalEq.register(Type.date, (a, b) => a.getTime() === b.getTime());
        globalEq.register(PointType, (a, b) => a.x === b.x && a.y === b.y);
        globalEq.register(DecimalType, (a, b) => a.amount === b.amount);

        const morning = new Date("2026-12-25T08:00:00.000Z");
        const evening = new Date("2026-12-25T22:00:00.000Z");

        assert(globalEq.equals(makePoint(1, 2), makePoint(1, 2)));
        assertFalse(globalEq.equals(makePoint(1, 2), makePoint(1, 3)));
        assert(globalEq.equals(new ThirdPartyDecimal(10), new MoneyDecimal(10, "USD")));
        assertFalse(globalEq.equals(morning, evening));
        assertFalse(globalEq.equals(new ThirdPartyDecimal(10), morning));

        // Scoped fork overrides Date equality to day-granularity without affecting globalEq
        const dayOnlyEq = globalEq.fork();
        dayOnlyEq.register(Type.date, (a, b) => a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10));

        assert(dayOnlyEq.equals(morning, evening));
        assertFalse(globalEq.equals(morning, evening));
        assert(dayOnlyEq.equals(makePoint(1, 2), makePoint(1, 2)));
    });
});
