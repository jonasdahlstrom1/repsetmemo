import { useId, useState, type FormEvent } from 'react'
import type { Exercise } from '../../types/models'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import formStyles from '../../styles/stickyForm.module.css'
import styles from './AddRoutineExerciseForm.module.css'

/** Props for {@link AddRoutineExerciseForm}. */
export interface AddRoutineExerciseFormProps {
  /** Exercises that can be added: those not yet in the routine or workout. */
  exercises: Exercise[]
  /** Adds the chosen exercise; return the save's promise. */
  onAdd: (exerciseId: number) => Promise<void>
  /** Accessible name of the form. Defaults to "Add exercise to routine". */
  formLabel?: string
}

/**
 * Sticky form at the bottom of the routine editor or a workout to add an
 * exercise from a list. A native select is used, since phones show it as
 * an easy full-screen picker. The first exercise is preselected, so one
 * tap adds it.
 *
 * @param props - The exercises to choose from, the add handler and the
 *   form label.
 * @returns The add form.
 */
export function AddRoutineExerciseForm({
  exercises,
  onAdd,
  formLabel = 'Add exercise to routine',
}: AddRoutineExerciseFormProps) {
  const selectId = useId()
  const errorId = `${selectId}-error`
  const [selected, setSelected] = useState<number>()
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  // Falls back to the first exercise when the chosen one was just added
  const exerciseId = exercises.some((exercise) => exercise.id === selected)
    ? selected
    : exercises[0]?.id

  /**
   * Adds the selected exercise, or shows why it failed.
   *
   * @param event - The form submit event.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || exerciseId === undefined) {
      return
    }
    setBusy(true)
    try {
      await onAdd(exerciseId)
      setError(undefined)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className={formStyles.form}
      onSubmit={handleSubmit}
      aria-label={formLabel}
      noValidate
    >
      <div className={styles.field}>
        <label htmlFor={selectId} className={styles.label}>
          Exercise to add
        </label>
        <select
          id={selectId}
          className={styles.select}
          value={exerciseId ?? ''}
          onChange={(event) => setSelected(Number(event.target.value))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        >
          {exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
        {error && (
          <p id={errorId} className={styles.error}>
            {error}
          </p>
        )}
      </div>
      <Button type="submit" className={formStyles.button} disabled={busy}>
        Add
      </Button>
    </form>
  )
}
