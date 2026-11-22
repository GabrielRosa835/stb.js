import { Maybe } from "../../../results/Maybe";
import type { SequenceTransformer } from "../../Sequence";

/**
 * Returns the only element (optionally matching `predicate`) wrapped in {@link Maybe}.
 * Throws if more than one matching element exists.
 */
export function sequence_single<T>(predicate?: (value: T, index: number) => boolean): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        let index = 0;
        let found = false;
        let match = undefined as T;
        for (const item of seq)
        {
            if (!predicate || predicate(item, index++))
            {
                if (found)
                {
                    throw new Error("Sequence contains more than one matching element.");
                }
                found = true;
                match = item;
            }
        }
        return found ? Maybe.Some(match) : Maybe.None<T>();
    };
}
