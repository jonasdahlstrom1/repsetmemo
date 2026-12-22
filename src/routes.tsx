import type { RouteObject } from 'react-router'
import { Layout } from './components/Layout/Layout'
import { ErrorPage } from './pages/ErrorPage'
import { ExercisesPage } from './pages/ExercisesPage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RoutineEditPage } from './pages/RoutineEditPage'
import { RoutinesPage } from './pages/RoutinesPage'
import { SettingsPage } from './pages/SettingsPage'
import { WorkoutPage } from './pages/WorkoutPage'

/**
 * All app routes, rendered inside the shared layout. The error page sits
 * inside the layout too, so the navigation stays when a page fails.
 */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'routines', element: <RoutinesPage /> },
          { path: 'routines/:id', element: <RoutineEditPage /> },
          { path: 'exercises', element: <ExercisesPage /> },
          { path: 'workouts/:id', element: <WorkoutPage /> },
          { path: 'history', element: <HistoryPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
