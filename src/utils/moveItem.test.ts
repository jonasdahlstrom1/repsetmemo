import { describe, expect, it } from 'vitest'
import { moveItem } from './moveItem'

describe('moveItem', () => {
  const items = ['a', 'b', 'c', 'd']

  it.each([
    [1, -1, ['b', 'a', 'c', 'd']],
    [1, 1, ['a', 'c', 'b', 'd']],
    [0, 3, ['b', 'c', 'd', 'a']],
    [3, -3, ['d', 'a', 'b', 'c']],
  ])('moves index %d by %d', (index, offset, expected) => {
    expect(moveItem(items, index, offset)).toEqual(expected)
  })

  it.each([
    [0, -1],
    [3, 1],
    [-1, 1],
    [4, -1],
  ])(
    'leaves the list unchanged for index %d and offset %d',
    (index, offset) => {
      expect(moveItem(items, index, offset)).toEqual(items)
    },
  )

  it('does not change the original list', () => {
    const original = ['a', 'b']

    const moved = moveItem(original, 0, 1)

    expect(original).toEqual(['a', 'b'])
    expect(moved).not.toBe(original)
  })
})
