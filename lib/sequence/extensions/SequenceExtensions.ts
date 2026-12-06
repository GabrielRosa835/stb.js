import { sequence_append } from "./deferred/append";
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
 * Aggregated namespace of all {@link Sequence} composition, deferred, and terminal extensions.
 * Can be destructured (e.g., `const { map, filter, toArray } = SequenceExtensions;`) for fluent pipelines.
 */
export const SequenceExtensions =
{
    // Deferred
    append: sequence_append,
    chunk: sequence_chunk,
    concat: sequence_concat,
    distinct: sequence_distinct,
    filter: sequence_filter,
    flatMap: sequence_flatMap,
    map: sequence_map,
    orderBy: sequence_orderBy,
    peek: sequence_peek,
    reverse: sequence_reverse,
    skip: sequence_skip,
    skipWhile: sequence_skipWhile,
    take: sequence_take,
    takeWhile: sequence_takeWhile,
    zip: sequence_zip,

    // Terminal
    all: sequence_all,
    any: sequence_any,
    contains: sequence_contains,
    count: sequence_count,
    elementAt: sequence_elementAt,
    first: sequence_first,
    forEach: sequence_forEach,
    join: sequence_join,
    last: sequence_last,
    max: sequence_max,
    min: sequence_min,
    reduce: sequence_reduce,
    sequenceEqual: sequence_sequenceEqual,
    single: sequence_single,
    toArray: sequence_toArray,
    toMap: sequence_toMap,
    toSet: sequence_toSet,
}

export type SequenceExtensions = typeof SequenceExtensions;