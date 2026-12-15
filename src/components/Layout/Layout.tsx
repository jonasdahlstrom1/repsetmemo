import { useRef } from 'react'
import { Outlet } from 'react-router'
import { useFocusOnNavigate } from '../../hooks/useFocusOnNavigate'
import { BottomNav } from '../BottomNav/BottomNav'

/**
 * Page frame shared by every route: the current page in `<main>` and the
 * bottom navigation below it. After each navigation, focus moves to the
 * new page's heading.
 *
 * @returns The layout with the matched child route rendered inside.
 */
export function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  useFocusOnNavigate(mainRef)
  return (
    <>
      <main ref={mainRef}>
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}
