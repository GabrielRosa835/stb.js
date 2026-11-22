import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Projects each element of a sequence into a new form. */
export function sequence_map<T, U>(mapper: (value: T, index: number) => U): SequenceTransformer<T, Sequence<U>>
{
    return (seq) => Sequence<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield mapper(item, index++);
        }
    });
}
