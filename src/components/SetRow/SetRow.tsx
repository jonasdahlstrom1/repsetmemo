import { useState, type FormEvent } from 'react'
import { parseReps, parseWeightKg } from '../../utils/parseSetInput'
import { Button } from '../Button/Button'
import { NumberInput } from '../NumberInput/NumberInput'
import styles from './SetRow.module.css'

/** Props for {@link SetRow}. */
export interface SetRowProps {
  /** 1-based number shown to the user, e.g. "Set 2". */
  setNumber: number
  /** Prefilled reps, e.g. from the previous workout. */
  initialReps?: number
  /** Prefilled weight in kg, e.g. from the previous workout. */
  initialWeightKg?: number
  /** True when the set is already saved: the button says "Save". */
  isLogged: boolean
  /** Called with valid values when the user logs or saves the set. */
  onSave: (reps: number, weightKg: number) => void
  /** Shows a delete button when given. */
  onDelete?: () => void
}

interface FieldErrors {
  reps?: string
  weightKg?: string
}

/**
 * One set in a workout: reps and weight fields and a button to log or
 * save it. Prefilled values let a set be logged with a single tap. The
 * fields keep their own text, so give the row a `key` that changes when
 * the prefilled values should be applied again.
 *
 * @param props - Set number, prefilled values, logged state and handlers.
 * @returns The set form.
 */
export function SetRow({
  setNumber,
  initialReps,
  initialWeightKg,
  isLogged,
  onSave,
  onDelete,
}: SetRowProps) {
  const [repsText, setRepsText] = useState(toText(initialReps))
  const [weightText, setWeightText] = useState(toText(initialWeightKg))
  const [errors, setErrors] = useState<FieldErrors>({})

  /**
   * Validates the fields and saves the set if both are valid.
   *
   * @param event - The form submit event.
   */
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const reps = parseReps(repsText)
    const weightKg = parseWeightKg(weightText)
    const nextErrors: FieldErrors = {
      reps: reps === undefined ? 'Enter whole reps, 1 or more' : undefined,
      weightKg: weightKg === undefined ? 'Enter kg, 0 or more' : undefined,
    }
    setErrors(nextErrors)
    if (reps !== undefined && weightKg !== undefined) {
      onSave(reps, weightKg)
    }
  }

  const label = `Set ${setNumber}`
  return (
    <form
      className={isLogged ? `${styles.row} ${styles.logged}` : styles.row}
      onSubmit={handleSubmit}
      aria-label={label}
      noValidate
    >
      <span className={styles.number} aria-hidden="true">
        {setNumber}
      </span>
      <NumberInput
        label="Reps"
        kind="reps"
        value={repsText}
        onChange={setRepsText}
        error={errors.reps}
      />
      <NumberInput
        label="Weight"
        kind="weight"
        value={weightText}
        onChange={setWeightText}
        error={errors.weightKg}
      />
      <div className={styles.actions}>
        <Button
          type="submit"
          aria-label={`${isLogged ? 'Save' : 'Log'} ${label.toLowerCase()}`}
        >
          {isLogged ? 'Save' : 'Log'}
        </Button>
        {onDelete && (
          <Button
            variant="secondary"
            onClick={onDelete}
            aria-label={`Delete ${label.toLowerCase()}`}
          >
            ✕
          </Button>
        )}
      </div>
    </form>
  )
}

/**
 * Turns an optional number into field text.
 *
 * @param value - The number, if any.
 * @returns The number as text, or an empty string.
 */
function toText(value: number | undefined): string {
  return value === undefined ? '' : String(value)
}
