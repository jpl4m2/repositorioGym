import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useWorkout } from '../../context/WorkoutContext';
import { formatDuration } from '../../utils/formatters';

export function RestTimer() {
  const { restTimer } = useWorkout();

  if (restTimer <= 0) return null;

  const color = restTimer <= 10 ? '#e74c3c' : restTimer <= 30 ? '#f39c12' : '#2ecc71';

  return (
    <View style={[styles.container, { borderColor: color }]}>
      <Text style={styles.label}>DESCANSO</Text>
      <Text style={[styles.time, { color }]}>{formatDuration(restTimer)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    borderWidth: 2,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  label: { fontSize: 10, color: '#7f8c8d', fontWeight: '700', letterSpacing: 2 },
  time: { fontSize: 32, fontWeight: '800', marginTop: 4 },
});
