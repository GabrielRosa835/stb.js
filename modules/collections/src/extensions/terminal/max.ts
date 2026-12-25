import { Comparer } from "../../../../comparisons/src/Comparer";
import { Extension } from "../../../../extensions";
import { Maybe } from "../../../../results/src/Maybe";
import { Sequence } from "../../Sequence";

/** Returns the maximum element according to `comparer` wrapped in {@link Maybe}. */
export function sequence_max<T>(comparer: Comparer<T> = Comparer.default<T>()): Extension<Sequence<T>, Maybe<T>>
{
    return (seq) =>
    {
        let hasBest = false;
        let best = undefined as T;
        for (const item of seq)
        {
            if (!hasBest || comparer(item, best) > 0)
            {
                best = item;
                hasBest = true;
            }
        }
        return hasBest ? Maybe.Some(best) : Maybe.None<T>();
    };
}
