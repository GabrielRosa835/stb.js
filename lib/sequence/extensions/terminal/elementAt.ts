import { Maybe } from "../../../results/Maybe";
import type { SequenceTransformer } from "../../Sequence";

/** Returns the element at `targetIndex` wrapped in {@link Maybe}, short-circuiting once reached. */
export function sequence_elementAt<T>(targetIndex: number): SequenceTransformer<T, Maybe<T>>
{
    return (seq) =>
    {
        if (!Number.isInteger(targetIndex) || targetIndex < 0)
        {
            return Maybe.None<T>();
        }
        let index = 0;
        for (const item of seq)
        {
            if (index === targetIndex)
            {
                return Maybe.Some(item);
            }
            index++;
        }
        return Maybe.None<T>();
    };
}
