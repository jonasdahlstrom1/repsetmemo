# RepSetMemo

## Project

RepSetMemo is a workout tracker for the gym. Add exercises to a workout routine. You log the reps, sets and weight for each exercise so you can follow your progress over time and apply progressive overload.

## Tech stack

- Vite (scaffolded with the React + TypeScript template)
- React
- TypeScript
- React Router: routing between pages
- CSS Modules: component-scoped styles (`*.module.css`)
- Jest + React Testing Library: unit and component tests
- Dexie: local IndexedDB database

## Code conventions

- Format all code with Prettier.
- Add a documentation comment (JSDoc/TSDoc) to every function and component: what it does, its parameters and its return value.

## Architecture

- Each function does one thing.
- Use React Context only when global state is needed; otherwise keep state local.
- Write Jest tests during implementation, next to the code they test, not afterwards.

## Rules

- Do not add or swap dependencies without asking first.
- Never commit directly to `main`. Work in feature branches.
- Ask before making complex code changes.

## Project structure

Planned layout (update it when the project is scaffolded):

```
src/
  components/   Reusable UI components (Component.tsx + Component.module.css + Component.test.tsx)
  pages/        Route-level pages
  context/      React Context providers for global state
  db/           Dexie database setup and data-access functions
  hooks/        Custom React hooks
  types/        Shared TypeScript types
  utils/        Small pure helper functions
  App.tsx       Routes
  main.tsx      Entry point
```
