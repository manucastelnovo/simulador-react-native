import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SimuladorProvider } from './src/context/SimuladorContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SimuladorProvider>
        <AppNavigator />
      </SimuladorProvider>
    </GestureHandlerRootView>
  );
}
