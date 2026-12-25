import { Serializable } from "../../serialization/src/Serializable";
import { StorageKey } from "./StorageKey";
import { StorageKeys } from "./StorageKeys";
import { StorageServiceOptions } from "./StorageServiceOptions";

export namespace StorageService
{
    export type Options = StorageServiceOptions;
    export type Keys = StorageKeys;
}

/**
 * Provides a strongly typed wrapper on top of a `Storage` provider,
 * such as `window.localStorage` or `window.sessionStorage`.
 */
export type StorageService<TKeys extends StorageKeys> = {
    /** Attempts to retrieve the value from the store. Returns `null` if nothing was found or parsing fails. */
    get: <S extends Serializable>(key: StorageKey<S> | string) => S | null;

    /** Updates the value of the key in the store, overwriting any existing value. */
    put: <S extends Serializable>(key: StorageKey<S> | string, value: S) => void;

    /** Attempts to remove the key from the store. Returns `true` if a value existed and was removed, `false` otherwise. */
    remove: (key: StorageKey<Serializable> | string) => boolean;

    /**
     * Attempts to add the value into the storage.
     * If a value is already present for the key, nothing is changed and `false` is returned.
     * Otherwise, the value is inserted and `true` is returned.
     */
    tryPut: <S extends Serializable>(key: StorageKey<S> | string, value: S) => boolean;

    /**
     * Attempts to retrieve the value and immediately remove it from the store.
     * Returns `null` if no value was found.
     */
    acquire: <S extends Serializable>(key: StorageKey<S> | string) => S | null;

    /** Adds the value and schedules a timeout to remove it after `removeAfter` milliseconds. */
    putUntil: <S extends Serializable>(key: StorageKey<S> | string, value: S, removeAfter: number) => void;

    /** Dictionary of strongly typed keys configured for this service. */
    keys: TKeys;
};

export function StorageService<TKeys extends StorageKeys = {}>(options: StorageServiceOptions<TKeys>): StorageService<TKeys>
{
    const _storage = options.storageProvider;
    const _prefix = options.keyPrefix ?? "";
    const _keys: TKeys = options.keys ?? ({} as TKeys);

    const _key = (key: StorageKey<Serializable> | string): string => _prefix + key;

    function get<S extends Serializable>(key: StorageKey<S> | string): S | null
    {
        try
        {
            const value = _storage.getItem(_key(key));
            return value !== null ? JSON.parse(value) : null;
        }
        catch
        {
            return null;
        }
    }

    function put<S extends Serializable>(key: StorageKey<S> | string, value: S): void
    {
        _storage.setItem(_key(key), JSON.stringify(value));
    }

    function remove(key: StorageKey<Serializable> | string): boolean
    {
        const fullKey = _key(key);
        if (_storage.getItem(fullKey) === null)
        {
            return false;
        }
        _storage.removeItem(fullKey);
        return true;
    }

    function tryPut<S extends Serializable>(key: StorageKey<S> | string, value: S): boolean
    {
        const fullKey = _key(key);
        if (_storage.getItem(fullKey) !== null)
        {
            return false;
        }
        _storage.setItem(fullKey, JSON.stringify(value));
        return true;
    }

    function acquire<S extends Serializable>(key: StorageKey<S> | string): S | null
    {
        const value = get(key);
        remove(key);
        return value;
    }

    function putUntil<S extends Serializable>(key: StorageKey<S> | string, value: S, removeAtMillis: number): void
    {
        put(key, value);
        setTimeout(() => remove(key), removeAtMillis);
    }

    return {
        get,
        put,
        remove,
        tryPut,
        acquire,
        putUntil,
        keys: _keys,
    };
}