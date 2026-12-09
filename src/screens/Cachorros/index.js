import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';

export default function CachorrosScreen({ navigation }) {
  const [menuAberto, setMenuAberto] = useState(false);

  const listaCaes = [
    {
      id: '1',
      nome: 'Valentina',
      raca: 'Akita',
      informacaoSecundaria: 'Akita • 2 anos',
      sexo: 'Femea',
      inicial: 'V',
      fotoUrl: '',
    },
    {
      id: '2',
      nome: 'Noan',
      raca: 'Spitz Alemão',
      informacaoSecundaria: 'Spitz Alemão • 3 anos',
      sexo: 'Macho',
      inicial: 'N',
      fotoUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: '3',
      nome: 'Linda',
      raca: 'Golden',
      informacaoSecundaria: 'Golden • 4 anos',
      sexo: 'Femea',
      inicial: 'L',
      fotoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: '4',
      nome: 'Kira',
      raca: 'Lulu',
      informacaoSecundaria: 'Lulu • 1 ano',
      sexo: 'Macho',
      inicial: 'K',
      fotoUrl: '',
    },
  ];

  function alternarMenu() {
    if (menuAberto === true) {
      setMenuAberto(false);
    } else {
      setMenuAberto(true);
    }
  }

  function irParaDashboard() {
    setMenuAberto(false);
    navigation.navigate('Dashboard');
  }

  function irParaPerfil() {
    setMenuAberto(false);
    navigation.navigate('Perfil');
  }

  function abrirCadastroCachorro() {
    Alert.alert('Cadastrar Cachorro', 'Formulário de cadastro em breve.');
  }

  function renderizarAvatarCao(cao) {
    if (cao.fotoUrl !== '') {
      return (
        <Image
          source={{ uri: cao.fotoUrl }}
          style={styles.caoAvatarImagem}
        />
      );
    } else {
      return (
        <View style={styles.caoAvatarInicialBox}>
          <Text style={styles.caoAvatarInicialTexto}>{cao.inicial}</Text>
        </View>
      );
    }
  }

  function obterEstiloBadgeSexo(sexo) {
    if (sexo === 'Macho') {
      return styles.badgeMacho;
    } else {
      return styles.badgeFemea;
    }
  }

  function obterEstiloTextoBadgeSexo(sexo) {
    if (sexo === 'Macho') {
      return styles.badgeMachoTexto;
    } else {
      return styles.badgeFemeaTexto;
    }
  }

  function renderizarMenuMobile() {
    if (menuAberto === true) {
      return (
        <View style={styles.menuDropdown}>
          <TouchableOpacity style={styles.menuItem} onPress={irParaDashboard}>
            <Text style={styles.menuItemTexto}>Tela Principal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItemAtivo} onPress={alternarMenu}>
            <Text style={styles.menuItemTextoAtivo}>Cachorros</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={alternarMenu}>
            <Text style={styles.menuItemTexto}>Maternidade</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={alternarMenu}>
            <Text style={styles.menuItemTexto}>Vacinas</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={alternarMenu}>
            <Text style={styles.menuItemTexto}>Rações</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItemPerfil} onPress={irParaPerfil}>
            <Text style={styles.menuItemPerfilTexto}>Meu Perfil (Criador)</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      return null;
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

      <View style={styles.headerMobile}>
        <TouchableOpacity
          style={styles.botaoHamburguer}
          onPress={alternarMenu}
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

      {renderizarMenuMobile()}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cabecalhoPagina}>
          <Text style={styles.tituloPagina}>Cachorros</Text>
          <Text style={styles.subtituloPagina}>
            Gerencie todos os cães cadastrados no seu canil
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoCadastrar}
          onPress={abrirCadastroCachorro}
          activeOpacity={0.85}
        >
          <Text style={styles.botaoCadastrarTexto}>+ Cadastrar Cachorro</Text>
        </TouchableOpacity>

        <View style={styles.listaCaesContainer}>
          {listaCaes.map(function (cao) {
            return (
              <TouchableOpacity
                key={cao.id}
                style={styles.caoCard}
                activeOpacity={0.85}
              >
                {renderizarAvatarCao(cao)}

                <View style={styles.caoCentroTextos}>
                  <Text style={styles.caoNome}>{cao.nome}</Text>
                  <Text style={styles.caoRaca}>{cao.informacaoSecundaria}</Text>
                </View>

                <View style={obterEstiloBadgeSexo(cao.sexo)}>
                  <Text style={obterEstiloTextoBadgeSexo(cao.sexo)}>
                    {cao.sexo}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F5F0',
  },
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
  menuDropdown: {
    backgroundColor: '#1C1105',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3C240B',
    gap: 6,
  },
  menuItemAtivo: {
    backgroundColor: '#3C240B',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  menuItemTextoAtivo: {
    color: '#D97706',
    fontSize: 13,
    fontWeight: '700',
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  menuItemTexto: {
    color: '#CDBFAF',
    fontSize: 13,
    fontWeight: '600',
  },
  menuItemPerfil: {
    marginTop: 4,
    paddingTop: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: '#3C240B',
  },
  menuItemPerfilTexto: {
    color: '#F0E6DA',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 36,
  },
  cabecalhoPagina: {
    marginBottom: 18,
  },
  tituloPagina: {
    fontFamily: 'serif',
    fontSize: 32,
    fontWeight: '900',
    color: '#111827',
  },
  subtituloPagina: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  botaoCadastrar: {
    backgroundColor: '#D97706',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  botaoCadastrarTexto: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  listaCaesContainer: {
    gap: 12,
  },
  caoCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caoAvatarImagem: {
    width: 48,
    height: 48,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: '#EFECE6',
  },
  caoAvatarInicialBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  caoAvatarInicialTexto: {
    fontSize: 16,
    fontWeight: '800',
    color: '#D97706',
  },
  caoCentroTextos: {
    flex: 1,
    paddingRight: 10,
  },
  caoNome: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  caoRaca: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },
  badgeMacho: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeMachoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  badgeFemea: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeFemeaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9D174D',
  },
});
