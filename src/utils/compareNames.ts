/**
 * Compares names the way people expect: case is ignored and numbers are
 * compared by value, so "Squat 2" comes before "Squat 10". Accents still
 * count, so "Café squat" and "Cafe squat" are different names.
 */
const collator = new Intl.Collator('en', {
  sensitivity: 'accent',
  numeric: true,
})

/**
 * Sort comparator for names, e.g. `names.sort(compareNames)`.
 *
 * @param a - The first name.
 * @param b - The second name.
 * @returns A negative number if a comes first, positive if b comes first,
 *   and 0 if they count as the same name.
 */
export function compareNames(a: string, b: string): number {
  return collator.compare(a, b)
}

/**
 * Checks whether two names count as the same, ignoring case, so
 * "Bench press" and "bench press" are one name.
 *
 * @param a - The first name.
 * @param b - The second name.
 * @returns True if the names only differ in case (or not at all).
 */
export function isSameName(a: string, b: string): boolean {
  return compareNames(a, b) === 0
}
