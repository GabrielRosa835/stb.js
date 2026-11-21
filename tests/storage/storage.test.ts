import { describe, test } from "bun:test";
import { Assert, assert, assertFalse } from "../../lib/assertions";
import { StorageKey, StorageService } from "../../lib/storage";

function createMemoryStorage(): Storage {
    const store = new Map<string, string>();
    return {
        get length() {
            return store.size;
        },
        clear() {
            store.clear();
        },
        getItem(key: string): string | null {
            return store.has(key) ? store.get(key)! : null;
        },
        key(index: number): string | null {
            return Array.from(store.keys())[index] ?? null;
        },
        removeItem(key: string): void {
            store.delete(key);
        },
        setItem(key: string, value: string): void {
            store.set(key, value);
        },
    };
}

describe("StorageService — Typed Storage Wrapper Suite", () => {

    test("put and get round-trip primitives, objects, arrays, and null", () => {
        const provider = createMemoryStorage();
        const storage = StorageService({
            storageProvider: provider,
            keys: {
                token: StorageKey<string>("token"),
                count: StorageKey<number>("count"),
                enabled: StorageKey<boolean>("enabled"),
                profile: StorageKey<{ name: string; roles: string[] }>("profile"),
                nullable: StorageKey<string | null>("nullable"),
            },
        });

        storage.put(storage.keys.token, "abc-123");
        storage.put(storage.keys.count, 42);
        storage.put(storage.keys.enabled, false);
        storage.put(storage.keys.profile, { name: "Ada", roles: ["admin", "dev"] });
        storage.put(storage.keys.nullable, null);

        Assert.equals(storage.get(storage.keys.token), "abc-123");
        Assert.equals(storage.get(storage.keys.count), 42);
        Assert.equals(storage.get(storage.keys.enabled), false);
        Assert.equals(JSON.stringify(storage.get(storage.keys.profile)), JSON.stringify({ name: "Ada", roles: ["admin", "dev"] }));
        Assert.equals(storage.get(storage.keys.nullable), null);
        Assert.equals(storage.get("nonexistent"), null);
    });

    test("get returns null when stored JSON is malformed", () => {
        const provider = createMemoryStorage();
        provider.setItem("app:broken", "{not-valid-json");

        const storage = StorageService({
            storageProvider: provider,
            keyPrefix: "app:",
        });

        Assert.equals(storage.get("broken"), null);
    });

    test("keyPrefix isolates keys in the underlying storageProvider", () => {
        const provider = createMemoryStorage();
        const storageA = StorageService({
            storageProvider: provider,
            keyPrefix: "a:",
            keys: { value: StorageKey<string>("value") },
        });
        const storageB = StorageService({
            storageProvider: provider,
            keyPrefix: "b:",
            keys: { value: StorageKey<string>("value") },
        });

        storageA.put(storageA.keys.value, "first");
        storageB.put(storageB.keys.value, "second");

        Assert.equals(provider.getItem("a:value"), JSON.stringify("first"));
        Assert.equals(provider.getItem("b:value"), JSON.stringify("second"));
        Assert.equals(storageA.get(storageA.keys.value), "first");
        Assert.equals(storageB.get(storageB.keys.value), "second");
    });

    test("remove returns true when key existed and false when absent", () => {
        const provider = createMemoryStorage();
        const storage = StorageService({
            storageProvider: provider,
            keys: { item: StorageKey<string>("item") },
        });

        assertFalse(storage.remove(storage.keys.item));

        storage.put(storage.keys.item, "hello");
        assert(storage.remove(storage.keys.item));
        Assert.equals(storage.get(storage.keys.item), null);
        assertFalse(storage.remove(storage.keys.item));
    });

    test("tryPut inserts only when key is absent and does not overwrite existing values", () => {
        const provider = createMemoryStorage();
        const storage = StorageService({
            storageProvider: provider,
            keys: { lock: StorageKey<string>("lock") },
        });

        assert(storage.tryPut(storage.keys.lock, "owner-1"));
        assertFalse(storage.tryPut(storage.keys.lock, "owner-2"));
        Assert.equals(storage.get(storage.keys.lock), "owner-1");
    });

    test("acquire retrieves value and immediately removes it from storage", () => {
        const provider = createMemoryStorage();
        const storage = StorageService({
            storageProvider: provider,
            keys: { otp: StorageKey<number>("otp") },
        });

        Assert.equals(storage.acquire(storage.keys.otp), null);

        storage.put(storage.keys.otp, 987654);
        Assert.equals(storage.acquire(storage.keys.otp), 987654);
        Assert.equals(storage.get(storage.keys.otp), null);
        Assert.equals(provider.getItem("otp"), null);
    });

    test("putUntil stores value and removes it after clearInMillis", async () => {
        const provider = createMemoryStorage();
        const storage = StorageService({
            storageProvider: provider,
            keys: { ephemeral: StorageKey<string>("ephemeral") },
        });

        storage.putUntil(storage.keys.ephemeral, "temp", 30);
        Assert.equals(storage.get(storage.keys.ephemeral), "temp");

        await new Promise(resolve => setTimeout(resolve, 60));
        Assert.equals(storage.get(storage.keys.ephemeral), null);
    });
});
