import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { importAll } from '../../db/backup'
import { errorMessage } from '../../utils/errorMessage'
import { formatBackupSummary } from '../../utils/formatBackupSummary'
import { formatBackupDate } from '../../utils/formatBackupDate'
import { readBackupFile } from '../../utils/readBackupFile'
import type { BackupData } from '../../utils/validateBackup'
import { Button } from '../Button/Button'
import styles from './ImportBackup.module.css'

/**
 * Restores a backup file. The chosen file is validated first; then what
 * it contains is shown with a warning, and only "Replace all data"
 * replaces the current data. An invalid file changes nothing.
 *
 * @returns The file field, and the confirmation once a valid file is chosen.
 */
export function ImportBackup() {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [backup, setBackup] = useState<BackupData>()
  const [fileName, setFileName] = useState<string>()
  // Why the chosen file cannot be used, shown at the file field
  const [error, setError] = useState<string>()
  // Why a valid backup could not be written, shown in the confirmation
  const [importError, setImportError] = useState<string>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  // A new key clears the chosen file from the field
  const [inputKey, setInputKey] = useState(0)

  const focusInput = useRef(false)
  // Counts file choices, so a slow read of an earlier file is ignored
  const latestChoice = useRef(0)

  useEffect(() => {
    if (backup) {
      cancelRef.current?.focus()
    }
  }, [backup])

  // The field is new after a key change, so focus it once it is rendered
  useEffect(() => {
    if (focusInput.current) {
      focusInput.current = false
      inputRef.current?.focus()
    }
  }, [inputKey])

  /**
   * Reads and validates the chosen file.
   *
   * @param event - The file field's change event.
   */
  async function handleChoose(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const choice = ++latestChoice.current
    const file = event.target.files?.[0]
    setFileName(file?.name)
    setBackup(undefined)
    setError(undefined)
    setImportError(undefined)
    setMessage('')
    if (!file) {
      return
    }
    const result = await readBackupFile(file)
    if (choice !== latestChoice.current) {
      return
    }
    if (result.ok) {
      setBackup(result.data)
    } else {
      setError(result.error)
    }
  }

  /** Closes the confirmation, clears the file and returns focus to the field. */
  function cancel(): void {
    setBackup(undefined)
    setFileName(undefined)
    setImportError(undefined)
    focusInput.current = true
    setInputKey((key) => key + 1)
  }

  /**
   * Replaces all data with the backup. If that fails, nothing has changed
   * (the import is all or nothing), so the confirmation stays open with
   * the reason and the user can try again or cancel.
   */
  async function confirm(): Promise<void> {
    if (!backup || busy) {
      return
    }
    setBusy(true)
    setImportError(undefined)
    try {
      await importAll(backup)
      setMessage(`Restored ${formatBackupSummary(backup)}`)
      cancel()
    } catch (caught) {
      setImportError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={styles.import}>
      <div className={styles.field}>
        {/*
          The native file button is hidden: its text follows the browser's
          language, while the app is in English. The label is the button.
        */}
        <input
          key={inputKey}
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/json,.json"
          className={`visually-hidden ${styles.input}`}
          onChange={handleChoose}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <label htmlFor={inputId} className={styles.choose}>
          Choose backup file
        </label>
        <p className={styles.fileName}>{fileName ?? 'No file chosen'}</p>
        {error && (
          <p id={errorId} role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>
      {backup && (
        <div className={styles.confirm}>
          <p className={styles.question}>
            This backup from {formatBackupDate(backup.exportedAt)} has{' '}
            {formatBackupSummary(backup)}. Replace all your data with it? This
            cannot be undone.
          </p>
          <div className={styles.actions}>
            <Button variant="danger" onClick={confirm} disabled={busy}>
              Replace all data
            </Button>
            <Button
              ref={cancelRef}
              variant="secondary"
              onClick={cancel}
              disabled={busy}
            >
              Cancel
            </Button>
          </div>
          {importError && (
            <p role="alert" className={styles.error}>
              Nothing was changed. {importError}
            </p>
          )}
        </div>
      )}
      <p role="status" className={styles.message}>
        {message}
      </p>
    </div>
  )
}
