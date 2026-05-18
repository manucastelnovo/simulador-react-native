import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

type Nav = StackNavigationProp<RootStackParamList, 'Paso4'>;

export default function Paso4Screen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.doblaVoto}
      texto="<b>Doblá</b> el boletín de manera que se asegure el secreto del voto. <b>Entregá</b> al presidente de mesa para que lo firme."
      botonTexto="Continuar"
      onPress={() => navigation.navigate('Paso5')}
    />
  );
}
