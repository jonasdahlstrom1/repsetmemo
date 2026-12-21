import { afterEach, describe, expect, it, vi } from 'vitest'
import { isStoragePersistent, requestPersistentStorage } from './persist'

/**
 * Replaces `navigator.storage` for one test.
 *
 * @param storage - The fake StorageManager, or undefined for no support.
 */
function stubStorage(storage: Partial<StorageManager> | undefined): void {
  vi.stubGlobal('navigator', { ...navigator, storage })
}

describe('requestPersistentStorage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns false when the Storage API is not supported', async () => {
    stubStorage(undefined)

    expect(await requestPersistentStorage()).toBe(false)
  })

  it('does not ask again when storage is already persistent', async () => {
    const persist = vi.fn()
    stubStorage({ persisted: vi.fn().mockResolvedValue(true), persist })

    expect(await requestPersistentStorage()).toBe(true)
    expect(persist).not.toHaveBeenCalled()
  })

  it.each([true, false])(
    'returns the browser answer (%s) when asking',
    async (granted) => {
      stubStorage({
        persisted: vi.fn().mockResolvedValue(false),
        persist: vi.fn().mockResolvedValue(granted),
      })

      expect(await requestPersistentStorage()).toBe(granted)
    },
  )

  it('returns false when the browser throws', async () => {
    stubStorage({
      persisted: vi.fn().mockRejectedValue(new Error('blocked')),
      persist: vi.fn(),
    })

    expect(await requestPersistentStorage()).toBe(false)
  })
})

describe('isStoragePersistent', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([true, false])('returns the browser state (%s)', async (state) => {
    const persist = vi.fn()
    stubStorage({ persisted: vi.fn().mockResolvedValue(state), persist })

    expect(await isStoragePersistent()).toBe(state)
    expect(persist).not.toHaveBeenCalled()
  })

  it('returns false without support or when the browser throws', async () => {
    stubStorage(undefined)
    expect(await isStoragePersistent()).toBe(false)

    stubStorage({ persisted: vi.fn().mockRejectedValue(new Error('blocked')) })
    expect(await isStoragePersistent()).toBe(false)
  })
})
