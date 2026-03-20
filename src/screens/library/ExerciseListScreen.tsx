import React, { useCallback, useEffect, useState } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet, Alert
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getAllExercises, deleteExercise } from '../../db/exerciseRepository';
import { Exercise, MUSCLE_GROUPS } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { MuscleGroupBadge } from '../../components/common/MuscleGroupBadge';
import { EmptyState } from '../../components/common/EmptyState';

export function ExerciseListScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getAllExercises(db).then(setExercises);
    }, [db])
  );

  const filtered = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup = !filterGroup || e.muscle_group === filterGroup;
    return matchSearch && matchGroup;
  });

  function handleDelete(exercise: Exercise) {
    Alert.alert(
      'Eliminar ejercicio',
      `¿Eliminar "${exercise.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: async () => {
            await deleteExercise(db, exercise.id);
            setExercises(prev => prev.filter(e => e.id !== exercise.id));
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar ejercicio..." />

      {/* Muscle group filter chips */}
      <FlatList
        horizontal
        data={[null, ...MUSCLE_GROUPS]}
        keyExtractor={item => item ?? 'all'}
        contentContainerStyle={styles.chips}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, filterGroup === item && styles.chipActive]}
            onPress={() => setFilterGroup(filterGroup === item ? null : item)}
          >
            <Text style={[styles.chipText, filterGroup === item && styles.chipTextActive]}>
              {item ?? 'Todos'}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : { paddingBottom: 80 }}
        ListEmptyComponent={
          <EmptyState
            icon="barbell-outline"
            title="No hay ejercicios"
            subtitle="Agrega ejercicios con el botón +"
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => navigation.navigate('ExerciseDetail', { exercise: item })}
            activeOpacity={0.8}
          >
            <View style={styles.itemContent}>
              <Text style={styles.itemName}>{item.name}</Text>
              <MuscleGroupBadge group={item.muscle_group} small />
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('AddEditExercise', { exercise: item })}
                style={styles.actionBtn}
              >
                <Ionicons name="pencil-outline" size={18} color="#7f8c8d" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionBtn}>
                <Ionicons name="trash-outline" size={18} color="#e74c3c" />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddEditExercise', {})}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 12 },
  chips: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    backgroundColor: '#16213e', borderWidth: 1, borderColor: '#2c3e50',
  },
  chipActive: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  chipText: { color: '#7f8c8d', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  item: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#16213e',
    marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14,
  },
  itemContent: { flex: 1, gap: 6 },
  itemName: { fontSize: 16, fontWeight: '600', color: '#ecf0f1' },
  itemActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  fab: {
    position: 'absolute', right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#e74c3c', alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4,
  },
});
