import { FluentExtension } from "../../../../extensions";
import { Sequence } from "../../Sequence";
import { NativeSet } from "../../unique-set/NativeSet";

/** Materializes the sequence into a {@link NativeSet}. */
export function sequence_toNativeSet<T>(): FluentExtension<Sequence<T>, NativeSet<T>>
{
    return (seq) => NativeSet<T>(seq);
}
