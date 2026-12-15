/**
 * Trims a user-entered name and rejects names that are empty.
 *
 * @param name - The raw name, e.g. from an input field.
 * @returns The trimmed name.
 * @throws Error if the name is empty after trimming.
 */
export function normalizeName(name: string): string {
  const trimmed = name.trim()
  if (trimmed === '') {
    throw new Error('Name must not be empty')
  }
  return trimmed
}
