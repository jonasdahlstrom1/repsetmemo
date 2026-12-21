/**
 * How long the file's URL is kept after the click. Safari, especially on
 * iOS, may read the file after the click has returned, so freeing it at
 * once can give an empty or missing download.
 */
const REVOKE_DELAY_MS = 40_000

/**
 * Lets the browser download data as a formatted JSON file.
 *
 * @param data - The data to save.
 * @param fileName - The suggested file name.
 */
export function downloadJson(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  // Some browsers only follow a link that is in the document
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}
