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

export default function MaternidadeScreen({ navigation }) {
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [modalVisivel, setModalVisivel] = useState(false);

  const matrizesDisponiveis = [
    { id: '1', nome: 'Valentina', raca: 'Akita', inicial: 'V' },
    { id: '2', nome: 'Linda', raca: 'Golden Retriever', inicial: 'L' },
    { id: '3', nome: 'Mel', raca: 'Golden Retriever', inicial: 'M' },
    { id: '4', nome: 'Bella', raca: 'Spitz Alemão', inicial: 'B' },
  ];

  const padreadoresDisponiveis = [
    { id: '1', nome: 'Noan', raca: 'Spitz Alemão', inicial: 'N' },
    { id: '2', nome: 'Kira', raca: 'Lulu da Pomerânia', inicial: 'K' },
    { id: '3', nome: 'Thor', raca: 'Pastor Alemão', inicial: 'T' },
    { id: '4', nome: 'Max', raca: 'Golden Retriever', inicial: 'M' },
  ];

  const [maeSelecionada, setMaeSelecionada] = useState('');
  const [seletorMaeAberto, setSeletorMaeAberto] = useState(false);
  const [buscaMaeModal, setBuscaMaeModal] = useState('');

  const [paiSelecionado, setPaiSelecionado] = useState('');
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

  const [listaNinhadas, setListaNinhadas] = useState([
    {
      id: '1',
      maeNome: 'Linda',
      maeRaca: 'Golden Retriever',
      paiNome: 'Max',
      datasCruzamento: ['10/08/2026', '12/08/2026'],
      dataParto: '12/10/2026',
      machos: 3,
      femeas: 2,
      pesoMedio: '420g',
      status: 'Amamentando',
      observacoes: 'Parto natural tranquilo, todos os filhotes saudáveis e mamando bem.',
    },
    {
      id: '2',
      maeNome: 'Bella',
      maeRaca: 'Spitz Alemão',
      paiNome: 'Noan',
      datasCruzamento: ['25/10/2026', '27/10/2026', '29/10/2026'],
      dataParto: '27/12/2026',
      machos: 0,
      femeas: 0,
      pesoMedio: 'A definir',
      status: 'Gestação',
      observacoes: 'Ultrassom confirmou gestação de aproximadamente 4 filhotes.',
    },
    {
      id: '3',
      maeNome: 'Valentina',
      maeRaca: 'Akita',
      paiNome: 'Thor',
      datasCruzamento: ['10/03/2026'],
      dataParto: '12/05/2026',
      machos: 2,
      femeas: 3,
      pesoMedio: '480g',
      status: 'Encerrada',
      observacoes: 'Desmame concluído com sucesso e filhotes entregues vacinados.',
    },
  ]);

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

  function selecionarMaeDropdown(nomeMae) {
    setMaeSelecionada(nomeMae);
    setBuscaMaeModal('');
    setSeletorMaeAberto(false);
  }

  function selecionarPaiDropdown(nomePai) {
    setPaiSelecionado(nomePai);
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
      if (limpa !== '') {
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

  function abrirModalEditarNinhada(item) {
    setEditId(item.id);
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
    setModalEditarVisivel(false);
  }

  function salvarEdicaoNinhada() {
    const datasValidas = limparArrayDatas(editDatasCruzamento);
    let partoLimpo = editDataParto.trim();

    if (partoLimpo === '') {
      if (datasValidas.length > 0) {
        partoLimpo = calcularPrevisaoParto(datasValidas[0]);
      }
    }

    if (partoLimpo === '') {
      return;
    } else {
      let machosNum = parseInt(editQtdMachos, 10);
      if (isNaN(machosNum)) {
        machosNum = 0;
      }

      let femeasNum = parseInt(editQtdFemeas, 10);
      if (isNaN(femeasNum)) {
        femeasNum = 0;
      }

      let pesoFinal = 'Não informado';
      if (editPesoMedio.trim() !== '') {
        pesoFinal = editPesoMedio.trim() + 'g';
      }

      const listaAtualizada = [];
      for (let i = 0; i < listaNinhadas.length; i++) {
        const atual = listaNinhadas[i];
        if (atual.id === editId) {
          listaAtualizada.push({
            id: atual.id,
            maeNome: atual.maeNome,
            maeRaca: atual.maeRaca,
            paiNome: atual.paiNome,
            datasCruzamento: datasValidas,
            dataParto: partoLimpo,
            machos: machosNum,
            femeas: femeasNum,
            pesoMedio: pesoFinal,
            status: editStatus,
            observacoes: editObservacoes.trim(),
          });
        } else {
          listaAtualizada.push(atual);
        }
      }

      setListaNinhadas(listaAtualizada);
      setModalEditarVisivel(false);
    }
  }

  function abrirConfirmacaoExclusaoNinhada() {
    setModalEditarVisivel(false);
    setModalExcluirVisivel(true);
  }

  function cancelarExclusaoNinhada() {
    setModalExcluirVisivel(false);
  }

  function confirmarExclusaoNinhada() {
    const listaRestante = [];
    for (let i = 0; i < listaNinhadas.length; i++) {
      if (listaNinhadas[i].id !== editId) {
        listaRestante.push(listaNinhadas[i]);
      }
    }
    setListaNinhadas(listaRestante);
    setModalExcluirVisivel(false);
  }

  function obterEstiloStatusEditModal(opcao) {
    if (editStatus === opcao) {
      return [styles.opcaoStatusBotao, styles.opcaoStatusBotaoAtivo];
    } else {
      return styles.opcaoStatusBotao;
    }
  }

  function obterEstiloTextoStatusEditModal(opcao) {
    if (editStatus === opcao) {
      return [styles.opcaoStatusTexto, styles.opcaoStatusTextoAtivo];
    } else {
      return styles.opcaoStatusTexto;
    }
  }

  function obterRacaDaLista(lista, nomeAlvo) {
    for (let i = 0; i < lista.length; i++) {
      if (lista[i].nome === nomeAlvo) {
        return lista[i].raca;
      }
    }
    return 'Raça não informada';
  }

  function salvarNovaNinhada() {
    const datasValidas = limparArrayDatas(datasCruzamento);
    let partoLimpo = dataParto.trim();

    if (partoLimpo === '') {
      if (datasValidas.length > 0) {
        partoLimpo = calcularPrevisaoParto(datasValidas[0]);
      }
    }

    if (maeSelecionada === '') {
      return;
    } else if (paiSelecionado === '') {
      return;
    } else if (partoLimpo === '') {
      return;
    } else {
      let machosNum = parseInt(qtdMachos, 10);
      if (isNaN(machosNum)) {
        machosNum = 0;
      }

      let femeasNum = parseInt(qtdFemeas, 10);
      if (isNaN(femeasNum)) {
        femeasNum = 0;
      }

      let pesoFinal = 'Não informado';
      if (pesoMedio.trim() !== '') {
        pesoFinal = pesoMedio.trim() + 'g';
      }

      let obsFinal = 'Ninhada registada no aplicativo.';
      if (observacoes.trim() !== '') {
        obsFinal = observacoes.trim();
      }

      const novoRegistro = {
        id: String(listaNinhadas.length + 1),
        maeNome: maeSelecionada,
        maeRaca: obterRacaDaLista(matrizesDisponiveis, maeSelecionada),
        paiNome: paiSelecionado,
        datasCruzamento: datasValidas,
        dataParto: partoLimpo,
        machos: machosNum,
        femeas: femeasNum,
        pesoMedio: pesoFinal,
        status: statusNinhada,
        observacoes: obsFinal,
      };

      const novaLista = [];
      novaLista.push(novoRegistro);
      for (let i = 0; i < listaNinhadas.length; i++) {
        novaLista.push(listaNinhadas[i]);
      }

      setListaNinhadas(novaLista);
      setMaeSelecionada('');
      setPaiSelecionado('');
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

  function obterEstiloStatusModal(opcao) {
    if (statusNinhada === opcao) {
      return [styles.opcaoStatusBotao, styles.opcaoStatusBotaoAtivo];
    } else {
      return styles.opcaoStatusBotao;
    }
  }

  function obterEstiloTextoStatusModal(opcao) {
    if (statusNinhada === opcao) {
      return [styles.opcaoStatusTexto, styles.opcaoStatusTextoAtivo];
    } else {
      return styles.opcaoStatusTexto;
    }
  }

  function obterTextoSeletorMae() {
    if (maeSelecionada === '') {
      return 'Selecione a mãe (matriz)...';
    } else {
      return maeSelecionada + ' • ' + obterRacaDaLista(matrizesDisponiveis, maeSelecionada);
    }
  }

  function obterEstiloTextoSeletorMae() {
    if (maeSelecionada === '') {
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
    if (paiSelecionado === '') {
      return 'Selecione o pai (padreador)...';
    } else {
      return paiSelecionado + ' • ' + obterRacaDaLista(padreadoresDisponiveis, paiSelecionado);
    }
  }

  function obterEstiloTextoSeletorPai() {
    if (paiSelecionado === '') {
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
              style={obterEstiloItemDropdown(maeSelecionada, cao.nome)}
              onPress={() => selecionarMaeDropdown(cao.nome)}
              activeOpacity={0.75}
            >
              <View style={styles.dropdownAvatarBox}>
                <Text style={styles.dropdownAvatarTexto}>{cao.inicial}</Text>
              </View>
              <View style={styles.dropdownInfoCao}>
                <Text style={styles.dropdownNomeCao}>{cao.nome}</Text>
                <Text style={styles.dropdownRacaCao}>{cao.raca}</Text>
              </View>
              {renderizarCheckDropdown(maeSelecionada, cao.nome)}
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
              style={obterEstiloItemDropdown(paiSelecionado, cao.nome)}
              onPress={() => selecionarPaiDropdown(cao.nome)}
              activeOpacity={0.75}
            >
              <View style={styles.dropdownAvatarBox}>
                <Text style={styles.dropdownAvatarTexto}>{cao.inicial}</Text>
              </View>
              <View style={styles.dropdownInfoCao}>
                <Text style={styles.dropdownNomeCao}>{cao.nome}</Text>
                <Text style={styles.dropdownRacaCao}>{cao.raca}</Text>
              </View>
              {renderizarCheckDropdown(paiSelecionado, cao.nome)}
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
        const maeMin = item.maeNome.toLowerCase();
        const paiMin = item.paiNome.toLowerCase();
        const racaMin = item.maeRaca.toLowerCase();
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

  function renderizarListagemNinhadas() {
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

      <View style={styles.headerMobile}>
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
              <Text style={styles.kpiLabel}>GESTAÇÕES</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="calendar" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValorLaranja}>{contarPorStatus('Gestação')}</Text>
            <Text style={styles.kpiSub}>Em andamento</Text>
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
                    style={obterEstiloStatusModal('Amamentando')}
                    onPress={() => setStatusNinhada('Amamentando')}
                  >
                    <Text style={obterEstiloTextoStatusModal('Amamentando')}>Amamentando</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal('Gestação')}
                    onPress={() => setStatusNinhada('Gestação')}
                  >
                    <Text style={obterEstiloTextoStatusModal('Gestação')}>Gestação</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusModal('Encerrada')}
                    onPress={() => setStatusNinhada('Encerrada')}
                  >
                    <Text style={obterEstiloTextoStatusModal('Encerrada')}>Encerrada</Text>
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
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarNovaNinhada}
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
                    style={obterEstiloStatusEditModal('Gestação')}
                    onPress={() => setEditStatus('Gestação')}
                  >
                    <Text style={obterEstiloTextoStatusEditModal('Gestação')}>Gestação</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusEditModal('Amamentando')}
                    onPress={() => setEditStatus('Amamentando')}
                  >
                    <Text style={obterEstiloTextoStatusEditModal('Amamentando')}>Amamentando</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusEditModal('Encerrada')}
                    onPress={() => setEditStatus('Encerrada')}
                  >
                    <Text style={obterEstiloTextoStatusEditModal('Encerrada')}>Encerrada</Text>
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
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarEdicaoNinhada}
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
              >
                <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoConfirmarExclusao}
                onPress={confirmarExclusaoNinhada}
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
  cardDatasContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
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
  linhaDatasModal: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  colunaDataModal: {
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
});
