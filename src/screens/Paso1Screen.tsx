import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

type Nav = StackNavigationProp<RootStackParamList, 'Paso1'>;

export default function Paso1Screen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.boleta}
      texto="Presentá tu <b>cédula de identidad civil</b> a los miembros de la mesa receptora de votos, quienes te entregarán el <b>boletín</b> firmado por los dos vocales."
      botonTexto="Continuar"
      onPress={() => navigation.navigate('Paso2')}
    />
  );
}
