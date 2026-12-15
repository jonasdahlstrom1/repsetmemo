import { NavLink } from 'react-router'
import styles from './BottomNav.module.css'

/** The destinations in the bottom navigation, in display order. */
const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/routines', label: 'Routines' },
  { to: '/history', label: 'History' },
  { to: '/settings', label: 'Settings' },
]

/**
 * Navigation bar fixed to the bottom of the screen, within thumb reach.
 * The link for the current page is marked with `aria-current="page"`.
 *
 * @returns The bottom navigation.
 */
export function BottomNav() {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ to, label }) => (
          <li key={to} className={styles.item}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
