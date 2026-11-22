import { Transformer } from "../Sequence";
import { toArray } from "./toArray";

/** Concatenates string representations of all elements using `separator`. */
export function join<T>(separator = ","): Transformer<T, string>
{
    return (seq) => seq.apply(toArray<T>()).join(separator);
}
