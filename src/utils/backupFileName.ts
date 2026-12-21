/**
 * Names a backup file after the local date it was made, e.g.
 * "repsetmemo-backup-2026-12-21.json".
 *
 * @param date - When the backup was made.
 * @returns The file name.
 */
export function backupFileName(date: Date): string {
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
  return `repsetmemo-backup-${day}.json`
}
