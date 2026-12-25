import { Type } from "./Type";
import { TypeMetadata } from "./TypeMetadata";

/**
 * Result returned when a {@link TypeRegistry} resolves a runtime value to a registered entry.
 */
export type TypeRegistryMatch<TValue> = {
    /** The matched {@link Type} token from the value's resolved type or chain. */
    readonly type: Type<any>;
    /** The registered value or handler associated with {@link type}. */
    readonly value: TValue;
};

/**
 * Options controlling how {@link TypeRegistry.resolve} matches values.
 */
export type TypeRegistryResolveOptions = {
    /**
     * When `true`, matches only `Type.of(value)`, skipping supertype traversal
     * in {@link TypeMetadata.ancestors}. Defaults to `false`.
     */
    readonly exact?: boolean;
};

/**
 * Scoped, forkable runtime registry mapping {@link Type} tokens to values or extension handlers.
 */
export type TypeRegistry<TValue = unknown> = {
    /** Registers `value` for `type` in this scope, returning an idempotent disposer. */
    register(type: Type<any>, value: TValue): () => void;

    /**
     * Removes `type` from this scope. On a forked child registry, suppresses any
     * inherited registration from parent scopes without mutating the parent.
     */
    unregister(type: Type<any>): boolean;

    /** Returns `true` if `type` has an active registration in this scope or an ancestor scope. */
    has(type: Type<any>): boolean;

    /** Returns the active registration for `type` in this scope or an ancestor scope, or `undefined`. */
    get(type: Type<any>): TValue | undefined;

    /**
     * Resolves a runtime value against this registry. By default walks {@link TypeMetadata.ancestors}
     * from {@link Type.of} in breadth-first specificity order; pass `{ exact: true }` to match only {@link Type.of}.
     */
    resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined;

    /** Creates an isolated child registry inheriting all entries from this scope. */
    fork(): TypeRegistry<TValue>;
};

const TypeRegistry_tombstone = Symbol("TypeRegistry.tombstone");

type TypeRegistryLookupResult<TValue> =
    | { readonly found: true; readonly value: TValue | typeof TypeRegistry_tombstone; }
    | { readonly found: false; };

type TypeRegistryLookupFn<TValue> = (type: Type<any>) => TypeRegistryLookupResult<TValue>;

const TypeRegistry_lookups = new WeakMap<TypeRegistry<any>, TypeRegistryLookupFn<any>>();

function TypeRegistry_constructor<TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>
{
    const entries = new Map<Type<any>, TValue | typeof TypeRegistry_tombstone>();
    const parentLookup: TypeRegistryLookupFn<TValue> | undefined = (function ()
    {
        if (parent === undefined) return undefined;
        const fallback = function (): TypeRegistryLookupFn<TValue>
        {
            return (type) => parent.has(type)
                ? { found: true, value: parent.get(type)! }
                : { found: false };
        };
        const lookup = TypeRegistry_lookups.get(parent) as TypeRegistryLookupFn<TValue> | undefined;
        return lookup ?? fallback();
    })();

    function lookupExact(type: Type<any>): TypeRegistryLookupResult<TValue>
    {
        if (entries.has(type))
        {
            return { found: true, value: entries.get(type)! };
        }
        return parentLookup !== undefined ? parentLookup(type) : { found: false };
    }

    const registry: TypeRegistry<TValue> = {
        register(type: Type<any>, value: TValue): () => void
        {
            entries.set(type, value);
            return () =>
            {
                if (entries.has(type) && entries.get(type) === value)
                {
                    entries.delete(type);
                }
            };
        },

        unregister(type: Type<any>): boolean
        {
            if (parentLookup === undefined)
            {
                return entries.delete(type);
            }
            const current = lookupExact(type);
            if (!current.found || current.value === TypeRegistry_tombstone)
            {
                return false;
            }
            const inherited = parentLookup(type);
            if (inherited.found && inherited.value !== TypeRegistry_tombstone)
            {
                entries.set(type, TypeRegistry_tombstone);
            }
            else
            {
                entries.delete(type);
            }
            return true;
        },

        has(type: Type<any>): boolean
        {
            const hit = lookupExact(type);
            return hit.found && hit.value !== TypeRegistry_tombstone;
        },

        get(type: Type<any>): TValue | undefined
        {
            const hit = lookupExact(type);
            if (hit.found && hit.value !== TypeRegistry_tombstone)
            {
                return hit.value;
            }
            return undefined;
        },

        resolve(value: unknown, options?: TypeRegistryResolveOptions): TypeRegistryMatch<TValue> | undefined
        {
            const exactType = Type.of(value);
            if (options?.exact)
            {
                const hit = lookupExact(exactType);
                if (hit.found && hit.value !== TypeRegistry_tombstone)
                {
                    return { type: exactType, value: hit.value };
                }
                return undefined;
            }

            const candidates = TypeMetadata.ancestors(exactType);
            for (let i = 0; i < candidates.length; i++)
            {
                const candidate = candidates[i]!;
                const hit = lookupExact(candidate);
                if (hit.found && hit.value !== TypeRegistry_tombstone)
                {
                    return { type: candidate, value: hit.value };
                }
            }
            return undefined;
        },

        fork(): TypeRegistry<TValue>
        {
            return TypeRegistry_constructor(registry);
        },
    };

    TypeRegistry_lookups.set(registry, lookupExact);
    return registry;
}

type TypeRegistryNamespace = {
    /** Creates a new {@link TypeRegistry}, optionally inheriting entries from `parent`. */
    <TValue = unknown>(parent?: TypeRegistry<TValue>): TypeRegistry<TValue>;
};

/**
 * Factory and namespace for creating scoped, forkable {@link TypeRegistry} instances.
 */
export const TypeRegistry: TypeRegistryNamespace = TypeRegistry_constructor;
