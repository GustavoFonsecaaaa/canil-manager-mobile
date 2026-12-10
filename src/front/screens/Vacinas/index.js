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
    { id: '1', nome: 'Valentina', raca: 'Akita', inicial: 'V' },
    { id: '2', nome: 'Noan', raca: 'Spitz Alemão', inicial: 'N' },
    { id: '3', nome: 'Linda', raca: 'Golden Retriever', inicial: 'L' },
    { id: '4', nome: 'Kira', raca: 'Lulu da Pomerânia', inicial: 'K' },
    { id: '5', nome: 'Thor', raca: 'Pastor Alemão', inicial: 'T' },
    { id: '6', nome: 'Mel', raca: 'Golden Retriever', inicial: 'M' },
  ];

  const [caoSelecionado, setCaoSelecionado] = useState('');
  const [seletorCaoAberto, setSeletorCaoAberto] = useState(false);
  const [buscaCaoModal, setBuscaCaoModal] = useState('');
  const [nomeVacina, setNomeVacina] = useState('');
  const [dataAplicacao, setDataAplicacao] = useState('');
  const [dataProximaDose, setDataProximaDose] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);
  const [editId, setEditId] = useState('');
  const [editCaoNome, setEditCaoNome] = useState('');
  const [editCaoRaca, setEditCaoRaca] = useState('');
  const [editVacinaNome, setEditVacinaNome] = useState('');
  const [editDataAplicacao, setEditDataAplicacao] = useState('');
  const [editDataProximaDose, setEditDataProximaDose] = useState('');
  const [editStatus, setEditStatus] = useState('Em dia');
  const [editObservacoes, setEditObservacoes] = useState('');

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

  function irParaMaternidade() {
    setMenuAberto(false);
    navigation.navigate('Maternidade');
  }

  function irParaRacoes() {
    setMenuAberto(false);
    navigation.navigate('Racoes');
  }

  function abrirModalVacina() {
    setSeletorCaoAberto(false);
    setBuscaCaoModal('');
    setModalVisivel(true);
  }

  function fecharModalVacina() {
    setSeletorCaoAberto(false);
    setBuscaCaoModal('');
    setModalVisivel(false);
  }

  function alternarSeletorCao() {
    if (seletorCaoAberto === true) {
      setSeletorCaoAberto(false);
    } else {
      setSeletorCaoAberto(true);
    }
  }

  function selecionarCaoDropdown(nomeCao) {
    setCaoSelecionado(nomeCao);
    setBuscaCaoModal('');
    setSeletorCaoAberto(false);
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

  function alterarEditDataAplicacao(texto) {
    setEditDataAplicacao(aplicarMascaraData(texto));
  }

  function alterarEditDataProximaDose(texto) {
    setEditDataProximaDose(aplicarMascaraData(texto));
  }

  function abrirModalEditarVacina(item) {
    setEditId(item.id);
    setEditCaoNome(item.caoNome);
    setEditCaoRaca(item.caoRaca);
    setEditVacinaNome(item.vacina);
    setEditDataAplicacao(item.dataAplicacao);
    if (item.proximaDose === 'Em aberto') {
      setEditDataProximaDose('');
    } else {
      setEditDataProximaDose(item.proximaDose);
    }
    setEditStatus(item.status);
    setEditObservacoes(item.observacoes);
    setModalEditarVisivel(true);
  }

  function fecharModalEditarVacina() {
    setModalEditarVisivel(false);
  }

  function salvarEdicaoVacina() {
    const vacinaLimpa = editVacinaNome.trim();
    const aplicacaoLimpa = editDataAplicacao.trim();
    const proximaLimpa = editDataProximaDose.trim();

    if (vacinaLimpa === '') {
      return;
    } else if (aplicacaoLimpa === '') {
      return;
    } else {
      let reforcoFinal = 'Em aberto';
      if (proximaLimpa !== '') {
        reforcoFinal = proximaLimpa;
      }

      const listaAtualizada = [];
      for (let i = 0; i < listaVacinas.length; i++) {
        const atual = listaVacinas[i];
        if (atual.id === editId) {
          listaAtualizada.push({
            id: atual.id,
            vacina: vacinaLimpa,
            caoNome: atual.caoNome,
            caoRaca: atual.caoRaca,
            dataAplicacao: aplicacaoLimpa,
            proximaDose: reforcoFinal,
            status: editStatus,
            observacoes: editObservacoes.trim(),
          });
        } else {
          listaAtualizada.push(atual);
        }
      }

      setListaVacinas(listaAtualizada);
      setModalEditarVisivel(false);
    }
  }

  function abrirConfirmacaoExclusaoVacina() {
    setModalEditarVisivel(false);
    setModalExcluirVisivel(true);
  }

  function cancelarExclusaoVacina() {
    setModalExcluirVisivel(false);
  }

  function confirmarExclusaoVacina() {
    const listaRestante = [];
    for (let i = 0; i < listaVacinas.length; i++) {
      if (listaVacinas[i].id !== editId) {
        listaRestante.push(listaVacinas[i]);
      }
    }
    setListaVacinas(listaRestante);
    setModalExcluirVisivel(false);
  }

  function obterEstiloStatusEdit(opcao) {
    if (editStatus === opcao) {
      return [styles.opcaoStatusBotao, styles.opcaoStatusBotaoAtivo];
    } else {
      return styles.opcaoStatusBotao;
    }
  }

  function obterEstiloTextoStatusEdit(opcao) {
    if (editStatus === opcao) {
      return [styles.opcaoStatusTexto, styles.opcaoStatusTextoAtivo];
    } else {
      return styles.opcaoStatusTexto;
    }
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

    if (caoSelecionado === '') {
      return;
    } else if (vacinaLimpa === '') {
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
      setCaoSelecionado('');
      setSeletorCaoAberto(false);
      setBuscaCaoModal('');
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

  function obterTextoSeletorCao() {
    if (caoSelecionado === '') {
      return 'Selecione um cachorro...';
    } else {
      return caoSelecionado + ' • ' + obterRacaDoCao(caoSelecionado);
    }
  }

  function obterEstiloTextoSeletorCao() {
    if (caoSelecionado === '') {
      return styles.seletorPlaceholderTexto;
    } else {
      return styles.seletorValorTexto;
    }
  }

  function renderizarIconeChevronSeletor() {
    if (seletorCaoAberto === true) {
      return <Feather name="chevron-up" size={18} color="#6B7280" />;
    } else {
      return <Feather name="chevron-down" size={18} color="#6B7280" />;
    }
  }

  function filtrarCaesDropdown() {
    const termo = buscaCaoModal.trim().toLowerCase();
    const filtrados = [];

    for (let i = 0; i < caesDisponiveis.length; i++) {
      const cao = caesDisponiveis[i];
      if (termo === '') {
        filtrados.push(cao);
      } else {
        const nomeMin = cao.nome.toLowerCase();
        const racaMin = cao.raca.toLowerCase();
        if (nomeMin.includes(termo)) {
          filtrados.push(cao);
        } else if (racaMin.includes(termo)) {
          filtrados.push(cao);
        }
      }
    }

    return filtrados;
  }

  function renderizarCheckItemDropdown(nomeCao) {
    if (caoSelecionado === nomeCao) {
      return <Feather name="check" size={16} color="#D97706" />;
    } else {
      return null;
    }
  }

  function obterEstiloItemDropdown(nomeCao) {
    if (caoSelecionado === nomeCao) {
      return [styles.dropdownItemCao, styles.dropdownItemCaoAtivo];
    } else {
      return styles.dropdownItemCao;
    }
  }

  function renderizarListaItensDropdown() {
    const caesFiltrados = filtrarCaesDropdown();

    if (caesFiltrados.length === 0) {
      return (
        <View style={styles.dropdownVazio}>
          <Text style={styles.dropdownVazioTexto}>Nenhum cachorro encontrado</Text>
        </View>
      );
    } else {
      return caesFiltrados.map(function (cao) {
        return (
          <TouchableOpacity
            key={cao.id}
            style={obterEstiloItemDropdown(cao.nome)}
            onPress={() => selecionarCaoDropdown(cao.nome)}
            activeOpacity={0.75}
          >
            <View style={styles.dropdownAvatarBox}>
              <Text style={styles.dropdownAvatarTexto}>{cao.inicial}</Text>
            </View>
            <View style={styles.dropdownInfoCao}>
              <Text style={styles.dropdownNomeCao}>{cao.nome}</Text>
              <Text style={styles.dropdownRacaCao}>{cao.raca}</Text>
            </View>
            {renderizarCheckItemDropdown(cao.nome)}
          </TouchableOpacity>
        );
      });
    }
  }

  function renderizarPainelSeletorCao() {
    if (seletorCaoAberto === true) {
      return (
        <View style={styles.dropdownPainel}>
          <View style={styles.dropdownBuscaContainer}>
            <Feather name="search" size={14} color="#9CA3AF" style={styles.dropdownBuscaIcone} />
            <TextInput
              style={styles.dropdownBuscaInput}
              placeholder="Buscar cachorro pelo nome..."
              placeholderTextColor="#9CA3AF"
              value={buscaCaoModal}
              onChangeText={setBuscaCaoModal}
            />
          </View>
          <ScrollView
            style={styles.dropdownScrollLista}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            {renderizarListaItensDropdown()}
          </ScrollView>
        </View>
      );
    } else {
      return null;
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
          <TouchableOpacity style={styles.menuItem} onPress={irParaMaternidade}>
            <Text style={styles.menuItemTexto}>Maternidade</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItemAtivo} onPress={alternarMenu}>
            <Text style={styles.menuItemTextoAtivo}>Vacinas</Text>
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
              <TouchableOpacity
                key={item.id}
                style={styles.cardVacina}
                onPress={() => abrirModalEditarVacina(item)}
                activeOpacity={0.8}
              >
                <View style={styles.cardVacinaTopo}>
                  <View style={styles.cardVacinaTituloGrupo}>
                    <Text style={styles.cardVacinaNome}>{item.vacina}</Text>
                    <Text style={styles.cardVacinaCao}>
                      {item.caoNome} • {item.caoRaca}
                    </Text>
                  </View>
                  <View style={styles.cardVacinaTopoDireita}>
                    {renderizarTagStatus(item.status)}
                    <Feather name="edit-2" size={14} color="#9CA3AF" />
                  </View>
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
                <TouchableOpacity
                  style={styles.botaoSeletorCao}
                  onPress={alternarSeletorCao}
                  activeOpacity={0.8}
                >
                  <Text style={obterEstiloTextoSeletorCao()} numberOfLines={1}>
                    {obterTextoSeletorCao()}
                  </Text>
                  {renderizarIconeChevronSeletor()}
                </TouchableOpacity>
                {renderizarPainelSeletorCao()}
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

      <Modal
        visible={modalEditarVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalEditarVacina}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Editar Vacina</Text>
                <TouchableOpacity onPress={fecharModalEditarVacina}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Cachorro</Text>
                <View style={styles.inputSomenteLeitura}>
                  <Text style={styles.inputSomenteLeituraTexto}>
                    {editCaoNome} • {editCaoRaca}
                  </Text>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Nome da Vacina *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: V10, Antirrábica..."
                  placeholderTextColor="#9CA3AF"
                  value={editVacinaNome}
                  onChangeText={setEditVacinaNome}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Status *</Text>
                <View style={styles.linhaStatusModal}>
                  <TouchableOpacity
                    style={obterEstiloStatusEdit('Em dia')}
                    onPress={() => setEditStatus('Em dia')}
                  >
                    <Text style={obterEstiloTextoStatusEdit('Em dia')}>Em dia</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusEdit('Pendente')}
                    onPress={() => setEditStatus('Pendente')}
                  >
                    <Text style={obterEstiloTextoStatusEdit('Pendente')}>Pendente</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusEdit('Atrasada')}
                    onPress={() => setEditStatus('Atrasada')}
                  >
                    <Text style={obterEstiloTextoStatusEdit('Atrasada')}>Atrasada</Text>
                  </TouchableOpacity>
                </View>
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
                    value={editDataAplicacao}
                    onChangeText={alterarEditDataAplicacao}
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
                    value={editDataProximaDose}
                    onChangeText={alterarEditDataProximaDose}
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
                  value={editObservacoes}
                  onChangeText={setEditObservacoes}
                />
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalEditarVacina}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarEdicaoVacina}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Alterações</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.botaoExcluirRegistro}
                onPress={abrirConfirmacaoExclusaoVacina}
                activeOpacity={0.8}
              >
                <Feather name="trash-2" size={14} color="#EF4444" />
                <Text style={styles.botaoExcluirRegistroTexto}>Excluir Registro</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalExcluirVisivel}
        transparent
        animationType="fade"
        onRequestClose={cancelarExclusaoVacina}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCardCentralizado}>
            <View style={styles.iconeAlertaCirculo}>
              <Feather name="alert-circle" size={24} color="#EF4444" />
            </View>
            <Text style={styles.modalTitulo}>Excluir Vacina</Text>
            <Text style={styles.modalSubtituloConfirmacao}>
              Tem certeza que deseja excluir o registro de {editVacinaNome} ({editCaoNome})?
            </Text>

            <View style={styles.modalBotoesLinha}>
              <TouchableOpacity
                style={styles.botaoCancelarModal}
                onPress={cancelarExclusaoVacina}
              >
                <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoConfirmarExclusao}
                onPress={confirmarExclusaoVacina}
              >
                <Text style={styles.botaoSalvarModalTexto}>Sim, excluir</Text>
              </TouchableOpacity>
            </View>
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
  cardVacinaTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  botaoSeletorCao: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    height: 44,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seletorPlaceholderTexto: {
    fontSize: 13,
    color: '#9CA3AF',
    flex: 1,
    marginRight: 8,
  },
  seletorValorTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1105',
    flex: 1,
    marginRight: 8,
  },
  dropdownPainel: {
    maxHeight: 200,
    backgroundColor: '#F8F5F0',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    marginTop: 6,
    overflow: 'hidden',
  },
  dropdownBuscaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
    paddingHorizontal: 12,
    height: 40,
  },
  dropdownBuscaIcone: {
    marginRight: 8,
  },
  dropdownBuscaInput: {
    flex: 1,
    height: '100%',
    fontSize: 12,
    color: '#1C1105',
  },
  dropdownScrollLista: {
    maxHeight: 158,
  },
  dropdownItemCao: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
  },
  dropdownItemCaoAtivo: {
    backgroundColor: '#FEF3C7',
  },
  dropdownAvatarBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  dropdownAvatarTexto: {
    fontSize: 13,
    fontWeight: '800',
    color: '#D97706',
  },
  dropdownInfoCao: {
    flex: 1,
    paddingRight: 8,
  },
  dropdownNomeCao: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  dropdownRacaCao: {
    fontSize: 11,
    color: '#6B7280',
  },
  dropdownVazio: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  dropdownVazioTexto: {
    fontSize: 12,
    color: '#6B7280',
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
  inputSomenteLeitura: {
    backgroundColor: '#EFECE6',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    height: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  inputSomenteLeituraTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
  },
  linhaStatusModal: {
    flexDirection: 'row',
    gap: 8,
  },
  opcaoStatusBotao: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  opcaoStatusBotaoAtivo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  opcaoStatusTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  opcaoStatusTextoAtivo: {
    color: '#D97706',
    fontWeight: '800',
  },
  botaoExcluirRegistro: {
    marginTop: 12,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botaoExcluirRegistroTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#EF4444',
  },
  modalCardCentralizado: {
    backgroundColor: '#F8F5F0',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
  },
  iconeAlertaCirculo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalSubtituloConfirmacao: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 14,
  },
  botaoConfirmarExclusao: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
