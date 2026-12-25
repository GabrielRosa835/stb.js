import { Serializable } from "../../serialization/src/Serializable";

/**
 * Branded string type representing a storage key bound to the stored value type `S`.
 */
export type StorageKey<S extends Serializable> = string & { __type: S; };

/**
 * Creates a strongly typed `StorageKey<S>` from a plain string key.
 */
export function StorageKey<S extends Serializable>(value: string): StorageKey<S> {
    return value as StorageKey<S>;
}