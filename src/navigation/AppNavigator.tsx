import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import BienvenidaScreen from '../screens/BienvenidaScreen';
import Paso1Screen from '../screens/Paso1Screen';
import Paso2Screen from '../screens/Paso2Screen';
import UbicacionesScreen from '../screens/UbicacionesScreen';
import SufragioScreen from '../screens/SufragioScreen';
import Paso3Screen from '../screens/Paso3Screen';
import Paso4Screen from '../screens/Paso4Screen';
import Paso5Screen from '../screens/Paso5Screen';
import AgradecimientoScreen from '../screens/AgradecimientoScreen';

export type RootStackParamList = {
  Bienvenida: undefined;
  Paso1: undefined;
  Paso2: undefined;
  Ubicaciones: undefined;
  Sufragio: { titulo: string; zonaId: string };
  Paso3: undefined;
  Paso4: undefined;
  Paso5: undefined;
  Agradecimiento: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Bienvenida"
        screenOptions={{ headerShown: false, animationEnabled: true }}>
        <Stack.Screen name="Bienvenida" component={BienvenidaScreen} />
        <Stack.Screen name="Paso1" component={Paso1Screen} />
        <Stack.Screen name="Paso2" component={Paso2Screen} />
        <Stack.Screen name="Ubicaciones" component={UbicacionesScreen} />
        <Stack.Screen name="Sufragio" component={SufragioScreen} />
        <Stack.Screen name="Paso3" component={Paso3Screen} />
        <Stack.Screen name="Paso4" component={Paso4Screen} />
        <Stack.Screen name="Paso5" component={Paso5Screen} />
        <Stack.Screen name="Agradecimiento" component={AgradecimientoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
