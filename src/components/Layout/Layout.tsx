import { Outlet } from 'react-router'
import { BottomNav } from '../BottomNav/BottomNav'

/**
 * Page frame shared by every route: the current page in `<main>` and the
 * bottom navigation below it.
 *
 * @returns The layout with the matched child route rendered inside.
 */
export function Layout() {
  return (
    <>
      <main>
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}
