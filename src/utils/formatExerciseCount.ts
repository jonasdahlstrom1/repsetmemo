/**
 * Describes how many exercises a routine has.
 *
 * @param count - The number of exercises.
 * @returns E.g. "No exercises", "1 exercise" or "3 exercises".
 */
export function formatExerciseCount(count: number): string {
  if (count === 0) {
    return 'No exercises'
  }
  return count === 1 ? '1 exercise' : `${count} exercises`
}
