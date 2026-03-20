import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getWorkoutDetail } from '../../db/workoutRepository';
import { WorkoutDetail, WorkoutSet } from '../../types';
import { formatDate, formatTime, formatDuration, formatVolume } from '../../utils/formatters';

export function WorkoutHistoryDetailScreen() {
  const db = useDatabase();
  const route = useRoute<any>();
  const { workoutId } = route.params;
  const [detail, setDetail] = useState<WorkoutDetail | null>(null);

  useEffect(() => {
    getWorkoutDetail(db, workoutId).then(setDetail);
  }, []);

  if (!detail) return null;

  const byExercise: Record<string, WorkoutSet[]> = {};
  for (const s of detail.sets) {
    const key = s.exercise_name ?? 'Desconocido';
    if (!byExercise[key]) byExercise[key] = [];
    byExercise[key].push(s);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.date}>{formatDate(detail.started_at)}</Text>
        <Text style={styles.time}>{formatTime(detail.started_at)}</Text>
      </View>

      {detail.routines.length > 0 && (
        <View style={styles.routinesRow}>
          {detail.routines.map((r, i) => (
            <View key={i} style={styles.routineTag}>
              <Text style={styles.routineTagText}>{r}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.stats}>
        <StatItem icon="time-outline" label="Duracion" value={formatDuration(detail.duration_secs)} />
        <StatItem icon="barbell-outline" label="Volumen total" value={formatVolume(detail.total_volume)} />
        <StatItem icon="layers-outline" label="Series totales" value={String(detail.sets.length)} />
      </View>

      {detail.notes ? (
        <View style={styles.notesCard}>
          <Text style={styles.notesLabel}>Notas</Text>
          <Text style={styles.notesText}>{detail.notes}</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Detalle de ejercicios</Text>
      {Object.entries(byExercise).map(([name, sets]) => (
        <View key={name} style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>{name}</Text>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderCell}>SERIE</Text>
            <Text style={styles.tableHeaderCell}>REPS</Text>
            <Text style={styles.tableHeaderCell}>PESO</Text>
            <Text style={styles.tableHeaderCell}>DURACION</Text>
          </View>
          {sets.map(s => {
            const dur = s.ended_at && s.started_at
              ? Math.round((new Date(s.ended_at).getTime() - new Date(s.started_at).getTime()) / 1000)
              : null;
            return (
              <View key={s.id} style={styles.tableRow}>
                <Text style={styles.tableCell}>{s.set_number}</Text>
                <Text style={styles.tableCell}>{s.reps_done ?? '-'}</Text>
                <Text style={styles.tableCell}>{s.weight_kg != null ? `${s.weight_kg}kg` : '-'}</Text>
                <Text style={styles.tableCell}>{dur != null ? formatDuration(dur) : '-'}</Text>
              </View>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

function StatItem({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.statItem}>
      <Ionicons name={icon} size={18} color="#e74c3c" />
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 12 },
  date: { fontSize: 22, fontWeight: '800', color: '#ecf0f1' },
  time: { fontSize: 14, color: '#7f8c8d', marginTop: 4 },
  routinesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  routineTag: { backgroundColor: '#e74c3c22', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: '#e74c3c44' },
  routineTagText: { fontSize: 13, color: '#e74c3c', fontWeight: '600' },
  stats: { backgroundColor: '#16213e', borderRadius: 12, padding: 16, gap: 14, marginBottom: 20 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statValue: { fontSize: 16, fontWeight: '700', color: '#ecf0f1' },
  statLabel: { fontSize: 12, color: '#7f8c8d' },
  notesCard: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 20 },
  notesLabel: { fontSize: 12, color: '#7f8c8d', fontWeight: '700', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 },
  notesText: { fontSize: 14, color: '#bdc3c7', lineHeight: 22 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#7f8c8d', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  exerciseCard: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10 },
  exerciseName: { fontSize: 15, fontWeight: '700', color: '#ecf0f1', marginBottom: 10 },
  tableHeader: { flexDirection: 'row', marginBottom: 6 },
  tableHeaderCell: { flex: 1, fontSize: 10, color: '#5d6d7e', fontWeight: '700', textAlign: 'center', letterSpacing: 1 },
  tableRow: { flexDirection: 'row', paddingVertical: 6, borderTopWidth: 1, borderTopColor: '#0f3460' },
  tableCell: { flex: 1, fontSize: 14, color: '#bdc3c7', textAlign: 'center' },
});
