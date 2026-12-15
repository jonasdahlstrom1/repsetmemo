import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createDatabase, type RepSetMemoDatabase } from './database'

describe('createDatabase', () => {
  let database: RepSetMemoDatabase

  beforeEach(() => {
    database = createDatabase('database-test')
  })

  afterEach(async () => {
    await database.delete()
  })

  it('opens with schema version 1 and the four tables', async () => {
    await database.open()

    expect(database.verno).toBe(1)
    expect(database.tables.map((table) => table.name).sort()).toEqual([
      'exercises',
      'routines',
      'sets',
      'workouts',
    ])
  })

  it('assigns auto-increment ids', async () => {
    const id = await database.exercises.add({ name: 'Squat' })

    expect(id).toBeGreaterThan(0)
  })

  it('rejects duplicate exercise names', async () => {
    await database.exercises.add({ name: 'Squat' })

    await expect(database.exercises.add({ name: 'Squat' })).rejects.toThrow()
  })
})
