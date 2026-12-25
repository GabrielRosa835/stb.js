import { Comparer } from "../Comparer";
import { EqualityComparer } from "../EqualityComparer";
import { ValueComparer } from "../HashComparer";
import { Hasher } from "../Hasher";

/**
 * Locale-aware string comparison pair backed by `Intl.Collator`.
 * Intentionally omits `hash` because JS `Intl.Collator` does not expose collation sort keys.
 */
export type LocaleStringComparer = {
    readonly equals: EqualityComparer<string>;
    readonly compare: Comparer<string>;
};

const StringComparer_defaultHash = Hasher.default<string>();

const StringComparer_ordinal: ValueComparer<string> = {
    equals: (left: string, right: string): boolean => left === right,
    compare: (left: string, right: string): number => (left < right ? -1 : left > right ? 1 : 0),
    hash: StringComparer_defaultHash,
};

const StringComparer_ordinalIgnoreCase: ValueComparer<string> = {
    equals: (left: string, right: string): boolean =>
        left === right || left.toLowerCase() === right.toLowerCase(),
    compare: (left: string, right: string): number =>
    {
        if (left === right)
        {
            return 0;
        }
        const a = left.toLowerCase();
        const b = right.toLowerCase();
        return a < b ? -1 : a > b ? 1 : 0;
    },
    hash: (value: string): number => StringComparer_defaultHash(value.toLowerCase()),
};

function StringComparer_locale(locales?: Intl.LocalesArgument, options?: Intl.CollatorOptions): LocaleStringComparer
{
    const collator = new Intl.Collator(locales, options);
    return {
        equals: (left: string, right: string): boolean => collator.compare(left, right) === 0,
        compare: (left: string, right: string): number => collator.compare(left, right),
    };
}

type StringComparerNamespace = {
    /** Exact UTF-16 code-unit comparison and hashing. */
    readonly ordinal: ValueComparer<string>;

    /** Case-insensitive (`toLowerCase()`) comparison and consistent hashing. */
    readonly ordinalIgnoreCase: ValueComparer<string>;

    /**
     * Creates a locale-aware string comparer backed by `Intl.Collator`.
     */
    locale(locales?: Intl.LocalesArgument, options?: Intl.CollatorOptions): LocaleStringComparer;
};

export const StringComparer: StringComparerNamespace = {
    ordinal: StringComparer_ordinal,
    ordinalIgnoreCase: StringComparer_ordinalIgnoreCase,
    locale: StringComparer_locale,
};
