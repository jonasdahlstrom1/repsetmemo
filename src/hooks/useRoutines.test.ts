import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addRoutine, renameRoutine } from '../db/routines'
import { resetDatabase } from '../test/resetDatabase'
import { useRoutine, useRoutines } from './useRoutines'

describe('useRoutines', () => {
  beforeEach(resetDatabase)

  it('loads routines and follows changes', async () => {
    const { result } = renderHook(() => useRoutines())
    await waitFor(() => expect(result.current).toEqual([]))

    await addRoutine('Push')

    await waitFor(() => expect(result.current?.[0]?.name).toBe('Push'))
  })
})

describe('useRoutine', () => {
  beforeEach(resetDatabase)

  it('loads one routine and follows changes', async () => {
    const id = await addRoutine('Push')
    const { result } = renderHook(() => useRoutine(id))
    await waitFor(() => expect(result.current?.name).toBe('Push'))

    await renameRoutine(id, 'Push day')

    await waitFor(() => expect(result.current?.name).toBe('Push day'))
  })

  it('returns null for a routine that does not exist', async () => {
    const { result } = renderHook(() => useRoutine(999))

    await waitFor(() => expect(result.current).toBeNull())
  })

  it.each([NaN, 0, 1.5])(
    'returns null for the invalid id %s instead of loading forever',
    async (id) => {
      const { result } = renderHook(() => useRoutine(id))

      await waitFor(() => expect(result.current).toBeNull())
    },
  )

  it('switches routine when the id changes', async () => {
    const push = await addRoutine('Push')
    const pull = await addRoutine('Pull')
    const { result, rerender } = renderHook(({ id }) => useRoutine(id), {
      initialProps: { id: push },
    })
    await waitFor(() => expect(result.current?.name).toBe('Push'))

    rerender({ id: pull })

    await waitFor(() => expect(result.current?.name).toBe('Pull'))
  })
})
