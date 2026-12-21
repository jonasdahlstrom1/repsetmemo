import { useState } from 'react'
import { exportAll } from '../../db/backup'
import { backupFileName } from '../../utils/backupFileName'
import { downloadJson } from '../../utils/downloadJson'
import { errorMessage } from '../../utils/errorMessage'
import { formatCount } from '../../utils/formatCount'
import { Button } from '../Button/Button'
import styles from './ExportBackup.module.css'

/**
 * A button that downloads all data as a JSON backup file, then names the
 * file and how many workouts it has.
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
        // The browser does not say whether the file was saved, only that
        // the download started
        `Download started: ${fileName} with ${formatCount(data.workouts.length, 'workout')}`,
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
