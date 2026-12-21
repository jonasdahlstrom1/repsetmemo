/**
 * Formats a count with a singular or plural noun.
 *
 * @param count - The number.
 * @param noun - The singular noun, made plural by adding "s".
 * @returns The text, e.g. "1 workout" or "2 workouts".
 */
export function formatCount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}
