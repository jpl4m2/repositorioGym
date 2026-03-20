import React, { useState, useCallback } from 'react';
import {
  View, FlatList, Text, TouchableOpacity, StyleSheet,
  Alert, Modal, TextInput, BackHandler
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useDatabase } from '../../context/DatabaseContext';
import { useWorkout } from '../../context/WorkoutContext';
import { startSet, endSet, endWorkout as dbEndWorkout } from '../../db/workoutRepository';
import { RoutineExercise } from '../../types';
import { MuscleGroupBadge } from '../../components/common/MuscleGroupBadge';
import { RestTimer } from '../../components/workout/RestTimer';
import { Button } from '../../components/common/Button';
import { formatDuration } from '../../utils/formatters';

export function ActiveWorkoutScreen() {
  const db = useDatabase();
  const navigation = useNavigation<any>();
  const { workoutId, exercises, activeSet, elapsedSecs, setActiveSet, clearActiveSet, startRestTimer, endWorkout, tick } = useWorkout();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [setTimers, setSetTimers] = useState<Record<string, Date>>({}); // key: "exerciseId_setNum"
  const [completedSets, setCompletedSets] = useState<Set<string>>(new Set());
  const [finishModal, setFinishModal] = useState(false);
  const [finishNotes, setFinishNotes] = useState('');
  const [finishing, setFinishing] = useState(false);

  // Confirm exit
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        handleExitConfirm();
        return true;
      });
      return () => sub.remove();
    }, [])
  );

  function handleExitConfirm() {
    Alert.alert(
      'Salir del entrenamiento',
      '¿Deseas abandonar el entrenamiento actual?',
      [
        { text: 'Continuar', style: 'cancel' },
        { text: 'Abandonar', style: 'destructive', onPress: handleAbandon },
      ]
    );
  }

  async function handleAbandon() {
    if (workoutId) {
      await dbEndWorkout(db, workoutId, '');
    }
    endWorkout();
    navigation.goBack();
  }

  function setKey(exerciseId: number, setNumber: number) {
    return `${exerciseId}_${setNumber}`;
  }

  async function handleStartSet(exercise: RoutineExercise, setNumber: number) {
    const key = setKey(exercise.exercise_id, setNumber);
    const now = new Date();
    setSetTimers(prev => ({ ...prev, [key]: now }));
    const dbSetId = await startSet(
      db,
      workoutId!,
      exercise.exercise_id,
      exercise.exercise_name ?? '',
      exercise.muscle_group ?? '',
      setNumber
    );
    setActiveSet({
      dbId: dbSetId,
      exerciseId: exercise.exercise_id,
      exerciseName: exercise.exercise_name ?? '',
      muscleGroup: exercise.muscle_group ?? '',
      setNumber,
      startedAt: now,
    });
  }

  const [endSetModal, setEndSetModal] = useState(false);
  const [endSetReps, setEndSetReps] = useState('');
  const [endSetWeight, setEndSetWeight] = useState('');
  const [pendingEndSet, setPendingEndSet] = useState<{ key: string; restSecs: number } | null>(null);

  function handlePressEndSet(exercise: RoutineExercise, setNumber: number) {
    const key = setKey(exercise.exercise_id, setNumber);
    setEndSetReps(String(exercise.reps));
    setEndSetWeight(String(exercise.weight_kg));
    setPendingEndSet({ key, restSecs: exercise.rest_secs });
    setEndSetModal(true);
  }

  async function confirmEndSet() {
    if (!activeSet || !pendingEndSet) return;
    const reps = parseInt(endSetReps) || 0;
    const weight = parseFloat(endSetWeight) || 0;
    if (activeSet.dbId) {
      await endSet(db, activeSet.dbId, reps, weight);
    }
    setCompletedSets(prev => new Set([...prev, pendingEndSet.key]));
    setSetTimers(prev => {
      const n = { ...prev };
      delete n[pendingEndSet.key];
      return n;
    });
    clearActiveSet();
    startRestTimer(pendingEndSet.restSecs);
    setEndSetModal(false);
    setPendingEndSet(null);
  }

  async function handleFinishWorkout() {
    setFinishing(true);
    try {
      await dbEndWorkout(db, workoutId!, finishNotes);
      endWorkout();
      navigation.replace('WorkoutSummary', { workoutId: workoutId! });
    } catch (e: any) {
      Alert.alert('Error', e.message || 'No se pudo finalizar');
    } finally {
      setFinishing(false);
    }
  }

  const allSetsCount = exercises.reduce((sum, e) => sum + e.sets, 0);
  const completedCount = completedSets.size;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Entrenamiento activo</Text>
          <Text style={styles.headerTime}>{formatDuration(elapsedSecs)} transcurridos</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.progress}>{completedCount}/{allSetsCount} series</Text>
          <TouchableOpacity onPress={handleExitConfirm} style={styles.exitBtn}>
            <Ionicons name="close-outline" size={24} color="#7f8c8d" />
          </TouchableOpacity>
        </View>
      </View>

      <RestTimer />

      <FlatList
        data={exercises}
        keyExtractor={item => String(item.exercise_id)}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        renderItem={({ item }) => {
          const isExpanded = expandedId === item.exercise_id;
          const doneSetsForExercise = Array.from({ length: item.sets }, (_, i) => i + 1)
            .filter(n => completedSets.has(setKey(item.exercise_id, n))).length;

          return (
            <View style={styles.exerciseCard}>
              <TouchableOpacity
                style={styles.exerciseHeader}
                onPress={() => setExpandedId(isExpanded ? null : item.exercise_id)}
                activeOpacity={0.8}
              >
                <View style={styles.exerciseTitleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exerciseName}>{item.exercise_name}</Text>
                    <MuscleGroupBadge group={item.muscle_group ?? ''} small />
                  </View>
                  <View style={styles.setProgress}>
                    <Text style={[styles.setProgressText, doneSetsForExercise === item.sets && styles.setProgressDone]}>
                      {doneSetsForExercise}/{item.sets}
                    </Text>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={18} color="#7f8c8d"
                    />
                  </View>
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.setsContainer}>
                  <View style={styles.setHeader}>
                    <Text style={styles.setHeaderText}>SERIE</Text>
                    <Text style={styles.setHeaderText}>REPS × PESO</Text>
                    <Text style={styles.setHeaderText}>TIEMPO</Text>
                    <Text style={styles.setHeaderText}>ACCION</Text>
                  </View>
                  {Array.from({ length: item.sets }, (_, i) => {
                    const setNum = i + 1;
                    const key = setKey(item.exercise_id, setNum);
                    const isActive = activeSet?.exerciseId === item.exercise_id && activeSet?.setNumber === setNum;
                    const isDone = completedSets.has(key);
                    const startTime = setTimers[key];
                    const elapsed = startTime ? Math.round((Date.now() - startTime.getTime()) / 1000) : 0;

                    return (
                      <View key={setNum} style={[styles.setRow, isDone && styles.setRowDone, isActive && styles.setRowActive]}>
                        <Text style={styles.setNum}>{setNum}</Text>
                        <Text style={styles.setTarget}>{item.reps} × {item.weight_kg}kg</Text>
                        <Text style={styles.setElapsed}>
                          {isActive ? formatDuration(elapsed) : isDone ? '✓' : '-'}
                        </Text>
                        {isDone ? (
                          <Ionicons name="checkmark-circle" size={28} color="#27ae60" />
                        ) : isActive ? (
                          <TouchableOpacity
                            style={[styles.setBtn, styles.setBtnEnd]}
                            onPress={() => handlePressEndSet(item, setNum)}
                          >
                            <Text style={styles.setBtnText}>FIN</Text>
                          </TouchableOpacity>
                        ) : (
                          <TouchableOpacity
                            style={[styles.setBtn, styles.setBtnStart, activeSet && styles.setBtnDisabled]}
                            onPress={() => !activeSet && handleStartSet(item, setNum)}
                            disabled={!!activeSet}
                          >
                            <Text style={styles.setBtnText}>INICIO</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    );
                  })}
                  <TouchableOpacity
                    style={styles.viewDescBtn}
                    onPress={() => navigation.navigate('ExerciseDescription', { exerciseName: item.exercise_name, description: item.description })}
                  >
                    <Ionicons name="information-circle-outline" size={16} color="#7f8c8d" />
                    <Text style={styles.viewDescText}>Ver tecnica</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <Button
          title="Finalizar entrenamiento"
          onPress={() => setFinishModal(true)}
          variant="success"
          fullWidth
        />
      </View>

      {/* End Set Modal */}
      <Modal visible={endSetModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Completar serie</Text>
            <View style={styles.modalFields}>
              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>Repeticiones</Text>
                <TextInput
                  style={styles.modalInput}
                  value={endSetReps}
                  onChangeText={setEndSetReps}
                  keyboardType="number-pad"
                  textAlign="center"
                />
              </View>
              <View style={styles.modalField}>
                <Text style={styles.modalLabel}>Peso (kg)</Text>
                <TextInput
                  style={styles.modalInput}
                  value={endSetWeight}
                  onChangeText={setEndSetWeight}
                  keyboardType="decimal-pad"
                  textAlign="center"
                />
              </View>
            </View>
            <View style={styles.modalActions}>
              <Button title="Cancelar" onPress={() => setEndSetModal(false)} variant="secondary" style={{ flex: 1 }} />
              <Button title="Confirmar" onPress={confirmEndSet} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Finish Modal */}
      <Modal visible={finishModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Finalizar entrenamiento</Text>
            <Text style={styles.modalSubtitle}>{completedCount} de {allSetsCount} series completadas</Text>
            <TextInput
              style={[styles.modalInput, { width: '100%', minHeight: 80, marginVertical: 16, textAlignVertical: 'top' }]}
              value={finishNotes}
              onChangeText={setFinishNotes}
              placeholder="Notas del entrenamiento (opcional)..."
              placeholderTextColor="#5d6d7e"
              multiline
            />
            <View style={styles.modalActions}>
              <Button title="Cancelar" onPress={() => setFinishModal(false)} variant="secondary" style={{ flex: 1 }} />
              <Button title="Finalizar" onPress={handleFinishWorkout} loading={finishing} variant="success" style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: '#16213e', borderBottomWidth: 1, borderBottomColor: '#2c3e50',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#ecf0f1' },
  headerTime: { fontSize: 13, color: '#7f8c8d', marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progress: { fontSize: 14, fontWeight: '700', color: '#e74c3c' },
  exitBtn: { padding: 4 },
  exerciseCard: { backgroundColor: '#16213e', borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  exerciseHeader: { padding: 14 },
  exerciseTitleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  exerciseName: { fontSize: 16, fontWeight: '700', color: '#ecf0f1', marginBottom: 6 },
  setProgress: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  setProgressText: { fontSize: 15, fontWeight: '700', color: '#7f8c8d' },
  setProgressDone: { color: '#27ae60' },
  setsContainer: { borderTopWidth: 1, borderTopColor: '#2c3e50', paddingHorizontal: 14, paddingBottom: 14 },
  setHeader: { flexDirection: 'row', paddingVertical: 8, gap: 4 },
  setHeaderText: { flex: 1, fontSize: 10, color: '#5d6d7e', fontWeight: '700', textAlign: 'center', letterSpacing: 1 },
  setRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: '#0f3460',
  },
  setRowDone: { opacity: 0.6 },
  setRowActive: { backgroundColor: '#e74c3c11', borderRadius: 8 },
  setNum: { flex: 1, fontSize: 14, fontWeight: '700', color: '#ecf0f1', textAlign: 'center' },
  setTarget: { flex: 1, fontSize: 13, color: '#bdc3c7', textAlign: 'center' },
  setElapsed: { flex: 1, fontSize: 13, color: '#7f8c8d', textAlign: 'center', fontWeight: '600' },
  setBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  setBtnStart: { backgroundColor: '#e74c3c' },
  setBtnEnd: { backgroundColor: '#27ae60' },
  setBtnDisabled: { backgroundColor: '#2c3e50' },
  setBtnText: { color: '#fff', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  viewDescBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, alignSelf: 'flex-start' },
  viewDescText: { fontSize: 13, color: '#7f8c8d' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: '#16213e', borderTopWidth: 1, borderTopColor: '#2c3e50' },
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#16213e', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#ecf0f1', marginBottom: 6 },
  modalSubtitle: { fontSize: 14, color: '#7f8c8d', marginBottom: 4 },
  modalFields: { flexDirection: 'row', gap: 16, marginVertical: 16 },
  modalField: { flex: 1, alignItems: 'center', gap: 8 },
  modalLabel: { fontSize: 14, color: '#7f8c8d', fontWeight: '600' },
  modalInput: { backgroundColor: '#0f3460', color: '#ecf0f1', borderRadius: 10, padding: 12, fontSize: 20, fontWeight: '700', width: 100 },
  modalActions: { flexDirection: 'row', gap: 12 },
});
