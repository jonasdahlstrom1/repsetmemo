import { useRef, useState, type FormEvent } from 'react'
import { addRoutine } from '../../db/routines'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import styles from '../../styles/stickyForm.module.css'

/** Props for {@link AddRoutineForm}. */
export interface AddRoutineFormProps {
  /** Called with the new routine's id, e.g. to open it for editing. */
  onAdded: (id: number) => void
}

/**
 * Form to create a routine by name, sticking just above the bottom
 * navigation. Errors from the data layer (empty name) are shown at the
 * field.
 *
 * @param props - The callback after a routine is created.
 * @returns The add form.
 */
export function AddRoutineForm({ onAdded }: AddRoutineFormProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  /**
   * Creates the routine, or shows why the name cannot be used.
   *
   * @param event - The form submit event.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) {
      return
    }
    setBusy(true)
    try {
      const id = await addRoutine(name)
      onAdded(id)
    } catch (caught) {
      setError(errorMessage(caught))
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label="Create routine"
      noValidate
    >
      <TextField
        ref={inputRef}
        label="Routine name"
        value={name}
        onChange={setName}
        error={error}
        enterKeyHint="go"
      />
      <Button type="submit" className={styles.button} disabled={busy}>
        Create
      </Button>
    </form>
  )
}
