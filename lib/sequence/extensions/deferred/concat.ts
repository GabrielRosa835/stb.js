import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Concatenates additional iterables onto the end of the sequence. */
export function sequence_concat<T>(...others: T[]): FluentExtension<Sequence<T>, Sequence<T>>
export function sequence_concat<T>(others: globalThis.Iterable<T>): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        yield* seq;
        yield* others;
    });
}
