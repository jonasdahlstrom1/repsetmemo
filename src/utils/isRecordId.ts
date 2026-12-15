/**
 * Checks whether a value can be a database id: a positive whole number.
 * Use it before querying with an id parsed from a URL, since IndexedDB
 * rejects keys such as NaN.
 *
 * @param value - The value to check, e.g. `Number(params.id)`.
 * @returns True if value is an integer greater than zero.
 */
export function isRecordId(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0
}
