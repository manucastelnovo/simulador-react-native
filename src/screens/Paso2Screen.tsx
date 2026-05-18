import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

type Nav = StackNavigationProp<RootStackParamList, 'Paso2'>;

export default function Paso2Screen() {
  const navigation = useNavigation<Nav>();
  return (
    <PasoTemplate
      imagen={IMAGES.maquina2}
      texto="Colocá el <b>boletín</b> en la ranura como lo indica la flecha."
      botonTexto="Continuar"
      onPress={() => navigation.navigate('Ubicaciones')}
    />
  );
}
