import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Executes a side-effect action on each element as it is pulled through the pipeline. */
export function sequence_peek<T>(action: (value: T, index: number) => void): FluentExtension<Sequence<T>, Sequence<T>>
{
    return (seq) => Sequence.create<T>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            action(item, index++);
            yield item;
        }
    });
}
