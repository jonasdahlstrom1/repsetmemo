/**
 * Formats when a backup was made, with the year, so an old backup is
 * easy to tell from a new one, e.g. "Mon, 21 Dec 2026, 14:05".
 *
 * @param isoDate - The backup's export time as an ISO string.
 * @returns The date and time in the user's time zone.
 */
export function formatBackupDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
