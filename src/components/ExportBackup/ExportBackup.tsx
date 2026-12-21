import { useState } from 'react'
import { exportAll } from '../../db/backup'
import { backupFileName } from '../../utils/backupFileName'
import { downloadJson } from '../../utils/downloadJson'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import styles from './ExportBackup.module.css'

/**
 * A button that downloads all data as a JSON backup file, then says what
 * was exported.
 *
 * @returns The export button and its message.
 */
export function ExportBackup() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string>()

  /** Exports all data and starts the download, or shows why it failed. */
  async function handleExport(): Promise<void> {
    setBusy(true)
    setError(undefined)
    try {
      const now = new Date()
      const data = await exportAll(now)
      const fileName = backupFileName(now)
      downloadJson(data, fileName)
      setMessage(
        `Exported ${formatCount(data.workouts.length, 'workout')} to ${fileName}`,
      )
    } catch (caught) {
      setMessage('')
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={styles.export}>
      <Button onClick={handleExport} disabled={busy}>
        Export data
      </Button>
      <p role="status" className={styles.message}>
        {message}
      </p>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Formats a count with a singular or plural noun, e.g. "1 workout".
 *
 * @param count - The number.
 * @param noun - The singular noun.
 * @returns The text.
 */
function formatCount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}
