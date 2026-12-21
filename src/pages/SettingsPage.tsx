import { useId } from 'react'
import { ExportBackup } from '../components/ExportBackup/ExportBackup'
import { ImportBackup } from '../components/ImportBackup/ImportBackup'
import { usePageTitle } from '../hooks/usePageTitle'
import { useStoragePersisted } from '../hooks/useStoragePersisted'
import styles from './SettingsPage.module.css'

/**
 * Shows whether data is stored persistently, and backs up and restores
 * all data as a JSON file.
 *
 * @returns The settings page.
 */
export function SettingsPage() {
  usePageTitle('Settings')
  const persisted = useStoragePersisted()
  const storageId = useId()
  const backupId = useId()
  const restoreId = useId()

  return (
    <div className={styles.page}>
      <h1>Settings</h1>
      <section aria-labelledby={storageId} className={styles.section}>
        <h2 id={storageId}>Storage</h2>
        <p>
          Your data is stored only in this browser.{' '}
          {persisted === undefined
            ? ''
            : persisted
              ? 'The browser keeps it even when space runs low.'
              : 'The browser may clear it when space runs low, so export a backup regularly.'}
        </p>
      </section>
      <section aria-labelledby={backupId} className={styles.section}>
        <h2 id={backupId}>Backup</h2>
        <p className={styles.help}>
          Download all exercises, routines and workouts as a file. Keep it
          somewhere safe, e.g. in cloud storage.
        </p>
        <ExportBackup />
      </section>
      <section aria-labelledby={restoreId} className={styles.section}>
        <h2 id={restoreId}>Restore</h2>
        <p className={styles.help}>
          Choose a backup file to replace all data in this browser with it.
        </p>
        <ImportBackup />
      </section>
    </div>
  )
}
