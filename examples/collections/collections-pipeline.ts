import { HashComparer } from "../../lib/comparisons";
import {
    ArraySequence,
    Dictionary,
    List,
    ListExtensions,
    SequenceExtensions,
} from "../../lib/collections";
import type { FluentExtension } from "../../lib/extensions";

const { flatten, map, orderBy, toArray, toDictionary, toHashSet, toList } = SequenceExtensions;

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

type User = {
    readonly id: string;
    readonly name: string;
    readonly roles: readonly string[];
};

// 1. Typed List (backed by Proxy-indexed ArrayList) extending Sequence
const users = List.of<User>(
    { id: "u-1", name: "Ada", roles: ["admin", "maintainer"] },
    { id: "u-2", name: "Grace", roles: ["maintainer", "reviewer"] },
    { id: "u-3", name: "Alan", roles: ["reviewer"] }
);

console.log("First user via indexer:", users[0].name);

// 2. Custom FluentExtension targeting List<T> specifically
const appendIfAbsent = <T>(item: T): FluentExtension<List<T>, List<T>> =>
    (list) => {
        if (!list.contains(item)) {
            list.add(item);
        }
        return list;
    };

// 3. Chain collection-specific extensions seamlessly with SequenceExtensions (flatten + toHashSet)
const uniqueRoles = users
    .apply(map((u) => u.roles))
    .apply(flatten())
    .apply(toHashSet(caseInsensitiveHash));

console.log("Unique roles:", uniqueRoles.apply(orderBy()).apply(toArray()));

// 4. Materialize into a Maybe-first Dictionary with custom numeric HashComparer
const usersById = users.apply(
    toDictionary(
        (u) => u.id,
        (u) => u,
        caseInsensitiveHash
    )
);

console.log("Lookup U-2:", usersById.get("U-2").map((u) => u.name).unwrapOr("Unknown"));
console.log("Lookup missing:", usersById.get("u-999").map((u) => u.name).unwrapOr("Unknown"));

// 5. Snapshot (default) vs live read-only view via ListExtensions.asReadonly(view)
const names = users
    .apply(map((u) => u.name))
    .apply(toList())
    .apply(appendIfAbsent("Margaret"));

const readonlySnapshot = names.apply(ListExtensions.asReadonly());
const readonlyView = names.apply(ListExtensions.asReadonly(true));
names.add("Katherine");

console.log("Names (snapshot):", [...readonlySnapshot]);
console.log("Names (live view):", [...readonlyView]);

// 6. Zero-copy in-place ArraySequence bridge over a native JS array
const scores = ArraySequence([10, 25, 40]);
console.log("Doubled scores:", scores.apply(map((n) => n * 2)).apply(toArray()));
