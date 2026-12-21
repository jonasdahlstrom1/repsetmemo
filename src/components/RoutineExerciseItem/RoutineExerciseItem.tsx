import { Button } from '../Button/Button'
import styles from './RoutineExerciseItem.module.css'

/** Which of the row's buttons, used to move focus to it. */
export type RoutineExerciseAction = 'up' | 'down' | 'remove'

/** Props for {@link RoutineExerciseItem}. */
export interface RoutineExerciseItemProps {
  /** The exercise id, set on the row so the page can find its buttons. */
  exerciseId: number
  /** The exercise name. */
  name: string
  /** 1-based position in the routine. */
  position: number
  /** Disables Move up. */
  isFirst: boolean
  /** Disables Move down. */
  isLast: boolean
  /** Called with -1 to move up or 1 to move down. */
  onMove: (offset: -1 | 1) => void
  /** Called to remove the exercise from the routine. */
  onRemove: () => void
}

/**
 * One exercise in a routine, with buttons to move it up or down and to
 * remove it. Buttons are used instead of dragging so the order can be
 * changed with one hand. Each button carries `data-action` so the page can
 * keep focus on it after the list is reordered.
 *
 * @param props - The exercise, its position and the handlers.
 * @returns The list item.
 */
export function RoutineExerciseItem({
  exerciseId,
  name,
  position,
  isFirst,
  isLast,
  onMove,
  onRemove,
}: RoutineExerciseItemProps) {
  return (
    <li className={styles.item} data-exercise-id={exerciseId}>
      <span className={styles.position} aria-hidden="true">
        {position}
      </span>
      <span className={styles.name}>{name}</span>
      <div className={styles.actions}>
        <Button
          variant="secondary"
          onClick={() => onMove(-1)}
          disabled={isFirst}
          aria-label={`Move ${name} up`}
          data-action="up"
        >
          ↑
        </Button>
        <Button
          variant="secondary"
          onClick={() => onMove(1)}
          disabled={isLast}
          aria-label={`Move ${name} down`}
          data-action="down"
        >
          ↓
        </Button>
        <Button
          variant="danger"
          onClick={onRemove}
          aria-label={`Remove ${name} from routine`}
          data-action="remove"
        >
          ✕
        </Button>
      </div>
    </li>
  )
}
