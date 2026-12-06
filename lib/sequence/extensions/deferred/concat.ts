import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Concatenates an iterable onto the end of the sequence. */
export function sequence_concat<T>(other: globalThis.Iterable<T>): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        yield* seq;
        yield* other;
    });
}
