import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RoutineListScreen } from '../screens/routines/RoutineListScreen';
import { RoutineDetailScreen } from '../screens/routines/RoutineDetailScreen';
import { AddEditRoutineScreen } from '../screens/routines/AddEditRoutineScreen';
import { AddExerciseToRoutineScreen } from '../screens/routines/AddExerciseToRoutineScreen';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#16213e' },
  headerTintColor: '#ecf0f1',
  headerTitleStyle: { fontWeight: '700' as const },
  cardStyle: { backgroundColor: '#1a1a2e' },
};

export function RoutinesStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="RoutineList" component={RoutineListScreen} options={{ title: 'Mis rutinas' }} />
      <Stack.Screen
        name="RoutineDetail"
        component={RoutineDetailScreen}
        options={({ route }: any) => ({ title: route.params?.routineName ?? 'Rutina' })}
      />
      <Stack.Screen
        name="AddEditRoutine"
        component={AddEditRoutineScreen}
        options={({ route }: any) => ({ title: route.params?.routine ? 'Editar rutina' : 'Nueva rutina' })}
      />
      <Stack.Screen
        name="AddExerciseToRoutine"
        component={AddExerciseToRoutineScreen}
        options={({ route }: any) => ({ title: route.params?.existingEntry ? 'Editar ejercicio' : 'Agregar ejercicio' })}
      />
    </Stack.Navigator>
  );
}
