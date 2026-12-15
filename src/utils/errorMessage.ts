/** Shown when a failure carries no readable message. */
export const FALLBACK_ERROR = 'Something went wrong. Try again.'

/**
 * Turns a caught value into text to show the user. The data layer throws
 * `Error`s with readable messages, e.g. for a duplicate name.
 *
 * @param error - The caught value.
 * @returns The error's message, or a general text if it has none.
 */
export function errorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : FALLBACK_ERROR
}
