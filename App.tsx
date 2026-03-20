import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DatabaseProvider } from './src/context/DatabaseContext';
import { WorkoutProvider } from './src/context/WorkoutContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style='light' backgroundColor='#16213e' />
      <DatabaseProvider>
        <WorkoutProvider>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
        </WorkoutProvider>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
