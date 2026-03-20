import React, { useCallback, useState } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet, Alert
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getAllRoutines, getRoutineExercises } from '../../db/routineRepository';
import { createWorkout, addWorkoutRoutine } from '../../db/workoutRepository';
import { useWorkout } from '../../context/WorkoutContext';
import { Routine, RoutineExercise } from '../../types';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

interface RoutineWithExercises extends Routine {
  exercises: RoutineExercise[];
}

export function WorkoutPickRoutineScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const { startWorkout } = useWorkout();
  const [routines, setRoutines] = useState<RoutineWithExercises[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [starting, setStarting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadRoutines();
    }, [db])
  );

  async function loadRoutines() {
    const list = await getAllRoutines(db);
    const withEx = await Promise.all(
      list.map(async r => ({
        ...r,
        exercises: await getRoutineExercises(db, r.id),
      }))
    );
    setRoutines(withEx);
  }

  function toggleRoutine(id: number) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleBegin() {
    if (selected.size === 0) {
      Alert.alert('Selecciona rutinas', 'Elige al menos una rutina para comenzar.');
      return;
    }
    setStarting(true);
    try {
      const workoutId = await createWorkout(db);
      const selectedRoutines = routines.filter(r => selected.has(r.id));

      for (const r of selectedRoutines) {
        await addWorkoutRoutine(db, workoutId, r.id, r.name);
      }

      // Flatten all exercises from selected routines (deduplicate by exercise_id)
      const seen = new Set<number>();
      const allExercises: RoutineExercise[] = [];
      for (const r of selectedRoutines) {
        for (const ex of r.exercises) {
          if (!seen.has(ex.exercise_id)) {
            seen.add(ex.exercise_id);
            allExercises.push(ex);
          }
        }
      }

      startWorkout(workoutId, Array.from(selected), allExercises);
      navigation.navigate('ActiveWorkout');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo iniciar el entrenamiento');
    } finally {
      setStarting(false);
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={routines}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={routines.length === 0 ? { flex: 1 } : { padding: 16, paddingBottom: 120 }}
        ListHeaderComponent={
          <Text style={styles.subtitle}>Selecciona las rutinas que vas a realizar hoy</Text>
        }
        ListEmptyComponent={
          <EmptyState
            icon="list-outline"
            title="No hay rutinas"
            subtitle="Crea rutinas en la seccion Rutinas primero"
          />
        }
        renderItem={({ item }) => {
          const isSelected = selected.has(item.id);
          return (
            <TouchableOpacity
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => toggleRoutine(item.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                {isSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, isSelected && styles.cardNameSelected]}>{item.name}</Text>
                <Text style={styles.cardCount}>{item.exercises.length} ejercicio{item.exercises.length !== 1 ? 's' : ''}</Text>
                {item.exercises.length > 0 && (
                  <Text style={styles.cardExercises} numberOfLines={2}>
                    {item.exercises.map(e => e.exercise_name).join(' • ')}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {routines.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {selected.size === 0 ? 'Ninguna rutina seleccionada' : `${selected.size} rutina${selected.size !== 1 ? 's' : ''} seleccionada${selected.size !== 1 ? 's' : ''}`}
          </Text>
          <Button
            title="Comenzar entrenamiento"
            onPress={handleBegin}
            loading={starting}
            disabled={selected.size === 0}
            fullWidth
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  subtitle: { fontSize: 14, color: '#7f8c8d', marginBottom: 16, lineHeight: 20 },
  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#16213e', borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 2, borderColor: 'transparent',
  },
  cardSelected: { borderColor: '#e74c3c', backgroundColor: '#e74c3c11' },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: '#2c3e50',
    alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2,
  },
  checkboxSelected: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 17, fontWeight: '700', color: '#ecf0f1', marginBottom: 4 },
  cardNameSelected: { color: '#e74c3c' },
  cardCount: { fontSize: 13, color: '#7f8c8d', marginBottom: 4 },
  cardExercises: { fontSize: 12, color: '#5d6d7e', lineHeight: 18 },
  footer: { padding: 16, backgroundColor: '#16213e', borderTopWidth: 1, borderTopColor: '#2c3e50', gap: 10 },
  footerText: { textAlign: 'center', color: '#7f8c8d', fontSize: 13 },
});
