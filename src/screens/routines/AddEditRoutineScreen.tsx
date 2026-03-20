import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, Alert,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDatabase } from '../../context/DatabaseContext';
import { createRoutine, updateRoutine } from '../../db/routineRepository';
import { Button } from '../../components/common/Button';

export function AddEditRoutineScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const existing = route.params?.routine;

  const [name, setName] = useState(existing?.name ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      return;
    }
    setSaving(true);
    try {
      if (existing) {
        await updateRoutine(db, existing.id, name.trim(), notes.trim());
      } else {
        await createRoutine(db, name.trim(), notes.trim());
      }
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Nombre de la rutina *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ej: Dia de Pecho y Triceps"
          placeholderTextColor="#5d6d7e"
        />

        <Text style={styles.label}>Notas (opcional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Notas adicionales sobre la rutina..."
          placeholderTextColor="#5d6d7e"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Button
          title={existing ? 'Guardar cambios' : 'Crear rutina'}
          onPress={handleSave}
          loading={saving}
          fullWidth
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  content: { padding: 20 },
  label: {
    fontSize: 14, fontWeight: '700', color: '#7f8c8d',
    marginBottom: 8, marginTop: 16, textTransform: 'uppercase', letterSpacing: 1,
  },
  input: {
    backgroundColor: '#16213e', borderRadius: 10, padding: 14,
    color: '#ecf0f1', fontSize: 15, borderWidth: 1, borderColor: '#2c3e50',
  },
  textArea: { minHeight: 100 },
});
