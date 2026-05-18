import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';
import { COLORS } from '../utils/colors';

type Nav = StackNavigationProp<RootStackParamList, 'Bienvenida'>;

export default function BienvenidaScreen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.maquina0}
      texto="Simulador del uso de la máquina de votación."
      botonTexto="Comenzar"
      botonColor={COLORS.btnSuccess}
      onPress={() => navigation.navigate('Paso1')}
    />
  );
}
