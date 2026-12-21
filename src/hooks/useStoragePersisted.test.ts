import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useStoragePersisted } from './useStoragePersisted'

describe('useStoragePersisted', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('is undefined while reading, then the browser state', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      storage: { persisted: vi.fn().mockResolvedValue(true) },
    })

    const { result } = renderHook(() => useStoragePersisted())

    expect(result.current).toBeUndefined()
    await waitFor(() => expect(result.current).toBe(true))
  })
})
