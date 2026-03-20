import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HistoryListScreen } from '../screens/history/HistoryListScreen';
import { WorkoutHistoryDetailScreen } from '../screens/history/WorkoutHistoryDetailScreen';

const Stack = createStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: '#16213e' },
  headerTintColor: '#ecf0f1',
  headerTitleStyle: { fontWeight: '700' as const },
  cardStyle: { backgroundColor: '#1a1a2e' },
};

export function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="HistoryList" component={HistoryListScreen} options={{ title: 'Historial' }} />
      <Stack.Screen name="WorkoutHistoryDetail" component={WorkoutHistoryDetailScreen} options={{ title: 'Detalle del entrenamiento' }} />
    </Stack.Navigator>
  );
}
