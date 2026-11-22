import type { SequenceTransformer } from "../../Sequence";

/** Invokes `action` for each element in the sequence. */
export function sequence_forEach<T>(action: (value: T, index: number) => void): SequenceTransformer<T, void>
{
    return (seq) =>
    {
        const iterator = seq.iterate();
        let index = 0;
        try
        {
            while (iterator.moveNext())
            {
                action(iterator.current, index++);
            }
        }

        finally
        {
            iterator.dispose();
        }
    };
}
