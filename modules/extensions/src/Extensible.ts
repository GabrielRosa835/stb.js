import { Extension } from "./Extension";

export interface Extensible<TSelf> 
{
    apply: <TResult>(extension: Extension<TSelf, TResult>) => TResult;
}
