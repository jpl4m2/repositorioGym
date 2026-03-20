import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDatabase } from '../../context/DatabaseContext';
import { createExercise, updateExercise } from '../../db/exerciseRepository';
import { MUSCLE_GROUPS } from '../../types';
import { Button } from '../../components/common/Button';

export function AddEditExerciseScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing = route.params?.exercise;

  const [name, setName] = useState(existing?.name ?? '');
  const [muscleGroup, setMuscleGroup] = useState(existing?.muscle_group ?? MUSCLE_GROUPS[0]);
  const [description, setDescription] = useState(existing?.description ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }
    setSaving(true);
    try {
      if (existing) {
        await updateExercise(db, existing.id, name.trim(), muscleGroup, description.trim());
      } else {
        await createExercise(db, name.trim(), muscleGroup, description.trim());
      }
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Nombre del ejercicio *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ej: Press de Banca"
          placeholderTextColor="#5d6d7e"
        />

        <Text style={styles.label}>Grupo muscular *</Text>
        <View style={styles.groups}>
          {MUSCLE_GROUPS.map(g => (
            <TouchableOpacity
              key={g}
              style={[styles.groupChip, muscleGroup === g && styles.groupChipActive]}
              onPress={() => setMuscleGroup(g)}
            >
              <Text style={[styles.groupText, muscleGroup === g && styles.groupTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Descripcion / Tecnica</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Explica como realizar el ejercicio correctamente..."
          placeholderTextColor="#5d6d7e"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />

        <Button
          title={existing ? 'Guardar cambios' : 'Crear ejercicio'}
          onPress={handleSave}
          loading={saving}
          fullWidth
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '700', color: '#7f8c8d', marginBottom: 8, marginTop: 16, textTransform: 'uppercase', letterSpacing: 1 },
  input: {
    backgroundColor: '#16213e', borderRadius: 10, padding: 14,
    color: '#ecf0f1', fontSize: 15, borderWidth: 1, borderColor: '#2c3e50',
  },
  textArea: { minHeight: 140 },
  groups: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#16213e', borderWidth: 1, borderColor: '#2c3e50',
  },
  groupChipActive: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  groupText: { color: '#7f8c8d', fontSize: 13, fontWeight: '600' },
  groupTextActive: { color: '#fff' },
});
