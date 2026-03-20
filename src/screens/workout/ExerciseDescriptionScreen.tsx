import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export function ExerciseDescriptionScreen() {
  const route = useRoute<any>();
  const { exerciseName, description } = route.params;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.iconRow}>
        <Ionicons name="barbell-outline" size={40} color="#e74c3c" />
      </View>
      <Text style={styles.title}>{exerciseName}</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="book-outline" size={18} color="#e74c3c" />
          <Text style={styles.cardTitle}>Tecnica y descripcion</Text>
        </View>
        <Text style={styles.description}>
          {description || 'Sin descripcion disponible para este ejercicio.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 24 },
  iconRow: { alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#ecf0f1', textAlign: 'center', marginBottom: 24 },
  card: { backgroundColor: '#16213e', borderRadius: 12, padding: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#e74c3c' },
  description: { fontSize: 15, color: '#bdc3c7', lineHeight: 26 },
});
