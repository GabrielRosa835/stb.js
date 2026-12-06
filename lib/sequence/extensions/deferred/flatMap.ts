import { FluentExtension } from "../../../extensions";
import { Sequence } from "../../Sequence";

/** Projects each element to an iterable and flattens the resulting sequences into one sequence. */
export function sequence_flatMap<T, U>(mapper: (value: T, index: number) => globalThis.Iterable<U>)
    : FluentExtension<Sequence<T>, Sequence<U>>
{
    return (seq) => Sequence.create<U>(function* ()
    {
        let index = 0;
        for (const item of seq)
        {
            yield* mapper(item, index++);
        }
    });
}
