import { useEffect, useRef, type RefObject } from 'react'
import { useLocation } from 'react-router'

/**
 * Moves focus to the page heading after each navigation, so screen reader
 * users hear the new page and keyboard users start at its top. Focus is
 * left alone on the first page load. Falls back to the container itself
 * when the page has no `<h1>`.
 *
 * @param containerRef - The element that holds the page, e.g. `<main>`.
 */
export function useFocusOnNavigate(
  containerRef: RefObject<HTMLElement | null>,
): void {
  const { pathname } = useLocation()
  // Compared with the path rather than a "first render" flag, so the
  // repeated effect run in StrictMode does not move focus on page load.
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (pathname === previousPathname.current) {
      return
    }
    previousPathname.current = pathname
    const container = containerRef.current
    const target = container?.querySelector('h1') ?? container
    if (target) {
      // Make the heading focusable by script without adding it to Tab order
      target.setAttribute('tabindex', '-1')
      target.focus()
    }
  }, [pathname, containerRef])
}
