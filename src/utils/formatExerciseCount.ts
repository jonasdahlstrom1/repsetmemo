import { formatCount } from './formatCount'

/**
 * Describes how many exercises a routine has.
 *
 * @param count - The number of exercises.
 * @returns E.g. "No exercises", "1 exercise" or "3 exercises".
 */
export function formatExerciseCount(count: number): string {
  return count === 0 ? 'No exercises' : formatCount(count, 'exercise')
}
