import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Appends additional elements onto the end of the sequence. */
export function sequence_append<T>(...values: T[]): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        yield* seq;
        yield* values;
    });
}