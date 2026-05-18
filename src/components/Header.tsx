import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { IMAGES } from '../utils/images';
import { COLORS } from '../utils/colors';

export default function Header() {
  return (
    <View style={styles.header}>
      <Image source={IMAGES.logo} style={styles.logo} resizeMode="contain" />
      <Image source={IMAGES.headerLogo} style={styles.headerLogo} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 60,
    backgroundColor: COLORS.headerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  logo: {
    height: 50,
    width: 120,
  },
  headerLogo: {
    height: 50,
    width: 120,
  },
});
