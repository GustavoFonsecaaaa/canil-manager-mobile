import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { authApi, obterSessao, salvarSessao, limparSessao } from '../../services/api';

export default function PerfilScreen({ navigation }) {
  const [nomeUsuario, setNomeUsuario] = useState('Criador');
  const [emailUsuario, setEmailUsuario] = useState('');
  const [carregandoPerfil, setCarregandoPerfil] = useState(true);

  useEffect(function () {
    carregarDadosUsuario();
  }, []);

  async function carregarDadosUsuario() {
    setCarregandoPerfil(true);
    try {
      const sessao = await obterSessao();
      if (sessao.usuario) {
        if (sessao.usuario.nome) {
          setNomeUsuario(sessao.usuario.nome);
        }
        if (sessao.usuario.email) {
          setEmailUsuario(sessao.usuario.email);
        }
      }

      if (sessao.token) {
        const resposta = await authApi.obterPerfil();
        if (resposta.status === 200) {
          if (resposta.data) {
            if (resposta.data.nome) {
              setNomeUsuario(resposta.data.nome);
            }
            if (resposta.data.email) {
              setEmailUsuario(resposta.data.email);
            }
            await salvarSessao({
              token: sessao.token,
              id: resposta.data.id,
              nome: resposta.data.nome,
              email: resposta.data.email,
            });
          }
        }
      }
    } catch (erro) {
      setCarregandoPerfil(false);
    }
    setCarregandoPerfil(false);
  }

  function obterInicialUsuario() {
    const limpo = nomeUsuario.trim();
    if (limpo !== '') {
      return limpo.charAt(0).toUpperCase();
    } else {
      return 'C';
    }
  }

  function voltarParaDashboard() {
    navigation.navigate('MainTabs', { screen: 'Dashboard' });
  }

  async function sairDaConta() {
    await limparSessao();
    navigation.replace('Login');
  }

  function renderizarConteudoCard() {
    if (carregandoPerfil === true) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97706" />
          <Text style={styles.loadingTexto}>Carregando dados da conta...</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.conteudoCardInterno}>
          <View style={styles.avatarGrande}>
            <Text style={styles.avatarGrandeTexto}>{obterInicialUsuario()}</Text>
          </View>
          <Text style={styles.nomeTexto}>{nomeUsuario}</Text>
          <Text style={styles.emailTexto}>{emailUsuario}</Text>

          <View style={styles.divisor} />

          <View style={styles.infoLinha}>
            <Text style={styles.infoLabel}>Plataforma</Text>
            <Text style={styles.infoValor}>CanilManager Cloud</Text>
          </View>

          <View style={styles.infoLinha}>
            <Text style={styles.infoLabel}>Status da sessão</Text>
            <Text style={styles.infoValorAtivo}>Conectado</Text>
          </View>

          <TouchableOpacity
            style={styles.botaoSair}
            onPress={sairDaConta}
            activeOpacity={0.85}
          >
            <Feather name="log-out" size={16} color="#FFFFFF" />
            <Text style={styles.botaoSairTexto}>Sair da conta</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />
      <View style={styles.container}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={voltarParaDashboard}>
          <Feather name="arrow-left" size={16} color="#D97706" />
          <Text style={styles.botaoVoltarTexto}>Voltar à Tela Principal</Text>
        </TouchableOpacity>

        <View style={styles.card}>{renderizarConteudoCard()}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F5F0',
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  botaoVoltar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    marginBottom: 16,
  },
  botaoVoltarTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D97706',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 28,
    padding: 28,
  },
  conteudoCardInterno: {
    alignItems: 'center',
    width: '100%',
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 12,
  },
  loadingTexto: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  avatarGrande: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarGrandeTexto: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  nomeTexto: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1105',
  },
  emailTexto: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  divisor: {
    width: '100%',
    height: 1,
    backgroundColor: '#EFECE6',
    marginVertical: 20,
  },
  infoLinha: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  infoValor: {
    fontSize: 13,
    color: '#1C1105',
    fontWeight: '700',
  },
  infoValorAtivo: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '700',
  },
  botaoSair: {
    width: '100%',
    height: 48,
    backgroundColor: '#EF4444',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  botaoSairTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
