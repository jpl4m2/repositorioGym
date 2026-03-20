import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getWorkoutDetail } from '../../db/workoutRepository';
import { WorkoutDetail, WorkoutSet } from '../../types';
import { formatDuration, formatDate, formatTime, formatVolume } from '../../utils/formatters';

export function WorkoutSummaryScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { workoutId } = route.params;
  const [detail, setDetail] = useState<WorkoutDetail | null>(null);

  useEffect(() => {
    getWorkoutDetail(db, workoutId).then(setDetail);
  }, []);

  if (!detail) return null;

  // Group sets by exercise
  const byExercise: Record<string, WorkoutSet[]> = {};
  for (const s of detail.sets) {
    const key = s.exercise_name ?? 'Desconocido';
    if (!byExercise[key]) byExercise[key] = [];
    byExercise[key].push(s);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name="trophy-outline" size={48} color="#f39c12" />
        <Text style={styles.title}>Entrenamiento completado</Text>
        <Text style={styles.date}>{formatDate(detail.started_at)}</Text>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <StatCard icon="time-outline" label="Duracion" value={formatDuration(detail.duration_secs)} />
        <StatCard icon="barbell-outline" label="Volumen" value={formatVolume(detail.total_volume)} />
        <StatCard icon="layers-outline" label="Series" value={String(detail.sets.length)} />
        <StatCard icon="list-outline" label="Rutinas" value={String(detail.routines.length)} />
      </View>

      {/* Routines done */}
      {detail.routines.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rutinas realizadas</Text>
          {detail.routines.map((r, i) => (
            <View key={i} style={styles.routineChip}>
              <Ionicons name="checkmark-circle" size={16} color="#27ae60" />
              <Text style={styles.routineChipText}>{r}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Exercise breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ejercicios realizados</Text>
        {Object.entries(byExercise).map(([name, sets]) => (
          <View key={name} style={styles.exerciseBlock}>
            <Text style={styles.exerciseBlockName}>{name}</Text>
            <View style={styles.setList}>
              <View style={styles.setListHeader}>
                <Text style={styles.setListHeaderText}>SERIE</Text>
                <Text style={styles.setListHeaderText}>REPS</Text>
                <Text style={styles.setListHeaderText}>PESO</Text>
                <Text style={styles.setListHeaderText}>DURACION</Text>
              </View>
              {sets.map(s => {
                const dur = s.ended_at && s.started_at
                  ? Math.round((new Date(s.ended_at).getTime() - new Date(s.started_at).getTime()) / 1000)
                  : null;
                return (
                  <View key={s.id} style={styles.setListRow}>
                    <Text style={styles.setListCell}>{s.set_number}</Text>
                    <Text style={styles.setListCell}>{s.reps_done ?? '-'}</Text>
                    <Text style={styles.setListCell}>{s.weight_kg != null ? `${s.weight_kg}kg` : '-'}</Text>
                    <Text style={styles.setListCell}>{dur != null ? formatDuration(dur) : '-'}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={styles.homeBtn}
        onPress={() => navigation.navigate('WorkoutTab')}
      >
        <Ionicons name="home-outline" size={18} color="#fff" />
        <Text style={styles.homeBtnText}>Volver al inicio</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function StatCard({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color="#e74c3c" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 24, gap: 8 },
  title: { fontSize: 22, fontWeight: '800', color: '#ecf0f1', textAlign: 'center' },
  date: { fontSize: 14, color: '#7f8c8d' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: '#16213e',
    borderRadius: 12, padding: 16, alignItems: 'center', gap: 6,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: '#ecf0f1' },
  statLabel: { fontSize: 12, color: '#7f8c8d', fontWeight: '600' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#7f8c8d', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  routineChip: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  routineChipText: { fontSize: 15, color: '#ecf0f1', fontWeight: '600' },
  exerciseBlock: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10 },
  exerciseBlockName: { fontSize: 15, fontWeight: '700', color: '#ecf0f1', marginBottom: 10 },
  setList: {},
  setListHeader: { flexDirection: 'row', marginBottom: 6 },
  setListHeaderText: { flex: 1, fontSize: 10, color: '#5d6d7e', fontWeight: '700', textAlign: 'center', letterSpacing: 1 },
  setListRow: { flexDirection: 'row', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#0f3460' },
  setListCell: { flex: 1, fontSize: 14, color: '#bdc3c7', textAlign: 'center' },
  homeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#e74c3c', borderRadius: 12, padding: 16, gap: 8, marginTop: 8,
  },
  homeBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
