import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function VacinasScreen({ navigation }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [modalVisivel, setModalVisivel] = useState(false);

  const caesDisponiveis = [
    { id: '1', nome: 'Valentina', raca: 'Akita' },
    { id: '2', nome: 'Noan', raca: 'Spitz Alemão' },
    { id: '3', nome: 'Linda', raca: 'Golden Retriever' },
    { id: '4', nome: 'Kira', raca: 'Lulu da Pomerânia' },
  ];

  const [caoSelecionado, setCaoSelecionado] = useState('Valentina');
  const [nomeVacina, setNomeVacina] = useState('');
  const [dataAplicacao, setDataAplicacao] = useState('');
  const [dataProximaDose, setDataProximaDose] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [listaVacinas, setListaVacinas] = useState([
    {
      id: '1',
      vacina: 'V10 Polivalente',
      caoNome: 'Valentina',
      caoRaca: 'Akita',
      dataAplicacao: '10/04/2026',
      proximaDose: '10/04/2027',
      status: 'Em dia',
      observacoes: 'Reforço anual aplicado sem reações.',
    },
    {
      id: '2',
      vacina: 'Antirrábica',
      caoNome: 'Noan',
      caoRaca: 'Spitz Alemão',
      dataAplicacao: '15/12/2025',
      proximaDose: '15/12/2026',
      status: 'Pendente',
      observacoes: 'Agendar reforço para a próxima semana.',
    },
    {
      id: '3',
      vacina: 'Gripe Canina',
      caoNome: 'Linda',
      caoRaca: 'Golden Retriever',
      dataAplicacao: '02/11/2025',
      proximaDose: '02/11/2026',
      status: 'Atrasada',
      observacoes: 'Dose vencida, prioridade alta de aplicação.',
    },
    {
      id: '4',
      vacina: 'Giardíase',
      caoNome: 'Kira',
      caoRaca: 'Lulu da Pomerânia',
      dataAplicacao: '20/09/2026',
      proximaDose: '20/09/2027',
      status: 'Em dia',
      observacoes: 'Primeira dose de filhote concluída.',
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

  function irParaCachorros() {
    setMenuAberto(false);
    navigation.navigate('Cachorros');
  }

  function irParaPerfil() {
    setMenuAberto(false);
    navigation.navigate('Perfil');
  }

  function abrirModalVacina() {
    setModalVisivel(true);
  }

  function fecharModalVacina() {
    setModalVisivel(false);
  }

  function aplicarMascaraData(texto) {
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

    return formatado;
  }

  function alterarDataAplicacao(texto) {
    setDataAplicacao(aplicarMascaraData(texto));
  }

  function alterarDataProximaDose(texto) {
    setDataProximaDose(aplicarMascaraData(texto));
  }

  function obterRacaDoCao(nomeCao) {
    for (let i = 0; i < caesDisponiveis.length; i++) {
      if (caesDisponiveis[i].nome === nomeCao) {
        return caesDisponiveis[i].raca;
      }
    }
    return 'Raça não informada';
  }

  function salvarNovaVacina() {
    const vacinaLimpa = nomeVacina.trim();
    const aplicacaoLimpa = dataAplicacao.trim();
    const proximaLimpa = dataProximaDose.trim();

    if (vacinaLimpa === '') {
      return;
    } else if (aplicacaoLimpa === '') {
      return;
    } else {
      let reforcoFinal = 'Em aberto';
      if (proximaLimpa !== '') {
        reforcoFinal = proximaLimpa;
      }

      let obsFinal = 'Aplicação registada no aplicativo.';
      if (observacoes.trim() !== '') {
        obsFinal = observacoes.trim();
      }

      const novoRegistro = {
        id: String(listaVacinas.length + 1),
        vacina: vacinaLimpa,
        caoNome: caoSelecionado,
        caoRaca: obterRacaDoCao(caoSelecionado),
        dataAplicacao: aplicacaoLimpa,
        proximaDose: reforcoFinal,
        status: 'Em dia',
        observacoes: obsFinal,
      };

      const novaLista = [];
      novaLista.push(novoRegistro);
      for (let i = 0; i < listaVacinas.length; i++) {
        novaLista.push(listaVacinas[i]);
      }

      setListaVacinas(novaLista);
      setNomeVacina('');
      setDataAplicacao('');
      setDataProximaDose('');
      setObservacoes('');
      setModalVisivel(false);
    }
  }

  function contarPorStatus(statusAlvo) {
    let contador = 0;
    for (let i = 0; i < listaVacinas.length; i++) {
      if (listaVacinas[i].status === statusAlvo) {
        contador = contador + 1;
      }
    }
    return contador;
  }

  function obterEstiloBotaoFiltro(chave) {
    if (filtroStatus === chave) {
      return [styles.filtroBotao, styles.filtroBotaoAtivo];
    } else {
      return styles.filtroBotao;
    }
  }

  function obterEstiloTextoFiltro(chave) {
    if (filtroStatus === chave) {
      return [styles.filtroTexto, styles.filtroTextoAtivo];
    } else {
      return styles.filtroTexto;
    }
  }

  function obterEstiloChipCaoModal(nome) {
    if (caoSelecionado === nome) {
      return [styles.chipCaoModal, styles.chipCaoModalAtivo];
    } else {
      return styles.chipCaoModal;
    }
  }

  function obterEstiloTextoChipCaoModal(nome) {
    if (caoSelecionado === nome) {
      return [styles.chipCaoModalTexto, styles.chipCaoModalTextoAtivo];
    } else {
      return styles.chipCaoModalTexto;
    }
  }

  function renderizarTagStatus(status) {
    if (status === 'Em dia') {
      return (
        <View style={styles.tagEmDia}>
          <Text style={styles.tagEmDiaTexto}>Em dia</Text>
        </View>
      );
    } else if (status === 'Pendente') {
      return (
        <View style={styles.tagPendente}>
          <Text style={styles.tagPendenteTexto}>Pendente</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.tagAtrasada}>
          <Text style={styles.tagAtrasadaTexto}>Atrasada</Text>
        </View>
      );
    }
  }

  function renderizarObservacaoCard(textoObs) {
    if (textoObs !== '') {
      return <Text style={styles.cardObservacao}>{textoObs}</Text>;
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
          <TouchableOpacity style={styles.menuItem} onPress={irParaCachorros}>
            <Text style={styles.menuItemTexto}>Cachorros</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={alternarMenu}>
            <Text style={styles.menuItemTexto}>Maternidade</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItemAtivo} onPress={alternarMenu}>
            <Text style={styles.menuItemTextoAtivo}>Vacinas</Text>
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

  function filtrarVacinas() {
    const termo = busca.trim().toLowerCase();
    const resultado = [];

    for (let i = 0; i < listaVacinas.length; i++) {
      const item = listaVacinas[i];
      let passaStatus = false;

      if (filtroStatus === 'todas') {
        passaStatus = true;
      } else if (filtroStatus === 'em-dia') {
        if (item.status === 'Em dia') {
          passaStatus = true;
        }
      } else if (filtroStatus === 'pendente') {
        if (item.status === 'Pendente') {
          passaStatus = true;
        }
      } else if (filtroStatus === 'atrasada') {
        if (item.status === 'Atrasada') {
          passaStatus = true;
        }
      }

      let passaBusca = false;
      if (termo === '') {
        passaBusca = true;
      } else {
        const vacinaMin = item.vacina.toLowerCase();
        const caoMin = item.caoNome.toLowerCase();
        const racaMin = item.caoRaca.toLowerCase();
        if (vacinaMin.includes(termo)) {
          passaBusca = true;
        } else if (caoMin.includes(termo)) {
          passaBusca = true;
        } else if (racaMin.includes(termo)) {
          passaBusca = true;
        }
      }

      if (passaStatus === true) {
        if (passaBusca === true) {
          resultado.push(item);
        }
      }
    }

    return resultado;
  }

  function renderizarListagemVacinas() {
    const itensFiltrados = filtrarVacinas();

    if (itensFiltrados.length === 0) {
      return (
        <View style={styles.emptyStateCard}>
          <View style={styles.emptyStateIconeBox}>
            <Feather name="shield" size={22} color="#6B7280" />
          </View>
          <Text style={styles.emptyStateTitulo}>Nenhuma vacina encontrada</Text>
          <Text style={styles.emptyStateSubtitulo}>
            Não há registros correspondentes aos filtros aplicados.
          </Text>
        </View>
      );
    } else {
      return (
        <View style={styles.listaVacinasContainer}>
          {itensFiltrados.map(function (item) {
            return (
              <View key={item.id} style={styles.cardVacina}>
                <View style={styles.cardVacinaTopo}>
                  <View style={styles.cardVacinaTituloGrupo}>
                    <Text style={styles.cardVacinaNome}>{item.vacina}</Text>
                    <Text style={styles.cardVacinaCao}>
                      {item.caoNome} • {item.caoRaca}
                    </Text>
                  </View>
                  {renderizarTagStatus(item.status)}
                </View>

                <View style={styles.cardDatasContainer}>
                  <View style={styles.dataColuna}>
                    <View style={styles.dataLabelLinha}>
                      <Feather name="calendar" size={12} color="#6B7280" />
                      <Text style={styles.dataLabel}>Aplicação</Text>
                    </View>
                    <Text style={styles.dataValor}>{item.dataAplicacao}</Text>
                  </View>

                  <View style={styles.dataDivisor} />

                  <View style={styles.dataColuna}>
                    <View style={styles.dataLabelLinha}>
                      <Feather name="clock" size={12} color="#D97706" />
                      <Text style={styles.dataLabel}>Próxima Dose</Text>
                    </View>
                    <Text style={styles.dataValor}>{item.proximaDose}</Text>
                  </View>
                </View>

                {renderizarObservacaoCard(item.observacoes)}
              </View>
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
            <Text style={styles.tituloPagina}>Vacinas</Text>
            <Text style={styles.subtituloPagina}>
              Controle de vacinação dos cães
            </Text>
          </View>

          <TouchableOpacity
            style={styles.botaoRegistrarTopo}
            onPress={abrirModalVacina}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.botaoRegistrarTexto}>Registrar Vacina</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridKpis}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>EM DIA</Text>
              <View style={styles.kpiIconeVerde}>
                <Feather name="check-circle" size={16} color="#10B981" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{contarPorStatus('Em dia')}</Text>
            <Text style={styles.kpiSub}>Doses atualizadas</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>PENDENTES</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="clock" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValorLaranja}>{contarPorStatus('Pendente')}</Text>
            <Text style={styles.kpiSub}>Próximos 7 dias</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>ATRASADAS</Text>
              <View style={styles.kpiIconeVermelho}>
                <Feather name="alert-triangle" size={16} color="#EF4444" />
              </View>
            </View>
            <Text style={styles.kpiValorVermelho}>{contarPorStatus('Atrasada')}</Text>
            <Text style={styles.kpiSub}>Precisam de atenção</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>REGISTROS</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="shield" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{listaVacinas.length}</Text>
            <Text style={styles.kpiSub}>Total de aplicações</Text>
          </View>
        </View>

        <View style={styles.barraBuscaContainer}>
          <Feather name="search" size={16} color="#9CA3AF" style={styles.iconeBusca} />
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por nome do cão, raça ou vacina..."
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
            style={obterEstiloBotaoFiltro('todas')}
            onPress={() => setFiltroStatus('todas')}
          >
            <Text style={obterEstiloTextoFiltro('todas')}>Todas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('em-dia')}
            onPress={() => setFiltroStatus('em-dia')}
          >
            <Text style={obterEstiloTextoFiltro('em-dia')}>Em dia</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('pendente')}
            onPress={() => setFiltroStatus('pendente')}
          >
            <Text style={obterEstiloTextoFiltro('pendente')}>Pendentes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('atrasada')}
            onPress={() => setFiltroStatus('atrasada')}
          >
            <Text style={obterEstiloTextoFiltro('atrasada')}>Atrasadas</Text>
          </TouchableOpacity>
        </ScrollView>

        {renderizarListagemVacinas()}
      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalVacina}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Registrar Vacina</Text>
                <TouchableOpacity onPress={fecharModalVacina}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Selecione o Cachorro *</Text>
                <View style={styles.gridChipsCaes}>
                  {caesDisponiveis.map(function (cao) {
                    return (
                      <TouchableOpacity
                        key={cao.id}
                        style={obterEstiloChipCaoModal(cao.nome)}
                        onPress={() => setCaoSelecionado(cao.nome)}
                      >
                        <Text style={obterEstiloTextoChipCaoModal(cao.nome)}>
                          {cao.nome}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Nome da Vacina *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: V10, Antirrábica, Gripe Canina..."
                  placeholderTextColor="#9CA3AF"
                  value={nomeVacina}
                  onChangeText={setNomeVacina}
                />
              </View>

              <View style={styles.linhaDatasModal}>
                <View style={styles.colunaDataModal}>
                  <Text style={styles.labelModal}>Data Aplicação *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={dataAplicacao}
                    onChangeText={alterarDataAplicacao}
                  />
                </View>

                <View style={styles.colunaDataModal}>
                  <Text style={styles.labelModal}>Próxima Dose</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={dataProximaDose}
                    onChangeText={alterarDataProximaDose}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModalMultiline}
                  placeholder="Lote, clínica veterinária ou reação..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={observacoes}
                  onChangeText={setObservacoes}
                />
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalVacina}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarNovaVacina}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Vacina</Text>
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
    paddingBottom: 40,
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
  botaoRegistrarTopo: {
    backgroundColor: '#D97706',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
  },
  botaoRegistrarTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  gridKpis: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  kpiCardTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  kpiIconeVerde: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeLaranja: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeVermelho: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValor: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  kpiValorLaranja: {
    fontSize: 24,
    fontWeight: '800',
    color: '#B45309',
  },
  kpiValorVermelho: {
    fontSize: 24,
    fontWeight: '800',
    color: '#EF4444',
  },
  kpiSub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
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
    backgroundColor: '#D97706',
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
  listaVacinasContainer: {
    gap: 12,
  },
  cardVacina: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    padding: 16,
  },
  cardVacinaTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardVacinaTituloGrupo: {
    flex: 1,
    paddingRight: 10,
  },
  cardVacinaNome: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  cardVacinaCao: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 3,
  },
  tagEmDia: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagEmDiaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  tagPendente: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagPendenteTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  tagAtrasada: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagAtrasadaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
  },
  cardDatasContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  dataColuna: {
    flex: 1,
  },
  dataLabelLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 3,
  },
  dataLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  dataValor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  dataDivisor: {
    width: 1,
    height: 28,
    backgroundColor: '#EFECE6',
    marginHorizontal: 12,
  },
  cardObservacao: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 10,
    lineHeight: 17,
  },
  emptyStateCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 24,
    paddingVertical: 44,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyStateIconeBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyStateTitulo: {
    fontFamily: 'serif',
    fontSize: 17,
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
  gridChipsCaes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipCaoModal: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
  },
  chipCaoModalAtivo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  chipCaoModalTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  chipCaoModalTextoAtivo: {
    color: '#D97706',
    fontWeight: '800',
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
  inputModalMultiline: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    minHeight: 80,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#1C1105',
  },
  linhaDatasModal: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  colunaDataModal: {
    flex: 1,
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
