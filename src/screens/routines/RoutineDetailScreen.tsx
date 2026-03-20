import React, { useCallback, useState } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet, Alert
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getRoutineExercises, removeExerciseFromRoutine } from '../../db/routineRepository';
import { RoutineExercise } from '../../types';
import { MuscleGroupBadge } from '../../components/common/MuscleGroupBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatWeight } from '../../utils/formatters';

export function RoutineDetailScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { routineId, routineName } = route.params;
  const [exercises, setExercises] = useState<RoutineExercise[]>([]);

  useFocusEffect(
    useCallback(() => {
      getRoutineExercises(db, routineId).then(setExercises);
    }, [db, routineId])
  );

  function handleRemove(re: RoutineExercise) {
    Alert.alert(
      'Quitar ejercicio',
      `¿Quitar "${re.exercise_name}" de la rutina?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Quitar', style: 'destructive',
          onPress: async () => {
            await removeExerciseFromRoutine(db, re.id);
            setExercises(prev => prev.filter(e => e.id !== re.id));
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={exercises}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={exercises.length === 0 ? { flex: 1 } : { padding: 16, paddingBottom: 100 }}
        ListEmptyComponent={
          <EmptyState
            icon="barbell-outline"
            title="Sin ejercicios"
            subtitle="Agrega ejercicios a esta rutina con el boton +"
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('AddExerciseToRoutine', {
              routineId,
              existingEntry: item,
            })}
            activeOpacity={0.85}
          >
            <View style={styles.cardTop}>
              <View style={styles.nameRow}>
                <Text style={styles.exerciseName}>{item.exercise_name}</Text>
                <MuscleGroupBadge group={item.muscle_group ?? ''} small />
              </View>
              <TouchableOpacity onPress={() => handleRemove(item)} style={styles.removeBtn}>
                <Ionicons name="close-circle-outline" size={22} color="#e74c3c" />
              </TouchableOpacity>
            </View>
            <View style={styles.stats}>
              <StatChip icon="layers-outline" label={`${item.sets} series`} />
              <StatChip icon="repeat-outline" label={`${item.reps} reps`} />
              <StatChip icon="barbell-outline" label={formatWeight(item.weight_kg)} />
              <StatChip icon="time-outline" label={`${item.rest_secs}s descanso`} />
            </View>
          </TouchableOpacity>
        )}
      />

      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddExerciseToRoutine', { routineId })}
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addBtnText}>Agregar ejercicio</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function StatChip({ icon, label }: { icon: any; label: string }) {
  return (
    <View style={styles.statChip}>
      <Ionicons name={icon} size={12} color="#7f8c8d" />
      <Text style={styles.statText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  card: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 },
  nameRow: { flex: 1, gap: 6 },
  exerciseName: { fontSize: 16, fontWeight: '700', color: '#ecf0f1' },
  removeBtn: { padding: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#0f3460', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  statText: { fontSize: 12, color: '#bdc3c7', fontWeight: '600' },
  bottomActions: { padding: 16, backgroundColor: '#16213e', borderTopWidth: 1, borderTopColor: '#2c3e50' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#e74c3c', borderRadius: 12, padding: 14, gap: 8,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
