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
  maternidadeApi,
  cachorrosApi,
  extrairMensagemErro,
  converterDataBrParaIso,
  converterDataIsoParaBr,
} from '../../services/api';

export default function MaternidadeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [modalVisivel, setModalVisivel] = useState(false);

  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroTela, setErroTela] = useState('');

  const [matrizesDisponiveis, setMatrizesDisponiveis] = useState([]);
  const [padreadoresDisponiveis, setPadreadoresDisponiveis] = useState([]);
  const [listaNinhadas, setListaNinhadas] = useState([]);

  const [maeSelecionadaId, setMaeSelecionadaId] = useState('');
  const [maeSelecionadaNome, setMaeSelecionadaNome] = useState('');
  const [maeSelecionadaRaca, setMaeSelecionadaRaca] = useState('');
  const [seletorMaeAberto, setSeletorMaeAberto] = useState(false);
  const [buscaMaeModal, setBuscaMaeModal] = useState('');

  const [paiSelecionadoNome, setPaiSelecionadoNome] = useState('');
  const [paiSelecionadoRaca, setPaiSelecionadoRaca] = useState('');
  const [seletorPaiAberto, setSeletorPaiAberto] = useState(false);
  const [buscaPaiModal, setBuscaPaiModal] = useState('');

  const [datasCruzamento, setDatasCruzamento] = useState(['']);
  const [dataParto, setDataParto] = useState('');
  const [qtdMachos, setQtdMachos] = useState('0');
  const [qtdFemeas, setQtdFemeas] = useState('0');
  const [pesoMedio, setPesoMedio] = useState('');
  const [statusNinhada, setStatusNinhada] = useState('Amamentando');
  const [observacoes, setObservacoes] = useState('');

  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);
  const [editId, setEditId] = useState('');
  const [editMaeId, setEditMaeId] = useState('');
  const [editMaeNome, setEditMaeNome] = useState('');
  const [editMaeRaca, setEditMaeRaca] = useState('');
  const [editPaiNome, setEditPaiNome] = useState('');
  const [editDatasCruzamento, setEditDatasCruzamento] = useState(['']);
  const [editDataParto, setEditDataParto] = useState('');
  const [editQtdMachos, setEditQtdMachos] = useState('0');
  const [editQtdFemeas, setEditQtdFemeas] = useState('0');
  const [editPesoMedio, setEditPesoMedio] = useState('');
  const [editStatus, setEditStatus] = useState('Amamentando');
  const [editObservacoes, setEditObservacoes] = useState('');

  function parsearObservacoesJson(obsValor) {
    if (!obsValor) {
      return {};
    }
    if (typeof obsValor === 'object') {
      return obsValor;
    }
    try {
      return JSON.parse(String(obsValor));
    } catch (e) {
      return { obsTexto: String(obsValor) };
    }
  }

  async function carregarDados(ehRefresh) {
    if (ehRefresh === true) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErroTela('');

    try {
      const [respCaes, respNinhadas] = await Promise.all([
        cachorrosApi.listar(),
        maternidadeApi.listarNinhadas(),
      ]);

      if (Array.isArray(respCaes.data)) {
        const femeas = [];
        const machos = [];
        for (let i = 0; i < respCaes.data.length; i++) {
          const c = respCaes.data[i];
          let nomeC = 'Sem nome';
          if (c.nome) {
            nomeC = String(c.nome);
          }
          let racaC = 'Raça não informada';
          if (c.raca) {
            racaC = String(c.raca);
          }
          const registroCao = {
            id: String(c.id),
            nome: nomeC,
            raca: racaC,
            inicial: nomeC.charAt(0).toUpperCase(),
          };

          const sexoMin = String(c.sexo).toLowerCase();
          if (sexoMin.startsWith('mac')) {
            machos.push(registroCao);
          } else {
            femeas.push(registroCao);
          }
        }
        setMatrizesDisponiveis(femeas);
        setPadreadoresDisponiveis(machos);
      }

      if (Array.isArray(respNinhadas.data)) {
        const mapeadas = [];
        for (let i = 0; i < respNinhadas.data.length; i++) {
          const n = respNinhadas.data[i];
          const extra = parsearObservacoesJson(n.observacoes);

          let paiNomeStr = 'Não informado';
          if (extra.paiNome) {
            paiNomeStr = String(extra.paiNome);
          }

          let machosQtd = 0;
          if (extra.machos !== undefined) {
            machosQtd = Number(extra.machos);
          } else if (n.quantidade_filhotes) {
            machosQtd = Number(n.quantidade_filhotes);
          }

          let femeasQtd = 0;
          if (extra.femeas !== undefined) {
            femeasQtd = Number(extra.femeas);
          }

          let pesoStr = 'Não informado';
          if (extra.pesoMedio) {
            pesoStr = String(extra.pesoMedio) + 'g';
          }

          let statusStr = 'Encerrada';
          if (extra.status) {
            statusStr = String(extra.status);
          } else if (extra.amamentando === true) {
            statusStr = 'Amamentando';
          }

          let datasCruz = [];
          if (Array.isArray(extra.datasCruzamento)) {
            datasCruz = extra.datasCruzamento;
          }

          let obsStr = '';
          if (extra.obsTexto) {
            obsStr = String(extra.obsTexto);
          }

          mapeadas.push({
            id: String(n.id),
            maeId: String(n.mae_id),
            maeNome: String(n.mae_nome),
            maeRaca: String(n.mae_raca),
            paiNome: paiNomeStr,
            datasCruzamento: datasCruz,
            dataParto: converterDataIsoParaBr(n.data_nascimento),
            machos: machosQtd,
            femeas: femeasQtd,
            pesoMedio: pesoStr,
            status: statusStr,
            observacoes: obsStr,
          });
        }
        setListaNinhadas(mapeadas);
      }
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível carregar as ninhadas.');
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

  function abrirModalNinhada() {
    setSeletorMaeAberto(false);
    setSeletorPaiAberto(false);
    setBuscaMaeModal('');
    setBuscaPaiModal('');
    setModalVisivel(true);
  }

  function fecharModalNinhada() {
    if (salvando === true) {
      return;
    }
    setSeletorMaeAberto(false);
    setSeletorPaiAberto(false);
    setBuscaMaeModal('');
    setBuscaPaiModal('');
    setModalVisivel(false);
  }

  function alternarSeletorMae() {
    if (seletorMaeAberto === true) {
      setSeletorMaeAberto(false);
    } else {
      setSeletorPaiAberto(false);
      setSeletorMaeAberto(true);
    }
  }

  function alternarSeletorPai() {
    if (seletorPaiAberto === true) {
      setSeletorPaiAberto(false);
    } else {
      setSeletorMaeAberto(false);
      setSeletorPaiAberto(true);
    }
  }

  function selecionarMaeDropdown(cao) {
    setMaeSelecionadaId(cao.id);
    setMaeSelecionadaNome(cao.nome);
    setMaeSelecionadaRaca(cao.raca);
    setBuscaMaeModal('');
    setSeletorMaeAberto(false);
  }

  function selecionarPaiDropdown(cao) {
    setPaiSelecionadoNome(cao.nome);
    setPaiSelecionadoRaca(cao.raca);
    setBuscaPaiModal('');
    setSeletorPaiAberto(false);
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

  function calcularPrevisaoParto(primeiraData) {
    if (primeiraData.length !== 10) {
      return '';
    } else {
      const partes = primeiraData.split('/');
      if (partes.length !== 3) {
        return '';
      } else {
        const dia = parseInt(partes[0], 10);
        const mes = parseInt(partes[1], 10) - 1;
        const ano = parseInt(partes[2], 10);
        const dataBase = new Date(ano, mes, dia);
        if (isNaN(dataBase.getTime())) {
          return '';
        } else {
          dataBase.setDate(dataBase.getDate() + 63);
          const diaFinal = String(dataBase.getDate()).padStart(2, '0');
          const mesFinal = String(dataBase.getMonth() + 1).padStart(2, '0');
          const anoFinal = String(dataBase.getFullYear());
          return diaFinal + '/' + mesFinal + '/' + anoFinal;
        }
      }
    }
  }

  function limparArrayDatas(lista) {
    const validas = [];
    for (let i = 0; i < lista.length; i++) {
      const limpa = lista[i].trim();
      if (limpa.length === 10) {
        validas.push(limpa);
      }
    }
    return validas;
  }

  function alterarDataCruzamentoNovo(indice, texto) {
    const formatado = aplicarMascaraData(texto);
    const copia = [];
    for (let i = 0; i < datasCruzamento.length; i++) {
      if (i === indice) {
        copia.push(formatado);
      } else {
        copia.push(datasCruzamento[i]);
      }
    }
    setDatasCruzamento(copia);
  }

  function adicionarDataCruzamentoNovo() {
    const copia = [];
    for (let i = 0; i < datasCruzamento.length; i++) {
      copia.push(datasCruzamento[i]);
    }
    copia.push('');
    setDatasCruzamento(copia);
  }

  function removerDataCruzamentoNovo(indice) {
    if (datasCruzamento.length <= 1) {
      return;
    } else {
      const copia = [];
      for (let i = 0; i < datasCruzamento.length; i++) {
        if (i !== indice) {
          copia.push(datasCruzamento[i]);
        }
      }
      setDatasCruzamento(copia);
    }
  }

  function alterarDataCruzamentoEdit(indice, texto) {
    const formatado = aplicarMascaraData(texto);
    const copia = [];
    for (let i = 0; i < editDatasCruzamento.length; i++) {
      if (i === indice) {
        copia.push(formatado);
      } else {
        copia.push(editDatasCruzamento[i]);
      }
    }
    setEditDatasCruzamento(copia);
  }

  function adicionarDataCruzamentoEdit() {
    const copia = [];
    for (let i = 0; i < editDatasCruzamento.length; i++) {
      copia.push(editDatasCruzamento[i]);
    }
    copia.push('');
    setEditDatasCruzamento(copia);
  }

  function removerDataCruzamentoEdit(indice) {
    if (editDatasCruzamento.length <= 1) {
      return;
    } else {
      const copia = [];
      for (let i = 0; i < editDatasCruzamento.length; i++) {
        if (i !== indice) {
          copia.push(editDatasCruzamento[i]);
        }
      }
      setEditDatasCruzamento(copia);
    }
  }

  function alterarDataParto(texto) {
    setDataParto(aplicarMascaraData(texto));
  }

  function alterarEditDataParto(texto) {
    setEditDataParto(aplicarMascaraData(texto));
  }

  async function registrarCruzamentosNoBackend(maeIdNum, paiNomeTexto, datasValidas, obsTexto) {
    if (datasValidas.length === 0) {
      return;
    }
    try {
      const primeiraIso = converterDataBrParaIso(datasValidas[0]);
      const ultimaIso = converterDataBrParaIso(datasValidas[datasValidas.length - 1]);
      const respCio = await maternidadeApi.cadastrarCio({
        cachorro_id: maeIdNum,
        data_inicio: primeiraIso,
        data_fim: ultimaIso,
        cruzou: true,
        observacoes: obsTexto,
      });

      let cioCriadoId = null;
      if (respCio.data) {
        if (respCio.data.cioId) {
          cioCriadoId = respCio.data.cioId;
        }
      }

      if (cioCriadoId !== null) {
        for (let i = 0; i < datasValidas.length; i++) {
          await maternidadeApi.cadastrarCruzamento({
            cio_id: Number(cioCriadoId),
            data_cruzamento: converterDataBrParaIso(datasValidas[i]),
            macho_parceiro: paiNomeTexto,
            observacoes: obsTexto,
          });
        }
      }
    } catch (e) {
      return;
    }
  }

  async function salvarNovaNinhada() {
    if (salvando === true) {
      return;
    }
    const datasValidas = limparArrayDatas(datasCruzamento);
    let partoLimpo = dataParto.trim();

    if (partoLimpo === '') {
      if (datasValidas.length > 0) {
        partoLimpo = calcularPrevisaoParto(datasValidas[0]);
      }
    }

    if (maeSelecionadaId === '') {
      Alert.alert('Atenção', 'Selecione a mãe (matriz).');
      return;
    } else if (paiSelecionadoNome === '') {
      Alert.alert('Atenção', 'Selecione o pai (padreador).');
      return;
    } else if (partoLimpo.length !== 10) {
      Alert.alert('Atenção', 'Informe a data de parto/previsão no formato DD/MM/AAAA.');
      return;
    } else {
      setSalvando(true);
      try {
        let machosNum = parseInt(qtdMachos, 10);
        if (isNaN(machosNum)) {
          machosNum = 0;
        }

        let femeasNum = parseInt(qtdFemeas, 10);
        if (isNaN(femeasNum)) {
          femeasNum = 0;
        }

        let pesoNum = parseInt(pesoMedio, 10);
        if (isNaN(pesoNum)) {
          pesoNum = 0;
        }

        let amamentandoFlag = false;
        if (statusNinhada === 'Amamentando') {
          amamentandoFlag = true;
        }

        const obsObjeto = {
          paiNome: paiSelecionadoNome,
          tipoParto: 'Natural',
          machos: machosNum,
          femeas: femeasNum,
          pesoMedio: pesoNum,
          amamentando: amamentandoFlag,
          status: statusNinhada,
          datasCruzamento: datasValidas,
          obsTexto: observacoes.trim(),
        };

        await maternidadeApi.cadastrarNinhada({
          mae_id: Number(maeSelecionadaId),
          data_nascimento: converterDataBrParaIso(partoLimpo),
          quantidade_filhotes: machosNum + femeasNum,
          observacoes: obsObjeto,
        });

        await registrarCruzamentosNoBackend(
          Number(maeSelecionadaId),
          paiSelecionadoNome,
          datasValidas,
          observacoes.trim()
        );

        setMaeSelecionadaId('');
        setMaeSelecionadaNome('');
        setMaeSelecionadaRaca('');
        setPaiSelecionadoNome('');
        setPaiSelecionadoRaca('');
        setSeletorMaeAberto(false);
        setSeletorPaiAberto(false);
        setBuscaMaeModal('');
        setBuscaPaiModal('');
        setDatasCruzamento(['']);
        setDataParto('');
        setQtdMachos('0');
        setQtdFemeas('0');
        setPesoMedio('');
        setStatusNinhada('Amamentando');
        setObservacoes('');
        setModalVisivel(false);
        await carregarDados(false);
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível registrar a ninhada.');
        Alert.alert('Erro', msg);
      }
      setSalvando(false);
    }
  }

  function abrirModalEditarNinhada(item) {
    setEditId(item.id);
    setEditMaeId(item.maeId);
    setEditMaeNome(item.maeNome);
    setEditMaeRaca(item.maeRaca);
    setEditPaiNome(item.paiNome);

    const datasIniciais = [];
    if (item.datasCruzamento) {
      for (let i = 0; i < item.datasCruzamento.length; i++) {
        datasIniciais.push(item.datasCruzamento[i]);
      }
    }
    if (datasIniciais.length === 0) {
      datasIniciais.push('');
    }
    setEditDatasCruzamento(datasIniciais);

    setEditDataParto(item.dataParto);
    setEditQtdMachos(String(item.machos));
    setEditQtdFemeas(String(item.femeas));

    const pesoSomenteNumeros = String(item.pesoMedio).replace(/[^0-9]/g, '');
    setEditPesoMedio(pesoSomenteNumeros);

    setEditStatus(item.status);
    setEditObservacoes(item.observacoes);
    setModalEditarVisivel(true);
  }

  function fecharModalEditarNinhada() {
    if (salvando === true) {
      return;
    }
    setModalEditarVisivel(false);
  }

  async function salvarEdicaoNinhada() {
    if (salvando === true) {
      return;
    }
    const datasValidas = limparArrayDatas(editDatasCruzamento);
    let partoLimpo = editDataParto.trim();

    if (partoLimpo === '') {
      if (datasValidas.length > 0) {
        partoLimpo = calcularPrevisaoParto(datasValidas[0]);
      }
    }

    if (partoLimpo.length !== 10) {
      Alert.alert('Atenção', 'Informe a data de parto/previsão no formato DD/MM/AAAA.');
      return;
    } else {
      setSalvando(true);
      try {
        let machosNum = parseInt(editQtdMachos, 10);
        if (isNaN(machosNum)) {
          machosNum = 0;
        }

        let femeasNum = parseInt(editQtdFemeas, 10);
        if (isNaN(femeasNum)) {
          femeasNum = 0;
        }

        let pesoNum = parseInt(editPesoMedio, 10);
        if (isNaN(pesoNum)) {
          pesoNum = 0;
        }

        let amamentandoFlag = false;
        if (editStatus === 'Amamentando') {
          amamentandoFlag = true;
        }

        const obsObjeto = {
          paiNome: editPaiNome,
          tipoParto: 'Natural',
          machos: machosNum,
          femeas: femeasNum,
          pesoMedio: pesoNum,
          amamentando: amamentandoFlag,
          status: editStatus,
          datasCruzamento: datasValidas,
          obsTexto: editObservacoes.trim(),
        };

        await maternidadeApi.atualizarNinhada(editId, {
          mae_id: Number(editMaeId),
          data_nascimento: converterDataBrParaIso(partoLimpo),
          quantidade_filhotes: machosNum + femeasNum,
          observacoes: obsObjeto,
        });

        setModalEditarVisivel(false);
        await carregarDados(false);
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível atualizar a ninhada.');
        Alert.alert('Erro', msg);
      }
      setSalvando(false);
    }
  }

  function abrirConfirmacaoExclusaoNinhada() {
    setModalEditarVisivel(false);
    setModalExcluirVisivel(true);
  }

  function cancelarExclusaoNinhada() {
    setModalExcluirVisivel(false);
  }

  async function confirmarExclusaoNinhada() {
    if (salvando === true) {
      return;
    }
    setSalvando(true);
    try {
      await maternidadeApi.excluirNinhada(editId);
      setModalExcluirVisivel(false);
      await carregarDados(false);
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível excluir a ninhada.');
      Alert.alert('Erro', msg);
    }
    setSalvando(false);
  }

  function calcularTotalFilhotes() {
    let total = 0;
    for (let i = 0; i < listaNinhadas.length; i++) {
      total = total + listaNinhadas[i].machos + listaNinhadas[i].femeas;
    }
    return total;
  }

  function contarPorStatus(statusAlvo) {
    let contador = 0;
    for (let i = 0; i < listaNinhadas.length; i++) {
      if (listaNinhadas[i].status === statusAlvo) {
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

  function obterEstiloStatusModal(valorAtual, opcao) {
    if (valorAtual === opcao) {
      return [styles.opcaoStatusBotao, styles.opcaoStatusBotaoAtivo];
    } else {
      return styles.opcaoStatusBotao;
    }
  }

  function obterEstiloTextoStatusModal(valorAtual, opcao) {
    if (valorAtual === opcao) {
      return [styles.opcaoStatusTexto, styles.opcaoStatusTextoAtivo];
    } else {
      return styles.opcaoStatusTexto;
    }
  }

  function obterTextoSeletorMae() {
    if (maeSelecionadaId === '') {
      return 'Selecione a mãe (matriz)...';
    } else {
      return maeSelecionadaNome + ' • ' + maeSelecionadaRaca;
    }
  }

  function obterEstiloTextoSeletorMae() {
    if (maeSelecionadaId === '') {
      return styles.seletorPlaceholderTexto;
    } else {
      return styles.seletorValorTexto;
    }
  }

  function renderizarChevronMae() {
    if (seletorMaeAberto === true) {
      return <Feather name="chevron-up" size={18} color="#6B7280" />;
    } else {
      return <Feather name="chevron-down" size={18} color="#6B7280" />;
    }
  }

  function obterTextoSeletorPai() {
    if (paiSelecionadoNome === '') {
      return 'Selecione o pai (padreador)...';
    } else {
      return paiSelecionadoNome + ' • ' + paiSelecionadoRaca;
    }
  }

  function obterEstiloTextoSeletorPai() {
    if (paiSelecionadoNome === '') {
      return styles.seletorPlaceholderTexto;
    } else {
      return styles.seletorValorTexto;
    }
  }

  function renderizarChevronPai() {
    if (seletorPaiAberto === true) {
      return <Feather name="chevron-up" size={18} color="#6B7280" />;
    } else {
      return <Feather name="chevron-down" size={18} color="#6B7280" />;
    }
  }

  function filtrarListaDropdown(lista, termoBusca) {
    const termo = termoBusca.trim().toLowerCase();
    const filtrados = [];

    for (let i = 0; i < lista.length; i++) {
      const cao = lista[i];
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

  function obterEstiloItemDropdown(selecionado, nomeItem) {
    if (selecionado === nomeItem) {
      return [styles.dropdownItemCao, styles.dropdownItemCaoAtivo];
    } else {
      return styles.dropdownItemCao;
    }
  }

  function renderizarCheckDropdown(selecionado, nomeItem) {
    if (selecionado === nomeItem) {
      return <Feather name="check" size={16} color="#D97706" />;
    } else {
      return null;
    }
  }

  function renderizarPainelSeletorMae() {
    if (seletorMaeAberto === true) {
      const filtrados = filtrarListaDropdown(matrizesDisponiveis, buscaMaeModal);
      let conteudoLista = null;

      if (filtrados.length === 0) {
        conteudoLista = (
          <View style={styles.dropdownVazio}>
            <Text style={styles.dropdownVazioTexto}>Nenhuma matriz encontrada</Text>
          </View>
        );
      } else {
        conteudoLista = filtrados.map(function (cao) {
          return (
            <TouchableOpacity
              key={cao.id}
              style={obterEstiloItemDropdown(maeSelecionadaId, cao.id)}
              onPress={() => selecionarMaeDropdown(cao)}
              activeOpacity={0.75}
            >
              <View style={styles.dropdownAvatarBox}>
                <Text style={styles.dropdownAvatarTexto}>{cao.inicial}</Text>
              </View>
              <View style={styles.dropdownInfoCao}>
                <Text style={styles.dropdownNomeCao}>{cao.nome}</Text>
                <Text style={styles.dropdownRacaCao}>{cao.raca}</Text>
              </View>
              {renderizarCheckDropdown(maeSelecionadaId, cao.id)}
            </TouchableOpacity>
          );
        });
      }

      return (
        <View style={styles.dropdownPainel}>
          <View style={styles.dropdownBuscaContainer}>
            <Feather name="search" size={14} color="#9CA3AF" style={styles.dropdownBuscaIcone} />
            <TextInput
              style={styles.dropdownBuscaInput}
              placeholder="Buscar matriz pelo nome..."
              placeholderTextColor="#9CA3AF"
              value={buscaMaeModal}
              onChangeText={setBuscaMaeModal}
            />
          </View>
          <ScrollView
            style={styles.dropdownScrollLista}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            {conteudoLista}
          </ScrollView>
        </View>
      );
    } else {
      return null;
    }
  }

  function renderizarPainelSeletorPai() {
    if (seletorPaiAberto === true) {
      const filtrados = filtrarListaDropdown(padreadoresDisponiveis, buscaPaiModal);
      let conteudoLista = null;

      if (filtrados.length === 0) {
        conteudoLista = (
          <View style={styles.dropdownVazio}>
            <Text style={styles.dropdownVazioTexto}>Nenhum padreador encontrado</Text>
          </View>
        );
      } else {
        conteudoLista = filtrados.map(function (cao) {
          return (
            <TouchableOpacity
              key={cao.id}
              style={obterEstiloItemDropdown(paiSelecionadoNome, cao.nome)}
              onPress={() => selecionarPaiDropdown(cao)}
              activeOpacity={0.75}
            >
              <View style={styles.dropdownAvatarBox}>
                <Text style={styles.dropdownAvatarTexto}>{cao.inicial}</Text>
              </View>
              <View style={styles.dropdownInfoCao}>
                <Text style={styles.dropdownNomeCao}>{cao.nome}</Text>
                <Text style={styles.dropdownRacaCao}>{cao.raca}</Text>
              </View>
              {renderizarCheckDropdown(paiSelecionadoNome, cao.nome)}
            </TouchableOpacity>
          );
        });
      }

      return (
        <View style={styles.dropdownPainel}>
          <View style={styles.dropdownBuscaContainer}>
            <Feather name="search" size={14} color="#9CA3AF" style={styles.dropdownBuscaIcone} />
            <TextInput
              style={styles.dropdownBuscaInput}
              placeholder="Buscar padreador pelo nome..."
              placeholderTextColor="#9CA3AF"
              value={buscaPaiModal}
              onChangeText={setBuscaPaiModal}
            />
          </View>
          <ScrollView
            style={styles.dropdownScrollLista}
            nestedScrollEnabled={true}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            {conteudoLista}
          </ScrollView>
        </View>
      );
    } else {
      return null;
    }
  }

  function renderizarBotaoRemoverData(total, aoRemover) {
    if (total > 1) {
      return (
        <TouchableOpacity
          style={styles.botaoRemoverDataLinha}
          onPress={aoRemover}
          activeOpacity={0.75}
        >
          <Feather name="trash-2" size={16} color="#EF4444" />
        </TouchableOpacity>
      );
    } else {
      return null;
    }
  }

  function renderizarCamposDatasCruzamentoNovo() {
    return (
      <View style={styles.listaDatasDinamicas}>
        {datasCruzamento.map(function (dataValor, indice) {
          return (
            <View key={String(indice)} style={styles.linhaInputDataDinamica}>
              <TextInput
                style={styles.inputDataDinamica}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
                value={dataValor}
                onChangeText={function (texto) {
                  alterarDataCruzamentoNovo(indice, texto);
                }}
              />
              {renderizarBotaoRemoverData(datasCruzamento.length, function () {
                removerDataCruzamentoNovo(indice);
              })}
            </View>
          );
        })}

        <TouchableOpacity
          style={styles.botaoAdicionarData}
          onPress={adicionarDataCruzamentoNovo}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={14} color="#D97706" />
          <Text style={styles.botaoAdicionarDataTexto}>
            Adicionar outro dia de cruzamento
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderizarCamposDatasCruzamentoEdit() {
    return (
      <View style={styles.listaDatasDinamicas}>
        {editDatasCruzamento.map(function (dataValor, indice) {
          return (
            <View key={String(indice)} style={styles.linhaInputDataDinamica}>
              <TextInput
                style={styles.inputDataDinamica}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
                value={dataValor}
                onChangeText={function (texto) {
                  alterarDataCruzamentoEdit(indice, texto);
                }}
              />
              {renderizarBotaoRemoverData(editDatasCruzamento.length, function () {
                removerDataCruzamentoEdit(indice);
              })}
            </View>
          );
        })}

        <TouchableOpacity
          style={styles.botaoAdicionarData}
          onPress={adicionarDataCruzamentoEdit}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={14} color="#D97706" />
          <Text style={styles.botaoAdicionarDataTexto}>
            Adicionar outro dia de cruzamento
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderizarChipsDatasCruzamento(datas) {
    let temDatas = false;
    if (datas) {
      if (datas.length > 0) {
        temDatas = true;
      }
    }

    if (temDatas === false) {
      return <Text style={styles.dataValor}>Não informada</Text>;
    } else {
      return (
        <View style={styles.chipsDatasContainer}>
          {datas.map(function (dataTexto, idx) {
            return (
              <View key={String(idx)} style={styles.chipDataCruzamento}>
                <Feather name="calendar" size={11} color="#D97706" />
                <Text style={styles.chipDataCruzamentoTexto}>{dataTexto}</Text>
              </View>
            );
          })}
        </View>
      );
    }
  }

  function renderizarTagStatus(status) {
    if (status === 'Amamentando') {
      return (
        <View style={styles.tagAmamentando}>
          <Text style={styles.tagAmamentandoTexto}>Amamentando</Text>
        </View>
      );
    } else if (status === 'Gestação') {
      return (
        <View style={styles.tagGestacao}>
          <Text style={styles.tagGestacaoTexto}>Gestação</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.tagEncerrada}>
          <Text style={styles.tagEncerradaTexto}>Encerrada</Text>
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

  function filtrarNinhadas() {
    const termo = busca.trim().toLowerCase();
    const resultado = [];

    for (let i = 0; i < listaNinhadas.length; i++) {
      const item = listaNinhadas[i];
      let passaStatus = false;

      if (filtroStatus === 'todas') {
        passaStatus = true;
      } else if (filtroStatus === 'amamentando') {
        if (item.status === 'Amamentando') {
          passaStatus = true;
        }
      } else if (filtroStatus === 'gestacao') {
        if (item.status === 'Gestação') {
          passaStatus = true;
        }
      } else if (filtroStatus === 'encerrada') {
        if (item.status === 'Encerrada') {
          passaStatus = true;
        }
      }

      let passaBusca = false;
      if (termo === '') {
        passaBusca = true;
      } else {
        const maeMin = String(item.maeNome).toLowerCase();
        const paiMin = String(item.paiNome).toLowerCase();
        const racaMin = String(item.maeRaca).toLowerCase();
        if (maeMin.includes(termo)) {
          passaBusca = true;
        } else if (paiMin.includes(termo)) {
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

  function renderizarListagemNinhadas() {
    if (carregando === true) {
      return (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#D97706" />
          <Text style={styles.loadingTexto}>Carregando ninhadas...</Text>
        </View>
      );
    } else {
      const itensFiltrados = filtrarNinhadas();

      if (itensFiltrados.length === 0) {
        return (
          <View style={styles.emptyStateCard}>
            <View style={styles.emptyStateIconeBox}>
              <Feather name="heart" size={22} color="#6B7280" />
            </View>
            <Text style={styles.emptyStateTitulo}>Nenhuma ninhada encontrada</Text>
            <Text style={styles.emptyStateSubtitulo}>
              Registe uma nova ninhada ou ajuste os filtros selecionados.
            </Text>
          </View>
        );
      } else {
        return (
          <View style={styles.listaNinhadasContainer}>
            {itensFiltrados.map(function (item) {
              const totalFilhotes = item.machos + item.femeas;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.cardNinhada}
                  onPress={() => abrirModalEditarNinhada(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cardNinhadaTopo}>
                    <View style={styles.cardNinhadaTituloGrupo}>
                      <Text style={styles.cardNinhadaPais}>
                        {item.maeNome} × {item.paiNome}
                      </Text>
                      <Text style={styles.cardNinhadaRaca}>{item.maeRaca}</Text>
                    </View>
                    <View style={styles.cardNinhadaTopoDireita}>
                      {renderizarTagStatus(item.status)}
                      <Feather name="edit-2" size={14} color="#9CA3AF" />
                    </View>
                  </View>

                  <View style={styles.cardDatasBlocoEmpilhado}>
                    <View style={styles.blocoCruzamentoCard}>
                      <View style={styles.dataLabelLinha}>
                        <Feather name="heart" size={12} color="#D97706" />
                        <Text style={styles.dataLabel}>Datas de Cruzamento</Text>
                      </View>
                      {renderizarChipsDatasCruzamento(item.datasCruzamento)}
                    </View>

                    <View style={styles.divisorHorizontalDatas} />

                    <View style={styles.linhaPrevisaoPartoCard}>
                      <View style={styles.dataLabelLinha}>
                        <Feather name="calendar" size={12} color="#10B981" />
                        <Text style={styles.dataLabel}>Parto / Previsão</Text>
                      </View>
                      <Text style={styles.dataValor}>{item.dataParto}</Text>
                    </View>
                  </View>

                  <View style={styles.filhotesResumoLinha}>
                    <View style={styles.filhotesBadgeTotal}>
                      <Text style={styles.filhotesBadgeTotalTexto}>
                        {totalFilhotes} filhotes
                      </Text>
                    </View>
                    <Text style={styles.filhotesDetalheTexto}>
                      {item.machos}M • {item.femeas}F • Peso médio: {item.pesoMedio}
                    </Text>
                  </View>

                  {renderizarObservacaoCard(item.observacoes)}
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
            <Text style={styles.tituloPagina}>Maternidade</Text>
            <Text style={styles.subtituloPagina}>
              Acompanhe todas as ninhadas do canil
            </Text>
          </View>

          <TouchableOpacity
            style={styles.botaoRegistrarTopo}
            onPress={abrirModalNinhada}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.botaoRegistrarTexto}>Registrar Ninhada</Text>
          </TouchableOpacity>
        </View>

        {renderizarBannerErro()}

        <View style={styles.gridKpis}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>NINHADAS</Text>
              <View style={styles.kpiIconeVerde}>
                <Feather name="heart" size={16} color="#10B981" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{listaNinhadas.length}</Text>
            <Text style={styles.kpiSub}>Total registadas</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>FILHOTES</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="users" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularTotalFilhotes()}</Text>
            <Text style={styles.kpiSub}>Total nascidos</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>AMAMENTANDO</Text>
              <View style={styles.kpiIconeRosa}>
                <Feather name="droplet" size={16} color="#EC4899" />
              </View>
            </View>
            <Text style={styles.kpiValorRosa}>{contarPorStatus('Amamentando')}</Text>
            <Text style={styles.kpiSub}>Ninhadas ativas</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>MATRIZES</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="calendar" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValorLaranja}>{matrizesDisponiveis.length}</Text>
            <Text style={styles.kpiSub}>Fêmeas no canil</Text>
          </View>
        </View>

        <View style={styles.barraBuscaContainer}>
          <Feather name="search" size={16} color="#9CA3AF" style={styles.iconeBusca} />
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por mãe, pai ou raça..."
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
            style={obterEstiloBotaoFiltro('amamentando')}
            onPress={() => setFiltroStatus('amamentando')}
          >
            <Text style={obterEstiloTextoFiltro('amamentando')}>Amamentando</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('gestacao')}
            onPress={() => setFiltroStatus('gestacao')}
          >
            <Text style={obterEstiloTextoFiltro('gestacao')}>Gestação</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoFiltro('encerrada')}
            onPress={() => setFiltroStatus('encerrada')}
          >
            <Text style={obterEstiloTextoFiltro('encerrada')}>Encerradas</Text>
          </TouchableOpacity>
        </ScrollView>

        {renderizarListagemNinhadas()}
      </ScrollView>

      <Modal
        visible={modalVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalNinhada}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Registrar Ninhada</Text>
                <TouchableOpacity onPress={fecharModalNinhada}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Mãe (Matriz) *</Text>
                <TouchableOpacity
                  style={styles.botaoSeletorCao}
                  onPress={alternarSeletorMae}
                  activeOpacity={0.8}
                >
                  <Text style={obterEstiloTextoSeletorMae()} numberOfLines={1}>
                    {obterTextoSeletorMae()}
                  </Text>
                  {renderizarChevronMae()}
                </TouchableOpacity>
                {renderizarPainelSeletorMae()}
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Pai (Padreador) *</Text>
                <TouchableOpacity
                  style={styles.botaoSeletorCao}
                  onPress={alternarSeletorPai}
                  activeOpacity={0.8}
                >
                  <Text style={obterEstiloTextoSeletorPai()} numberOfLines={1}>
                    {obterTextoSeletorPai()}
                  </Text>
                  {renderizarChevronPai()}
                </TouchableOpacity>
                {renderizarPainelSeletorPai()}
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Datas de Cruzamento</Text>
                {renderizarCamposDatasCruzamentoNovo()}
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Parto / Previsão *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA (ou deixe vazio para +63 dias)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={dataParto}
                  onChangeText={alterarDataParto}
                />
              </View>

              <View style={styles.caixaFilhotesModal}>
                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>MACHOS</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    keyboardType="numeric"
                    maxLength={2}
                    value={qtdMachos}
                    onChangeText={setQtdMachos}
                  />
                </View>

                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>FÊMEAS</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    keyboardType="numeric"
                    maxLength={2}
                    value={qtdFemeas}
                    onChangeText={setQtdFemeas}
                  />
                </View>

                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>PESO MÉD. (g)</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    placeholder="400"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={4}
                    value={pesoMedio}
                    onChangeText={setPesoMedio}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Status *</Text>
                <View style={styles.linhaStatusModal}>
                  <TouchableOpacity
                    style={obterEstiloStatusModal(statusNinhada, 'Amamentando')}
                    onPress={() => setStatusNinhada('Amamentando')}
                  >
                    <Text style={obterEstiloTextoStatusModal(statusNinhada, 'Amamentando')}>
                      Amamentando
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal(statusNinhada, 'Gestação')}
                    onPress={() => setStatusNinhada('Gestação')}
                  >
                    <Text style={obterEstiloTextoStatusModal(statusNinhada, 'Gestação')}>
                      Gestação
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal(statusNinhada, 'Encerrada')}
                    onPress={() => setStatusNinhada('Encerrada')}
                  >
                    <Text style={obterEstiloTextoStatusModal(statusNinhada, 'Encerrada')}>
                      Encerrada
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModalMultiline}
                  placeholder="Tipo de parto, detalhes veterinários ou acompanhamento..."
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
                  onPress={fecharModalNinhada}
                  disabled={salvando}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarNovaNinhada}
                  disabled={salvando}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Ninhada</Text>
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
        onRequestClose={fecharModalEditarNinhada}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>Editar Ninhada</Text>
                <TouchableOpacity onPress={fecharModalEditarNinhada}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Pais da Ninhada</Text>
                <View style={styles.inputSomenteLeitura}>
                  <Text style={styles.inputSomenteLeituraTexto}>
                    {editMaeNome} × {editPaiNome} ({editMaeRaca})
                  </Text>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Status *</Text>
                <View style={styles.linhaStatusModal}>
                  <TouchableOpacity
                    style={obterEstiloStatusModal(editStatus, 'Gestação')}
                    onPress={() => setEditStatus('Gestação')}
                  >
                    <Text style={obterEstiloTextoStatusModal(editStatus, 'Gestação')}>
                      Gestação
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal(editStatus, 'Amamentando')}
                    onPress={() => setEditStatus('Amamentando')}
                  >
                    <Text style={obterEstiloTextoStatusModal(editStatus, 'Amamentando')}>
                      Amamentando
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal(editStatus, 'Encerrada')}
                    onPress={() => setEditStatus('Encerrada')}
                  >
                    <Text style={obterEstiloTextoStatusModal(editStatus, 'Encerrada')}>
                      Encerrada
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Datas de Cruzamento</Text>
                {renderizarCamposDatasCruzamentoEdit()}
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Data de Parto / Previsão *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={editDataParto}
                  onChangeText={alterarEditDataParto}
                />
              </View>

              <View style={styles.caixaFilhotesModal}>
                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>MACHOS</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    keyboardType="numeric"
                    maxLength={2}
                    value={editQtdMachos}
                    onChangeText={setEditQtdMachos}
                  />
                </View>

                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>FÊMEAS</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    keyboardType="numeric"
                    maxLength={2}
                    value={editQtdFemeas}
                    onChangeText={setEditQtdFemeas}
                  />
                </View>

                <View style={styles.colunaFilhoteItem}>
                  <Text style={styles.labelMiniModal}>PESO MÉD. (g)</Text>
                  <TextInput
                    style={styles.inputNumeroModal}
                    placeholder="400"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={4}
                    value={editPesoMedio}
                    onChangeText={setEditPesoMedio}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModalMultiline}
                  placeholder="Tipo de parto, detalhes veterinários ou acompanhamento..."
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
                  onPress={fecharModalEditarNinhada}
                  disabled={salvando}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarEdicaoNinhada}
                  disabled={salvando}
                >
                  <Text style={styles.botaoSalvarModalTexto}>Salvar Alterações</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.botaoExcluirRegistro}
                onPress={abrirConfirmacaoExclusaoNinhada}
                activeOpacity={0.8}
              >
                <Feather name="trash-2" size={14} color="#EF4444" />
                <Text style={styles.botaoExcluirRegistroTexto}>Excluir Ninhada</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalExcluirVisivel}
        transparent
        animationType="fade"
        onRequestClose={cancelarExclusaoNinhada}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCardCentralizado}>
            <View style={styles.iconeAlertaCirculo}>
              <Feather name="alert-circle" size={24} color="#EF4444" />
            </View>
            <Text style={styles.modalTitulo}>Excluir Ninhada</Text>
            <Text style={styles.modalSubtituloConfirmacao}>
              Tem certeza que deseja excluir a ninhada de {editMaeNome} × {editPaiNome}?
            </Text>

            <View style={styles.modalBotoesLinha}>
              <TouchableOpacity
                style={styles.botaoCancelarModal}
                onPress={cancelarExclusaoNinhada}
                disabled={salvando}
              >
                <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoConfirmarExclusao}
                onPress={confirmarExclusaoNinhada}
                disabled={salvando}
              >
                <Text style={styles.botaoSalvarModalTexto}>Sim, excluir</Text>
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
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeLaranja: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeRosa: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FCE7F3',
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
    color: '#D97706',
  },
  kpiValorRosa: {
    fontSize: 24,
    fontWeight: '800',
    color: '#EC4899',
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
  listaNinhadasContainer: {
    gap: 12,
  },
  cardNinhada: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    padding: 16,
  },
  cardNinhadaTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardNinhadaTituloGrupo: {
    flex: 1,
    paddingRight: 10,
  },
  cardNinhadaTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardNinhadaPais: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  cardNinhadaRaca: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 2,
  },
  tagAmamentando: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagAmamentandoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  tagGestacao: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagGestacaoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  tagEncerrada: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagEncerradaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  cardDatasBlocoEmpilhado: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  blocoCruzamentoCard: {
    marginBottom: 8,
  },
  divisorHorizontalDatas: {
    height: 1,
    backgroundColor: '#EFECE6',
    marginBottom: 8,
  },
  linhaPrevisaoPartoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  chipsDatasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  chipDataCruzamento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipDataCruzamentoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  filhotesResumoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  filhotesBadgeTotal: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  filhotesBadgeTotalTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  filhotesDetalheTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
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
  listaDatasDinamicas: {
    gap: 8,
  },
  linhaInputDataDinamica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputDataDinamica: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    height: 44,
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#1C1105',
  },
  botaoRemoverDataLinha: {
    width: 40,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoAdicionarData: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#D97706',
  },
  botaoAdicionarDataTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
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
  caixaFilhotesModal: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  colunaFilhoteItem: {
    flex: 1,
  },
  labelMiniModal: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 5,
    textAlign: 'center',
  },
  inputNumeroModal: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 10,
    height: 40,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1105',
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
