import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { SequenceIterable } from "../../SequenceIterable";

/** Flattens a sequence of {@link SequenceIterable}s into one sequence. */
export function sequence_flatten<T>(): FluentExtension<Sequence<SequenceIterable<T>>, Sequence<T>>
{
    return (seq) => Sequence(function* ()
    {
        for (const item of seq)
        {
            yield* SequenceIterable.values(item);
        }
    });
}
