import React, { useCallback, useState } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getWorkoutHistory } from '../../db/workoutRepository';
import { WorkoutDetail } from '../../types';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate, formatTime, formatDuration, formatVolume } from '../../utils/formatters';

export function HistoryListScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const [history, setHistory] = useState<WorkoutDetail[]>([]);

  useFocusEffect(
    useCallback(() => {
      getWorkoutHistory(db).then(setHistory);
    }, [db])
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={history}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={history.length === 0 ? { flex: 1 } : { padding: 16, paddingBottom: 20 }}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="Sin historial"
            subtitle="Completa tu primer entrenamiento para ver el historial"
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('WorkoutHistoryDetail', { workoutId: item.id })}
            activeOpacity={0.8}
          >
            <View style={styles.cardTop}>
              <View>
                <Text style={styles.date}>{formatDate(item.started_at)}</Text>
                <Text style={styles.time}>{formatTime(item.started_at)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#2c3e50" />
            </View>

            {item.routines.length > 0 && (
              <Text style={styles.routines} numberOfLines={1}>
                {item.routines.join(' • ')}
              </Text>
            )}

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Ionicons name="time-outline" size={14} color="#7f8c8d" />
                <Text style={styles.statText}>{formatDuration(item.duration_secs)}</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="barbell-outline" size={14} color="#7f8c8d" />
                <Text style={styles.statText}>{formatVolume(item.total_volume)}</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="layers-outline" size={14} color="#7f8c8d" />
                <Text style={styles.statText}>{item.sets.length} series</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  card: { backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  date: { fontSize: 16, fontWeight: '700', color: '#ecf0f1' },
  time: { fontSize: 13, color: '#7f8c8d', marginTop: 2 },
  routines: { fontSize: 13, color: '#e74c3c', marginBottom: 10, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 13, color: '#7f8c8d' },
});
