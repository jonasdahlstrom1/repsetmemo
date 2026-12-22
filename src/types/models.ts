/**
 * Shared domain types for RepSetMemo.
 *
 * `id` is assigned by the database (auto-increment) and is therefore
 * always present on stored records.
 */

/** A movement, e.g. "Bench press". */
export interface Exercise {
  id: number
  /** Unique, trimmed display name. */
  name: string
}

/** A reusable workout template: an ordered list of exercises. */
export interface Routine {
  id: number
  name: string
  /** Exercise ids in the order they are performed. */
  exerciseIds: number[]
}

/** One logged gym session. */
export interface Workout {
  id: number
  /** When the workout started, as an ISO 8601 string. */
  date: string
  /** The routine the workout was started from, if any. */
  routineId?: number
  /**
   * Exercises added during the workout, beyond its routine, in the order
   * added. Not indexed, so it needs no schema change.
   */
  addedExerciseIds?: number[]
}

/**
 * One set of an exercise within a workout. Called `WorkoutSet` because
 * `Set` collides with JavaScript's built-in `Set`.
 */
export interface WorkoutSet {
  id: number
  workoutId: number
  exerciseId: number
  /** Number of repetitions, a positive integer. */
  reps: number
  /** Weight in kilograms, zero or more. */
  weightKg: number
  /** Position among the sets of this exercise in this workout, from 0. */
  order: number
}

/** How much was logged in one workout. */
export interface WorkoutSetCount {
  /** Exercises with at least one logged set. */
  exerciseCount: number
  setCount: number
}
