import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Header from '../components/Header';
import { COLORS } from '../utils/colors';

type Nav   = StackNavigationProp<RootStackParamList, 'Sufragio'>;
type Route = RouteProp<RootStackParamList, 'Sufragio'>;

const { width } = Dimensions.get('window');

export default function SufragioScreen() {
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Route>();
  const partes = params.titulo.split(' / ');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} />
      <Header />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.maquina}>
          <View style={styles.pantalla}>
            <Text style={styles.pantallaTitle}>SIMULADOR BUE</Text>
            <Text style={styles.pantallaSubtitle}>Boleta Única Electrónica</Text>

            <View style={styles.separador} />

            <Text style={styles.etiqueta}>PARTIDO / MOVIMIENTO</Text>
            <Text style={styles.valor}>{partes[0] ?? ''}</Text>

            <View style={styles.separador} />

            <Text style={styles.etiqueta}>DEPARTAMENTO</Text>
            <Text style={styles.valor}>{partes[1] ?? ''}</Text>

            <Text style={styles.etiqueta}>DISTRITO</Text>
            <Text style={styles.valor}>{partes[2] ?? ''}</Text>

            <Text style={styles.etiqueta}>ZONA</Text>
            <Text style={styles.valor}>{partes[3] ?? ''}</Text>

            <View style={styles.separador} />

            <View style={styles.votoBox}>
              <Text style={styles.votoEmoji}>✓</Text>
              <Text style={styles.votoTexto}>Su voto ha sido registrado</Text>
            </View>
          </View>

          <View style={styles.impresora}>
            <View style={styles.ranura} />
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.boton}
        onPress={() => navigation.navigate('Paso3')}
        activeOpacity={0.8}>
        <Text style={styles.botonText}>Continuar</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: COLORS.background },
  content: { alignItems: 'center', paddingVertical: 16, paddingBottom: 80 },
  maquina: {
    width: width * 0.75,
    backgroundColor: '#2c2c2c',
    borderRadius: 12,
    padding: 8,
    elevation: 6,
  },
  pantalla: {
    backgroundColor: '#e8f4e8',
    borderRadius: 8,
    padding: 14,
    minHeight: 280,
  },
  pantallaTitle:    { fontSize: 14, fontWeight: 'bold', textAlign: 'center', color: '#1a5f1a', marginBottom: 2 },
  pantallaSubtitle: { fontSize: 11, textAlign: 'center', color: '#555', marginBottom: 8 },
  separador:        { height: 1, backgroundColor: '#bbb', marginVertical: 8 },
  etiqueta:         { fontSize: 10, color: '#555', marginTop: 4, textTransform: 'uppercase' },
  valor:            { fontSize: 13, color: '#000', fontWeight: '600', marginBottom: 2 },
  votoBox:          { alignItems: 'center', marginTop: 8 },
  votoEmoji:        { fontSize: 32, color: '#2a7a2a' },
  votoTexto:        { fontSize: 12, color: '#2a7a2a', fontWeight: 'bold', marginTop: 4 },
  impresora:        { height: 20, backgroundColor: '#1a1a1a', borderRadius: 4, marginTop: 8, alignItems: 'center', justifyContent: 'center' },
  ranura:           { width: '60%', height: 4, backgroundColor: '#444', borderRadius: 2 },
  boton: {
    position: 'absolute', bottom: 16, alignSelf: 'center',
    height: 50, width: 160, borderRadius: 6,
    backgroundColor: COLORS.btnPrimary,
    alignItems: 'center', justifyContent: 'center', elevation: 2,
  },
  botonText: { color: COLORS.white, fontSize: 16, fontWeight: '600' },
});
