import { Extension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { sequence_toArray } from "./toArray";

/** Concatenates string representations of all elements using `separator`. */
export function sequence_join<T>(separator = ","): Extension<Sequence<T>, string>
{
    return (seq) => seq.apply(sequence_toArray<T>()).join(separator);
}
