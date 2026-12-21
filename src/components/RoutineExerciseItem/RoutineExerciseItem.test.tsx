import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  RoutineExerciseItem,
  type RoutineExerciseItemProps,
} from './RoutineExerciseItem'

/**
 * Renders one row inside a list.
 *
 * @param props - Props that differ from the defaults.
 * @returns The handler spies.
 */
function renderItem(props: Partial<RoutineExerciseItemProps> = {}) {
  const onMove = vi.fn()
  const onRemove = vi.fn()
  render(
    <ul>
      <RoutineExerciseItem
        exerciseId={7}
        name="Squat"
        position={2}
        isFirst={false}
        isLast={false}
        onMove={onMove}
        onRemove={onRemove}
        {...props}
      />
    </ul>,
  )
  return { onMove, onRemove }
}

describe('RoutineExerciseItem', () => {
  it('shows the name and moves up or down', async () => {
    const { onMove } = renderItem()

    expect(screen.getByRole('listitem')).toHaveTextContent('Squat')
    await userEvent.click(screen.getByRole('button', { name: 'Move Squat up' }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Move Squat down' }),
    )

    expect(onMove.mock.calls).toEqual([[-1], [1]])
  })

  it('removes the exercise', async () => {
    const { onRemove } = renderItem()

    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Squat from routine' }),
    )

    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('cannot move the first item up or the last item down', () => {
    renderItem({ isFirst: true, isLast: true })

    expect(screen.getByRole('button', { name: 'Move Squat up' })).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Move Squat down' }),
    ).toBeDisabled()
  })

  it('marks the row and buttons so the page can restore focus', () => {
    renderItem()

    expect(screen.getByRole('listitem')).toHaveAttribute(
      'data-exercise-id',
      '7',
    )
    expect(
      screen.getByRole('button', { name: 'Move Squat down' }),
    ).toHaveAttribute('data-action', 'down')
  })
})
