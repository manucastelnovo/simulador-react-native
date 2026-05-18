import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

type Nav = StackNavigationProp<RootStackParamList, 'Paso3'>;

export default function Paso3Screen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.maquinaVerificar}
      texto="Una vez impreso el boletín, <b>verificá</b> que el registro electrónico de tu voto, coincida con la versión impresa, acercando el boletín al lector verificador."
      botonTexto="Continuar"
      onPress={() => navigation.navigate('Paso4')}
    />
  );
}
