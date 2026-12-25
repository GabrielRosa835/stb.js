import type { Type } from "./Type";

/**
 * Public metadata node for a registered runtime {@link Type} token in the type hierarchy DAG.
 */
export type TypeMetadata<T = unknown> = {
    /** The runtime {@link Type} token represented by this node. */
    readonly type: Type<T>;
    /** Simple human-readable name supplied at registration. */
    readonly name: string;
    /** Arbitrary consumer-defined metadata attached to this type. */
    readonly tag: unknown;
    /** Direct supertypes (parents) of this type. */
    readonly supertypes: ReadonlySet<TypeMetadata<any>>;
    /** Direct subtypes (children) of this type. */
    readonly subtypes: ReadonlySet<TypeMetadata<any>>;
};

/**
 * Registration options when adding a {@link Type} token into {@link TypeMetadata}.
 */
export type TypeMetadataRegistrationOptions<TBase = any> = {
    /** Simple human-readable name for the type. */
    readonly name?: string;
    /** Arbitrary consumer-defined metadata attached to the type. */
    readonly tag?: unknown;
    /** Explicit direct supertypes for this type. */
    readonly extends?: readonly Type<TBase>[];
    /**
     * Implicit root supertype linked when `extends` is omitted or empty.
     * Automatically pruned if a more specific supertype that reaches it is later added via {@link TypeMetadata.extend}.
     */
    readonly defaultSupertype?: Type<any>;
};

type TypeMetadataMutable<T = unknown> = {
    readonly type: Type<T>;
    readonly name: string;
    tag: unknown;
    readonly supertypes: Set<TypeMetadata<any>>;
    readonly subtypes: Set<TypeMetadata<any>>;
};

const TypeMetadata_nodes = new Map<Type<any>, TypeMetadataMutable<any>>();
const TypeMetadata_implicitSupertype = new WeakMap<TypeMetadata<any>, TypeMetadataMutable<any>>();

function TypeMetadata_getOrAdd<T = unknown>(type: Type<T>, name?: string): TypeMetadataMutable<T>
{
    let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
    if (node === undefined)
    {
        node = {
            type,
            name: name ?? type.description ?? "[no-name]",
            tag: undefined,
            supertypes: new Set<TypeMetadata<any>>(),
            subtypes: new Set<TypeMetadata<any>>(),
        };
        TypeMetadata_nodes.set(type, node);
    }
    return node;
}

function TypeMetadata_isAssignableTo(sub: Type<any>, target: Type<any>): boolean
{
    if (sub === target)
    {
        return true;
    }

    const start = TypeMetadata_nodes.get(sub);
    if (start === undefined)
    {
        return false;
    }

    const visited = new Set<Type<any>>([sub]);
    const queue: TypeMetadata<any>[] = [start];
    for (let i = 0; i < queue.length; i++)
    {
        const current = queue[i]!;
        for (const parent of current.supertypes)
        {
            if (parent.type === target)
            {
                return true;
            }
            if (!visited.has(parent.type))
            {
                visited.add(parent.type);
                queue.push(parent);
            }
        }
    }

    return false;
}

function TypeMetadata_isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean
{
    return TypeMetadata_isAssignableTo(candidate, base);
}

function TypeMetadata_extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void
{
    if (supertypes.length === 0)
    {
        return;
    }

    const subNode = TypeMetadata_getOrAdd(sub);

    for (let i = 0; i < supertypes.length; i++)
    {
        const parent = supertypes[i]!;
        if (parent === sub || TypeMetadata_isAssignableTo(parent, sub))
        {
            const parentName = TypeMetadata_nodes.get(parent)?.name ?? String(parent);
            throw new Error(`Circular type hierarchy detected: cannot extend '${subNode.name}' with '${parentName}'.`);
        }

        const parentNode = TypeMetadata_getOrAdd(parent);
        const implicit = TypeMetadata_implicitSupertype.get(subNode);
        if (implicit !== undefined && parentNode !== implicit && TypeMetadata_isAssignableTo(parent, implicit.type))
        {
            subNode.supertypes.delete(implicit);
            implicit.subtypes.delete(subNode);
            TypeMetadata_implicitSupertype.delete(subNode);
        }

        subNode.supertypes.add(parentNode);
        parentNode.subtypes.add(subNode);
    }
}

function TypeMetadata_register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>
{
    let node = TypeMetadata_nodes.get(type) as TypeMetadataMutable<T> | undefined;
    if (node === undefined)
    {
        node = {
            type,
            name: options?.name ?? "[no-name]",
            tag: options?.tag,
            supertypes: new Set<TypeMetadata<any>>(),
            subtypes: new Set<TypeMetadata<any>>(),
        };
        TypeMetadata_nodes.set(type, node);
    }
    else if (options !== undefined && "tag" in options)
    {
        node.tag = options.tag;
    }

    if (options?.extends !== undefined && options.extends.length > 0)
    {
        TypeMetadata_extend(type, ...options.extends);
    }
    else if (
        options?.defaultSupertype !== undefined &&
        options.defaultSupertype !== type &&
        node.supertypes.size === 0
    )
    {
        const defaultParent = TypeMetadata_getOrAdd(options.defaultSupertype);
        node.supertypes.add(defaultParent);
        defaultParent.subtypes.add(node);
        TypeMetadata_implicitSupertype.set(node, defaultParent);
    }

    return node;
}

function TypeMetadata_get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined
{
    return TypeMetadata_nodes.get(type) as TypeMetadata<T> | undefined;
}

function TypeMetadata_all(): readonly TypeMetadata<any>[]
{
    return Array.from(TypeMetadata_nodes.values());
}

function TypeMetadata_setTag(type: Type<any>, tag: unknown): void
{
    const node = TypeMetadata_getOrAdd(type);
    node.tag = tag;
}

function TypeMetadata_supertypes(type: Type<any>): readonly Type<any>[]
{
    const node = TypeMetadata_nodes.get(type);
    if (node === undefined)
    {
        return [];
    }
    const result: Type<any>[] = [];
    for (const parent of node.supertypes)
    {
        result.push(parent.type);
    }
    return result;
}

function TypeMetadata_subtypes(type: Type<any>): readonly Type<any>[]
{
    const node = TypeMetadata_nodes.get(type);
    if (node === undefined)
    {
        return [];
    }
    const result: Type<any>[] = [];
    for (const child of node.subtypes)
    {
        result.push(child.type);
    }
    return result;
}

function TypeMetadata_ancestors(type: Type<any>): readonly Type<any>[]
{
    const start = TypeMetadata_nodes.get(type);
    if (start === undefined)
    {
        return [type];
    }

    const result: Type<any>[] = [type];
    const visited = new Set<Type<any>>([type]);
    const queue: TypeMetadata<any>[] = [start];
    for (let i = 0; i < queue.length; i++)
    {
        const current = queue[i]!;
        for (const parent of current.supertypes)
        {
            if (!visited.has(parent.type))
            {
                visited.add(parent.type);
                result.push(parent.type);
                queue.push(parent);
            }
        }
    }

    return result;
}

function TypeMetadata_descendants(type: Type<any>): readonly Type<any>[]
{
    const start = TypeMetadata_nodes.get(type);
    if (start === undefined)
    {
        return [type];
    }

    const result: Type<any>[] = [type];
    const visited = new Set<Type<any>>([type]);
    const queue: TypeMetadata<any>[] = [start];
    for (let i = 0; i < queue.length; i++)
    {
        const current = queue[i]!;
        for (const child of current.subtypes)
        {
            if (!visited.has(child.type))
            {
                visited.add(child.type);
                result.push(child.type);
                queue.push(child);
            }
        }
    }

    return result;
}

type TypeMetadataNamespace = {
    /** Registers a {@link Type} token in the global type hierarchy DAG and returns its {@link TypeMetadata}. */
    register<T = unknown>(type: Type<T>, options?: TypeMetadataRegistrationOptions<any>): TypeMetadata<T>;

    /** Retrieves the {@link TypeMetadata} node registered for `type`, or `undefined`. */
    get<T = unknown>(type: Type<T>): TypeMetadata<T> | undefined;

    /** Returns a snapshot array of all registered {@link TypeMetadata} nodes. */
    all(): readonly TypeMetadata<any>[];

    /**
     * Extends `sub` with one or more supertypes in the append-only hierarchy DAG.
     * Throws an `Error` if adding any edge would create a cycle.
     */
    extend(sub: Type<any>, ...supertypes: readonly Type<any>[]): void;

    /** Sets or replaces the consumer-defined `tag` on `type`'s metadata. */
    setTag(type: Type<any>, tag: unknown): void;

    /** Returns the direct supertypes of `type`. */
    supertypes(type: Type<any>): readonly Type<any>[];

    /** Returns the direct subtypes of `type`. */
    subtypes(type: Type<any>): readonly Type<any>[];

    /** Returns `type` followed by all transitive supertypes in breadth-first specificity order. */
    ancestors(type: Type<any>): readonly Type<any>[];

    /** Returns `type` followed by all transitive subtypes in breadth-first order. */
    descendants(type: Type<any>): readonly Type<any>[];

    /** Returns `true` if `sub` equals `target` or transitively extends `target`. */
    isAssignableTo(sub: Type<any>, target: Type<any>): boolean;

    /** Returns `true` if `candidate` equals `base` or transitively extends `base`. */
    isAssignableFrom(base: Type<any>, candidate: Type<any>): boolean;
};

/**
 * Append-only runtime type hierarchy DAG and metadata registry.
 */
export const TypeMetadata: TypeMetadataNamespace = {
    register: TypeMetadata_register,
    get: TypeMetadata_get,
    all: TypeMetadata_all,
    extend: TypeMetadata_extend,
    setTag: TypeMetadata_setTag,
    supertypes: TypeMetadata_supertypes,
    subtypes: TypeMetadata_subtypes,
    ancestors: TypeMetadata_ancestors,
    descendants: TypeMetadata_descendants,
    isAssignableTo: TypeMetadata_isAssignableTo,
    isAssignableFrom: TypeMetadata_isAssignableFrom,
};
