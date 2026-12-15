import { isValidReps, isValidWeightKg } from './setValues'

/**
 * Parses the text of a reps field.
 *
 * @param text - What the user typed.
 * @returns The number of reps, or undefined if the text is not a positive
 *   whole number.
 */
export function parseReps(text: string): number | undefined {
  const trimmed = text.trim()
  if (!/^\d+$/.test(trimmed)) {
    return undefined
  }
  const reps = Number(trimmed)
  return isValidReps(reps) ? reps : undefined
}

/**
 * Parses the text of a weight field. Accepts both "." and "," as decimal
 * separator, since phones in many locales show a comma.
 *
 * @param text - What the user typed.
 * @returns The weight in kg, or undefined if the text is not a number of
 *   zero or more.
 */
export function parseWeightKg(text: string): number | undefined {
  const normalized = text.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return undefined
  }
  const weightKg = Number(normalized)
  return isValidWeightKg(weightKg) ? weightKg : undefined
}
