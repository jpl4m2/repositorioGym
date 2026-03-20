import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, Modal, ScrollView, KeyboardAvoidingView, Platform
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { getAllExercises } from '../../db/exerciseRepository';
import { addExerciseToRoutine, updateExerciseInRoutine } from '../../db/routineRepository';
import { Exercise, MUSCLE_GROUPS, RoutineExercise } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { MuscleGroupBadge } from '../../components/common/MuscleGroupBadge';
import { Button } from '../../components/common/Button';

export function AddExerciseToRoutineScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { routineId, existingEntry } = route.params as { routineId: number; existingEntry?: RoutineExercise };

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState<string | null>(null);
  const [selected, setSelected] = useState<Exercise | null>(null);

  // Config modal
  const [configVisible, setConfigVisible] = useState(false);
  const [sets, setSets] = useState(String(existingEntry?.sets ?? 3));
  const [reps, setReps] = useState(String(existingEntry?.reps ?? 10));
  const [weight, setWeight] = useState(String(existingEntry?.weight_kg ?? 0));
  const [rest, setRest] = useState(String(existingEntry?.rest_secs ?? 60));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllExercises(db).then(setExercises);
    // If editing existing, open config directly
    if (existingEntry) {
      const fakeExercise: Exercise = {
        id: existingEntry.exercise_id,
        name: existingEntry.exercise_name ?? '',
        muscle_group: existingEntry.muscle_group ?? '',
        description: existingEntry.description ?? '',
        created_at: '',
      };
      setSelected(fakeExercise);
      setConfigVisible(true);
    }
  }, [db]);

  const filtered = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup = !filterGroup || e.muscle_group === filterGroup;
    return matchSearch && matchGroup;
  });

  function selectExercise(ex: Exercise) {
    setSelected(ex);
    setConfigVisible(true);
  }

  async function handleSave() {
    const setsN = parseInt(sets) || 1;
    const repsN = parseInt(reps) || 1;
    const weightN = parseFloat(weight) || 0;
    const restN = parseInt(rest) || 60;

    setSaving(true);
    try {
      if (existingEntry) {
        await updateExerciseInRoutine(db, existingEntry.id, setsN, repsN, weightN, restN);
      } else if (selected) {
        await addExerciseToRoutine(db, routineId, selected.id, setsN, repsN, weightN, restN);
      }
      setConfigVisible(false);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      {!existingEntry && (
        <>
          <SearchBar value={search} onChangeText={setSearch} placeholder="Buscar ejercicio..." />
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
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.exItem} onPress={() => selectExercise(item)} activeOpacity={0.8}>
                <View style={styles.exInfo}>
                  <Text style={styles.exName}>{item.name}</Text>
                  <MuscleGroupBadge group={item.muscle_group} small />
                </View>
                <Ionicons name="add-circle-outline" size={24} color="#e74c3c" />
              </TouchableOpacity>
            )}
          />
        </>
      )}

      {/* Config Modal */}
      <Modal visible={configVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBox}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {existingEntry ? 'Editar configuracion' : `Agregar: ${selected?.name}`}
              </Text>
              {!existingEntry && selected && (
                <MuscleGroupBadge group={selected.muscle_group} />
              )}

              <View style={styles.fields}>
                <NumField label="Series" value={sets} onChange={setSets} min={1} />
                <NumField label="Repeticiones" value={reps} onChange={setReps} min={1} />
                <NumField label="Peso (kg)" value={weight} onChange={setWeight} min={0} decimal />
                <NumField label="Descanso (seg)" value={rest} onChange={setRest} min={0} />
              </View>

              <View style={styles.modalActions}>
                <Button
                  title="Cancelar"
                  onPress={() => {
                    setConfigVisible(false);
                    if (existingEntry) navigation.goBack();
                  }}
                  variant="secondary"
                  style={{ flex: 1 }}
                />
                <Button
                  title={existingEntry ? 'Guardar' : 'Agregar'}
                  onPress={handleSave}
                  loading={saving}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

function NumField({ label, value, onChange, min, decimal }: {
  label: string; value: string; onChange: (v: string) => void; min?: number; decimal?: boolean;
}) {
  function adjust(delta: number) {
    const n = (parseFloat(value) || 0) + (decimal ? delta * 0.5 : delta);
    onChange(String(Math.max(min ?? 0, n)));
  }

  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldControls}>
        <TouchableOpacity style={styles.adjBtn} onPress={() => adjust(-1)}>
          <Ionicons name="remove" size={18} color="#ecf0f1" />
        </TouchableOpacity>
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={onChange}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          textAlign="center"
        />
        <TouchableOpacity style={styles.adjBtn} onPress={() => adjust(1)}>
          <Ionicons name="add" size={18} color="#ecf0f1" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 12 },
  chips: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#16213e', borderWidth: 1, borderColor: '#2c3e50' },
  chipActive: { backgroundColor: '#e74c3c', borderColor: '#e74c3c' },
  chipText: { color: '#7f8c8d', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  exItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16213e', borderRadius: 12, padding: 14, marginBottom: 8 },
  exInfo: { flex: 1, gap: 6 },
  exName: { fontSize: 16, fontWeight: '600', color: '#ecf0f1' },
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#16213e', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#ecf0f1', marginBottom: 12 },
  fields: { marginVertical: 20, gap: 16 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fieldLabel: { fontSize: 15, color: '#bdc3c7', fontWeight: '600', flex: 1 },
  fieldControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  adjBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#2c3e50', alignItems: 'center', justifyContent: 'center' },
  fieldInput: { width: 70, backgroundColor: '#0f3460', color: '#ecf0f1', borderRadius: 8, padding: 8, fontSize: 16, fontWeight: '700' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
