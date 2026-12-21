/**
 * Formats a workout's start time for display, e.g. "Mon 21 Dec, 14:05".
 *
 * @param isoDate - The workout's date as an ISO string.
 * @returns The date and time in the user's time zone.
 */
export function formatWorkoutDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
