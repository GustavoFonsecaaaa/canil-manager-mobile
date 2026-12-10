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

export default function RacoesScreen({ navigation }) {
  const [menuAberto, setMenuAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState('todas');
  const [modalNovoVisivel, setModalNovoVisivel] = useState(false);
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);

  const [novaMarca, setNovaMarca] = useState('');
  const [novaCategoria, setNovaCategoria] = useState('Adulto');
  const [novaQuantidadeKg, setNovaQuantidadeKg] = useState('');
  const [novoPesoSacoKg, setNovoPesoSacoKg] = useState('15');
  const [novoConsumoDiario, setNovoConsumoDiario] = useState('');
  const [novaDataValidade, setNovaDataValidade] = useState('');
  const [novasObservacoes, setNovasObservacoes] = useState('');

  const [editId, setEditId] = useState('');
  const [editMarca, setEditMarca] = useState('');
  const [editCategoria, setEditCategoria] = useState('Adulto');
  const [editQuantidadeKg, setEditQuantidadeKg] = useState('0');
  const [editPesoSacoKg, setEditPesoSacoKg] = useState('15');
  const [editConsumoDiario, setEditConsumoDiario] = useState('0');
  const [editDataValidade, setEditDataValidade] = useState('');
  const [editObservacoes, setEditObservacoes] = useState('');

  const [listaRacoes, setListaRacoes] = useState([
    {
      id: '1',
      marca: 'Premier Fórmula Porte Grande',
      categoria: 'Adulto',
      quantidadeKg: 45,
      pesoSacoKg: 15,
      consumoDiarioKg: 2.5,
      dataValidade: '15/08/2027',
      observacoes: 'Ração principal dos cães adultos de grande porte.',
    },
    {
      id: '2',
      marca: 'Royal Canin Mini Puppy',
      categoria: 'Filhote',
      quantidadeKg: 8,
      pesoSacoKg: 10,
      consumoDiarioKg: 0.8,
      dataValidade: '20/03/2027',
      observacoes: 'Repor antes do final da semana para a ninhada.',
    },
    {
      id: '3',
      marca: 'Golden Special Sênior',
      categoria: 'Sênior',
      quantidadeKg: 0,
      pesoSacoKg: 15,
      consumoDiarioKg: 0.6,
      dataValidade: '10/01/2027',
      observacoes: 'Último saco finalizado, providenciar reposição.',
    },
    {
      id: '4',
      marca: 'Farmina N&D Prime',
      categoria: 'Adulto',
      quantidadeKg: 30,
      pesoSacoKg: 10,
      consumoDiarioKg: 1.2,
      dataValidade: '30/11/2027',
      observacoes: 'Utilizada para matrizes em período reprodutivo.',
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

  function irParaMaternidade() {
    setMenuAberto(false);
    navigation.navigate('Maternidade');
  }

  function irParaVacinas() {
    setMenuAberto(false);
    navigation.navigate('Vacinas');
  }

  function irParaPerfil() {
    setMenuAberto(false);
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

  function alterarNovaDataValidade(texto) {
    setNovaDataValidade(aplicarMascaraData(texto));
  }

  function alterarEditDataValidade(texto) {
    setEditDataValidade(aplicarMascaraData(texto));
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
    if (item.quantidadeKg <= 0) {
      return 'Esgotada';
    } else if (item.quantidadeKg <= item.pesoSacoKg) {
      return 'Estoque Baixo';
    } else {
      return 'Em Estoque';
    }
  }

  function calcularPercentualEstoque(item) {
    let referenciaMax = item.pesoSacoKg * 3;
    if (referenciaMax <= 0) {
      referenciaMax = 30;
    }
    let percentual = Math.round((item.quantidadeKg / referenciaMax) * 100);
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
      const item = listaRacoes[i];
      if (item.pesoSacoKg > 0) {
        totalSacos = totalSacos + Math.ceil(item.quantidadeKg / item.pesoSacoKg);
      }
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

  function calcularConsumoDiarioTotal() {
    let total = 0;
    for (let i = 0; i < listaRacoes.length; i++) {
      total = total + listaRacoes[i].consumoDiarioKg;
    }
    return Math.round(total * 10) / 10;
  }

  function abrirModalNovaRacao() {
    setModalNovoVisivel(true);
  }

  function fecharModalNovaRacao() {
    setModalNovoVisivel(false);
  }

  function salvarNovaRacao() {
    const marcaLimpa = novaMarca.trim();
    if (marcaLimpa === '') {
      return;
    } else {
      const qtdNum = converterNumeroDecimal(novaQuantidadeKg);
      let pesoSacoNum = converterNumeroDecimal(novoPesoSacoKg);
      if (pesoSacoNum <= 0) {
        pesoSacoNum = 15;
      }
      const consumoNum = converterNumeroDecimal(novoConsumoDiario);

      let validadeFinal = 'Não informada';
      if (novaDataValidade.trim() !== '') {
        validadeFinal = novaDataValidade.trim();
      }

      let obsFinal = 'Ração cadastrada no estoque do canil.';
      if (novasObservacoes.trim() !== '') {
        obsFinal = novasObservacoes.trim();
      }

      const novoItem = {
        id: String(listaRacoes.length + 1),
        marca: marcaLimpa,
        categoria: novaCategoria,
        quantidadeKg: qtdNum,
        pesoSacoKg: pesoSacoNum,
        consumoDiarioKg: consumoNum,
        dataValidade: validadeFinal,
        observacoes: obsFinal,
      };

      const novaLista = [];
      novaLista.push(novoItem);
      for (let i = 0; i < listaRacoes.length; i++) {
        novaLista.push(listaRacoes[i]);
      }

      setListaRacoes(novaLista);
      setNovaMarca('');
      setNovaCategoria('Adulto');
      setNovaQuantidadeKg('');
      setNovoPesoSacoKg('15');
      setNovoConsumoDiario('');
      setNovaDataValidade('');
      setNovasObservacoes('');
      setModalNovoVisivel(false);
    }
  }

  function abrirModalEditarRacao(item) {
    setEditId(item.id);
    setEditMarca(item.marca);
    setEditCategoria(item.categoria);
    setEditQuantidadeKg(String(item.quantidadeKg));
    setEditPesoSacoKg(String(item.pesoSacoKg));
    setEditConsumoDiario(String(item.consumoDiarioKg));
    if (item.dataValidade === 'Não informada') {
      setEditDataValidade('');
    } else {
      setEditDataValidade(item.dataValidade);
    }
    setEditObservacoes(item.observacoes);
    setModalEditarVisivel(true);
  }

  function fecharModalEditarRacao() {
    setModalEditarVisivel(false);
  }

  function ajustarQuantidadeEdit(deltaKg) {
    const atual = converterNumeroDecimal(editQuantidadeKg);
    let novoValor = Math.round((atual + deltaKg) * 10) / 10;
    if (novoValor < 0) {
      novoValor = 0;
    }
    setEditQuantidadeKg(String(novoValor));
  }

  function reporUmSacoEdit() {
    let saco = converterNumeroDecimal(editPesoSacoKg);
    if (saco <= 0) {
      saco = 15;
    }
    ajustarQuantidadeEdit(saco);
  }

  function salvarEdicaoRacao() {
    const marcaLimpa = editMarca.trim();
    if (marcaLimpa === '') {
      return;
    } else {
      const qtdNum = converterNumeroDecimal(editQuantidadeKg);
      let pesoSacoNum = converterNumeroDecimal(editPesoSacoKg);
      if (pesoSacoNum <= 0) {
        pesoSacoNum = 15;
      }
      const consumoNum = converterNumeroDecimal(editConsumoDiario);

      let validadeFinal = 'Não informada';
      if (editDataValidade.trim() !== '') {
        validadeFinal = editDataValidade.trim();
      }

      const listaAtualizada = [];
      for (let i = 0; i < listaRacoes.length; i++) {
        const atual = listaRacoes[i];
        if (atual.id === editId) {
          listaAtualizada.push({
            id: atual.id,
            marca: marcaLimpa,
            categoria: editCategoria,
            quantidadeKg: qtdNum,
            pesoSacoKg: pesoSacoNum,
            consumoDiarioKg: consumoNum,
            dataValidade: validadeFinal,
            observacoes: editObservacoes.trim(),
          });
        } else {
          listaAtualizada.push(atual);
        }
      }

      setListaRacoes(listaAtualizada);
      setModalEditarVisivel(false);
    }
  }

  function abrirConfirmacaoExclusao() {
    setModalEditarVisivel(false);
    setModalExcluirVisivel(true);
  }

  function cancelarExclusao() {
    setModalExcluirVisivel(false);
  }

  function confirmarExclusao() {
    const listaRestante = [];
    for (let i = 0; i < listaRacoes.length; i++) {
      if (listaRacoes[i].id !== editId) {
        listaRestante.push(listaRacoes[i]);
      }
    }
    setListaRacoes(listaRestante);
    setModalExcluirVisivel(false);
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
          <TouchableOpacity style={styles.menuItem} onPress={irParaVacinas}>
            <Text style={styles.menuItemTexto}>Vacinas</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItemAtivo} onPress={alternarMenu}>
            <Text style={styles.menuItemTextoAtivo}>Rações</Text>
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
        if (item.categoria === 'Adulto') {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'filhote') {
        if (item.categoria === 'Filhote') {
          passaFiltro = true;
        }
      } else if (filtroAtivo === 'senior') {
        if (item.categoria === 'Sênior') {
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
                      Categoria: {item.categoria} • Saco de {item.pesoSacoKg} kg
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
                      <Text style={styles.estoqueKgSub}>disponíveis</Text>
                    </Text>
                    <Text style={styles.estoqueMinimoTexto}>
                      Mínimo: {item.pesoSacoKg} kg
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

                <View style={styles.cardInfoLinha}>
                  <View style={styles.infoColuna}>
                    <View style={styles.infoLabelLinha}>
                      <Feather name="activity" size={12} color="#D97706" />
                      <Text style={styles.infoLabel}>Consumo Diário</Text>
                    </View>
                    <Text style={styles.infoValor}>{item.consumoDiarioKg} kg/dia</Text>
                  </View>

                  <View style={styles.infoDivisor} />

                  <View style={styles.infoColuna}>
                    <View style={styles.infoLabelLinha}>
                      <Feather name="calendar" size={12} color="#6B7280" />
                      <Text style={styles.infoLabel}>Validade / Compra</Text>
                    </View>
                    <Text style={styles.infoValor}>{item.dataValidade}</Text>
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

        <View style={styles.gridKpis}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>ESTOQUE TOTAL</Text>
              <View style={styles.kpiIconeVerde}>
                <Feather name="package" size={16} color="#10B981" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularTotalKg()} kg</Text>
            <Text style={styles.kpiSub}>Peso total disponível</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>SACOS / ITENS</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="archive" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularTotalSacos()}</Text>
            <Text style={styles.kpiSub}>{listaRacoes.length} marcas cadastradas</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>ESTOQUE BAIXO</Text>
              <View style={styles.kpiIconeVermelho}>
                <Feather name="alert-triangle" size={16} color="#EF4444" />
              </View>
            </View>
            <Text style={styles.kpiValorAlerta}>{contarAlertasEstoque()}</Text>
            <Text style={styles.kpiSub}>Baixo ou esgotado</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiCardTopo}>
              <Text style={styles.kpiLabel}>CONSUMO DIÁRIO</Text>
              <View style={styles.kpiIconeLaranja}>
                <Feather name="activity" size={16} color="#D97706" />
              </View>
            </View>
            <Text style={styles.kpiValor}>{calcularConsumoDiarioTotal()} kg</Text>
            <Text style={styles.kpiSub}>Estimativa por dia</Text>
          </View>
        </View>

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
                  placeholder="Ex: Premier Fórmula, Golden Special..."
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
                  <Text style={styles.labelModal}>Quantidade Atual (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="Ex: 30"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={novaQuantidadeKg}
                    onChangeText={setNovaQuantidadeKg}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Peso Saco / Mín. (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="Ex: 15"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={novoPesoSacoKg}
                    onChangeText={setNovoPesoSacoKg}
                  />
                </View>
              </View>

              <View style={styles.linhaDuplaModal}>
                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Consumo Diário (kg)</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="Ex: 1.5"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={novoConsumoDiario}
                    onChangeText={setNovoConsumoDiario}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Validade / Compra</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={novaDataValidade}
                    onChangeText={alterarNovaDataValidade}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModalMultiline}
                  placeholder="Ex: Ração para os filhotes ou lote específico..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={novasObservacoes}
                  onChangeText={setNovasObservacoes}
                />
              </View>

              <View style={styles.modalBotoesLinha}>
                <TouchableOpacity
                  style={styles.botaoCancelarModal}
                  onPress={fecharModalNovaRacao}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarNovaRacao}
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
                <Text style={styles.baixaRapidaTitulo}>MOVIMENTAÇÃO RÁPIDA DE ESTOQUE</Text>
                <View style={styles.baixaRapidaLinha}>
                  <TouchableOpacity
                    style={styles.botaoBaixaMenos}
                    onPress={() => ajustarQuantidadeEdit(-1)}
                    activeOpacity={0.8}
                  >
                    <Feather name="minus" size={13} color="#EF4444" />
                    <Text style={styles.botaoBaixaMenosTexto}>1 kg</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoBaixaMenos}
                    onPress={() => ajustarQuantidadeEdit(-5)}
                    activeOpacity={0.8}
                  >
                    <Feather name="minus" size={13} color="#EF4444" />
                    <Text style={styles.botaoBaixaMenosTexto}>5 kg</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.botaoReporSaco}
                    onPress={reporUmSacoEdit}
                    activeOpacity={0.8}
                  >
                    <Feather name="plus" size={13} color="#10B981" />
                    <Text style={styles.botaoReporSacoTexto}>1 Saco</Text>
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
                  <Text style={styles.labelModal}>Quantidade Atual (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    keyboardType="numeric"
                    value={editQuantidadeKg}
                    onChangeText={setEditQuantidadeKg}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Peso Saco / Mín. (kg) *</Text>
                  <TextInput
                    style={styles.inputModal}
                    keyboardType="numeric"
                    value={editPesoSacoKg}
                    onChangeText={setEditPesoSacoKg}
                  />
                </View>
              </View>

              <View style={styles.linhaDuplaModal}>
                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Consumo Diário (kg)</Text>
                  <TextInput
                    style={styles.inputModal}
                    keyboardType="numeric"
                    value={editConsumoDiario}
                    onChangeText={setEditConsumoDiario}
                  />
                </View>

                <View style={styles.colunaDuplaModal}>
                  <Text style={styles.labelModal}>Validade / Compra</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={editDataValidade}
                    onChangeText={alterarEditDataValidade}
                  />
                </View>
              </View>

              <View style={styles.campoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModalMultiline}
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
                  onPress={fecharModalEditarRacao}
                >
                  <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSalvarModal}
                  onPress={salvarEdicaoRacao}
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
              >
                <Text style={styles.botaoCancelarModalTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoConfirmarExclusao}
                onPress={confirmarExclusao}
              >
                <Text style={styles.botaoSalvarModalTexto}>Sim, remover</Text>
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
    marginBottom: 12,
  },
  estoqueValoresLinha: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  estoqueKgDestaque: {
    fontSize: 18,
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
  cardInfoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  infoColuna: {
    flex: 1,
  },
  infoLabelLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 3,
  },
  infoLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  infoValor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  infoDivisor: {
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
    fontSize: 12,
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
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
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
