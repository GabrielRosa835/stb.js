import { Transformer } from "../Sequence";

/** Invokes `action` for each element in the sequence. */
export function forEach<T>(action: (value: T, index: number) => void): Transformer<T, void>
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
