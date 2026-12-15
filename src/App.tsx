import { createBrowserRouter, RouterProvider } from 'react-router'
import { routes } from './routes'

const router = createBrowserRouter(routes)

/**
 * Root component of RepSetMemo: provides the router for all pages.
 *
 * @returns The routed application.
 */
function App() {
  return <RouterProvider router={router} />
}

export default App
