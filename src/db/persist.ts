/**
 * Asks the browser to keep the app's storage persistent, so IndexedDB data
 * is not cleared automatically when the device runs low on space.
 *
 * @returns True if storage is persistent, false if it is not or the
 *   browser does not support the Storage API.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  const storage = navigator.storage
  if (!storage?.persist || !storage.persisted) {
    return false
  }
  try {
    if (await storage.persisted()) {
      return true
    }
    return await storage.persist()
  } catch {
    return false
  }
}
