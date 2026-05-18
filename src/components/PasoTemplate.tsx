import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Header from './Header';
import { COLORS } from '../utils/colors';

const { height } = Dimensions.get('window');

interface Props {
  imagen: any;
  texto: string; // supports <b>...</b> tags
  botonTexto: string;
  botonColor?: string;
  onPress: () => void;
}

function TextoBold({ texto }: { texto: string }) {
  const parts = texto.split(/(<b>[\s\S]*?<\/b>)/);
  return (
    <Text style={styles.h1}>
      {parts.map((part, i) =>
        part.startsWith('<b>') ? (
          <Text key={i} style={styles.bold}>
            {part.replace(/<\/?b>/g, '')}
          </Text>
        ) : (
          <Text key={i}>{part}</Text>
        ),
      )}
    </Text>
  );
}

export default function PasoTemplate({ imagen, texto, botonTexto, botonColor, onPress }: Props) {
  const color = botonColor ?? COLORS.btnPrimary;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} />
      <Header />
      <View style={styles.content}>
        <Image source={imagen} style={styles.grafico} resizeMode="contain" />
        <TextoBold texto={texto} />
      </View>
      <TouchableOpacity
        style={[styles.boton, { backgroundColor: color }]}
        onPress={onPress}
        activeOpacity={0.8}>
        <Text style={styles.botonText}>{botonTexto}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
    paddingHorizontal: 20,
  },
  grafico: {
    height: height * 0.38,
    width: '80%',
  },
  h1: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
    maxWidth: '90%',
  },
  bold: { fontWeight: 'bold' },
  boton: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    height: 50,
    width: 160,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  botonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
