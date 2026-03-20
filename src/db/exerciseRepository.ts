import * as SQLite from 'expo-sqlite';
import { Exercise } from '../types';

export async function getAllExercises(db: SQLite.SQLiteDatabase): Promise<Exercise[]> {
  return db.getAllAsync<Exercise>('SELECT * FROM exercises ORDER BY muscle_group, name');
}

export async function getExerciseById(db: SQLite.SQLiteDatabase, id: number): Promise<Exercise | null> {
  return db.getFirstAsync<Exercise>('SELECT * FROM exercises WHERE id = ?', [id]);
}

export async function createExercise(
  db: SQLite.SQLiteDatabase,
  name: string,
  muscle_group: string,
  description: string
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO exercises (name, muscle_group, description) VALUES (?, ?, ?)',
    [name, muscle_group, description]
  );
  return result.lastInsertRowId;
}

export async function updateExercise(
  db: SQLite.SQLiteDatabase,
  id: number,
  name: string,
  muscle_group: string,
  description: string
): Promise<void> {
  await db.runAsync(
    'UPDATE exercises SET name = ?, muscle_group = ?, description = ? WHERE id = ?',
    [name, muscle_group, description, id]
  );
}

export async function deleteExercise(db: SQLite.SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM exercises WHERE id = ?', [id]);
}
