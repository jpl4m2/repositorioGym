import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';
import { seedExercises } from '../utils/seedData';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('gymapp.db');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const isNew = await runMigrations(db);
  if (isNew) {
    await seedExercises(db);
  }
  return db;
}

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) throw new Error('Database not initialized');
  return db;
}
