import { Link } from 'react-router'

/**
 * Shown for URLs that match no route.
 *
 * @returns The not-found page with a link home.
 */
export function NotFoundPage() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        <Link to="/">Go to the start page</Link>
      </p>
    </>
  )
}
