import { useState, type FormEvent } from 'react'
import { renameRoutine } from '../../db/routines'
import type { Routine } from '../../types/models'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import styles from './RenameRoutineForm.module.css'

/** Props for {@link RenameRoutineForm}. */
export interface RenameRoutineFormProps {
  /** The routine to rename. The field starts with its current name. */
  routine: Routine
  /** Called with a short message after a rename, e.g. for a status region. */
  onRenamed?: (message: string) => void
}

/**
 * The routine's name as an editable field with a Save button. Saving an
 * unchanged name does nothing. Errors (empty name) are shown at the field.
 *
 * @param props - The routine and an optional callback after a rename.
 * @returns The rename form.
 */
export function RenameRoutineForm({
  routine,
  onRenamed,
}: RenameRoutineFormProps) {
  const [draft, setDraft] = useState(routine.name)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  /**
   * Saves the new name, or shows why it cannot be used.
   *
   * @param event - The form submit event.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || draft === routine.name) {
      return
    }
    setBusy(true)
    try {
      await renameRoutine(routine.id, draft)
      setDraft(draft.trim())
      setError(undefined)
      onRenamed?.(`Renamed to ${draft.trim()}`)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label="Routine name"
      noValidate
    >
      <TextField
        label="Routine name"
        value={draft}
        onChange={setDraft}
        error={error}
        enterKeyHint="done"
      />
      <Button
        type="submit"
        variant="secondary"
        className={styles.button}
        disabled={busy}
      >
        Save
      </Button>
    </form>
  )
}
