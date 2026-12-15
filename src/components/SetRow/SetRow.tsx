import { useRef, useState, type FormEvent } from 'react'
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
  /**
   * Called with valid values when the user logs or saves the set. Return
   * the save's promise: the button stays disabled until it settles, so a
   * double tap cannot log the set twice.
   */
  onSave: (reps: number, weightKg: number) => void | Promise<void>
  /** Shows a delete button when given. */
  onDelete?: () => void
}

interface FieldErrors {
  reps?: string
  weightKg?: string
}

const SAVE_FAILED = 'Could not save the set. Try again.'

/**
 * One set in a workout: reps and weight fields and a button to log or
 * save it. Prefilled values let a set be logged with a single tap. The
 * fields keep their own text, so give the row a `key` that changes when
 * the prefilled values should be applied again.
 *
 * The button is disabled while a save is in progress. After a set is
 * logged it also stays disabled until `isLogged` becomes true, so a
 * second tap in between cannot log the same set again.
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
  const [saving, setSaving] = useState(false)
  const [awaitingLogged, setAwaitingLogged] = useState(false)
  const [saveError, setSaveError] = useState<string>()
  // Set synchronously, so a second submit in the same frame is ignored
  // even before React has re-rendered the disabled button.
  const busyRef = useRef(false)
  const locked = saving || (awaitingLogged && !isLogged)

  /**
   * Validates the fields and saves the set if both are valid.
   *
   * @param event - The form submit event.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busyRef.current || locked) {
      return
    }
    const values = validate()
    if (values) {
      await save(values.reps, values.weightKg)
    }
  }

  /**
   * Parses both fields and shows an error for each invalid one.
   *
   * @returns The parsed values, or undefined if a field is invalid.
   */
  function validate(): { reps: number; weightKg: number } | undefined {
    const reps = parseReps(repsText)
    const weightKg = parseWeightKg(weightText)
    setErrors({
      reps: reps === undefined ? 'Enter whole reps, 1 or more' : undefined,
      weightKg: weightKg === undefined ? 'Enter kg, 0 or more' : undefined,
    })
    return reps !== undefined && weightKg !== undefined
      ? { reps, weightKg }
      : undefined
  }

  /**
   * Calls onSave while the button is disabled and reports a failure.
   *
   * @param reps - Valid reps.
   * @param weightKg - Valid weight in kg.
   */
  async function save(reps: number, weightKg: number) {
    busyRef.current = true
    setSaving(true)
    setSaveError(undefined)
    try {
      await onSave(reps, weightKg)
      if (!isLogged) {
        setAwaitingLogged(true)
      }
    } catch {
      setSaveError(SAVE_FAILED)
    } finally {
      busyRef.current = false
      setSaving(false)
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
          disabled={locked}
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
      {saveError && (
        <p role="alert" className={styles.saveError}>
          {saveError}
        </p>
      )}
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
