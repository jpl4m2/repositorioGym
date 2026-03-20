export interface Exercise {
  id: number;
  name: string;
  muscle_group: string;
  description: string;
  created_at: string;
}

export interface Routine {
  id: number;
  name: string;
  notes: string;
  created_at: string;
}

export interface RoutineExercise {
  id: number;
  routine_id: number;
  exercise_id: number;
  sets: number;
  reps: number;
  weight_kg: number;
  rest_secs: number;
  sort_order: number;
  // joined fields
  exercise_name?: string;
  muscle_group?: string;
  description?: string;
}

export interface Workout {
  id: number;
  started_at: string;
  ended_at: string | null;
  notes: string | null;
}

export interface WorkoutSet {
  id: number;
  workout_id: number;
  exercise_id: number;
  set_number: number;
  reps_done: number | null;
  weight_kg: number | null;
  started_at: string;
  ended_at: string | null;
  // joined fields
  exercise_name?: string;
  muscle_group?: string;
}

export interface WorkoutDetail extends Workout {
  routines: string[];
  sets: WorkoutSet[];
  total_volume: number;
  duration_secs: number;
}

export type MuscleGroup =
  | 'Pecho'
  | 'Espalda'
  | 'Piernas'
  | 'Hombros'
  | 'Biceps'
  | 'Triceps'
  | 'Core'
  | 'Cardio'
  | 'Gluteos'
  | 'Otro';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Pecho',
  'Espalda',
  'Piernas',
  'Hombros',
  'Biceps',
  'Triceps',
  'Core',
  'Cardio',
  'Gluteos',
  'Otro',
];

export const MUSCLE_GROUP_COLORS: Record<MuscleGroup, string> = {
  Pecho: '#e74c3c',
  Espalda: '#3498db',
  Piernas: '#2ecc71',
  Hombros: '#9b59b6',
  Biceps: '#e67e22',
  Triceps: '#f39c12',
  Core: '#1abc9c',
  Cardio: '#e91e63',
  Gluteos: '#ff5722',
  Otro: '#95a5a6',
};
