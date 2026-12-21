import { useEffect, useId, useRef, useState } from 'react'
import { addSet, deleteSet, updateSet } from '../../db/sets'
import { usePreviousSets } from '../../hooks/useSets'
import type { WorkoutSet } from '../../types/models'
import { errorMessage } from '../../utils/errorMessage'
import { prefillSet } from '../../utils/prefillSet'
import { SetRow } from '../SetRow/SetRow'
import styles from './WorkoutExercise.module.css'

/** Props for {@link WorkoutExercise}. */
export interface WorkoutExerciseProps {
  workoutId: number
  exerciseId: number
  name: string
  /** The exercise's sets logged in this workout, in order. */
  sets: WorkoutSet[]
  /** Called with a short message to announce, e.g. "Logged set 1 of Squat". */
  onStatus: (message: string) => void
}

/** What to focus once the logged sets have been updated. */
type PendingFocus = { kind: 'log'; setNumber: number } | { kind: 'heading' }

/**
 * One exercise in a workout: what was done last time, the sets logged now
 * and a new set prefilled from the previous workout, so a set is logged
 * with one tap. After logging, focus moves to the next set's Log button;
 * after deleting a set, to the exercise heading.
 *
 * @param props - The workout, the exercise, its logged sets and the status callback.
 * @returns The exercise section.
 */
export function WorkoutExercise({
  workoutId,
  exerciseId,
  name,
  sets,
  onStatus,
}: WorkoutExerciseProps) {
  const headingId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pendingFocus = useRef<PendingFocus | null>(null)
  const [error, setError] = useState<string>()
  const previous = usePreviousSets(exerciseId, workoutId)
  const prefill = previous && prefillSet(previous, sets)

  useEffect(() => {
    const pending = pendingFocus.current
    if (!pending) {
      return
    }
    pendingFocus.current = null
    const target =
      pending.kind === 'log'
        ? sectionRef.current?.querySelector<HTMLButtonElement>(
            `button[aria-label="Log set ${pending.setNumber}"]`,
          )
        : null
    if (target) {
      target.focus()
    } else {
      headingRef.current?.focus()
    }
  }, [sets.length])

  /**
   * Logs a new set and moves focus to the next one.
   *
   * @param reps - Valid reps.
   * @param weightKg - Valid weight in kg.
   */
  async function handleLog(reps: number, weightKg: number): Promise<void> {
    const setNumber = sets.length + 1
    pendingFocus.current = { kind: 'log', setNumber: setNumber + 1 }
    try {
      await addSet(workoutId, exerciseId, reps, weightKg)
    } catch (caught) {
      pendingFocus.current = null
      throw caught
    }
    setError(undefined)
    onStatus(`Logged set ${setNumber} of ${name}: ${formatSet(reps, weightKg)}`)
  }

  /**
   * Saves changed values for a logged set.
   *
   * @param set - The set to change.
   * @param setNumber - Its number, for the announcement.
   * @param reps - Valid reps.
   * @param weightKg - Valid weight in kg.
   */
  async function handleSave(
    set: WorkoutSet,
    setNumber: number,
    reps: number,
    weightKg: number,
  ): Promise<void> {
    await updateSet(set.id, reps, weightKg)
    setError(undefined)
    onStatus(`Saved set ${setNumber} of ${name}: ${formatSet(reps, weightKg)}`)
  }

  /**
   * Deletes a logged set and moves focus to the exercise heading.
   *
   * @param set - The set to delete.
   * @param setNumber - Its number, for the announcement.
   */
  async function handleDelete(set: WorkoutSet, setNumber: number) {
    pendingFocus.current = { kind: 'heading' }
    try {
      await deleteSet(set.id)
      setError(undefined)
      onStatus(`Deleted set ${setNumber} of ${name}`)
    } catch (caught) {
      pendingFocus.current = null
      setError(errorMessage(caught))
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className={styles.exercise}
    >
      <h2 id={headingId} ref={headingRef} tabIndex={-1}>
        {name}
      </h2>
      {previous && previous.length > 0 && (
        <p className={styles.previous}>
          Last time:{' '}
          {previous.map((set) => formatSet(set.reps, set.weightKg)).join(', ')}
        </p>
      )}
      {sets.map((set, index) => (
        <SetRow
          key={set.id}
          setNumber={index + 1}
          initialReps={set.reps}
          initialWeightKg={set.weightKg}
          isLogged
          onSave={(reps, weightKg) =>
            handleSave(set, index + 1, reps, weightKg)
          }
          onDelete={() => handleDelete(set, index + 1)}
        />
      ))}
      {previous !== undefined && (
        <SetRow
          // A new row after each logged set, prefilled again
          key={`new-${sets.length}`}
          setNumber={sets.length + 1}
          initialReps={prefill?.reps}
          initialWeightKg={prefill?.weightKg}
          isLogged={false}
          onSave={handleLog}
        />
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  )
}

/**
 * Formats a set for display, e.g. "8 × 80 kg".
 *
 * @param reps - Reps.
 * @param weightKg - Weight in kg.
 * @returns The text.
 */
function formatSet(reps: number, weightKg: number): string {
  return `${reps} × ${weightKg} kg`
}
