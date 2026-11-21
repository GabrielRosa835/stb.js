import { StorageKeys } from "./StorageKeys";

export type StorageServiceOptions<TKeys extends StorageKeys = {}> = {
    /** The desired Storage implementation (e.g., `localStorage`, `sessionStorage`, or a custom `Storage`). */
    storageProvider: Storage;
    /** Prefix automatically prepended to all keys in the storage provider. */
    keyPrefix?: string;
    /** Dictionary of strongly typed keys exposed on the service instance. */
    keys?: TKeys;
};
