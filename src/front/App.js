import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';

import ApresentacaoScreen from './screens/Apresentacao';
import LoginScreen from './screens/Login';
import CadastroScreen from './screens/Cadastro';
import DashboardScreen from './screens/Dashboard';
import CachorrosScreen from './screens/Cachorros';
import DetalhesCachorroScreen from './screens/DetalhesCachorro';
import MaternidadeScreen from './screens/Maternidade';
import VacinasScreen from './screens/Vacinas';
import RacoesScreen from './screens/Racoes';
import PerfilScreen from './screens/Perfil';
import { obterSessao } from './services/api';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function obterIconeAba(nomeRota) {
  if (nomeRota === 'Dashboard') {
    return 'home';
  } else if (nomeRota === 'Cachorros') {
    return 'heart';
  } else if (nomeRota === 'Vacinas') {
    return 'shield';
  } else if (nomeRota === 'Maternidade') {
    return 'users';
  } else {
    return 'package';
  }
}

function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={function ({ route }) {
        return {
          headerShown: false,
          tabBarActiveTintColor: '#D97706',
          tabBarInactiveTintColor: '#78716C',
          tabBarStyle: {
            backgroundColor: '#F8F5F0',
            borderTopWidth: 1,
            borderTopColor: '#EFECE6',
            height: 62 + insets.bottom,
            paddingBottom: insets.bottom + 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
          tabBarIcon: function ({ color, size }) {
            const iconeNome = obterIconeAba(route.name);
            return <Feather name={iconeNome} size={size} color={color} />;
          },
        };
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Início' }}
      />
      <Tab.Screen
        name="Cachorros"
        component={CachorrosScreen}
        options={{ tabBarLabel: 'Cães' }}
      />
      <Tab.Screen
        name="Vacinas"
        component={VacinasScreen}
        options={{ tabBarLabel: 'Vacinas' }}
      />
      <Tab.Screen
        name="Maternidade"
        component={MaternidadeScreen}
        options={{ tabBarLabel: 'Ninhadas' }}
      />
      <Tab.Screen
        name="Racoes"
        component={RacoesScreen}
        options={{ tabBarLabel: 'Rações' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [verificandoSessao, setVerificandoSessao] = useState(true);
  const [rotaInicial, setRotaInicial] = useState('Apresentacao');

  useEffect(function () {
    configurarBarraSistemaAndroid();
    verificarSessaoSalva();
  }, []);

  async function configurarBarraSistemaAndroid() {
    if (Platform.OS === 'android') {
      try {
        await NavigationBar.setBackgroundColorAsync('#EFECE6');
        await NavigationBar.setButtonStyleAsync('dark');
      } catch (erro) {
      }
    }
  }

  async function verificarSessaoSalva() {
    try {
      const sessao = await obterSessao();
      if (sessao.token) {
        if (sessao.token !== '') {
          if (sessao.manterConectado === true) {
            setRotaInicial('MainTabs');
          }
        }
      }
    } catch (erro) {
      setRotaInicial('Apresentacao');
    }
    setVerificandoSessao(false);
  }

  function renderizarConteudoPrincipal() {
    if (verificandoSessao === true) {
      return (
        <View style={styles.splashCarregamento}>
          <ActivityIndicator size="large" color="#D97706" />
        </View>
      );
    } else {
      return (
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={rotaInicial}
            screenOptions={{
              headerShown: false,
            }}
          >
            <Stack.Screen name="Apresentacao" component={ApresentacaoScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Cadastro" component={CadastroScreen} />
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="DetalhesCachorro" component={DetalhesCachorroScreen} />
            <Stack.Screen name="Perfil" component={PerfilScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      );
    }
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="#F8F5F0" translucent={false} />
      {renderizarConteudoPrincipal()}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashCarregamento: {
    flex: 1,
    backgroundColor: '#1C1105',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
