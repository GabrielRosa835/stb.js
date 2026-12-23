import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { EqualityComparer, HashComparer } from "../../lib/comparisons";
import {
    ArrayDictionary,
    ArrayList,
    ArraySequence,
    ArraySet,
    Collection,
    CollectionBase,
    CollectionExtensions,
    Dictionary,
    DictionaryBase,
    DictionaryExtensions,
    HashDictionary,
    HashSet,
    KeyValuePair,
    List,
    ListBase,
    ListExtensions,
    NativeDictionary,
    NativeSet,
    ReadonlyCollection,
    ReadonlyCollectionBase,
    ReadonlyDictionary,
    ReadonlyDictionaryBase,
    ReadonlyList,
    ReadonlyListBase,
    ReadonlyUniqueSet,
    ReadonlyUniqueSetBase,
    Sequence,
    SequenceBase,
    SequenceExtensions,
    SequenceIterable,
    SetExtensions,
    UniqueSet,
    UniqueSetBase,
    type BoundedIterable,
} from "../../lib/collections";
import type { Extension, FluentExtension } from "../../lib/extensions";

const {
    count,
    filter,
    first,
    flatten,
    map,
    orderBy,
    reduce,
    toArray,
    toArrayDictionary,
    toArrayList,
    toArraySet,
    toDictionary,
    toHashDictionary,
    toHashSet,
    toList,
    toNativeDictionary,
    toNativeSet,
    toUniqueSet,
} = SequenceExtensions;

const hashStringCI = (value: string): number => {
    const normalized = value.toLowerCase();
    let hash = 2166136261;
    for (let i = 0; i < normalized.length; i++) {
        hash ^= normalized.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
};

const caseInsensitiveHash = HashComparer.create<string>(
    (a, b) => a.toLowerCase() === b.toLowerCase(),
    hashStringCI
);

describe("Collections Module — .NET-Inspired Extensible Collections Suite", () => {

    const assertDeepEquals = <T>(actual: T, expected: T): void => {
        Assert.equals(JSON.stringify(actual), JSON.stringify(expected));
    };

    const assertThrows = <TError extends Error>(
        action: () => void,
        errorCtor: new (...args: any[]) => TError
    ): void => {
        let caught: unknown = null;
        try {
            action();
        } catch (err) {
            caught = err;
        }
        assert(caught instanceof errorCtor, `Expected ${errorCtor.name}, got ${String(caught)}`);
    };

    test("SequenceIterable size detection, BoundedIterable, collect() isolation, and in-place ArraySequence bridge", () => {
        // 1. SequenceIterable.size() auto-detection across known-size sources
        Assert.equals(SequenceIterable.size([1, 2, 3]), 3);
        Assert.equals(SequenceIterable.size(new Int32Array([10, 20, 30, 40])), 4);
        Assert.equals(SequenceIterable.size(new Set(["a", "b"])), 2);
        Assert.equals(SequenceIterable.size(new Map([["k", 1]])), 1);
        Assert.equals(SequenceIterable.size(List.of(1, 2, 3, 4, 5)), 5);
        Assert.equals(SequenceIterable.size(ReadonlyCollection.of("x", "y")), 2);
        Assert.equals(SequenceIterable.size(function* () { yield 1; yield 2; }), undefined);

        // Native Set/Map must NOT be misclassified as BoundedIterable
        assertFalse(SequenceIterable.isBounded(new Set([1, 2])));
        assertFalse(SequenceIterable.isBounded(new Map([["a", 1]])));

        // BoundedIterable with numeric and functional size + O(1) SequenceExtensions.count()
        let generatorRuns = 0;
        const bounded: BoundedIterable<number> = {
            values: function* () {
                generatorRuns++;
                yield 10;
                yield 20;
                yield 30;
            },
            size: () => 3,
        };
        assert(SequenceIterable.isBounded(bounded));
        Assert.equals(SequenceIterable.size(bounded), 3);

        const boundedSeq = Sequence(bounded);
        Assert.equals(boundedSeq.apply(count()), 3);
        Assert.equals(generatorRuns, 0); // O(1) non-enumerated count!
        Assert.equals(boundedSeq.apply(count((n) => n >= 20)), 2);
        Assert.equals(generatorRuns, 1);

        // SequenceIterable.collect() always returns a fresh ArraySequence copy (no aliasing)
        const raw = [1, 2, 3];
        const collected = SequenceIterable.collect(raw);
        assert(Array.isArray(collected));
        assert(collected !== raw);
        collected.push(4);
        Assert.equals(raw.length, 3);
        Assert.equals(collected.length, 4);

        // 2. ArraySequence(arr) augments arr in-place with non-enumerable `apply`
        const source = [2, 4, 6];
        const seqArr = ArraySequence(source);
        Assert.equals(seqArr, source);
        assert(Array.isArray(seqArr));
        assertDeepEquals(Object.keys(seqArr), ["0", "1", "2"]);
        Assert.equals(JSON.stringify(seqArr), "[2,4,6]");

        const doubled = seqArr.apply(map((n) => n * 2)).apply(toArray());
        assertDeepEquals(doubled, [4, 8, 12]);

        source.push(8);
        Assert.equals(seqArr.length, 4);
        Assert.equals(seqArr.apply(count()), 4);

        // ArraySequence.of & ArraySequence.from
        const created = ArraySequence.of("a", "b");
        assert(Array.isArray(created));
        assertDeepEquals(created.apply(map((s) => s.toUpperCase())).apply(toArray()), ["A", "B"]);
        assertDeepEquals(ArraySequence.from(new Set([5, 6])).apply(toArray()), [5, 6]);
    });

    test("ArrayList & List support Proxy indexing, boolean add/remove, bounds enforcement, and custom EqualityComparer", () => {
        const list = List.of("alpha", "beta", "gamma");

        Assert.equals(list.count, 3);
        Assert.equals(list[0], "alpha");
        Assert.equals(list[2], "gamma");
        assert(0 in list);
        assert(2 in list);
        assertFalse(3 in list);
        assertFalse(-1 in list);

        // Indexed replacement & boolean add
        list[1] = "BETA";
        Assert.equals(list[1], "BETA");
        Assert.equals(list.indexOf("BETA"), 1);
        assert(list.contains("BETA"));
        assert(list.add("delta"));
        Assert.equals(list.count, 4);
        assert(list.remove("delta"));

        // Insert at start, middle, and end (.NET parameter order: insert(index, item))
        list.insert(0, "start");
        list.insert(2, "mid");
        list.insert(list.count, "end");
        assertDeepEquals([...list], ["start", "alpha", "mid", "BETA", "gamma", "end"]);

        // Remove by value & removeAt
        assert(list.remove("mid"));
        assertFalse(list.remove("missing"));
        list.removeAt(0);
        list.removeAt(list.count - 1);
        assertDeepEquals([...list], ["alpha", "BETA", "gamma"]);

        // Out-of-bounds guards throw RangeError
        assertThrows(() => { void list[-1]; }, RangeError);
        assertThrows(() => { void list[3]; }, RangeError);
        assertThrows(() => { list[-1] = "bad"; }, RangeError);
        assertThrows(() => { list[3] = "bad"; }, RangeError);
        assertThrows(() => { list.insert(-1, "bad"); }, RangeError);
        assertThrows(() => { list.insert(4, "bad"); }, RangeError);
        assertThrows(() => { list.insert(1.5, "bad"); }, RangeError);
        assertThrows(() => { list.removeAt(-1); }, RangeError);
        assertThrows(() => { list.removeAt(3); }, RangeError);

        // Invalid structural mutations throw TypeError
        assertThrows(() => { delete (list as any)[0]; }, TypeError);
        assertThrows(() => { (list as any).count = 0; }, TypeError);

        // Custom EqualityComparer (case-insensitive) via ArrayList(comparer) and ArrayList(items, comparer)
        const caseInsensitive: EqualityComparer<string> = (a, b) => a.toLowerCase() === b.toLowerCase();
        const tags = ArrayList<string>(caseInsensitive);
        assert(tags.add("TypeScript"));
        assert(tags.add("Bun"));

        assert(tags.contains("typescript"));
        Assert.equals(tags.indexOf("BUN"), 1);
        assert(tags.remove("TYPESCRIPT"));
        Assert.equals(tags.count, 1);

        const seeded = ArrayList(["One", "Two"], caseInsensitive);
        assert(seeded.contains("one"));
        seeded.clear();
        Assert.equals(seeded.count, 0);

        // Generator SequenceIterable input
        const fromGen = List(function* () { yield 10; yield 20; });
        assertDeepEquals([...fromGen], [10, 20]);

        const emptyList = List.empty<number>();
        Assert.equals(emptyList.count, 0);
    });

    test("UniqueSet, NativeSet, HashSet (number-only HashComparer), and ArraySet enforce distinct elements", () => {
        // 1. NativeSet & UniqueSet default O(1) native Set mode (SameValueZero including NaN)
        const nativeNumbers = NativeSet.of(1, 2, 2, 3, Number.NaN);
        Assert.equals(nativeNumbers.count, 4);
        assert(nativeNumbers.contains(Number.NaN));
        assertFalse(nativeNumbers.add(2));
        assert(nativeNumbers.add(4));
        assert(nativeNumbers.remove(Number.NaN));
        assertFalse(nativeNumbers.remove(99));
        assertDeepEquals([...nativeNumbers], [1, 2, 3, 4]);
        nativeNumbers.clear();
        Assert.equals(nativeNumbers.count, 0);

        const uniqueNumbers = UniqueSet.of(10, 20, 10, 30);
        Assert.equals(uniqueNumbers.count, 3);
        assertDeepEquals([...uniqueNumbers], [10, 20, 30]);

        // 2. HashSet requires HashComparer first, with intentional numeric hash collisions
        type User = { readonly id: number; readonly name: string };
        const collidingComparer = HashComparer.create<User>(
            (a, b) => a.id === b.id,
            (u) => u.id % 2 // Forces collisions among all even IDs and all odd IDs
        );
        const users = HashSet<User>(
            collidingComparer,
            [
                { id: 2, name: "Ada" },
                { id: 4, name: "Grace" },
                { id: 2, name: "Ada Duplicate" },
                { id: 3, name: "Alan" },
            ]
        );
        Assert.equals(users.count, 3);
        assert(users.contains({ id: 4, name: "Ignored" }));
        assertFalse(users.contains({ id: 6, name: "Missing Even" }));
        assert(users.remove({ id: 2, name: "Remove Ada" }));
        Assert.equals(users.count, 2);
        assertFalse(users.contains({ id: 2, name: "Ada" }));
        assert(users.contains({ id: 4, name: "Grace" }));
        users.clear();
        Assert.equals(users.count, 0);

        // HashSet.of(comparer, ...items) & HashComparer.byKey with numeric key
        const byNumericId = HashSet.of<User>(
            HashComparer.byKey<User, number>((u) => u.id),
            { id: 1, name: "First" },
            { id: 1, name: "Duplicate" },
            { id: 2, name: "Second" }
        );
        Assert.equals(byNumericId.count, 2);

        // UniqueSet dispatching to HashSet via numeric HashComparer
        const byEmail = UniqueSet(["Ada@STB.dev", "grace@stb.dev"], caseInsensitiveHash);
        assert(byEmail.contains("ada@stb.dev"));
        assertFalse(byEmail.add("GRACE@STB.DEV"));
        Assert.equals(byEmail.count, 2);

        // 3. ArraySet with optional default EqualityComparer and custom EqualityComparer
        const defaultArraySet = ArraySet.of(1, 2, 2, 3);
        Assert.equals(defaultArraySet.count, 3);
        assert(defaultArraySet.contains(2));
        assert(defaultArraySet.remove(2));
        Assert.equals(defaultArraySet.count, 2);

        const trimmedSet = ArraySet<string>((a, b) => a.trim() === b.trim());
        assert(trimmedSet.add("  hello "));
        assertFalse(trimmedSet.add("hello"));
        assert(trimmedSet.contains("hello  "));
        assert(trimmedSet.remove("hello"));
        Assert.equals(trimmedSet.count, 0);

        const dispatchedLinear = UniqueSet<string>((a, b) => a.trim() === b.trim());
        assert(dispatchedLinear.add(" world "));
        assertFalse(dispatchedLinear.add("world"));

        Assert.equals(UniqueSet.empty<number>().count, 0);
        Assert.equals(NativeSet.empty<number>().count, 0);
        Assert.equals(ArraySet.empty<number>().count, 0);
    });

    test("Dictionary, NativeDictionary, HashDictionary, and ArrayDictionary support Maybe lookups, overloaded add/remove, and containsValue", () => {
        // 1. NativeDictionary — distinguishing stored `undefined` from absent keys
        const config = NativeDictionary<string, number | undefined>([
            ["retries", 3],
            ["timeout", undefined],
        ]);

        Assert.equals(config.count, 2);
        const retries = config.get("retries");
        assert(retries.isPresent);
        Assert.equals(retries.unwrap(), 3);

        const timeout = config.get("timeout");
        assert(timeout.isPresent);
        Assert.equals(timeout.unwrap(), undefined);

        const missing = config.get("nonexistent");
        assert(missing.isEmpty);
        Assert.equals(missing.unwrapOr(42), 42);

        // Overloaded add(key, value) & add([key, value]) vs set(key, value)
        assertFalse(config.add("retries", 99));
        assertFalse(config.add(["retries", 99]));
        Assert.equals(config.get("retries").unwrap(), 3);
        assert(config.add("maxConnections", 10));
        assert(config.add(["poolSize", 4]));
        config.set("retries", 5);
        Assert.equals(config.get("retries").unwrap(), 5);

        // contains([key, value]), containsKey, containsValue
        assert(config.contains(["retries", 5]));
        assertFalse(config.contains(["retries", 3]));
        assert(config.containsKey("timeout"));
        assert(config.containsValue(10));
        assert(config.containsValue(undefined));
        assertFalse(config.containsValue(999));

        // Overloaded remove([key, value]) requires BOTH key and value to match
        assertFalse(config.remove(["poolSize", 999]));
        assert(config.containsKey("poolSize"));
        assert(config.remove(["poolSize", 4]));
        assertFalse(config.containsKey("poolSize"));

        // Live keys & values ReadonlyCollection views with SequenceExtensions
        const sortedKeys = config.keys.apply(orderBy()).apply(toArray());
        assertDeepEquals(sortedKeys, ["maxConnections", "retries", "timeout"]);
        assert(config.keys.contains("retries"));
        assert(config.values.contains(5));

        assert(config.remove("timeout"));
        assertFalse(config.remove("timeout"));
        Assert.equals(config.count, 2);
        Assert.equals(config.keys.count, 2);
        Assert.equals(config.values.count, 2);

        // 2. HashDictionary with intentional numeric collisions + tuple remove + in-place replacement
        type Point = { readonly x: number; readonly y: number };
        const pointComparer = HashComparer.create<Point>(
            (a, b) => a.x === b.x && a.y === b.y,
            (p) => p.x // Collides for same x, different y
        );
        const grid = HashDictionary<Point, string>(pointComparer);
        assert(grid.add({ x: 1, y: 1 }, "origin-ish"));
        assert(grid.add([{ x: 1, y: 2 }, "north"]));
        assertFalse(grid.add({ x: 1, y: 1 }, "duplicate"));
        grid.set({ x: 1, y: 1 }, "updated");

        Assert.equals(grid.count, 2);
        Assert.equals(grid.get({ x: 1, y: 1 }).unwrap(), "updated");
        Assert.equals(grid.get({ x: 1, y: 2 }).unwrap(), "north");
        Assert.equals(grid.get({ x: 1, y: 3 }).isEmpty, true);
        assert(grid.containsValue("north"));
        assertFalse(grid.remove([{ x: 1, y: 1 }, "wrong-value"]));
        assert(grid.remove([{ x: 1, y: 1 }, "updated"]));
        Assert.equals(grid.count, 1);

        // 3. ArrayDictionary (default & custom EqualityComparer) + Dictionary.fromRecord + custom containsValue comparer
        const defaultArrDict = ArrayDictionary.of<string, number>(["a", 1], ["b", 2]);
        Assert.equals(defaultArrDict.count, 2);
        assert(defaultArrDict.containsValue(2));
        assertFalse(defaultArrDict.remove(["a", 99]));
        assert(defaultArrDict.remove(["a", 1]));
        Assert.equals(defaultArrDict.count, 1);

        const headers = Dictionary.fromRecord(
            { "Content-Type": "application/json", "X-Env": "Prod" },
            (a, b) => a.toLowerCase() === b.toLowerCase()
        );
        Assert.equals(headers.get("content-type").unwrap(), "application/json");
        assert(headers.containsValue("prod", (a, b) => a.toLowerCase() === b.toLowerCase()));
        assertFalse(headers.remove(["x-env", "Staging"]));
        assert(headers.remove(["x-env", "Prod"]));
        Assert.equals(headers.count, 1);
        headers.clear();
        Assert.equals(headers.count, 0);
    });

    test("Snapshot-first Readonly* constructors & asReadonly(false) vs live asView() & asReadonly(true) with comparer preservation", () => {
        const ci: EqualityComparer<string> = (a, b) => a.toLowerCase() === b.toLowerCase();
        const strictEq: EqualityComparer<string> = (a, b) => a === b;

        // 1. List & Collection: snapshot (default) vs live view (view = true) + comparer inheritance & override
        const list = List<string>(["Alpha", "Beta"], ci);
        const listSnapshot: ReadonlyList<string> = list.apply(ListExtensions.asReadonly());
        const listView: ReadonlyList<string> = list.apply(ListExtensions.asReadonly(true));
        const listOverride: ReadonlyList<string> = list.apply(ListExtensions.asReadonly(false, strictEq));
        const colSnapshot: ReadonlyCollection<string> = list.apply(CollectionExtensions.asReadonly());
        const colView: ReadonlyCollection<string> = list.apply(CollectionExtensions.asReadonly(true));

        // Inherited case-insensitive comparer works on snapshot and collection snapshot
        assert(listSnapshot.contains("alpha"));
        Assert.equals(listSnapshot.indexOf("BETA"), 1);
        assert(colSnapshot.contains("alpha"));
        // Explicit comparer overrides inherited comparer
        assertFalse(listOverride.contains("alpha"));
        assert(listOverride.contains("Alpha"));

        // Mutate underlying list: snapshots remain isolated, views reflect mutation
        list.add("Gamma");
        Assert.equals(listSnapshot.count, 2);
        Assert.equals(colSnapshot.count, 2);
        Assert.equals(listView.count, 3);
        Assert.equals(listView[2], "Gamma");
        Assert.equals(colView.count, 3);
        assert(colView.contains("gamma"));

        // Runtime immutability guards on ReadonlyList (both snapshot and view)
        assertThrows(() => { (listSnapshot as any)[0] = "MUTATED"; }, TypeError);
        assertThrows(() => { delete (listSnapshot as any)[0]; }, TypeError);
        assertThrows(() => { void listSnapshot[2]; }, RangeError);
        assertThrows(() => { (listView as any)[0] = "MUTATED"; }, TypeError);
        assertThrows(() => { delete (listView as any)[0]; }, TypeError);
        assertThrows(() => { void listView[3]; }, RangeError);
        Assert.equals((listSnapshot as any).add, undefined);
        Assert.equals((listView as any).add, undefined);

        // 2. UniqueSet: snapshot (default) vs live view (view = true) + comparer inheritance & override
        const set = HashSet<string>(caseInsensitiveHash, ["Ada", "Grace"]);
        const setSnapshot: ReadonlyUniqueSet<string> = set.apply(SetExtensions.asReadonly());
        const setView: ReadonlyUniqueSet<string> = set.apply(SetExtensions.asReadonly(true));
        const setOverride: ReadonlyUniqueSet<string> = set.apply(SetExtensions.asReadonly(false, strictEq));

        assert(setSnapshot.contains("ada"));
        assertFalse(setOverride.contains("ada"));
        assert(setOverride.contains("Ada"));

        set.add("Alan");
        Assert.equals(setSnapshot.count, 2);
        assertFalse(setSnapshot.contains("alan"));
        Assert.equals(setView.count, 3);
        assert(setView.contains("alan"));
        Assert.equals((setSnapshot as any).add, undefined);
        Assert.equals((setView as any).add, undefined);

        // 3. Dictionary: snapshot (default) vs live view (view = true) + comparer inheritance & override
        const dict = HashDictionary<string, number>(caseInsensitiveHash, [["One", 1]]);
        const dictSnapshot: ReadonlyDictionary<string, number> = dict.apply(DictionaryExtensions.asReadonly());
        const dictView: ReadonlyDictionary<string, number> = dict.apply(DictionaryExtensions.asReadonly(true));
        const dictOverride: ReadonlyDictionary<string, number> = dict.apply(DictionaryExtensions.asReadonly(false, strictEq));

        Assert.equals(dictSnapshot.get("one").unwrap(), 1);
        assert(dictOverride.get("one").isEmpty);
        Assert.equals(dictOverride.get("One").unwrap(), 1);

        dict.set("Two", 2);
        Assert.equals(dictSnapshot.count, 1);
        assert(dictSnapshot.get("two").isEmpty);
        Assert.equals(dictView.count, 2);
        Assert.equals(dictView.get("two").unwrap(), 2);
        Assert.equals((dictSnapshot as any).set, undefined);
        Assert.equals((dictView as any).set, undefined);

        // Direct constructors & .asView() parity
        const directRoSet = ReadonlyUniqueSet(set);
        Assert.equals(directRoSet.count, 3);
        assert(directRoSet.contains("ALAN"));
        const directRoDict = ReadonlyDictionary.asView(dict);
        dict.set("Three", 3);
        Assert.equals(directRoDict.count, 3);
        Assert.equals(Collection.getComparer(setSnapshot), caseInsensitiveHash);
    });

    test("SequenceBase / *Base hierarchy, flatten, and all interface + concrete SequenceExtensions converters", () => {
        // Structural assignability checks across the entire *Base hierarchy
        const list = List.of(1, 2, 3, 4, 5);
        const set = UniqueSet.of(10, 20, 30);
        const dict = Dictionary<string, number>([["a", 1], ["b", 2], ["c", 3]]);

        const listBase: ListBase<number, List<number>> = list;
        const roListBase: ReadonlyListBase<number, List<number>> = list;
        const setBase: UniqueSetBase<number, UniqueSet<number>> = set;
        const roSetBase: ReadonlyUniqueSetBase<number, UniqueSet<number>> = set;
        const dictBase: DictionaryBase<string, number, Dictionary<string, number>> = dict;
        const roDictBase: ReadonlyDictionaryBase<string, number, Dictionary<string, number>> = dict;
        const listAsCollectionBase: CollectionBase<number, List<number>> = list;
        const listAsRoCollectionBase: ReadonlyCollectionBase<number, List<number>> = list;
        const listAsSeqBase: SequenceBase<number, List<number>> = list;

        const listAsCollection: Collection<number> = listBase;
        const setAsCollection: Collection<number> = setBase;
        const listAsSeq: Sequence<number> = listAsSeqBase;
        const setAsSeq: Sequence<number> = roSetBase;
        const dictAsSeq: Sequence<KeyValuePair<string, number>> = roDictBase;

        Assert.equals(listAsCollection.count, 5);
        Assert.equals(roListBase.count, 5);
        Assert.equals(listAsCollectionBase.count, 5);
        Assert.equals(listAsRoCollectionBase.count, 5);
        Assert.equals(setAsCollection.count, 3);
        Assert.equals(dictBase.count, 3);
        Assert.equals(listAsSeq.apply(reduce((a, b) => a + b, 0)), 15);
        Assert.equals(setAsSeq.apply(reduce((a, b) => a + b, 0)), 60);
        Assert.equals(dictAsSeq.apply(map(([, v]) => v)).apply(reduce((a, b) => a + b, 0)), 6);

        // Direct .apply(SequenceExtensions.*) on collections + flatten
        const nested = List.of([1, 2], [3], [4, 5]);
        const flattened = nested.apply(flatten()).apply(toArrayList());
        assertDeepEquals([...flattened], [1, 2, 3, 4, 5]);

        const doubledEvens = list
            .apply(filter((n) => n % 2 === 0))
            .apply(map((n) => n * 10))
            .apply(toList());
        assertDeepEquals([...doubledEvens], [20, 40]);

        // All 10 interface-level & concrete converters
        const words = Sequence.of("Apple", "banana", "APPLE", "cherry");
        const asUnique = words.apply(toUniqueSet(caseInsensitiveHash));
        const asNativeSet = words.apply(toNativeSet());
        const asHashSet = words.apply(toHashSet(caseInsensitiveHash));
        const asArraySet = words.apply(toArraySet((a, b) => a.toLowerCase() === b.toLowerCase()));

        Assert.equals(asUnique.count, 3);
        Assert.equals(asNativeSet.count, 4);
        Assert.equals(asHashSet.count, 3);
        Assert.equals(asArraySet.count, 3);

        const asDict = asHashSet.apply(toDictionary((w) => w.toLowerCase(), (w) => w.length));
        const asNativeDict = asHashSet.apply(toNativeDictionary((w) => w.toLowerCase(), (w) => w.length));
        const asHashDict = asHashSet.apply(toHashDictionary(caseInsensitiveHash, (w) => w, (w) => w.length));
        const asArrayDict = asHashSet.apply(
            toArrayDictionary((w) => w, (w) => w.length, (a, b) => a.toLowerCase() === b.toLowerCase())
        );

        Assert.equals(asDict.get("apple").unwrap(), 5);
        Assert.equals(asNativeDict.get("banana").unwrap(), 6);
        Assert.equals(asHashDict.get("CHERRY").unwrap(), 6);
        Assert.equals(asArrayDict.get("APPLE").unwrap(), 5);

        const longestEntry = asDict
            .apply(filter(([, len]) => len >= 6))
            .apply(first());
        assert(longestEntry.isPresent);
        Assert.equals(longestEntry.unwrap()[0], "banana");

        // Collection-specific custom Extensions & FluentExtensions via specialized Extensible<TSelf>
        const swapFirstAndLast = <T>(): FluentExtension<List<T>, List<T>> =>
            (targetList) => {
                if (targetList.count >= 2) {
                    const lastIndex = targetList.count - 1;
                    const firstItem = targetList[0]!;
                    targetList[0] = targetList[lastIndex]!;
                    targetList[lastIndex] = firstItem;
                }
                return targetList;
            };

        const invertDictionary = <TKey, TValue>(): Extension<Dictionary<TKey, TValue>, Dictionary<TValue, TKey>> =>
            (source) => {
                const inverted = Dictionary.empty<TValue, TKey>();
                for (const [key, value] of source) {
                    inverted.set(value, key);
                }
                return inverted;
            };

        const swapped = List.of("first", "middle", "last")
            .apply(swapFirstAndLast())
            .apply(map((s) => s.toUpperCase()))
            .apply(toArray());
        assertDeepEquals(swapped, ["LAST", "MIDDLE", "FIRST"]);

        const inverted = Dictionary<string, number>([["one", 1], ["two", 2]])
            .apply(invertDictionary());
        Assert.equals(inverted.get(1).unwrap(), "one");
        Assert.equals(inverted.get(2).unwrap(), "two");

        // Readonly snapshots & views produced by extensions work seamlessly with SequenceExtensions
        const roListSum = list
            .apply(ListExtensions.asReadonly())
            .apply(filter((n) => n > 2))
            .apply(reduce((acc, n) => acc + n, 0));
        Assert.equals(roListSum, 12);

        const roDictKeys = dict
            .apply(DictionaryExtensions.asReadonly(true))
            .apply(map(([k]) => k))
            .apply(toArray());
        assertDeepEquals(roDictKeys, ["a", "b", "c"]);
    });
});
