import { Sequence, type SequenceTransformer } from "../../Sequence";

/** Groups elements into arrays of at most `size` items. */
export function sequence_chunk<T>(size: number): SequenceTransformer<T, Sequence<T[]>>
{
    if (!Number.isInteger(size) || size <= 0)
    {
        throw new Error(`Chunk size must be a positive integer, received ${size}.`);
    }

    return (seq) => Sequence<T[]>(function* ()
    {
        const iterator = seq.iterate();
        let batch: T[] = [];
        try
        {
            while (iterator.moveNext())
            {
                batch.push(iterator.current);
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
        }

        finally
        {
            iterator.dispose();
        }
    });
}
