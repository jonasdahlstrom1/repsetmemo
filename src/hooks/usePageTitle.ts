import { useEffect } from 'react'

/** The app name, used alone on the start page and as a title suffix. */
export const APP_NAME = 'RepSetMemo'

/**
 * Formats a browser tab title.
 *
 * @param title - The page title, or undefined for the start page.
 * @returns E.g. "Routines – RepSetMemo", or just "RepSetMemo".
 */
export function formatPageTitle(title?: string): string {
  return title ? `${title} – ${APP_NAME}` : APP_NAME
}

/**
 * Sets the browser tab title for the current page, so screen readers and
 * the tab list tell pages apart.
 *
 * @param title - The page title, e.g. "Routines". Omit on the start page.
 */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = formatPageTitle(title)
  }, [title])
}
