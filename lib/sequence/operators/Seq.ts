import { sequence_chunk } from "./deferred/chunk";
import { sequence_concat } from "./deferred/concat";
import { sequence_distinct } from "./deferred/distinct";
import { sequence_filter } from "./deferred/filter";
import { sequence_flatMap } from "./deferred/flatMap";
import { sequence_map } from "./deferred/map";
import { sequence_orderBy } from "./deferred/orderBy";
import { sequence_peek } from "./deferred/peek";
import { sequence_reverse } from "./deferred/reverse";
import { sequence_skip } from "./deferred/skip";
import { sequence_skipWhile } from "./deferred/skipWhile";
import { sequence_take } from "./deferred/take";
import { sequence_takeWhile } from "./deferred/takeWhile";
import { sequence_zip } from "./deferred/zip";
import { sequence_all } from "./terminal/all";
import { sequence_any } from "./terminal/any";
import { sequence_contains } from "./terminal/contains";
import { sequence_count } from "./terminal/count";
import { sequence_elementAt } from "./terminal/elementAt";
import { sequence_first } from "./terminal/first";
import { sequence_forEach } from "./terminal/forEach";
import { sequence_join } from "./terminal/join";
import { sequence_last } from "./terminal/last";
import { sequence_max } from "./terminal/max";
import { sequence_min } from "./terminal/min";
import { sequence_reduce } from "./terminal/reduce";
import { sequence_sequenceEqual } from "./terminal/sequenceEqual";
import { sequence_single } from "./terminal/single";
import { sequence_toArray } from "./terminal/toArray";
import { sequence_toMap } from "./terminal/toMap";
import { sequence_toSet } from "./terminal/toSet";

/**
 * Aggregated namespace of all {@link Sequence} composition, deferred, and terminal operators.
 * Can be destructured (e.g., `const { map, filter, toArray } = Seq;`) for fluent pipelines.
 */
export namespace Seq
{
    // Deferred
    export const chunk = sequence_chunk;
    export const concat = sequence_concat;
    export const distinct = sequence_distinct;
    export const filter = sequence_filter;
    export const flatMap = sequence_flatMap;
    export const map = sequence_map;
    export const orderBy = sequence_orderBy;
    export const peek = sequence_peek;
    export const reverse = sequence_reverse;
    export const skip = sequence_skip;
    export const skipWhile = sequence_skipWhile;
    export const take = sequence_take;
    export const takeWhile = sequence_takeWhile;
    export const zip = sequence_zip;

    // Terminal
    export const all = sequence_all;
    export const any = sequence_any;
    export const contains = sequence_contains;
    export const count = sequence_count;
    export const elementAt = sequence_elementAt;
    export const first = sequence_first;
    export const forEach = sequence_forEach;
    export const join = sequence_join;
    export const last = sequence_last;
    export const max = sequence_max;
    export const min = sequence_min;
    export const reduce = sequence_reduce;
    export const sequenceEqual = sequence_sequenceEqual;
    export const single = sequence_single;
    export const toArray = sequence_toArray;
    export const toMap = sequence_toMap;
    export const toSet = sequence_toSet;
}
