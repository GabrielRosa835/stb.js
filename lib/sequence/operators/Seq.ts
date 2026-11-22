import { map as _map } from "./deferred";
import { all as _all } from "./terminal";

export namespace Seq
{
    export const map = _map;
    export const all = _all;
}