import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Exercise } from '../../types';
import { MuscleGroupBadge } from '../../components/common/MuscleGroupBadge';

export function ExerciseDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const exercise: Exercise = route.params.exercise;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{exercise.name}</Text>
        <MuscleGroupBadge group={exercise.muscle_group} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="book-outline" size={18} color="#e74c3c" />
          <Text style={styles.sectionTitle}>Descripcion y tecnica</Text>
        </View>
        <Text style={styles.description}>
          {exercise.description || 'Sin descripcion disponible.'}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.editBtn}
        onPress={() => navigation.navigate('AddEditExercise', { exercise })}
      >
        <Ionicons name="pencil-outline" size={18} color="#fff" />
        <Text style={styles.editBtnText}>Editar ejercicio</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20 },
  header: { marginBottom: 24, gap: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#ecf0f1' },
  section: { backgroundColor: '#16213e', borderRadius: 12, padding: 16, marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#e74c3c' },
  description: { fontSize: 15, color: '#bdc3c7', lineHeight: 24 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#2c3e50', borderRadius: 12, padding: 14, gap: 8,
  },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
