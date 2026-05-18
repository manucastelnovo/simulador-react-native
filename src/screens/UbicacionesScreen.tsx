import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  BackHandler,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import Header from '../components/Header';
import { COLORS } from '../utils/colors';
import { PARTIDOS, Partido } from '../data/partidos';
import { DEPARTAMENTOS_POR_PARTIDO, Departamento } from '../data/departamentos_por_partido';
import distritosRaw from '../data/distritos.json';
import zonasRaw from '../data/zonas.json';

type Nav = StackNavigationProp<RootStackParamList, 'Ubicaciones'>;
type Nivel = 'partido' | 'departamento' | 'distrito' | 'zona';
interface Distrito { id: string; nombre: string; }
interface Zona    { id: string; titulo: string; nombre: string; }

const DISTRITOS = distritosRaw as Record<string, Distrito[]>;
const ZONAS     = zonasRaw     as Record<string, Zona[]>;

function cleanNombre(s: string) {
  return s.replace(/^d+-/, '');
}

export default function UbicacionesScreen() {
  const navigation = useNavigation<Nav>();
  const [nivel, setNivel] = useState<Nivel>('partido');
  const [partido, setPartido] = useState<Partido | null>(null);
  const [depto, setDepto]     = useState<Departamento | null>(null);
  const [distrito, setDistrito] = useState<Distrito | null>(null);

  // Android back: go to previous nivel or pop screen
  useFocusEffect(
    useCallback(() => {
      const handler = BackHandler.addEventListener('hardwareBackPress', () => {
        if (nivel === 'departamento') { setNivel('partido'); setDepto(null); setDistrito(null); return true; }
        if (nivel === 'distrito')     { setNivel('departamento'); setDistrito(null); return true; }
        if (nivel === 'zona')         { setNivel('distrito'); return true; }
        return false; // let navigator handle (pop to Paso2)
      });
      return () => handler.remove();
    }, [nivel]),
  );

  const titulo = {
    partido:      'Seleccione Partido',
    departamento: 'Seleccione el Departamento',
    distrito:     'Seleccione el Distrito',
    zona:         'Seleccione la Zona',
  }[nivel];

  // ── Seleccionar Partido ──
  function onSelectPartido(p: Partido) {
    setPartido(p);
    const deptos = DEPARTAMENTOS_POR_PARTIDO[String(p.dataId)] ?? [];
    if (deptos.length === 1) {
      setDepto(deptos[0]);
      const key = `${p.dataId}.${deptos[0].numero}`;
      const dists = DISTRITOS[key] ?? [];
      if (dists.length === 1) {
        setDistrito(dists[0]);
        const zonas = ZONAS[dists[0].id] ?? [];
        if (zonas.length === 1) { goSufragio(zonas[0]); return; }
        setNivel('zona');
      } else {
        setNivel('distrito');
      }
    } else {
      setNivel('departamento');
    }
  }

  // ── Seleccionar Departamento ──
  function onSelectDepto(d: Departamento) {
    setDepto(d);
    const key = `${partido!.dataId}.${d.numero}`;
    const dists = DISTRITOS[key] ?? [];
    if (dists.length === 1) {
      setDistrito(dists[0]);
      const zonas = ZONAS[dists[0].id] ?? [];
      if (zonas.length === 1) { goSufragio(zonas[0]); return; }
      setNivel('zona');
    } else {
      setNivel('distrito');
    }
  }

  // ── Seleccionar Distrito ──
  function onSelectDistrito(d: Distrito) {
    setDistrito(d);
    const zonas = ZONAS[d.id] ?? [];
    if (zonas.length === 1) { goSufragio(zonas[0]); return; }
    setNivel('zona');
  }

  // ── Seleccionar Zona ──
  function onSelectZona(z: Zona) { goSufragio(z); }

  function goSufragio(z: Zona) {
    navigation.navigate('Sufragio', { titulo: z.titulo, zonaId: z.id });
  }

  // ── Items de la lista actual ──
  type Item = { id: string; nombre: string };
  let items: Item[] = [];
  if (nivel === 'partido') {
    items = PARTIDOS.map(p => ({ id: String(p.dataId), nombre: p.nombre }));
  } else if (nivel === 'departamento' && partido) {
    const deps = DEPARTAMENTOS_POR_PARTIDO[String(partido.dataId)] ?? [];
    items = deps.map(d => ({ id: d.id, nombre: d.nombre }));
  } else if (nivel === 'distrito' && partido && depto) {
    const key = `${partido.dataId}.${depto.numero}`;
    items = (DISTRITOS[key] ?? []).map(d => ({ id: d.id, nombre: d.nombre }));
  } else if (nivel === 'zona' && distrito) {
    items = (ZONAS[distrito.id] ?? []).map(z => ({ id: z.id, nombre: z.nombre }));
  }

  function onPressItem(item: Item) {
    if (nivel === 'partido')      onSelectPartido(PARTIDOS.find(p => String(p.dataId) === item.id)!);
    else if (nivel === 'departamento') onSelectDepto((DEPARTAMENTOS_POR_PARTIDO[String(partido!.dataId)] ?? []).find(d => d.id === item.id)!);
    else if (nivel === 'distrito') onSelectDistrito({ id: item.id, nombre: item.nombre });
    else if (nivel === 'zona' && distrito) {
      const z = (ZONAS[distrito.id] ?? []).find(z => z.id === item.id)!;
      onSelectZona(z);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} />
      <Header />
      <Text style={styles.titulo}>{titulo}</Text>
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => onPressItem(item)}
            activeOpacity={0.7}>
            <Text style={styles.itemText}>{item.nombre}</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  titulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
  },
  lista: {
    paddingHorizontal: 8,
    paddingBottom: 80,
    rowGap: 10,
  },
  item: {
    backgroundColor: COLORS.btnDefault,
    borderWidth: 1,
    borderColor: COLORS.btnDefaultBorder,
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  itemText: {
    fontSize: 14,
    color: COLORS.btnDefaultText,
    lineHeight: 20,
  },
});
