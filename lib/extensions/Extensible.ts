import { Extension } from "./Extension";

// Must be an interface for TSelf to compile
export interface Extensible<TSelf extends Extensible<TSelf>>
{
    apply: <TResult>(extension: Extension<TSelf, TResult>) => TResult;
}
