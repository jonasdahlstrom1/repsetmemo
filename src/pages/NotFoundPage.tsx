import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'

/**
 * Shown for URLs that match no route.
 *
 * @returns The not-found page with a link home.
 */
export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <>
      <h1>Page not found</h1>
      <p>
        <Link to="/" className="text-link">
          Go to the start page
        </Link>
      </p>
    </>
  )
}
