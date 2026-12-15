import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'

/**
 * Lists routines. Placeholder until the routines page is built; links to
 * the exercises page, which belongs to this section.
 *
 * @returns The routines page.
 */
export function RoutinesPage() {
  usePageTitle('Routines')
  return (
    <>
      <h1>Routines</h1>
      <p>
        <Link to="/exercises">Manage exercises</Link>
      </p>
    </>
  )
}
