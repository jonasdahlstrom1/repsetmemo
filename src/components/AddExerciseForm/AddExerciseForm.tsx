import { useRef, useState, type FormEvent } from 'react'
import { addExercise } from '../../db/exercises'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import styles from '../../styles/stickyForm.module.css'

/** Props for {@link AddExerciseForm}. */
export interface AddExerciseFormProps {
  /** Called with a short message after an exercise is added. */
  onAdded?: (message: string) => void
}

/**
 * Form to add an exercise by name. After adding, the field is cleared and
 * keeps focus, so several exercises can be added in a row. Errors from
 * the data layer (empty or duplicate name) are shown at the field.
 *
 * @param props - Optional callback after an exercise is added.
 * @returns The add form.
 */
export function AddExerciseForm({ onAdded }: AddExerciseFormProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  /**
   * Adds the exercise, or shows why the name cannot be used.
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
      await addExercise(name)
      onAdded?.(`Added ${name.trim()}`)
      setName('')
      setError(undefined)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label="Add exercise"
      noValidate
    >
      <TextField
        ref={inputRef}
        label="Exercise name"
        value={name}
        onChange={setName}
        error={error}
        enterKeyHint="done"
      />
      <Button type="submit" className={styles.button} disabled={busy}>
        Add
      </Button>
    </form>
  )
}
