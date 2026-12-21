import { useEffect, useState } from 'react'
import { isStoragePersistent } from '../db/persist'

/**
 * Reads once whether the app's storage is persistent.
 *
 * @returns True or false, or undefined while reading.
 */
export function useStoragePersisted(): boolean | undefined {
  const [persisted, setPersisted] = useState<boolean>()

  useEffect(() => {
    let active = true
    isStoragePersistent().then((value) => {
      if (active) {
        setPersisted(value)
      }
    })
    return () => {
      active = false
    }
  }, [])

  return persisted
}
