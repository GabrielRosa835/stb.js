import type { SequenceTransformer } from "../../Sequence";

/** Invokes `action` for each element in the sequence. */
export function sequence_forEach<T>(action: (value: T, index: number) => void): SequenceTransformer<T, void>
{
    return (seq) =>
    {
        let index = 0;
        for (const item of seq)
        {
            action(item, index++);
        }
    };
}
