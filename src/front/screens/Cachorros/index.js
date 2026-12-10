import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function CachorrosScreen({ navigation }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('todos');
  const [modalVisivel, setModalVisivel] = useState(false);

  const [novoNome, setNovoNome] = useState('');
  const [novaRaca, setNovaRaca] = useState('');
  const [novoSexo, setNovoSexo] = useState('Macho');
  const [novaDataNascimento, setNovaDataNascimento] = useState('');
  const [novaIdade, setNovaIdade] = useState('');
  const [novaClassificacao, setNovaClassificacao] = useState('Adulto');
  const [novaFotoUri, setNovaFotoUri] = useState('');

  const [listaCaes, setListaCaes] = useState([
    {
      id: '1',
      nome: 'Valentina',
      raca: 'Akita',
      idade: '2 anos',
      nascimento: '15/03/2024',
      sexo: 'Fêmea',
      classificacao: 'Adulto',
      inicial: 'V',
      fotoUrl: '',
    },
    {
      id: '2',
      nome: 'Noan',
      raca: 'Spitz Alemão',
      idade: '1 ano e 4 meses',
      nascimento: '20/06/2025',
      sexo: 'Macho',
      classificacao: 'Adulto',
      inicial: 'N',
      fotoUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: '3',
      nome: 'Linda',
      raca: 'Golden Retriever',
      idade: '3 anos',
      nascimento: '10/10/2023',
      sexo: 'Fêmea',
      classificacao: 'Adulto',
      inicial: 'L',
      fotoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: '4',
      nome: 'Kira',
      raca: 'Lulu da Pomerânia',
      idade: '4 meses',
      nascimento: '12/08/2026',
      sexo: 'Macho',
      classificacao: 'Filhote',
      inicial: 'K',
      fotoUrl: '',
    },
  ]);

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

  function irParaVacinas() {
    setMenuAberto(false);
    navigation.navigate('Vacinas');
  }

  function irParaMaternidade() {
    setMenuAberto(false);
    navigation.navigate('Maternidade');
  }

  function irParaRacoes() {
    setMenuAberto(false);
    navigation.navigate('Racoes');
  }

  function abrirModalNovoCao() {
    setModalVisivel(true);
  }

  function fecharModalNovoCao() {
    setModalVisivel(false);
  }

  function selecionarSexoNovoCao(sexoEscolhido) {
    setNovoSexo(sexoEscolhido);
  }

  function selecionarClassificacaoNovoCao(classificacaoEscolhida) {
    setNovaClassificacao(classificacaoEscolhida);
  }

  function formatarDataNascimento(texto) {
    const apenasNumeros = texto.replace(/[^0-9]/g, '');
    let formatado = '';

    if (apenasNumeros.length <= 2) {
      formatado = apenasNumeros;
    } else if (apenasNumeros.length <= 4) {
      formatado = apenasNumeros.slice(0, 2) + '/' + apenasNumeros.slice(2);
    } else {
      formatado =
        apenasNumeros.slice(0, 2) +
        '/' +
        apenasNumeros.slice(2, 4) +
        '/' +
        apenasNumeros.slice(4, 8);
    }

    setNovaDataNascimento(formatado);
  }

  async function selecionarFotoGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissao.granted === false) {
      Alert.alert(
        'Permissão necessária',
        'Autorize o acesso à galeria para escolher uma foto do cachorro.'
      );
      return;
    } else {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (resultado.canceled === false) {
        if (resultado.assets) {
          if (resultado.assets.length > 0) {
            setNovaFotoUri(resultado.assets[0].uri);
          }
        }
      }
    }
  }

  function removerFotoSelecionada() {
    setNovaFotoUri('');
  }

  function cadastrarNovoCao() {
    const nomeLimpo = novoNome.trim();
    const racaLimpa = novaRaca.trim();
    const idadeLimpa = novaIdade.trim();
    const nascimentoLimpo = novaDataNascimento.trim();

    if (nomeLimpo === '') {
      return;
    } else if (racaLimpa === '') {
      return;
    } else {
      let idadeFinal = '1 ano';
      if (idadeLimpa !== '') {
        idadeFinal = idadeLimpa;
      }

      let nascimentoFinal = '01/01/2025';
      if (nascimentoLimpo !== '') {
        nascimentoFinal = nascimentoLimpo;
      }

      const primeiraLetra = nomeLimpo.charAt(0).toUpperCase();
      const novoRegistro = {
        id: String(listaCaes.length + 1),
        nome: nomeLimpo,
        raca: racaLimpa,
        idade: idadeFinal,
        nascimento: nascimentoFinal,
        sexo: novoSexo,
        classificacao: novaClassificacao,
        inicial: primeiraLetra,
        fotoUrl: novaFotoUri,
      };

      const novaLista = [];
      for (let i = 0; i < listaCaes.length; i++) {
        novaLista.push(listaCaes[i]);
      }
      novaLista.push(novoRegistro);

      setListaCaes(novaLista);
      setNovoNome('');
      setNovaRaca('');
      setNovaDataNascimento('');
      setNovaIdade('');
      setNovaFotoUri('');
      setModalVisivel(false);
    }
  }

  function obterEstiloBotaoFiltro(chave) {
    if (filtroAtivo === chave) {
      return [styles.filtroBotao, styles.filtroBotaoAtivo];
    } else {
      return styles.filtroBotao;
    }
  }

  function obterEstiloTextoFiltro(chave) {
    if (filtroAtivo === chave) {
      return [styles.filtroTexto, styles.filtroTextoAtivo];
    } else {
      return styles.filtroTexto;
    }
  }

  function obterEstiloBotaoSexoModal(opcao) {
    if (novoSexo === opcao) {
      return [styles.opcaoSeletorBotao, styles.opcaoSeletorBotaoAtivo];
    } else {
      return styles.opcaoSeletorBotao;
    }
  }

  function obterEstiloTextoSexoModal(opcao) {
    if (novoSexo === opcao) {
      return [styles.opcaoSeletorTexto, styles.opcaoSeletorTextoAtivo];
    } else {
      return styles.opcaoSeletorTexto;
    }
  }

  function obterEstiloBotaoClassificacaoModal(opcao) {
    if (novaClassificacao === opcao) {
      return [styles.opcaoSeletorBotao, styles.opcaoSeletorBotaoAtivo];
    } else {
      return styles.opcaoSeletorBotao;
    }
  }

  function obterEstiloTextoClassificacaoModal(opcao) {
    if (novaClassificacao === opcao) {
      return [styles.opcaoSeletorTexto, styles.opcaoSeletorTextoAtivo];
    } else {
      return styles.opcaoSeletorTexto;
    }
  }

  function renderizarPreviewFotoModal() {
    if (novaFotoUri !== '') {
      return (
        <View style={styles.previewFotoContainer}>
          <Image
            source={{ uri: novaFotoUri }}
            style={styles.previewFotoImagem}
          />
          <TouchableOpacity
            style={styles.botaoRemoverFoto}
            onPress={removerFotoSelecionada}
            activeOpacity={0.75}
          >
            <Feather name="trash-2" size={14} color="#EF4444" />
            <Text style={styles.botaoRemoverFotoTexto}>Remover foto</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      return null;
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
          <TouchableOpacity style={styles.menuItem} onPress={irParaMaternidade}>
            <Text style={styles.menuItemTexto}>Maternidade</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={irParaVacinas}>
            <Text style={styles.menuItemTexto}>Vacinas</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={irParaRacoes}>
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

  function renderizarAvatar(cao) {
    if (cao.fotoUrl !== '') {
      return (
        <Image
          source={{ uri: cao.fotoUrl }}
          style={styles.avatarImagem}
        />
      );
    } else {
      return (
        <View style={styles.avatarInicialContainer}>
          <Text style={styles.avatarInicialTexto}>{cao.inicial}</Text>
        </View>
      );
    }
  }

  function renderizarTagSexo(sexo) {
    if (sexo === 'Macho') {
      return (
        <View style={styles.tagMacho}>
          <Text style={styles.tagMachoTexto}>Macho</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.tagFemea}>
          <Text style={styles.tagFemeaTexto}>Fêmea</Text>
        </View>
      );
    }
  }

  function renderizarTagClassificacao(classificacao) {
    if (classificacao === 'Filhote') {
      return (
        <View style={styles.tagFilhote}>
          <Text style={styles.tagFilhoteTexto}>Filhote</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.tagAdulto}>
          <Text style={styles.tagAdultoTexto}>Adulto</Text>
        </View>
      );
    }
  }

  function filtrarCaes() {
    const termo = busca.trim().toLowerCase();
    const resultado = [];

    for (let i = 0; i < listaCaes.length; i++) {
      const cao = listaCaes[i];
      let passaFiltroCategoria = false;

      if (filtroAtivo === 'todos') {
        passaFiltroCategoria = true;
      } else if (filtroAtivo === 'machos') {
        if (cao.sexo === 'Macho') {
          passaFiltroCategoria = true;
        }
      } else if (filtroAtivo === 'femeas') {
        if (cao.sexo === 'Fêmea') {
          passaFiltroCategoria = true;
        }
      } else if (filtroAtivo === 'filhotes') {
        if (cao.classificacao === 'Filhote') {
          passaFiltroCategoria = true;
        }
      } else if (filtroAtivo === 'adultos') {
        if (cao.classificacao === 'Adulto') {
          passaFiltroCategoria = true;
        }
      }

      let passaBusca = false;
      if (termo === '') {
        passaBusca = true;
      } else {
        const nomeMin = cao.nome.toLowerCase();
        const racaMin = cao.raca.toLowerCase();
        if (nomeMin.includes(termo)) {
          passaBusca = true;
        } else if (racaMin.includes(termo)) {
          passaBusca = true;
        }
      }

      if (passaFiltroCategoria === true) {
        if (passaBusca === true) {
          resultado.push(cao);
        }
      }
    }

    return resultado;
  }

  function renderizarListagemCaes() {
    const caesFiltrados = filtrarCaes();

    if (caesFiltrados.length === 0) {
      return (
        <View style={styles.emptyStateContainer}>
          <View style={styles.emptyStateIconeCirculo}>
            <Feather name="search" size={22} color="#6B7280" />
          </View>
          <Text style={styles.emptyStateTitulo}>Nenhum cachorro encontrado</Text>
          <Text style={styles.emptyStateSubtitulo}>
            Cadastre um novo cachorro ou tente ajustar a busca
          </Text>
        </View>
      );
    } else {
      return (
        <View style={styles.listaCards}>
          {caesFiltrados.map(function (cao) {
            return (
              <TouchableOpacity
                key={cao.id}
                style={styles.cardCao}
                onPress={() => navigation.navigate('DetalhesCachorro', { cao })}
                activeOpacity={0.8}
              >
                {renderizarAvatar(cao)}

                <View style={styles.infoCentral}>
                  <Text style={styles.nomeCao}>{cao.nome}</Text>
                  <Text style={styles.detalhesSecundarios}>
                    {cao.raca} • {cao.idade}
                  </Text>
                </View>

                <View style={styles.tagsColunaDireita}>
                  {renderizarTagSexo(cao.sexo)}
                  {renderizarTagClassificacao(cao.classificacao)}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      );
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
          <Feather name="menu" size={20} color="#1C1105" />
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
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topoPaginaLinha}>
          <View style={styles.topoTextos}>
            <Text style={styles.tituloPagina}>Cachorros</Text>
            <Text style={styles.subtituloPagina}>
              {listaCaes.length} cães cadastrados no canil
            </Text>
          </View>

          <TouchableOpacity
            style={styles.botaoNovoCaoTopo}
            onPress={abrirModalNovoCao}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.botaoNovoCaoTexto}>Cadastrar Novo Cão</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.barraBuscaContainer}>
          <Feather name="search" size={16} color="#9CA3AF" style={styles.iconeBusca} />
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por nome ou raça..."
            placeholderTextColor="#9CA3AF"
            value={busca}
            onChangeText={setBusca}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosBarra}
        >
          <TouchableOpacity
            style={obterEstiloBotaoFiltro('todos')}
            onPress={() => setFiltroAtivo('todos')}
          >
            <Text style={obterEstiloTextoFiltro('todos')}>Todos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('machos')}
            onPress={() => setFiltroAtivo('machos')}
          >
            <Text style={obterEstiloTextoFiltro('machos')}>Machos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('femeas')}
            onPress={() => setFiltroAtivo('femeas')}
          >
            <Text style={obterEstiloTextoFiltro('femeas')}>Fêmeas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('filhotes')}
            onPress={() => setFiltroAtivo('filhotes')}
          >
            <Text style={obterEstiloTextoFiltro('filhotes')}>Filhotes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('adultos')}
            onPress={() => setFiltroAtivo('adultos')}
          >
            <Text style={obterEstiloTextoFiltro('adultos')}>Adultos</Text>
          </TouchableOpacity>
        </ScrollView>

        {renderizarListagemCaes()}
      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalNovoCao}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Novo Cachorro</Text>
                <TouchableOpacity onPress={fecharModalNovoCao}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Nome do Cão *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: Thor"
                  placeholderTextColor="#9CA3AF"
                  value={novoNome}
                  onChangeText={setNovoNome}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Raça *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: Golden Retriever"
                  placeholderTextColor="#9CA3AF"
                  value={novaRaca}
                  onChangeText={setNovaRaca}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Data de Nascimento *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={novaDataNascimento}
                  onChangeText={formatarDataNascimento}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Idade</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: 2 anos ou 4 meses"
                  placeholderTextColor="#9CA3AF"
                  value={novaIdade}
                  onChangeText={setNovaIdade}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Sexo *</Text>
                <View style={styles.seletoresLinha}>
                  <TouchableOpacity
                    style={obterEstiloBotaoSexoModal('Macho')}
                    onPress={() => selecionarSexoNovoCao('Macho')}
                  >
                    <Text style={obterEstiloTextoSexoModal('Macho')}>Macho</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloBotaoSexoModal('Fêmea')}
                    onPress={() => selecionarSexoNovoCao('Fêmea')}
                  >
                    <Text style={obterEstiloTextoSexoModal('Fêmea')}>Fêmea</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Classificação *</Text>
                <View style={styles.seletoresLinha}>
                  <TouchableOpacity
                    style={obterEstiloBotaoClassificacaoModal('Adulto')}
                    onPress={() => selecionarClassificacaoNovoCao('Adulto')}
                  >
                    <Text style={obterEstiloTextoClassificacaoModal('Adulto')}>Adulto</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloBotaoClassificacaoModal('Filhote')}
                    onPress={() => selecionarClassificacaoNovoCao('Filhote')}
                  >
                    <Text style={obterEstiloTextoClassificacaoModal('Filhote')}>Filhote</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Foto do Cão</Text>
                <TouchableOpacity
                  style={styles.botaoSelecionarFoto}
                  onPress={selecionarFotoGaleria}
                  activeOpacity={0.8}
                >
                  <Feather name="image" size={16} color="#D97706" />
                  <Text style={styles.botaoSelecionarFotoTexto}>
                    Selecionar Foto da Galeria
                  </Text>
                </TouchableOpacity>
                {renderizarPreviewFotoModal()}
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalNovoCao}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={cadastrarNovoCao}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Cadastrar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 90,
  },
  topoPaginaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  topoTextos: {
    flex: 1,
    minWidth: 160,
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
  botaoNovoCaoTopo: {
    backgroundColor: '#D97706',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
  },
  botaoNovoCaoTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  barraBuscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 14,
  },
  iconeBusca: {
    marginRight: 8,
  },
  inputBusca: {
    flex: 1,
    height: '100%',
    fontSize: 13,
    color: '#1C1105',
  },
  filtrosBarra: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginBottom: 20,
  },
  filtroBotao: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  filtroBotaoAtivo: {
    backgroundColor: '#1C1105',
  },
  filtroTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  filtroTextoAtivo: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listaCards: {
    gap: 12,
  },
  cardCao: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarImagem: {
    width: 52,
    height: 52,
    borderRadius: 16,
    marginRight: 14,
    backgroundColor: '#EFECE6',
  },
  avatarInicialContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarInicialTexto: {
    fontSize: 18,
    fontWeight: '800',
    color: '#D97706',
  },
  infoCentral: {
    flex: 1,
    paddingRight: 10,
  },
  nomeCao: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  detalhesSecundarios: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  tagsColunaDireita: {
    alignItems: 'flex-end',
    gap: 6,
  },
  tagMacho: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagMachoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  tagFemea: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagFemeaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  tagFilhote: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tagFilhoteTexto: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  tagAdulto: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tagAdultoTexto: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
  },
  emptyStateContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 24,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyStateIconeCirculo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyStateTitulo: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1105',
    marginBottom: 4,
  },
  emptyStateSubtitulo: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 17, 5, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#F8F5F0',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#EFECE6',
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitulo: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '900',
    color: '#1C1105',
  },
  campoModal: {
    marginBottom: 14,
  },
  labelModal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1105',
    marginBottom: 6,
  },
  inputModal: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    height: 44,
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#1C1105',
  },
  seletoresLinha: {
    flexDirection: 'row',
    gap: 10,
  },
  opcaoSeletorBotao: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcaoSeletorBotaoAtivo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  opcaoSeletorTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  opcaoSeletorTextoAtivo: {
    color: '#D97706',
    fontWeight: '800',
  },
  botaoSelecionarFoto: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#D97706',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  botaoSelecionarFotoTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  previewFotoContainer: {
    marginTop: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 12,
  },
  previewFotoImagem: {
    width: 110,
    height: 110,
    borderRadius: 16,
    backgroundColor: '#EFECE6',
    marginBottom: 10,
  },
  botaoRemoverFoto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  botaoRemoverFotoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EF4444',
  },
  modalBotoesLinha: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  botaoCancelarModal: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoCancelarModalTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  botaoSalvarModal: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoSalvarModalTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
