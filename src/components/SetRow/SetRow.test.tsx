import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SetRow } from './SetRow'

/**
 * A promise that the test resolves by hand.
 *
 * @returns The promise and its resolve function.
 */
function deferred() {
  let resolve: () => void = () => {}
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

describe('SetRow', () => {
  it('logs prefilled values with a single tap', async () => {
    const onSave = vi.fn()
    render(
      <SetRow
        setNumber={2}
        initialReps={5}
        initialWeightKg={100}
        isLogged={false}
        onSave={onSave}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Log set 2' }))

    expect(onSave).toHaveBeenCalledWith(5, 100)
  })

  it('saves edited values and accepts a decimal comma', async () => {
    const onSave = vi.fn()
    render(<SetRow setNumber={1} isLogged={false} onSave={onSave} />)
    const row = within(screen.getByRole('form', { name: 'Set 1' }))

    await userEvent.type(row.getByLabelText('Reps'), '8')
    await userEvent.type(row.getByLabelText('Weight (kg)'), '62,5')
    await userEvent.click(row.getByRole('button', { name: 'Log set 1' }))

    expect(onSave).toHaveBeenCalledWith(8, 62.5)
  })

  it('logs with the Enter key', async () => {
    const onSave = vi.fn()
    render(
      <SetRow
        setNumber={1}
        initialReps={5}
        initialWeightKg={0}
        isLogged={false}
        onSave={onSave}
      />,
    )

    await userEvent.type(screen.getByLabelText('Reps'), '{Enter}')

    expect(onSave).toHaveBeenCalledWith(5, 0)
  })

  it('shows errors and does not save invalid values', async () => {
    const onSave = vi.fn()
    render(<SetRow setNumber={1} isLogged={false} onSave={onSave} />)

    await userEvent.type(screen.getByLabelText('Weight (kg)'), '-5')
    await userEvent.click(screen.getByRole('button', { name: 'Log set 1' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Reps')).toHaveAccessibleDescription(
      'Enter whole reps, 1 or more',
    )
    expect(screen.getByLabelText('Weight (kg)')).toHaveAccessibleDescription(
      'Enter kg, 0 or more',
    )
  })

  it('clears errors once the values are valid', async () => {
    render(<SetRow setNumber={1} isLogged={false} onSave={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Log set 1' }))

    await userEvent.type(screen.getByLabelText('Reps'), '5')
    await userEvent.type(screen.getByLabelText('Weight (kg)'), '50')
    await userEvent.click(screen.getByRole('button', { name: 'Log set 1' }))

    expect(screen.queryByText(/Enter/)).not.toBeInTheDocument()
  })

  it('says Save for a logged set and offers delete', async () => {
    const onDelete = vi.fn()
    render(
      <SetRow
        setNumber={3}
        initialReps={5}
        initialWeightKg={100}
        isLogged
        onSave={vi.fn()}
        onDelete={onDelete}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Save set 3' }),
    ).toHaveTextContent('Save')
    await userEvent.click(screen.getByRole('button', { name: 'Delete set 3' }))

    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('ignores a second tap while the save is in progress', async () => {
    const save = deferred()
    const onSave = vi.fn(() => save.promise)
    render(
      <SetRow
        setNumber={1}
        initialReps={5}
        initialWeightKg={100}
        isLogged
        onSave={onSave}
      />,
    )
    const button = screen.getByRole('button', { name: 'Save set 1' })

    await userEvent.dblClick(button)

    expect(onSave).toHaveBeenCalledOnce()
    expect(button).toBeDisabled()
    save.resolve()
    await waitFor(() => expect(button).not.toBeDisabled())
  })

  it('does not log again before the parent marks the set as logged', async () => {
    const onSave = vi.fn(() => Promise.resolve())
    const props = {
      setNumber: 1,
      initialReps: 5,
      initialWeightKg: 100,
      onSave,
    }
    const { rerender } = render(<SetRow {...props} isLogged={false} />)
    const logButton = screen.getByRole('button', { name: 'Log set 1' })

    await userEvent.click(logButton)
    await userEvent.click(logButton)

    expect(onSave).toHaveBeenCalledOnce()
    rerender(<SetRow {...props} isLogged />)
    expect(screen.getByRole('button', { name: 'Save set 1' })).toBeEnabled()
  })

  it('shows an error and allows a retry when saving fails', async () => {
    const onSave = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('Disk full'))
      .mockResolvedValueOnce(undefined)
    render(
      <SetRow
        setNumber={1}
        initialReps={5}
        initialWeightKg={100}
        isLogged={false}
        onSave={onSave}
      />,
    )
    const button = screen.getByRole('button', { name: 'Log set 1' })

    await userEvent.click(button)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not save the set. Try again.',
    )
    await userEvent.click(button)
    expect(onSave).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('has no delete button without onDelete', () => {
    render(<SetRow setNumber={1} isLogged={false} onSave={vi.fn()} />)

    expect(
      screen.queryByRole('button', { name: /Delete/ }),
    ).not.toBeInTheDocument()
  })
})
