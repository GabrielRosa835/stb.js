import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";

/** Invokes `action` for each element in the sequence. */
export function sequence_forEach<T>(action: (value: T, index: number) => void): Extension<Sequence<T>, void>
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
