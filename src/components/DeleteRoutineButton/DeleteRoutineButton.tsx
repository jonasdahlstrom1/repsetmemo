import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import styles from './DeleteRoutineButton.module.css'

/** Props for {@link DeleteRoutineButton}. */
export interface DeleteRoutineButtonProps {
  /** The routine name, shown in the confirmation. */
  routineName: string
  /** Deletes the routine; return the delete's promise. */
  onDelete: () => Promise<void>
}

/**
 * A Delete routine button that asks for confirmation in place. Focus moves
 * to Cancel when the question appears and back to the button when it is
 * cancelled. A failed delete is shown below the buttons.
 *
 * @param props - The routine name and the delete handler.
 * @returns The button, or the confirmation.
 */
export function DeleteRoutineButton({
  routineName,
  onDelete,
}: DeleteRoutineButtonProps) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const deleteRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef(false)

  useEffect(() => {
    if (confirming) {
      cancelRef.current?.focus()
    } else if (returnFocus.current) {
      returnFocus.current = false
      deleteRef.current?.focus()
    }
  }, [confirming])

  /** Closes the question and returns focus to the Delete routine button. */
  function cancel(): void {
    returnFocus.current = true
    setConfirming(false)
  }

  /** Deletes the routine, or shows why it failed. */
  async function confirm() {
    if (busy) {
      return
    }
    setBusy(true)
    try {
      await onDelete()
    } catch (caught) {
      setError(errorMessage(caught))
      setBusy(false)
      cancel()
    }
  }

  return (
    <div className={styles.container}>
      {confirming ? (
        <div className={styles.confirm}>
          <p className={styles.question}>
            Delete {routineName}? Workouts started from it are kept.
          </p>
          <div className={styles.actions}>
            <Button
              variant="danger"
              onClick={confirm}
              disabled={busy}
              aria-label={`Delete ${routineName} for good`}
            >
              Delete
            </Button>
            <Button
              ref={cancelRef}
              variant="secondary"
              onClick={cancel}
              disabled={busy}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          ref={deleteRef}
          variant="danger"
          onClick={() => {
            setError(undefined)
            setConfirming(true)
          }}
        >
          Delete routine
        </Button>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
