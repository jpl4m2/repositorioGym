import * as SQLite from 'expo-sqlite';
import { Routine, RoutineExercise } from '../types';

export async function getAllRoutines(db: SQLite.SQLiteDatabase): Promise<Routine[]> {
  return db.getAllAsync<Routine>('SELECT * FROM routines ORDER BY created_at DESC');
}

export async function getRoutineById(db: SQLite.SQLiteDatabase, id: number): Promise<Routine | null> {
  return db.getFirstAsync<Routine>('SELECT * FROM routines WHERE id = ?', [id]);
}

export async function createRoutine(
  db: SQLite.SQLiteDatabase,
  name: string,
  notes: string
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO routines (name, notes) VALUES (?, ?)',
    [name, notes]
  );
  return result.lastInsertRowId;
}

export async function updateRoutine(
  db: SQLite.SQLiteDatabase,
  id: number,
  name: string,
  notes: string
): Promise<void> {
  await db.runAsync('UPDATE routines SET name = ?, notes = ? WHERE id = ?', [name, notes, id]);
}

export async function deleteRoutine(db: SQLite.SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM routines WHERE id = ?', [id]);
}

export async function getRoutineExercises(
  db: SQLite.SQLiteDatabase,
  routineId: number
): Promise<RoutineExercise[]> {
  return db.getAllAsync<RoutineExercise>(
    `SELECT re.*, e.name as exercise_name, e.muscle_group, e.description
     FROM routine_exercises re
     JOIN exercises e ON re.exercise_id = e.id
     WHERE re.routine_id = ?
     ORDER BY re.sort_order, re.id`,
    [routineId]
  );
}

export async function addExerciseToRoutine(
  db: SQLite.SQLiteDatabase,
  routineId: number,
  exerciseId: number,
  sets: number,
  reps: number,
  weight_kg: number,
  rest_secs: number
): Promise<void> {
  const maxOrder = await db.getFirstAsync<{ max_order: number }>(
    'SELECT MAX(sort_order) as max_order FROM routine_exercises WHERE routine_id = ?',
    [routineId]
  );
  const sortOrder = (maxOrder?.max_order ?? -1) + 1;
  await db.runAsync(
    `INSERT OR REPLACE INTO routine_exercises (routine_id, exercise_id, sets, reps, weight_kg, rest_secs, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [routineId, exerciseId, sets, reps, weight_kg, rest_secs, sortOrder]
  );
}

export async function updateExerciseInRoutine(
  db: SQLite.SQLiteDatabase,
  id: number,
  sets: number,
  reps: number,
  weight_kg: number,
  rest_secs: number
): Promise<void> {
  await db.runAsync(
    'UPDATE routine_exercises SET sets = ?, reps = ?, weight_kg = ?, rest_secs = ? WHERE id = ?',
    [sets, reps, weight_kg, rest_secs, id]
  );
}

export async function removeExerciseFromRoutine(
  db: SQLite.SQLiteDatabase,
  id: number
): Promise<void> {
  await db.runAsync('DELETE FROM routine_exercises WHERE id = ?', [id]);
}
