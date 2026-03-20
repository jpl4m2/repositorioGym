import React, { useCallback, useState } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getAllRoutines, deleteRoutine, getRoutineExercises } from '../../db/routineRepository';
import { Routine } from '../../types';
import { EmptyState } from '../../components/common/EmptyState';

interface RoutineWithCount extends Routine {
  exerciseCount: number;
}

export function RoutineListScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const [routines, setRoutines] = useState<RoutineWithCount[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadRoutines();
    }, [db])
  );

  async function loadRoutines() {
    const list = await getAllRoutines(db);
    const withCount = await Promise.all(
      list.map(async r => {
        const exs = await getRoutineExercises(db, r.id);
        return { ...r, exerciseCount: exs.length };
      })
    );
    setRoutines(withCount);
  }

  function handleDelete(routine: RoutineWithCount) {
    Alert.alert(
      'Eliminar rutina',
      `¿Eliminar "${routine.name}"? Esta accion no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: async () => {
            await deleteRoutine(db, routine.id);
            setRoutines(prev => prev.filter(r => r.id !== routine.id));
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={routines}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={routines.length === 0 ? { flex: 1 } : { padding: 16, paddingBottom: 80 }}
        ListEmptyComponent={
          <EmptyState
            icon="list-outline"
            title="No hay rutinas"
            subtitle="Crea tu primera rutina con el boton +"
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('RoutineDetail', { routineId: item.id, routineName: item.name })}
            activeOpacity={0.8}
          >
            <View style={styles.cardLeft}>
              <View style={styles.iconCircle}>
                <Ionicons name="list-outline" size={22} color="#e74c3c" />
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.count}>{item.exerciseCount} ejercicio{item.exerciseCount !== 1 ? 's' : ''}</Text>
                {item.notes ? <Text style={styles.notes} numberOfLines={1}>{item.notes}</Text> : null}
              </View>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => navigation.navigate('AddEditRoutine', { routine: item })}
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
        onPress={() => navigation.navigate('AddEditRoutine', {})}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#16213e',
    borderRadius: 12, padding: 14, marginBottom: 10,
  },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#e74c3c22', alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1 },
  name: { fontSize: 17, fontWeight: '700', color: '#ecf0f1', marginBottom: 2 },
  count: { fontSize: 13, color: '#7f8c8d' },
  notes: { fontSize: 12, color: '#5d6d7e', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 6 },
  actionBtn: { padding: 8 },
  fab: {
    position: 'absolute', right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#e74c3c', alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4,
  },
});
