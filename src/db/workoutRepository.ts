import * as SQLite from 'expo-sqlite';
import { Workout, WorkoutSet, WorkoutDetail } from '../types';

export async function createWorkout(db: SQLite.SQLiteDatabase): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO workouts (started_at) VALUES (?)',
    [new Date().toISOString()]
  );
  return result.lastInsertRowId;
}

export async function endWorkout(
  db: SQLite.SQLiteDatabase,
  workoutId: number,
  notes: string
): Promise<void> {
  await db.runAsync(
    'UPDATE workouts SET ended_at = ?, notes = ? WHERE id = ?',
    [new Date().toISOString(), notes, workoutId]
  );
}

export async function addWorkoutRoutine(
  db: SQLite.SQLiteDatabase,
  workoutId: number,
  routineId: number,
  routineName: string
): Promise<void> {
  await db.runAsync(
    'INSERT INTO workout_routines (workout_id, routine_id, routine_name) VALUES (?, ?, ?)',
    [workoutId, routineId, routineName]
  );
}

export async function startSet(
  db: SQLite.SQLiteDatabase,
  workoutId: number,
  exerciseId: number,
  exerciseName: string,
  muscleGroup: string,
  setNumber: number
): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO workout_sets (workout_id, exercise_id, exercise_name, muscle_group, set_number, started_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [workoutId, exerciseId, exerciseName, muscleGroup, setNumber, new Date().toISOString()]
  );
  return result.lastInsertRowId;
}

export async function endSet(
  db: SQLite.SQLiteDatabase,
  setId: number,
  repsDone: number,
  weightKg: number
): Promise<void> {
  await db.runAsync(
    'UPDATE workout_sets SET ended_at = ?, reps_done = ?, weight_kg = ? WHERE id = ?',
    [new Date().toISOString(), repsDone, weightKg, setId]
  );
}

export async function getWorkoutHistory(db: SQLite.SQLiteDatabase): Promise<WorkoutDetail[]> {
  const workouts = await db.getAllAsync<Workout>(
    'SELECT * FROM workouts WHERE ended_at IS NOT NULL ORDER BY started_at DESC'
  );

  const result: WorkoutDetail[] = [];
  for (const w of workouts) {
    const routineRows = await db.getAllAsync<{ routine_name: string }>(
      'SELECT routine_name FROM workout_routines WHERE workout_id = ?',
      [w.id]
    );
    const sets = await db.getAllAsync<WorkoutSet>(
      'SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY exercise_id, set_number',
      [w.id]
    );
    const volumeRow = await db.getFirstAsync<{ volume: number }>(
      'SELECT COALESCE(SUM(reps_done * weight_kg), 0) as volume FROM workout_sets WHERE workout_id = ? AND reps_done IS NOT NULL AND weight_kg IS NOT NULL',
      [w.id]
    );

    const startedAt = new Date(w.started_at).getTime();
    const endedAt = w.ended_at ? new Date(w.ended_at).getTime() : startedAt;
    const duration_secs = Math.round((endedAt - startedAt) / 1000);

    result.push({
      ...w,
      routines: routineRows.map(r => r.routine_name),
      sets,
      total_volume: volumeRow?.volume ?? 0,
      duration_secs,
    });
  }
  return result;
}

export async function getWorkoutDetail(db: SQLite.SQLiteDatabase, workoutId: number): Promise<WorkoutDetail | null> {
  const w = await db.getFirstAsync<Workout>('SELECT * FROM workouts WHERE id = ?', [workoutId]);
  if (!w) return null;

  const routineRows = await db.getAllAsync<{ routine_name: string }>(
    'SELECT routine_name FROM workout_routines WHERE workout_id = ?',
    [workoutId]
  );
  const sets = await db.getAllAsync<WorkoutSet>(
    'SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY exercise_name, set_number',
    [workoutId]
  );
  const volumeRow = await db.getFirstAsync<{ volume: number }>(
    'SELECT COALESCE(SUM(reps_done * weight_kg), 0) as volume FROM workout_sets WHERE workout_id = ? AND reps_done IS NOT NULL AND weight_kg IS NOT NULL',
    [workoutId]
  );

  const startedAt = new Date(w.started_at).getTime();
  const endedAt = w.ended_at ? new Date(w.ended_at).getTime() : startedAt;
  const duration_secs = Math.round((endedAt - startedAt) / 1000);

  return {
    ...w,
    routines: routineRows.map(r => r.routine_name),
    sets,
    total_volume: volumeRow?.volume ?? 0,
    duration_secs,
  };
}
