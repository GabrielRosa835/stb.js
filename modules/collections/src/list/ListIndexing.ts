export const ListIndexing = {
    parse(prop: string | symbol): number | null
    {
        if (typeof prop !== "string" || prop.length === 0)
        {
            return null;
        }
        const index = Number(prop);
        if (Number.isInteger(index) && String(index) === prop)
        {
            return index;
        }
        return null;
    },
    assert(index: number, upperBound: number, inclusive = false): void
    {
        const outOfBounds = inclusive
            ? (!Number.isInteger(index) || index < 0 || index > upperBound)
            : (!Number.isInteger(index) || index < 0 || index >= upperBound);
        if (outOfBounds)
        {
            throw new RangeError(`Index ${index} is out of bounds for List of length ${upperBound}.`);
        }
    }
};

export type ListIndexing = typeof ListIndexing;