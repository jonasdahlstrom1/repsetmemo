import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import styles from './ConfirmDeleteButton.module.css'

/** Props for {@link ConfirmDeleteButton}. */
export interface ConfirmDeleteButtonProps {
  /** Text of the button, e.g. "Delete routine". */
  label: string
  /** The question to confirm, e.g. "Delete Push? Workouts are kept." */
  question: string
  /** Accessible name of the confirm button, e.g. "Delete Push for good". */
  confirmLabel: string
  /** Deletes the item; return the delete's promise. */
  onDelete: () => Promise<void>
}

/**
 * A delete button that asks for confirmation in place, e.g. for a routine
 * or a workout. Focus moves to Cancel when the question appears and back
 * to the button when it is cancelled. A failed delete is shown below the
 * buttons.
 *
 * @param props - The button text, the question, the confirm label and the
 *   delete handler.
 * @returns The button, or the confirmation.
 */
export function ConfirmDeleteButton({
  label,
  question,
  confirmLabel,
  onDelete,
}: ConfirmDeleteButtonProps) {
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

  /** Closes the question and returns focus to the delete button. */
  function cancel(): void {
    returnFocus.current = true
    setConfirming(false)
  }

  /** Deletes the item, or shows why it failed. */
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
          <p className={styles.question}>{question}</p>
          <div className={styles.actions}>
            <Button
              variant="danger"
              onClick={confirm}
              disabled={busy}
              aria-label={confirmLabel}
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
          {label}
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
