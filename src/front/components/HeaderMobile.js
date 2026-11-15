import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function HeaderMobile({ aoClicarMenu }) {
  return (
    <View style={styles.headerMobile}>
      <TouchableOpacity
        style={styles.botaoHamburguer}
        onPress={aoClicarMenu}
        activeOpacity={0.75}
      >
        <View style={styles.linhaHamburguer} />
        <View style={styles.linhaHamburguer} />
        <View style={styles.linhaHamburguer} />
      </TouchableOpacity>

      <Text style={styles.logoTexto}>
        Canil<Text style={styles.logoDestaque}>Manager</Text>
      </Text>

      <View style={styles.espacadorDireito} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerMobile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F5F0',
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
  },
  botaoHamburguer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  linhaHamburguer: {
    width: 16,
    height: 2,
    backgroundColor: '#1C1105',
    borderRadius: 1,
  },
  logoTexto: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1105',
  },
  logoDestaque: {
    color: '#D97706',
  },
  espacadorDireito: {
    width: 40,
  },
});
