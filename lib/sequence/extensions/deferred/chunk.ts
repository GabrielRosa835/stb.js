import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Groups elements into arrays of at most `size` items. */
export function sequence_chunk<T>(size: number): FluentExtension<Sequence<T>, Sequence<T[]>>
{
    if (!Number.isInteger(size) || size <= 0)
    {
        throw new Error(`Chunk size must be a positive integer, received ${size}.`);
    }

    return (seq) => Sequence.create<T[]>(function* ()
    {
        let batch: T[] = [];
        for (const item of seq)
        {
            batch.push(item);
            if (batch.length === size)
            {
                yield batch;
                batch = [];
            }
        }
        if (batch.length > 0)
        {
            yield batch;
        }
    });
}
