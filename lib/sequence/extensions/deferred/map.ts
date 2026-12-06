import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Projects each element of a sequence into a new form. */
export function sequence_map<T, U>(mapper: (value: T, index: number) => U)
    : FluentExtension<Sequence<T>, Sequence<U>>
{
    return (seq) => Sequence.create<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield mapper(item, index++);
        }
    });
}
