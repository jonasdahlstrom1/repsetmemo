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
  link.click()
  // Revoked after the click has started the download
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
