import { Attempt, Results } from "../../results";

/**
 * Branded number representing a UTC epoch timestamp in milliseconds.
 */
export type Timestamp = number & { readonly __brand: unique symbol; };

export namespace Timestamp
{
  /** The Unix epoch (`0` ms). */
  export const Epoch: Timestamp = 0 as Timestamp;

  /**
   * Returns the current UTC timestamp in milliseconds.
   */
  export function now(): Timestamp
  {
    return Date.now() as Timestamp;
  }

  /**
   * Validates and brands a raw millisecond number as a {@link Timestamp}.
   */
  export function fromMilliseconds(ms: number): Attempt<Timestamp>
  {
    if (!Number.isFinite(ms) || !Number.isInteger(ms) || ms < 0)
    {
      return Results.failure(new Error(`Invalid Timestamp milliseconds: ${ms}. Expected a non-negative integer.`));
    }
    return Results.success(ms as Timestamp);
  }

  /**
   * Creates a {@link Timestamp} from a JavaScript `Date` instance.
   */
  export function fromDate(date: Date): Attempt<Timestamp>
  {
    return fromMilliseconds(date.getTime());
  }

  /**
   * Converts a {@link Timestamp} into a JavaScript `Date` instance.
   */
  export function toDate(timestamp: Timestamp): Date
  {
    return new Date(timestamp);
  }

  /**
   * Compares two timestamps (`-1` if `left < right`, `0` if equal, `1` if `left > right`).
   */
  export function compare(left: Timestamp, right: Timestamp): -1 | 0 | 1
  {
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  }
}
