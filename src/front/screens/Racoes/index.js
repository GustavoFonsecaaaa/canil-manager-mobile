import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import {
  racoesApi,
  extrairMensagemErro,
  converterDataBrParaIso,
  converterDataIsoParaBr,
} from '../../services/api';

export default function RacoesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [busca, setBusca] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('todas');
  const [modalNovoVisivel, setModalNovoVisivel] = useState(false);
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroTela, setErroTela] = useState('');

  const [listaRacoes, setListaRacoes] = useState([]);
  const [sacoAbertoAtual, setSacoAbertoAtual] = useState(null);

  const [novaMarca, setNovaMarca] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('Adulto');
  const [novoPesoSacoKg, setNovoPesoSacoKg] = useState('15');
  const [novasUnidades, setNovasUnidades] = useState('1');
  const [novaDataCompra, setNovaDataCompra] = useState('');

  const [editId, setEditId] = useState('');
  const [editMarca, setEditMarca] = useState('');
  const [editCategoria, setEditCategoria] = useState('Adulto');
  const [editPesoSacoKg, setEditPesoSacoKg] = useState('15');
  const [editUnidades, setEditUnidades] = useState('0');
  const [editDataCompra, setEditDataCompra] = useState('');

  function obterDataHojeIso() {
    const hoje = new Date();
    const ano = String(hoje.getFullYear());
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return ano + '-' + mes + '-' + dia;
  }

  async function carregarDados(ehRefresh) {
    if (ehRefresh === true) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErroTela('');

    try {
      const [respRacoes, respConsumo] = await Promise.all([
        racoesApi.listar(),
        racoesApi.listarConsumo(),
      ]);

      if (Array.isArray(respRacoes.data)) {
        const mapeadas = [];
        for (let i = 0; i < respRacoes.data.length; i++) {
          const r = respRacoes.data[i];
          const pesoNum = Number(r.peso_saco_kg);
          const unidNum = Number(r.unidades);
          let dataBr = 'Não informada';
          if (r.data_compra) {
            dataBr = converterDataIsoParaBr(r.data_compra);
          }

          mapeadas.push({
            id: String(r.id),
            marca: String(r.marca),
            categoria: String(r.tipo),
            pesoSacoKg: pesoNum,
            unidades: unidNum,
            quantidadeKg: Math.round(pesoNum * unidNum * 10) / 10,
            dataCompra: dataBr,
          });
        }
        setListaRacoes(mapeadas);
      }

      if (Array.isArray(respConsumo.data)) {
        let abertoEncontrado = null;
        for (let i = 0; i < respConsumo.data.length; i++) {
          const c = respConsumo.data[i];
          if (!c.data_fim) {
            if (abertoEncontrado === null) {
              abertoEncontrado = {
                id: String(c.id),
                marca: String(c.marca),
                tipo: String(c.tipo),
                pesoKg: Number(c.peso_kg),
                dataAbertura: converterDataIsoParaBr(c.data_abertura),
              };
            }
          }
        }
        setSacoAbertoAtual(abertoEncontrado);
      }
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível carregar o estoque de rações.');
      setErroTela(msg);
    }

    setCarregando(false);
    setAtualizando(false);
  }

  useEffect(function () {
    carregarDados(false);

    const removerListener = navigation.addListener('focus', function () {
      carregarDados(false);
    });

    return removerListener;
  }, [navigation]);

  function irParaPerfil() {
    navigation.navigate('Perfil');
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

  function converterNumeroDecimal(valorTexto) {
    const normalizado = String(valorTexto).replace(',', '.').trim();
    const convertido = parseFloat(normalizado);
    if (isNaN(convertido)) {
      return 0;
    } else if (convertido < 0) {
      return 0;
    } else {
      return convertido;
    }
  }

  function obterStatusRacao(item) {
    if (item.unidades <= 0) {
      return 'Esgotada';
    } else if (item.unidades <= 3) {
      return 'Estoque Baixo';
    } else {
      return 'Em Estoque';
    }
  }

  function calcularPercentualEstoque(item) {
    let percentual = Math.round((item.unidades / 10) * 100);
    if (percentual > 100) {
      percentual = 100;
    } else if (percentual < 0) {
      percentual = 0;
    }
    return percentual;
  }

  function calcularTotalKg() {
    let total = 0;
    for (let i = 0; i < listaRacoes.length; i++) {
      total = total + listaRacoes[i].quantidadeKg;
    }
    return Math.round(total * 10) / 10;
  }

  function calcularTotalSacos() {
    let totalSacos = 0;
    for (let i = 0; i < listaRacoes.length; i++) {
      totalSacos = totalSacos + listaRacoes[i].unidades;
    }
    return totalSacos;
  }

  function contarAlertasEstoque() {
    let total = 0;
    for (let i = 0; i < listaRacoes.length; i++) {
      const status = obterStatusRacao(listaRacoes[i]);
      if (status === 'Estoque Baixo') {
        total = total + 1;
      } else if (status === 'Esgotada') {
        total = total + 1;
      }
    }
    return total;
  }

  function abrirModalNovaRacao() {
    setModalNovoVisivel(true);
  }

  function fecharModalNovaRacao() {
    if (salvando === true) {
      return;
    }
    setModalNovoVisivel(false);
  }

  async function salvarNovaRacao() {
    if (salvando === true) {
      return;
    }
    const marcaLimpa = novaMarca.trim();
    if (marcaLimpa === '') {
      Alert.alert('Atenção', 'Informe o nome ou marca da ração.');
      return;
    } else {
      setSalvando(true);
      try {
        let pesoNum = converterNumeroDecimal(novoPesoSacoKg);
        if (pesoNum <= 0) {
          pesoNum = 15;
        }
        let unidNum = parseInt(novasUnidades, 10);
        if (isNaN(unidNum)) {
          unidNum = 0;
        }

        let dataIso = null;
        if (novaDataCompra.trim().length === 10) {
          dataIso = converterDataBrParaIso(novaDataCompra.trim());
        }

        await racoesApi.cadastrar({
          marca: marcaLimpa,
          tipo: novaCategoria,
          peso_saco_kg: pesoNum,
          unidades: unidNum,
          data_compra: dataIso,
        });

        setNovaMarca('');
        setNovaCategoria('Adulto');
        setNovoPesoSacoKg('15');
        setNovasUnidades('1');
        setNovaDataCompra('');
        setModalNovoVisivel(false);
        await carregarDados(false);
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível cadastrar a ração.');
        Alert.alert('Erro', msg);
      }
      setSalvando(false);
    }
  }

  function abrirModalEditarRacao(item) {
    setEditId(item.id);
    setEditMarca(item.marca);
    setEditCategoria(item.categoria);
    setEditPesoSacoKg(String(item.pesoSacoKg));
    setEditUnidades(String(item.unidades));
    if (item.dataCompra === 'Não informada') {
      setEditDataCompra('');
    } else {
      setEditDataCompra(item.dataCompra);
    }
    setModalEditarVisivel(true);
  }

  function fecharModalEditarRacao() {
    if (salvando === true) {
      return;
    }
    setModalEditarVisivel(false);
  }

  function ajustarUnidadesEdit(delta) {
    let atual = parseInt(editUnidades, 10);
    if (isNaN(atual)) {
      atual = 0;
    }
    let novoValor = atual + delta;
    if (novoValor < 0) {
      novoValor = 0;
    }
    setEditUnidades(String(novoValor));
  }

  async function abrirSacoParaConsumo() {
    if (salvando === true) {
      return;
    }
    let atual = parseInt(editUnidades, 10);
    if (isNaN(atual)) {
      atual = 0;
    }
    if (atual <= 0) {
      Alert.alert('Estoque vazio', 'Não há sacos disponíveis desta ração para abrir.');
      return;
    }

    setSalvando(true);
    try {
      const novasUnid = atual - 1;
      let pesoNum = converterNumeroDecimal(editPesoSacoKg);
      if (pesoNum <= 0) {
        pesoNum = 15;
      }

      let dataIso = null;
      if (editDataCompra.trim().length === 10) {
        dataIso = converterDataBrParaIso(editDataCompra.trim());
      }

      await racoesApi.abrirSaco({
        marca: editMarca.trim(),
        tipo: editCategoria,
        peso_kg: pesoNum,
        data_abertura: obterDataHojeIso(),
      });

      await racoesApi.atualizar(editId, {
        marca: editMarca.trim(),
        tipo: editCategoria,
        peso_saco_kg: pesoNum,
        unidades: novasUnid,
        data_compra: dataIso,
      });

      setModalEditarVisivel(false);
      await carregarDados(false);
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível registrar a abertura do saco.');
      Alert.alert('Erro', msg);
    }
    setSalvando(false);
  }

  async function finalizarSacoAberto() {
    if (sacoAbertoAtual === null) {
      return;
    }
    if (salvando === true) {
      return;
    }
    setSalvando(true);
    try {
      await racoesApi.fecharSaco(sacoAbertoAtual.id, obterDataHojeIso());
      await carregarDados(false);
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível finalizar o saco aberto.');
      Alert.alert('Erro', msg);
    }
    setSalvando(false);
  }

  async function salvarEdicaoRacao() {
    if (salvando === true) {
      return;
    }
    const marcaLimpa = editMarca.trim();
    if (marcaLimpa === '') {
      Alert.alert('Atenção', 'Informe a marca da ração.');
      return;
    } else {
      setSalvando(true);
      try {
        let pesoNum = converterNumeroDecimal(editPesoSacoKg);
        if (pesoNum <= 0) {
          pesoNum = 15;
        }
        let unidNum = parseInt(editUnidades, 10);
        if (isNaN(unidNum)) {
          unidNum = 0;
        }

        let dataIso = null;
        if (editDataCompra.trim().length === 10) {
          dataIso = converterDataBrParaIso(editDataCompra.trim());
        }

        await racoesApi.atualizar(editId, {
          marca: marcaLimpa,
          tipo: editCategoria,
          peso_saco_kg: pesoNum,
          unidades: unidNum,
          data_compra: dataIso,
        });

        setModalEditarVisivel(false);
        await carregarDados(false);
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível atualizar a ração.');
        Alert.alert('Erro', msg);
      }
      setSalvando(false);
    }
  }

  function abrirConfirmacaoExclusao() {
    setModalEditarVisivel(false);
    setModalExcluirVisivel(true);
  }

  function cancelarExclusao() {
    setModalExcluirVisivel(false);
  }

  async function confirmarExclusao() {
    if (salvando === true) {
      return;
    }
    setSalvando(true);
    try {
      await racoesApi.excluir(editId);
      setModalExcluirVisivel(false);
      await carregarDados(false);
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível excluir a ração.');
      Alert.alert('Erro', msg);
    }
    setSalvando(false);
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

  function obterEstiloCategoriaModal(valorAtual, opcao) {
    if (valorAtual === opcao) {
      return [styles.opcaoCategoriaBotao, styles.opcaoCategoriaBotaoAtivo];
    } else {
      return styles.opcaoCategoriaBotao;
    }
  }

  function obterEstiloTextoCategoriaModal(valorAtual, opcao) {
    if (valorAtual === opcao) {
      return [styles.opcaoCategoriaTexto, styles.opcaoCategoriaTextoAtivo];
    } else {
      return styles.opcaoCategoriaTexto;
    }
  }

  function obterCorBarraProgresso(status) {
    if (status === 'Em Estoque') {
      return '#10B981';
    } else if (status === 'Estoque Baixo') {
      return '#D97706';
    } else {
      return '#EF4444';
    }
  }

  function renderizarTagStatus(status) {
    if (status === 'Em Estoque') {
      return (
        <View style={styles.tagEmEstoque}>
          <Text style={styles.tagEmEstoqueTexto}>Em Estoque</Text>
        </View>
      );
    } else if (status === 'Estoque Baixo') {
      return (
        <View style={styles.tagEstoqueBaixo}>
          <Text style={styles.tagEstoqueBaixoTexto}>Estoque Baixo</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.tagEsgotada}>
          <Text style={styles.tagEsgotadaTexto}>Esgotada</Text>
        </View>
      );
    }
  }

  function renderizarDestaqueSacoAberto() {
    if (sacoAbertoAtual === null) {
      return null;
    } else {
      return (
        <View style={styles.cardSacoAberto}>
          <View style={styles.sacoAbertoInfo}>
            <View style={styles.sacoAbertoBadge}>
              <Text style={styles.sacoAbertoBadgeTexto}>EM USO AGORA</Text>
            </View>
            <Text style={styles.sacoAbertoMarca}>{sacoAbertoAtual.marca}</Text>
            <Text style={styles.sacoAbertoSub}>
              {sacoAbertoAtual.tipo} • {sacoAbertoAtual.pesoKg} kg • Aberto em {sacoAbertoAtual.dataAbertura}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.botaoFinalizarSaco}
            onPress={finalizarSacoAberto}
            disabled={salvando}
            activeOpacity={0.85}
          >
            <Text style={styles.botaoFinalizarSacoTexto}>Finalizar</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  function renderizarBannerErro() {
    if (erroTela !== '') {
      return (
        <View style={styles.bannerErro}>
          <Text style={styles.bannerErroTexto}>{erroTela}</Text>
        </View>
      );
    } else {
      return null;
    }
  }

  function filtrarRacoes() {
    const termo = busca.trim().toLowerCase();
    const resultado = [];

    for (let i = 0; i < listaRacoes.length; i++) {
      const item = listaRacoes[i];
      const status = obterStatusRacao(item);
      let passaFiltro = false;

      if (filtroAtivo === 'todas') {
        passaFiltro = true;
      } else if (filtroAtivo === 'em-estoque') {
        if (status === 'Em Estoque') {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'baixo') {
        if (status === 'Estoque Baixo') {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'esgotada') {
        if (status === 'Esgotada') {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'adulto') {
        if (item.categoria.toLowerCase().includes('adulto')) {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'filhote') {
        if (item.categoria.toLowerCase().includes('filhote')) {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'senior') {
        if (item.categoria.toLowerCase().includes('sênior')) {
          passaFiltro = true;
        }
      }

      let passaBusca = false;
      if (termo === '') {
        passaBusca = true;
      } else {
        const marcaMin = item.marca.toLowerCase();
        const catMin = item.categoria.toLowerCase();
        if (marcaMin.includes(termo)) {
          passaBusca = true;
        } else if (catMin.includes(termo)) {
          passaBusca = true;
        }
      }

      if (passaFiltro === true) {
        if (passaBusca === true) {
          resultado.push(item);
        }
      }
    }

    return resultado;
  }

  function renderizarListagemRacoes() {
    if (carregando === true) {
      return (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#D97706" />
          <Text style={styles.loadingTexto}>Carregando estoque...</Text>
        </View>
      );
    } else {
      const itensFiltrados = filtrarRacoes();

      if (itensFiltrados.length === 0) {
        return (
          <View style={styles.emptyStateCard}>
            <View style={styles.emptyStateIconeBox}>
              <Feather name="package" size={22} color="#6B7280" />
            </View>
            <Text style={styles.emptyStateTitulo}>Nenhuma ração encontrada</Text>
            <Text style={styles.emptyStateSubtitulo}>
              Cadastre uma nova ração ou ajuste os filtros selecionados.
            </Text>
          </View>
        );
      } else {
        return (
          <View style={styles.listaRacoesContainer}>
            {itensFiltrados.map(function (item) {
              const status = obterStatusRacao(item);
              const percentual = calcularPercentualEstoque(item);
              const corBarra = obterCorBarraProgresso(status);

              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.cardRacao}
                  onPress={() => abrirModalEditarRacao(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardRacaoTopo}>
                    <View style={styles.cardRacaoTituloGrupo}>
                      <Text style={styles.cardRacaoMarca}>{item.marca}</Text>
                      <Text style={styles.cardRacaoCategoria}>
                        {item.categoria} • Saco de {item.pesoSacoKg} kg
                      </Text>
                    </View>

                    <View style={styles.cardRacaoTopoDireita}>
                      {renderizarTagStatus(status)}
                      <Feather name="edit-2" size={14} color="#9CA3AF" />
                    </View>
                  </View>

                  <View style={styles.estoqueBarraBloco}>
                    <View style={styles.estoqueValoresLinha}>
                      <Text style={styles.estoqueKgDestaque}>
                        {item.quantidadeKg} kg{' '}
                        <Text style={styles.estoqueKgSub}>({item.unidades} sacos)</Text>
                      </Text>
                      <Text style={styles.estoqueMinimoTexto}>
                        Compra: {item.dataCompra}
                      </Text>
                    </View>

                    <View style={styles.barraFundo}>
                      <View
                        style={[
                          styles.barraPreenchimento,
                          { width: String(percentual) + '%', backgroundColor: corBarra },
                        ]}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      }
    }
  }

  return (
    <View style={styles.safeArea}>
      <View style={[styles.headerMobile, { paddingTop: insets.top + 10 }]}>
        <View style={styles.espacadorEsquerdo} />

        <Text style={styles.logoTexto}>
          Canil<Text style={styles.logoDestaque}>Manager</Text>
        </Text>

        <TouchableOpacity
          style={styles.botaoPerfilTopo}
          onPress={irParaPerfil}
          activeOpacity={0.75}
        >
          <Feather name="user" size={18} color="#1C1105" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => carregarDados(true)}
            colors={['#D97706']}
            tintColor="#D97706"
          />
        }
      >
        <View style={styles.topoPaginaLinha}>
          <View style={styles.topoTextos}>
            <Text style={styles.tituloPagina}>Rações</Text>
            <Text style={styles.subtituloPagina}>
              Controle de estoque de ração
            </Text>
          </View>

          <TouchableOpacity
            style={styles.botaoCadastrarTopo}
            onPress={abrirModalNovaRacao}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.botaoCadastrarTexto}>Cadastrar Ração</Text>
          </TouchableOpacity>
        </View>

        {renderizarBannerErro()}

        <View style={styles.gridKpis}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>TOTAL EM KG</Text>
              <View style={styles.kpiIconeVerde}>
                <Feather name="package" size={16} color="#10B981" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularTotalKg()} kg</Text>
            <Text style={styles.kpiSub}>Peso total disponível</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>TOTAL SACOS</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="archive" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularTotalSacos()}</Text>
            <Text style={styles.kpiSub}>{listaRacoes.length} tipos cadastrados</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>ESTOQUE BAIXO</Text>
              <View style={styles.kpiIconeVermelho}>
                <Feather name="alert-triangle" size={16} color="#EF4444" />
              </View>
            </View>
            <Text style={styles.kpiValorAlerta}>{contarAlertasEstoque()}</Text>
            <Text style={styles.kpiSub}>3 ou menos sacos</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>MARCAS</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="tag" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{listaRacoes.length}</Text>
            <Text style={styles.kpiSub}>Itens no estoque</Text>
          </View>
        </View>

        {renderizarDestaqueSacoAberto()}

        <View style={styles.barraBuscaContainer}>
          <Feather name="search" size={16} color="#9CA3AF" style={styles.iconeBusca} />
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por marca ou categoria..."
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
            onPress={() => setFiltroAtivo('todas')}
          >
            <Text style={obterEstiloTextoFiltro('todas')}>Todas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('em-estoque')}
            onPress={() => setFiltroAtivo('em-estoque')}
          >
            <Text style={obterEstiloTextoFiltro('em-estoque')}>Em Estoque</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('baixo')}
            onPress={() => setFiltroAtivo('baixo')}
          >
            <Text style={obterEstiloTextoFiltro('baixo')}>Estoque Baixo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('esgotada')}
            onPress={() => setFiltroAtivo('esgotada')}
          >
            <Text style={obterEstiloTextoFiltro('esgotada')}>Esgotada</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('adulto')}
            onPress={() => setFiltroAtivo('adulto')}
          >
            <Text style={obterEstiloTextoFiltro('adulto')}>Adulto</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('filhote')}
            onPress={() => setFiltroAtivo('filhote')}
          >
            <Text style={obterEstiloTextoFiltro('filhote')}>Filhote</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('senior')}
            onPress={() => setFiltroAtivo('senior')}
          >
            <Text style={obterEstiloTextoFiltro('senior')}>Sênior</Text>
          </TouchableOpacity>
        </ScrollView>

        {renderizarListagemRacoes()}
      </ScrollView>

      <Modal
        visible={modalNovoVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalNovaRacao}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Cadastrar Ração</Text>
                <TouchableOpacity onPress={fecharModalNovaRacao}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Nome / Marca da Ração *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: Premier Fórmula, Royal Canin..."
                  placeholderTextColor="#9CA3AF"
                  value={novaMarca}
                  onChangeText={setNovaMarca}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Categoria / Tipo *</Text>
                <View style={styles.linhaCategoriaModal}>
                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(novaCategoria, 'Adulto')}
                    onPress={() => setNovaCategoria('Adulto')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(novaCategoria, 'Adulto')}>
                      Adulto
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(novaCategoria, 'Filhote')}
                    onPress={() => setNovaCategoria('Filhote')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(novaCategoria, 'Filhote')}>
                      Filhote
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(novaCategoria, 'Sênior')}
                    onPress={() => setNovaCategoria('Sênior')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(novaCategoria, 'Sênior')}>
                      Sênior
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.linhaDuplaModal}>
                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Peso do Saco (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="Ex: 15"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={novoPesoSacoKg}
                    onChangeText={setNovoPesoSacoKg}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Qtd. de Sacos *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="Ex: 4"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={novasUnidades}
                    onChangeText={setNovasUnidades}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Data da Compra</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={novaDataCompra}
                  onChangeText={function (t) {
                    setNovaDataCompra(aplicarMascaraData(t));
                  }}
                />
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalNovaRacao}
                  disabled={salvando}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarNovaRacao}
                  disabled={salvando}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Ração</Text>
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
        onRequestClose={fecharModalEditarRacao}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Editar Ração</Text>
                <TouchableOpacity onPress={fecharModalEditarRacao}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.caixaBaixaRapida}>
                <Text style={styles.baixaRapidaTitulo}>MOVIMENTAÇÃO RÁPIDA DE SACOS</Text>
                <View style={styles.baixaRapidaLinha}>
                  <TouchableOpacity
                    style={styles.botaoBaixaMenos}
                    onPress={() => ajustarUnidadesEdit(-1)}
                    activeOpacity={0.8}
                  >
                    <Feather name="minus" size={13} color="#EF4444" />
                    <Text style={styles.botaoBaixaMenosTexto}>1 Saco</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoReporSaco}
                    onPress={() => ajustarUnidadesEdit(1)}
                    activeOpacity={0.8}
                  >
                    <Feather name="plus" size={13} color="#10B981" />
                    <Text style={styles.botaoReporSacoTexto}>1 Saco</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoAbrirSaco}
                    onPress={abrirSacoParaConsumo}
                    disabled={salvando}
                    activeOpacity={0.8}
                  >
                    <Feather name="box" size={13} color="#D97706" />
                    <Text style={styles.botaoAbrirSacoTexto}>Abrir Saco</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Nome / Marca da Ração *</Text>
                <TextInput
                  style={styles.inputModal}
                  value={editMarca}
                  onChangeText={setEditMarca}
                />
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Categoria / Tipo *</Text>
                <View style={styles.linhaCategoriaModal}>
                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(editCategoria, 'Adulto')}
                    onPress={() => setEditCategoria('Adulto')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(editCategoria, 'Adulto')}>
                      Adulto
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(editCategoria, 'Filhote')}
                    onPress={() => setEditCategoria('Filhote')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(editCategoria, 'Filhote')}>
                      Filhote
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloCategoriaModal(editCategoria, 'Sênior')}
                    onPress={() => setEditCategoria('Sênior')}
                  >
                    <Text style={obterEstiloTextoCategoriaModal(editCategoria, 'Sênior')}>
                      Sênior
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.linhaDuplaModal}>
                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Peso do Saco (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    keyboardType="numeric"
                    value={editPesoSacoKg}
                    onChangeText={setEditPesoSacoKg}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Qtd. de Sacos *</Text>
                  <TextInput
                    style={styles.inputModal}
                    keyboardType="numeric"
                    value={editUnidades}
                    onChangeText={setEditUnidades}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Data da Compra</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={editDataCompra}
                  onChangeText={function (t) {
                    setEditDataCompra(aplicarMascaraData(t));
                  }}
                />
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalEditarRacao}
                  disabled={salvando}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarEdicaoRacao}
                  disabled={salvando}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Alterações</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.botaoExcluirRegistro}
                onPress={abrirConfirmacaoExclusao}
                activeOpacity={0.8}
              >
                <Feather name="trash-2" size={14} color="#EF4444" />
                <Text style={styles.botaoExcluirRegistroTexto}>Excluir Ração</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalExcluirVisivel}
        transparent
        animationType="fade"
        onRequestClose={cancelarExclusao}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCardCentralizado}>
            <View style={styles.iconeAlertaCirculo}>
              <Feather name="alert-circle" size={24} color="#EF4444" />
            </View>
            <Text style={styles.modalTitulo}>Remover Ração</Text>
            <Text style={styles.modalSubtituloConfirmacao}>
              Tem certeza que deseja remover {editMarca} do estoque?
            </Text>

            <View style={styles.modalBotoesLinha}>
              <TouchableOpacity
                style={styles.botaoCancelarModal}
                onPress={cancelarExclusao}
                disabled={salvando}
              >
                <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoConfirmarExclusao}
                onPress={confirmarExclusao}
                disabled={salvando}
              >
                <Text style={styles.botaoSalvarModalTexto}>Sim, remover</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  espacadorEsquerdo: {
    width: 40,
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
  botaoPerfilTopo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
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
  botaoCadastrarTopo: {
    backgroundColor: '#D97706',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    gap: 6,
  },
  botaoCadastrarTexto: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  bannerErro: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  bannerErroTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#991B1B',
    textAlign: 'center',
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
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  kpiValorAlerta: {
    fontSize: 22,
    fontWeight: '800',
    color: '#B45309',
  },
  kpiSub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  cardSacoAberto: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#D97706',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sacoAbertoInfo: {
    flex: 1,
    paddingRight: 10,
  },
  sacoAbertoBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#D97706',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  sacoAbertoBadgeTexto: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sacoAbertoMarca: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1C1105',
  },
  sacoAbertoSub: {
    fontSize: 11,
    color: '#3C240B',
    marginTop: 2,
  },
  botaoFinalizarSaco: {
    backgroundColor: '#1C1105',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  botaoFinalizarSacoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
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
  loadingBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  },
  loadingTexto: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  listaRacoesContainer: {
    gap: 12,
  },
  cardRacao: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    padding: 16,
  },
  cardRacaoTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardRacaoTituloGrupo: {
    flex: 1,
    paddingRight: 10,
  },
  cardRacaoMarca: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  cardRacaoCategoria: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 2,
  },
  cardRacaoTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagEmEstoque: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagEmEstoqueTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  tagEstoqueBaixo: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagEstoqueBaixoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  tagEsgotada: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagEsgotadaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
  },
  estoqueBarraBloco: {
    marginBottom: 4,
  },
  estoqueValoresLinha: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  estoqueKgDestaque: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1C1105',
  },
  estoqueKgSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  estoqueMinimoTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  barraFundo: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: '#EFECE6',
    overflow: 'hidden',
  },
  barraPreenchimento: {
    height: '100%',
    borderRadius: 999,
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
  modalCardCentralizado: {
    backgroundColor: '#F8F5F0',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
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
  caixaBaixaRapida: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  baixaRapidaTitulo: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  baixaRapidaLinha: {
    flexDirection: 'row',
    gap: 8,
  },
  botaoBaixaMenos: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  botaoBaixaMenosTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
  },
  botaoReporSaco: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  botaoReporSacoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  botaoAbrirSaco: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#D97706',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  botaoAbrirSacoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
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
  linhaCategoriaModal: {
    flexDirection: 'row',
    gap: 8,
  },
  opcaoCategoriaBotao: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opcaoCategoriaBotaoAtivo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  opcaoCategoriaTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  opcaoCategoriaTextoAtivo: {
    color: '#D97706',
    fontWeight: '800',
  },
  linhaDuplaModal: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  colunaDuplaModal: {
    flex: 1,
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
  modalBotoesLinha: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    width: '100%',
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
