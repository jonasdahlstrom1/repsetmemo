# RepSetMemo

## Project

RepSetMemo is a mobile-first web app for tracking gym workouts. Add exercises to a workout routine. You log the reps, sets and weight for each exercise so you can follow your progress over time and apply progressive overload.

The app is mainly used on a phone, in the gym, often with one hand and between sets. All UI text is in English.

## Tech stack

- Vite (scaffolded with the React + TypeScript template)
- React
- TypeScript
- React Router (`react-router` v8): routing between pages
- CSS Modules: component-scoped styles (`*.module.css`)
- Dexie (`dexie` v4): local IndexedDB database
- `dexie-react-hooks`: `useLiveQuery`, so the UI updates when data changes
- Vitest + React Testing Library (`@testing-library/react`): unit and component tests
- `@testing-library/jest-dom` and `@testing-library/user-event`: DOM matchers and realistic user interaction in tests
- `jsdom`: DOM environment for Vitest
- `fake-indexeddb`: in-memory IndexedDB for testing Dexie code
- oxlint (included in the Vite template) and Prettier: linting and formatting

Requires Node.js 26 LTS or later (set in `engines` in `package.json`, and matches `@types/node`).

This tech stack is used because it's fast and requires minimal setup. The locally stored database removes the need for a server and it works offline.

The app is not a PWA. Do not add a service worker or web app manifest.

## Commands

- `npm run dev`: start the dev server
- `npm run build`: type-check and build for production
- `npm run preview`: serve the production build locally
- `npm run test`: run Vitest once
- `npm run test:watch`: run Vitest in watch mode
- `npm run lint`: run oxlint
- `npm run format`: format with Prettier
- `npm run format:check`: check formatting without writing

## Domain model

- **Exercise**: a movement, e.g. "Bench press".
- **Routine**: a reusable template, an ordered list of exercises.
- **Workout**: one logged gym session, usually started from a routine, with a date.
- **Set**: one set of an exercise within a workout: reps and weight.

Weight is always in kilograms (kg). There is no unit setting and no lbs conversion.

## UI and design principles

- Mobile-first: write base styles for narrow screens (360–430 px) and use `min-width` media queries for larger screens. Never use `max-width` media queries for layout.
- Touch targets are at least 44×44 px. Place primary actions within thumb reach, at the bottom of the screen.
- Number inputs use `inputmode="numeric"` for reps and `inputmode="decimal"` for weight, so the right keyboard is shown.
- Logging during a workout must be fast: as few taps as possible per set. Prefill with the values from the previous workout to support progressive overload.
- Use `100dvh` instead of `100vh` and respect `env(safe-area-inset-*)`.
- Accessibility: semantic HTML, labels on all inputs, visible focus and sufficient color contrast.
- Verify layouts in a mobile viewport (e.g. 375×812) before desktop.

## Data protection

All data is stored locally in the browser, so it can be lost if the browser clears storage.

- Request persistent storage with `navigator.storage.persist()` on startup.
- Let the user export all data to a JSON file and import it again (backup and restore).
- Validate imported data before writing it to the database. Never partially import: an import either succeeds fully or changes nothing.

## Code conventions

- Format all code with Prettier.
- Add a documentation comment (JSDoc/TSDoc) to every exported function, component and hook: what it does, its parameters and its return value. Test files and trivial inline callbacks do not need one.

## Architecture

- Each function does one thing.
- Use React Context only when global state is needed; otherwise keep state local.
- Write Vitest tests during implementation, next to the code they test, not afterwards.

## Rules

- Do not add or swap dependencies without asking first.
- Never commit directly to `main`. Work in feature branches.
- Ask before making complex code changes.
- Do not change the Dexie schema or bump its version without asking first. Schema changes require a migration.

## Project structure

Folders marked "planned" are created when the first file needs them.

```
src/
  components/   Reusable UI components, one folder each (Component.tsx + Component.module.css + Component.test.tsx), e.g. Layout/, BottomNav/, Button/, TextField/, NumberInput/, SetRow/, ExerciseItem/, AddExerciseForm/, AddRoutineForm/, RenameRoutineForm/, RoutineExerciseItem/, AddRoutineExerciseForm/, ConfirmDeleteButton/, WorkoutExercise/, WorkoutList/, ExportBackup/, ImportBackup/
  pages/        Route-level pages (<Name>Page.tsx), wired up in routes.tsx; each sets its tab title with usePageTitle
  context/      (planned) React Context providers for global state
  db/           Dexie database setup (database.ts: schema and the `db` instance) and one data-access file per table (exercises.ts, routines.ts, workouts.ts, sets.ts), backup.ts (export/import), persist.ts (persistent storage) and assertExists.ts (reference checks used inside transactions). Exercise names are unique ignoring case and listed alphabetically (checked in code, not by the schema)
  hooks/        Live-query hooks over the db functions, built on useDatabaseQuery.ts so a failed read shows the error page (useExercises.ts, useRoutines.ts, useWorkouts.ts, useSets.ts): undefined while loading, null for a missing record or an invalid id; page hooks usePageTitle.ts (tab title) and useFocusOnNavigate.ts (focus the new page heading) and useStoragePersisted.ts (storage state)
  types/        Shared TypeScript types (models.ts: Exercise, Routine, Workout, WorkoutSet, WorkoutSetCount)
  utils/        Small pure helper functions (normalizeName.ts, compareNames.ts, setValues.ts, parseSetInput.ts, isRecordId.ts, errorMessage.ts, formatExerciseCount.ts, moveItem.ts, prefillSet.ts, workoutExerciseIds.ts, formatWorkoutDate.ts, workoutSummary.ts, backupFileName.ts, formatBackupDate.ts, downloadJson.ts, readBackupFile.ts, formatBackupSummary.ts, formatCount.ts, validateBackup.ts)
  styles/       Global CSS (global.css: variables incl. --bottom-nav-height for content that sticks above the navigation, reset, app shell, .visually-hidden, .text-link for links in running text) and shared CSS Modules (stickyForm.module.css: the add forms that stick above the navigation)
  test/         Vitest setup (setup.ts: jest-dom matchers, fake-indexeddb, cleanup) and helpers (resetDatabase.ts)
  routes.tsx    Route table: every page inside the shared Layout, with ErrorPage shown there when a page fails
  App.tsx       Creates the browser router from routes.tsx
  App.test.tsx  Routing and navigation tests
  main.tsx      Entry point
```
