import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
export function sequence_flatMap<T, U>(mapper: (value: T, index: number) => globalThis.Iterable<U>): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield* mapper(item, index++);
        }
    });
}
