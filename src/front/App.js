import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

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

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Apresentacao"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Apresentacao" component={ApresentacaoScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Cadastro" component={CadastroScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Cachorros" component={CachorrosScreen} />
        <Stack.Screen name="DetalhesCachorro" component={DetalhesCachorroScreen} />
        <Stack.Screen name="Maternidade" component={MaternidadeScreen} />
        <Stack.Screen name="Vacinas" component={VacinasScreen} />
        <Stack.Screen name="Racoes" component={RacoesScreen} />
        <Stack.Screen name="Perfil" component={PerfilScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
