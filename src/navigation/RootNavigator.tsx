import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LibraryStack } from './LibraryStack';
import { RoutinesStack } from './RoutinesStack';
import { WorkoutStack } from './WorkoutStack';
import { HistoryStack } from './HistoryStack';

const Tab = createBottomTabNavigator();

export function RootNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#16213e',
          borderTopColor: '#2c3e50',
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: '#e74c3c',
        tabBarInactiveTintColor: '#5d6d7e',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size, focused }) => {
          const icons: Record<string, any> = {
            Library: focused ? 'barbell' : 'barbell-outline',
            Routines: focused ? 'list' : 'list-outline',
            Workout: focused ? 'fitness' : 'fitness-outline',
            History: focused ? 'time' : 'time-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Library" component={LibraryStack} options={{ title: 'Ejercicios' }} />
      <Tab.Screen name="Routines" component={RoutinesStack} options={{ title: 'Rutinas' }} />
      <Tab.Screen name="Workout" component={WorkoutStack} options={{ title: 'Entrenar' }} />
      <Tab.Screen name="History" component={HistoryStack} options={{ title: 'Historial' }} />
    </Tab.Navigator>
  );
}
