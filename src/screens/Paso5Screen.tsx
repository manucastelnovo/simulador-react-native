import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

type Nav = StackNavigationProp<RootStackParamList, 'Paso5'>;

export default function Paso5Screen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.infoTinta}
      texto="<b>Entintate</b> el dedo índice de la mano derecha. Recibí del presidente de mesa el boletín y <b>depositalo</b> en la urna plástica. Retirá tu cédula de identidad civil."
      botonTexto="Continuar"
      onPress={() => navigation.navigate('Agradecimiento')}
    />
  );
}
