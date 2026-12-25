import { Extensible } from "./Extensible";
import { Extension } from "./Extension";

export type FluentExtension<TSubject, TResult extends Extensible<any>> = Extension<TSubject, TResult>;
