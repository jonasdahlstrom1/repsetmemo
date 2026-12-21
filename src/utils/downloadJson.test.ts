import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadJson } from './downloadJson'

describe('downloadJson', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('clicks a download link for a JSON blob, then frees it later', async () => {
    vi.useFakeTimers()
    const createObjectURL = vi.fn((_blob: Blob) => 'blob:backup')
    const revokeObjectURL = vi.fn()
    Object.assign(URL, { createObjectURL, revokeObjectURL })
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe('backup.json')
        expect(this.href).toBe('blob:backup')
        expect(this.isConnected).toBe(true)
      })

    downloadJson({ a: 1 }, 'backup.json')

    expect(click).toHaveBeenCalledOnce()
    const blob = createObjectURL.mock.calls[0][0]
    expect(blob.type).toBe('application/json')
    expect(JSON.parse(await blob.text())).toEqual({ a: 1 })
    expect(document.querySelector('a')).toBeNull()
    vi.advanceTimersByTime(1000)
    expect(revokeObjectURL).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:backup')
  })
})
