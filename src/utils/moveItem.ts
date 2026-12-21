/**
 * Moves one item in a list by a number of positions, e.g. -1 for one step
 * up. The original list is not changed.
 *
 * @param items - The list.
 * @param index - The position of the item to move.
 * @param offset - How far to move it: negative moves towards the start.
 * @returns A new list with the item moved, or an unchanged copy if the
 *   index or the target position is outside the list.
 */
export function moveItem<T>(
  items: readonly T[],
  index: number,
  offset: number,
): T[] {
  const target = index + offset
  const copy = [...items]
  if (
    index < 0 ||
    index >= items.length ||
    target < 0 ||
    target >= items.length
  ) {
    return copy
  }
  const [item] = copy.splice(index, 1)
  copy.splice(target, 0, item)
  return copy
}
