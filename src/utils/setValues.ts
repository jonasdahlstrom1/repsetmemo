/**
 * Checks whether a value is a valid number of repetitions.
 *
 * @param reps - The value to check.
 * @returns True if reps is a positive integer.
 */
export function isValidReps(reps: unknown): reps is number {
  return Number.isInteger(reps) && (reps as number) > 0
}

/**
 * Checks whether a value is a valid weight in kilograms.
 *
 * @param weightKg - The value to check.
 * @returns True if weightKg is a finite number of zero or more.
 */
export function isValidWeightKg(weightKg: unknown): weightKg is number {
  return (
    typeof weightKg === 'number' && Number.isFinite(weightKg) && weightKg >= 0
  )
}
