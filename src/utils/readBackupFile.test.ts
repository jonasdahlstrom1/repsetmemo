import { describe, expect, it } from 'vitest'
import { readBackupFile } from './readBackupFile'

/**
 * Makes a file with the given text.
 *
 * @param text - The file contents.
 * @returns The file.
 */
function file(text: string): File {
  return new File([text], 'backup.json', { type: 'application/json' })
}

describe('readBackupFile', () => {
  it('returns a valid backup', async () => {
    const backup = {
      app: 'repsetmemo',
      version: 1,
      exportedAt: '2026-12-21T12:00:00.000Z',
      exercises: [],
      routines: [],
      workouts: [],
      sets: [],
    }

    expect(await readBackupFile(file(JSON.stringify(backup)))).toEqual({
      ok: true,
      data: backup,
    })
  })

  it('rejects text that is not JSON', async () => {
    expect(await readBackupFile(file('not json'))).toEqual({
      ok: false,
      error: 'The file is not a valid JSON file',
    })
  })

  it('returns the validation error for other JSON', async () => {
    expect(await readBackupFile(file('{"app":"other"}'))).toEqual({
      ok: false,
      error: 'Not a RepSetMemo backup',
    })
  })
})
