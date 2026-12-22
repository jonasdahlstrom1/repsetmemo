import { Button } from '../components/Button/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import styles from './ErrorPage.module.css'

/** Props for {@link ErrorPage}. */
export interface ErrorPageProps {
  /** What "Try again" does. Defaults to reloading the app. */
  onRetry?: () => void
}

/**
 * Shown instead of a page that failed, e.g. because the database could not
 * be read. The bottom navigation stays, so the user can also go to another
 * page. "Try again" reloads the app rather than only the page, since a
 * database that failed to open is not opened again until then.
 *
 * @param props - Optional replacement for the reload.
 * @returns The error page.
 */
export function ErrorPage({ onRetry = reloadApp }: ErrorPageProps) {
  usePageTitle('Something went wrong')
  return (
    <div className={styles.page}>
      <h1>Something went wrong</h1>
      <p role="alert">
        This page could not be shown. Try again, or restart your browser if it
        keeps happening.
      </p>
      <Button className={styles.retry} onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

/** Reloads the app at the current page. */
function reloadApp(): void {
  window.location.reload()
}
