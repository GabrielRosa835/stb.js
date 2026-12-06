import { Extensible, Extension } from "./Extensible";


export type FluentExtension<TSubject, TResult extends Extensible<any>> = Extension<TSubject, TResult>;
