import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { WorkoutPickRoutineScreen } from '../screens/workout/WorkoutPickRoutineScreen';
import { ActiveWorkoutScreen } from '../screens/workout/ActiveWorkoutScreen';
import { WorkoutSummaryScreen } from '../screens/workout/WorkoutSummaryScreen';
import { ExerciseDescriptionScreen } from '../screens/workout/ExerciseDescriptionScreen';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#16213e' },
  headerTintColor: '#ecf0f1',
  headerTitleStyle: { fontWeight: '700' as const },
  cardStyle: { backgroundColor: '#1a1a2e' },
};

export function WorkoutStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="WorkoutTab" component={WorkoutPickRoutineScreen} options={{ title: 'Iniciar entrenamiento' }} />
      <Stack.Screen
        name="ActiveWorkout"
        component={ActiveWorkoutScreen}
        options={{ title: 'Entrenamiento', headerLeft: () => null }}
      />
      <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} options={{ title: 'Resumen', headerLeft: () => null }} />
      <Stack.Screen name="ExerciseDescription" component={ExerciseDescriptionScreen} options={{ title: 'Tecnica' }} />
    </Stack.Navigator>
  );
}
