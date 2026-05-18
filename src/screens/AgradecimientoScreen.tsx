import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { CommonActions } from '@react-navigation/native';
import PasoTemplate from '../components/PasoTemplate';
import { IMAGES } from '../utils/images';

export default function AgradecimientoScreen() {
  const navigation = useNavigation();
  const reiniciar = () =>
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Bienvenida' }] }));
  return (
    <PasoTemplate
      imagen={IMAGES.agradecimiento}
      texto="Gracias por utilizar el simulador para el uso de la <b>Máquina de votación.</b>"
      botonTexto="Reiniciar"
      onPress={reiniciar}
    />
  );
}
