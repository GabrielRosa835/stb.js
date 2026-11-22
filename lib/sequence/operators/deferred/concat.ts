import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Concatenates additional iterables onto the end of the sequence. */
export function sequence_concat<T>(...others: globalThis.Iterable<T>[]): SequenceTransformer<T, Sequence<T>>
{
    return (seq) => Sequence<T>(function* ()
    {
        yield* seq;
        for (let i = 0; i < others.length; i++)
        {
            yield* others[i]!;
        }
    });
}
