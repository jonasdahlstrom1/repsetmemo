import { validateBackup, type BackupValidationResult } from './validateBackup'

/**
 * Reads a chosen file as a backup: parses its JSON and validates it.
 *
 * @param file - The file the user chose.
 * @returns The validated backup, or why it cannot be imported.
 */
export async function readBackupFile(
  file: Blob,
): Promise<BackupValidationResult> {
  let input: unknown
  try {
    input = JSON.parse(await file.text())
  } catch {
    return { ok: false, error: 'The file is not a valid JSON file' }
  }
  return validateBackup(input)
}
