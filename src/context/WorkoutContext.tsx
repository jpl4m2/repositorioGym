import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { AppState, AppStateStatus, Vibration } from 'react-native';
import { RoutineExercise } from '../types';

interface ActiveSet {
  dbId: number | null;
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  setNumber: number;
  startedAt: Date;
}

interface WorkoutContextValue {
  workoutId: number | null;
  selectedRoutineIds: number[];
  exercises: RoutineExercise[];
  activeSet: ActiveSet | null;
  restTimer: number; // seconds remaining
  elapsedSecs: number; // since workout started
  workoutStartedAt: Date | null;
  startWorkout: (workoutId: number, routineIds: number[], exercises: RoutineExercise[]) => void;
  setActiveSet: (set: ActiveSet | null) => void;
  clearActiveSet: () => void;
  startRestTimer: (secs: number) => void;
  endWorkout: () => void;
  tick: number; // increments every second to force re-renders
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null);

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workoutId, setWorkoutId] = useState<number | null>(null);
  const [selectedRoutineIds, setSelectedRoutineIds] = useState<number[]>([]);
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);
  const [activeSet, setActiveSetState] = useState<ActiveSet | null>(null);
  const [restTimer, setRestTimer] = useState(0);
  const [workoutStartedAt, setWorkoutStartedAt] = useState<Date | null>(null);
  const [tick, setTick] = useState(0);
  const [elapsedSecs, setElapsedSecs] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const bgTimeRef = useRef<number | null>(null);

  // Main 1-second ticker
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTick(t => t + 1);
      setRestTimer(r => {
        if (r > 0) {
          const next = r - 1;
          if (next === 0) Vibration.vibrate([0, 300, 100, 300]);
          return next;
        }
        return 0;
      });
      setWorkoutStartedAt(prev => {
        if (prev) {
          setElapsedSecs(Math.round((Date.now() - prev.getTime()) / 1000));
        }
        return prev;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Handle app going to background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'background') {
        bgTimeRef.current = Date.now();
      } else if (state === 'active' && bgTimeRef.current) {
        const elapsed = Math.round((Date.now() - bgTimeRef.current) / 1000);
        bgTimeRef.current = null;
        setRestTimer(r => Math.max(0, r - elapsed));
      }
    });
    return () => sub.remove();
  }, []);

  function startWorkout(id: number, routineIds: number[], exs: RoutineExercise[]) {
    setWorkoutId(id);
    setSelectedRoutineIds(routineIds);
    setExercises(exs);
    setWorkoutStartedAt(new Date());
    setElapsedSecs(0);
    setRestTimer(0);
    setActiveSetState(null);
  }

  function setActiveSet(set: ActiveSet | null) {
    setActiveSetState(set);
  }

  function clearActiveSet() {
    setActiveSetState(null);
  }

  function startRestTimer(secs: number) {
    setRestTimer(secs);
  }

  function endWorkout() {
    setWorkoutId(null);
    setSelectedRoutineIds([]);
    setExercises([]);
    setActiveSetState(null);
    setRestTimer(0);
    setWorkoutStartedAt(null);
    setElapsedSecs(0);
  }

  return (
    <WorkoutContext.Provider
      value={{
        workoutId,
        selectedRoutineIds,
        exercises,
        activeSet,
        restTimer,
        elapsedSecs,
        workoutStartedAt,
        startWorkout,
        setActiveSet,
        clearActiveSet,
        startRestTimer,
        endWorkout,
        tick,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be used within WorkoutProvider');
  return ctx;
}
