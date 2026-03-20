import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ExerciseListScreen } from '../screens/library/ExerciseListScreen';
import { ExerciseDetailScreen } from '../screens/library/ExerciseDetailScreen';
import { AddEditExerciseScreen } from '../screens/library/AddEditExerciseScreen';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#16213e' },
  headerTintColor: '#ecf0f1',
  headerTitleStyle: { fontWeight: '700' as const },
  cardStyle: { backgroundColor: '#1a1a2e' },
};

export function LibraryStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="ExerciseList" component={ExerciseListScreen} options={{ title: 'Biblioteca de ejercicios' }} />
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: 'Detalle del ejercicio' }} />
      <Stack.Screen
        name="AddEditExercise"
        component={AddEditExerciseScreen}
        options={({ route }: any) => ({ title: route.params?.exercise ? 'Editar ejercicio' : 'Nuevo ejercicio' })}
      />
    </Stack.Navigator>
  );
}
