import { Link, useLocation } from 'react-router'
import styles from './BottomNav.module.css'

/** A destination in the bottom navigation. */
interface NavItem {
  to: string
  label: string
  /**
   * Other paths that belong to this section, e.g. exercises to routines and
   * workouts to history (every workout is listed there).
   */
  sectionPaths?: string[]
}

/** The destinations in the bottom navigation, in display order. */
const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/routines', label: 'Routines', sectionPaths: ['/exercises'] },
  { to: '/history', label: 'History', sectionPaths: ['/workouts'] },
  { to: '/settings', label: 'Settings' },
]

/**
 * Checks whether a path is a section root or one of its sub-pages. The
 * start page only matches itself, since every path starts with "/".
 *
 * @param pathname - The current path.
 * @param sectionPath - The section's path, e.g. "/routines".
 * @returns True if the path is in the section.
 */
function isInSection(pathname: string, sectionPath: string): boolean {
  if (sectionPath === '/') {
    return pathname === '/'
  }
  return pathname === sectionPath || pathname.startsWith(`${sectionPath}/`)
}

/**
 * Navigation bar fixed to the bottom of the screen, within thumb reach.
 * The link for the current section is marked with `aria-current="page"`,
 * also on its sub-pages (e.g. Routines on `/routines/3` and `/exercises`,
 * History on `/workouts/7`).
 *
 * @returns The bottom navigation.
 */
export function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ to, label, sectionPaths = [] }) => {
          const isCurrent = [to, ...sectionPaths].some((path) =>
            isInSection(pathname, path),
          )
          return (
            <li key={to} className={styles.item}>
              <Link
                to={to}
                className={
                  isCurrent ? `${styles.link} ${styles.active}` : styles.link
                }
                aria-current={isCurrent ? 'page' : undefined}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
