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
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function DetalhesCachorroScreen({ route, navigation }) {
  function obterCaoInicial() {
    let possuiCao = false;
    if (route) {
      if (route.params) {
        if (route.params.cao) {
          possuiCao = true;
        }
      }
    }

    if (possuiCao === true) {
      const recebido = route.params.cao;
      let nascimentoPadrao = '15/03/2024';
      if (recebido.nascimento) {
        nascimentoPadrao = recebido.nascimento;
      }
      let pesoPadrao = '24,5 kg';
      if (recebido.peso) {
        pesoPadrao = recebido.peso;
      }
      let obsPadrao = 'Cão muito dócil, ativo e com acompanhamento veterinário rigorosamente em dia.';
      if (recebido.observacoes) {
        obsPadrao = recebido.observacoes;
      }
      let classificacaoPadrao = 'Adulto';
      if (recebido.classificacao) {
        classificacaoPadrao = recebido.classificacao;
      }
      let idadePadrao = '2 anos';
      if (recebido.idade) {
        idadePadrao = recebido.idade;
      }
      let fotoPadrao = '';
      if (recebido.fotoUrl) {
        fotoPadrao = recebido.fotoUrl;
      }

      return {
        id: recebido.id,
        nome: recebido.nome,
        raca: recebido.raca,
        sexo: recebido.sexo,
        idade: idadePadrao,
        nascimento: nascimentoPadrao,
        peso: pesoPadrao,
        classificacao: classificacaoPadrao,
        inicial: recebido.inicial,
        fotoUrl: fotoPadrao,
        observacoes: obsPadrao,
      };
    } else {
      return {
        id: '1',
        nome: 'Valentina',
        raca: 'Akita',
        sexo: 'Fêmea',
        idade: '2 anos',
        nascimento: '15/03/2024',
        peso: '26,0 kg',
        classificacao: 'Adulto',
        inicial: 'V',
        fotoUrl: '',
        observacoes: 'Matriz exemplar, temperamento calmo e excelente histórico reprodutivo.',
      };
    }
  }

  const [dadosCao, setDadosCao] = useState(obterCaoInicial());
  const [abaAtiva, setAbaAtiva] = useState('informacoes');

  const [modalVacinaVisivel, setModalVacinaVisivel] = useState(false);
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);

  const [nomeVacina, setNomeVacina] = useState('');
  const [descVacina, setDescVacina] = useState('');
  const [dataUltimaDose, setDataUltimaDose] = useState('');
  const [dataProximaDose, setDataProximaDose] = useState('');

  const [editNome, setEditNome] = useState(dadosCao.nome);
  const [editRaca, setEditRaca] = useState(dadosCao.raca);
  const [editIdade, setEditIdade] = useState(dadosCao.idade);
  const [editPeso, setEditPeso] = useState(dadosCao.peso);
  const [editObs, setEditObs] = useState(dadosCao.observacoes);

  const [listaVacinas, setListaVacinas] = useState([
    {
      id: '1',
      nome: 'V10 Polivalente',
      protecao: 'Cinomose, Parvovirose, Coronavirose e Leptospirose',
      ultimaDose: '10/04/2026',
      proximaDose: '10/04/2027',
      status: 'Em dia',
    },
    {
      id: '2',
      nome: 'Antirrábica',
      protecao: 'Prevenção contra o vírus da raiva',
      ultimaDose: '18/05/2026',
      proximaDose: '18/05/2027',
      status: 'Em dia',
    },
  ]);

  const [listaCios, setListaCios] = useState([
    {
      id: '1',
      dataInicio: '01/10/2026',
      dataFim: '10/10/2026',
      status: 'Cruzou',
      datasCruzamento: ['03/10/2026', '05/10/2026'],
      observacao: 'Cruzamento acompanhado sem intercorrências.',
    },
  ]);

  const [modalCioVisivel, setModalCioVisivel] = useState(false);
  const [editCioId, setEditCioId] = useState('');
  const [cioDataInicio, setCioDataInicio] = useState('');
  const [cioDataFim, setCioDataFim] = useState('');
  const [cioStatus, setCioStatus] = useState('Cruzou');
  const [cioDatasCruzamento, setCioDatasCruzamento] = useState(['']);
  const [cioObservacao, setCioObservacao] = useState('');

  const [listaNinhadas] = useState([
    {
      id: '1',
      dataParto: '12/01/2026',
      filhotes: '5 filhotes (3 machos e 2 fêmeas)',
      tipoParto: 'Parto Normal',
    },
  ]);

  function voltarParaLista() {
    navigation.navigate('MainTabs', { screen: 'Cachorros' });
  }

  function selecionarAba(novaAba) {
    setAbaAtiva(novaAba);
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

  function abrirModalNovoCio() {
    setEditCioId('');
    setCioDataInicio('');
    setCioDataFim('');
    setCioStatus('Cruzou');
    setCioDatasCruzamento(['']);
    setCioObservacao('');
    setModalCioVisivel(true);
  }

  function abrirModalEditarCio(cio) {
    setEditCioId(cio.id);
    setCioDataInicio(cio.dataInicio);
    setCioDataFim(cio.dataFim);
    setCioStatus(cio.status);

    const datasIniciais = [];
    if (cio.datasCruzamento) {
      for (let i = 0; i < cio.datasCruzamento.length; i++) {
        datasIniciais.push(cio.datasCruzamento[i]);
      }
    }
    if (datasIniciais.length === 0) {
      datasIniciais.push('');
    }
    setCioDatasCruzamento(datasIniciais);
    setCioObservacao(cio.observacao);
    setModalCioVisivel(true);
  }

  function fecharModalCio() {
    setModalCioVisivel(false);
  }

  function alterarDataCruzamentoCio(indice, texto) {
    const formatado = aplicarMascaraData(texto);
    const copia = [];
    for (let i = 0; i < cioDatasCruzamento.length; i++) {
      if (i === indice) {
        copia.push(formatado);
      } else {
        copia.push(cioDatasCruzamento[i]);
      }
    }
    setCioDatasCruzamento(copia);
  }

  function adicionarDataCruzamentoCio() {
    const copia = [];
    for (let i = 0; i < cioDatasCruzamento.length; i++) {
      copia.push(cioDatasCruzamento[i]);
    }
    copia.push('');
    setCioDatasCruzamento(copia);
  }

  function removerDataCruzamentoCio(indice) {
    if (cioDatasCruzamento.length <= 1) {
      return;
    } else {
      const copia = [];
      for (let i = 0; i < cioDatasCruzamento.length; i++) {
        if (i !== indice) {
          copia.push(cioDatasCruzamento[i]);
        }
      }
      setCioDatasCruzamento(copia);
    }
  }

  function salvarCio() {
    const inicioLimpo = cioDataInicio.trim();
    const fimLimpo = cioDataFim.trim();

    if (inicioLimpo === '') {
      return;
    } else {
      const datasValidas = [];
      for (let i = 0; i < cioDatasCruzamento.length; i++) {
        const limpa = cioDatasCruzamento[i].trim();
        if (limpa !== '') {
          datasValidas.push(limpa);
        }
      }

      let fimFinal = 'Em aberto';
      if (fimLimpo !== '') {
        fimFinal = fimLimpo;
      }

      let obsFinal = 'Ciclo registado no aplicativo.';
      if (cioObservacao.trim() !== '') {
        obsFinal = cioObservacao.trim();
      }

      if (editCioId === '') {
        const novoCio = {
          id: String(listaCios.length + 1),
          dataInicio: inicioLimpo,
          dataFim: fimFinal,
          status: cioStatus,
          datasCruzamento: datasValidas,
          observacao: obsFinal,
        };
        const novaLista = [];
        novaLista.push(novoCio);
        for (let i = 0; i < listaCios.length; i++) {
          novaLista.push(listaCios[i]);
        }
        setListaCios(novaLista);
      } else {
        const listaAtualizada = [];
        for (let i = 0; i < listaCios.length; i++) {
          const atual = listaCios[i];
          if (atual.id === editCioId) {
            listaAtualizada.push({
              id: atual.id,
              dataInicio: inicioLimpo,
              dataFim: fimFinal,
              status: cioStatus,
              datasCruzamento: datasValidas,
              observacao: obsFinal,
            });
          } else {
            listaAtualizada.push(atual);
          }
        }
        setListaCios(listaAtualizada);
      }

      setModalCioVisivel(false);
    }
  }

  function obterEstiloStatusCioModal(opcao) {
    if (cioStatus === opcao) {
      return [styles.opcaoStatusCioBotao, styles.opcaoStatusCioBotaoAtivo];
    } else {
      return styles.opcaoStatusCioBotao;
    }
  }

  function obterEstiloTextoStatusCioModal(opcao) {
    if (cioStatus === opcao) {
      return [styles.opcaoStatusCioTexto, styles.opcaoStatusCioTextoAtivo];
    } else {
      return styles.opcaoStatusCioTexto;
    }
  }

  function obterTituloModalCio() {
    if (editCioId === '') {
      return 'Registrar Cio';
    } else {
      return 'Editar Cio';
    }
  }

  function renderizarBotaoRemoverDataCio(indice) {
    if (cioDatasCruzamento.length > 1) {
      return (
        <TouchableOpacity
          style={styles.botaoRemoverDataCio}
          onPress={() => removerDataCruzamentoCio(indice)}
          activeOpacity={0.75}
        >
          <Feather name="trash-2" size={16} color="#EF4444" />
        </TouchableOpacity>
      );
    } else {
      return null;
    }
  }

  function renderizarChipsCruzamentoCio(datas) {
    let possuiDatas = false;
    if (datas) {
      if (datas.length > 0) {
        possuiDatas = true;
      }
    }

    if (possuiDatas === false) {
      return null;
    } else {
      return (
        <View style={styles.blocoChipsCioCard}>
          <Text style={styles.labelChipsCioCard}>Datas de cruzamento:</Text>
          <View style={styles.chipsCioContainer}>
            {datas.map(function (dataTexto, idx) {
              return (
                <View key={String(idx)} style={styles.chipCioData}>
                  <Feather name="calendar" size={11} color="#D97706" />
                  <Text style={styles.chipCioDataTexto}>{dataTexto}</Text>
                </View>
              );
            })}
          </View>
        </View>
      );
    }
  }

  function abrirModalVacina() {
    setModalVacinaVisivel(true);
  }

  function fecharModalVacina() {
    setModalVacinaVisivel(false);
  }

  function abrirModalEditar() {
    setEditNome(dadosCao.nome);
    setEditRaca(dadosCao.raca);
    setEditIdade(dadosCao.idade);
    setEditPeso(dadosCao.peso);
    setEditObs(dadosCao.observacoes);
    setModalEditarVisivel(true);
  }

  function fecharModalEditar() {
    setModalEditarVisivel(false);
  }

  function abrirModalExcluir() {
    setModalExcluirVisivel(true);
  }

  function fecharModalExcluir() {
    setModalExcluirVisivel(false);
  }

  function confirmarExclusaoCao() {
    setModalExcluirVisivel(false);
    navigation.navigate('MainTabs', { screen: 'Cachorros' });
  }

  function salvarEdicaoCao() {
    const nomeLimpo = editNome.trim();
    const racaLimpa = editRaca.trim();

    if (nomeLimpo === '') {
      return;
    } else if (racaLimpa === '') {
      return;
    } else {
      const novaInicial = nomeLimpo.charAt(0).toUpperCase();
      setDadosCao({
        id: dadosCao.id,
        nome: nomeLimpo,
        raca: racaLimpa,
        sexo: dadosCao.sexo,
        idade: editIdade.trim(),
        nascimento: dadosCao.nascimento,
        peso: editPeso.trim(),
        classificacao: dadosCao.classificacao,
        inicial: novaInicial,
        fotoUrl: dadosCao.fotoUrl,
        observacoes: editObs.trim(),
      });
      setModalEditarVisivel(false);
    }
  }

  function salvarNovaVacina() {
    const nomeLimpo = nomeVacina.trim();
    if (nomeLimpo === '') {
      return;
    } else {
      let protecaoTexto = 'Imunização preventiva';
      if (descVacina.trim() !== '') {
        protecaoTexto = descVacina.trim();
      }

      let doseAplicada = '31/10/2026';
      if (dataUltimaDose.trim() !== '') {
        doseAplicada = dataUltimaDose.trim();
      }

      let doseFutura = '31/10/2027';
      if (dataProximaDose.trim() !== '') {
        doseFutura = dataProximaDose.trim();
      }

      const novaVacina = {
        id: String(listaVacinas.length + 1),
        nome: nomeLimpo,
        protecao: protecaoTexto,
        ultimaDose: doseAplicada,
        proximaDose: doseFutura,
        status: 'Em dia',
      };

      const copia = [];
      for (let i = 0; i < listaVacinas.length; i++) {
        copia.push(listaVacinas[i]);
      }
      copia.push(novaVacina);

      setListaVacinas(copia);
      setNomeVacina('');
      setDescVacina('');
      setDataUltimaDose('');
      setDataProximaDose('');
      setModalVacinaVisivel(false);
      setAbaAtiva('vacinas');
    }
  }

  function renderizarFotoDestaque() {
    let possuiFoto = false;
    if (dadosCao.fotoUrl) {
      if (dadosCao.fotoUrl !== '') {
        possuiFoto = true;
      }
    }

    if (possuiFoto === true) {
      return (
        <Image
          source={{ uri: dadosCao.fotoUrl }}
          style={styles.fotoDestaqueImagem}
        />
      );
    } else {
      return (
        <View style={styles.fotoDestaquePlaceholder}>
          <View style={styles.avatarCirculoDestaque}>
            <Text style={styles.avatarLetraDestaque}>{dadosCao.inicial}</Text>
          </View>
        </View>
      );
    }
  }

  function renderizarBadgeSexo() {
    if (dadosCao.sexo === 'Macho') {
      return (
        <View style={styles.badgeMacho}>
          <Text style={styles.badgeMachoTexto}>Macho</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.badgeFemea}>
          <Text style={styles.badgeFemeaTexto}>Fêmea</Text>
        </View>
      );
    }
  }

  function renderizarBadgeClassificacao() {
    if (dadosCao.classificacao === 'Filhote') {
      return (
        <View style={styles.badgeFilhote}>
          <Text style={styles.badgeFilhoteTexto}>Filhote</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.badgeAdulto}>
          <Text style={styles.badgeAdultoTexto}>Adulto</Text>
        </View>
      );
    }
  }

  function obterEstiloBotaoAba(chave) {
    if (abaAtiva === chave) {
      return [styles.abaBotao, styles.abaBotaoAtivo];
    } else {
      return styles.abaBotao;
    }
  }

  function obterEstiloTextoAba(chave) {
    if (abaAtiva === chave) {
      return [styles.abaTexto, styles.abaTextoAtivo];
    } else {
      return styles.abaTexto;
    }
  }

  function renderizarConteudoAba() {
    if (abaAtiva === 'informacoes') {
      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.painelAbaCabecalho}>
            <Feather name="info" size={18} color="#D97706" />
            <Text style={styles.painelAbaTitulo}>Informações Gerais</Text>
          </View>

          <View style={styles.grelhaBlocosInfo}>
            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Nome</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.nome}</Text>
            </View>

            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Raça</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.raca}</Text>
            </View>

            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Sexo</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.sexo}</Text>
            </View>

            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Data de Nascimento</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.nascimento}</Text>
            </View>

            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Idade</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.idade}</Text>
            </View>

            <View style={styles.blocoInfoItem}>
              <Text style={styles.blocoInfoLabel}>Peso</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.peso}</Text>
            </View>

            <View style={styles.blocoInfoItemLarguraTotal}>
              <Text style={styles.blocoInfoLabel}>Classificação</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.classificacao}</Text>
            </View>
          </View>
        </View>
      );
    } else if (abaAtiva === 'vacinas') {
      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.painelAbaCabecalhoEntre}>
            <View style={styles.painelAbaCabecalho}>
              <Feather name="shield" size={18} color="#10B981" />
              <Text style={styles.painelAbaTitulo}>Vacinas</Text>
            </View>

            <TouchableOpacity
              style={styles.botaoRegistrarVerde}
              onPress={abrirModalVacina}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={13} color="#FFFFFF" />
              <Text style={styles.botaoRegistrarTexto}>Registar Vacina</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listaItensAba}>
            {listaVacinas.map(function (vacina) {
              return (
                <View key={vacina.id} style={styles.cartaoInternoAba}>
                  <View style={styles.cartaoInternoTopo}>
                    <Text style={styles.cartaoInternoTitulo}>{vacina.nome}</Text>
                    <View style={styles.badgeMacho}>
                      <Text style={styles.badgeMachoTexto}>{vacina.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cartaoInternoDescricao}>{vacina.protecao}</Text>
                  <View style={styles.datasVacinaLinha}>
                    <Text style={styles.dataVacinaTexto}>
                      Aplicada: <Text style={styles.dataVacinaForte}>{vacina.ultimaDose}</Text>
                    </Text>
                    <Text style={styles.dataVacinaTexto}>
                      Próxima: <Text style={styles.dataVacinaForte}>{vacina.proximaDose}</Text>
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      );
    } else if (abaAtiva === 'cio') {
      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.painelAbaCabecalhoEntre}>
            <View style={styles.painelAbaCabecalho}>
              <Feather name="heart" size={18} color="#D97706" />
              <Text style={styles.painelAbaTitulo}>Ciclo Reprodutivo</Text>
            </View>

            <TouchableOpacity
              style={styles.botaoRegistrarLaranjaPequeno}
              onPress={abrirModalNovoCio}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={13} color="#FFFFFF" />
              <Text style={styles.botaoRegistrarTexto}>Registrar Cio</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listaItensAba}>
            {listaCios.map(function (cio) {
              return (
                <TouchableOpacity
                  key={cio.id}
                  style={styles.cartaoInternoAba}
                  onPress={() => abrirModalEditarCio(cio)}
                  activeOpacity={0.8}
                >
                  <View style={styles.cartaoInternoTopo}>
                    <Text style={styles.cartaoInternoTitulo}>
                      {cio.dataInicio} — {cio.dataFim}
                    </Text>
                    <View style={styles.cartaoInternoTopoDireita}>
                      <View style={styles.badgeFilhote}>
                        <Text style={styles.badgeFilhoteTexto}>{cio.status}</Text>
                      </View>
                      <Feather name="edit-2" size={13} color="#9CA3AF" />
                    </View>
                  </View>
                  {renderizarChipsCruzamentoCio(cio.datasCruzamento)}
                  <Text style={styles.cartaoInternoDescricao}>{cio.observacao}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.painelAbaCabecalhoEntre}>
            <View style={styles.painelAbaCabecalho}>
              <Feather name="heart" size={18} color="#EC4899" />
              <Text style={styles.painelAbaTitulo}>Histórico de Ninhadas</Text>
            </View>
          </View>

          <View style={styles.listaItensAba}>
            {listaNinhadas.map(function (ninhada) {
              return (
                <View key={ninhada.id} style={styles.cartaoInternoAba}>
                  <View style={styles.cartaoInternoTopo}>
                    <Text style={styles.cartaoInternoTitulo}>Parto em {ninhada.dataParto}</Text>
                    <View style={styles.badgeAdulto}>
                      <Text style={styles.badgeAdultoTexto}>{ninhada.tipoParto}</Text>
                    </View>
                  </View>
                  <Text style={styles.cartaoInternoDescricao}>{ninhada.filhotes}</Text>
                </View>
              );
            })}
          </View>
        </View>
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

      <View style={styles.headerTopo}>
        <TouchableOpacity
          style={styles.botaoVoltarQuadrado}
          onPress={voltarParaLista}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={20} color="#1C1105" />
        </TouchableOpacity>

        <Text style={styles.tituloHeaderTopo}>Detalhes do Cachorro</Text>

        <View style={styles.espacadorHeader} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.linkVoltarLista}
          onPress={voltarParaLista}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={14} color="#6B7280" />
          <Text style={styles.linkVoltarListaTexto}>Voltar para lista</Text>
        </TouchableOpacity>

        <View style={styles.cardPerfilPrincipal}>
          {renderizarFotoDestaque()}

          <View style={styles.linhaNomeAcoes}>
            <View style={styles.grupoNomeBadge}>
              <Text style={styles.nomeDestaque}>{dadosCao.nome}</Text>
              {renderizarBadgeSexo()}
            </View>
          </View>

          <Text style={styles.racaSubtitulo}>{dadosCao.raca}</Text>

          <View style={styles.tabelaResumo}>
            <View style={styles.linhaResumoItem}>
              <Text style={styles.resumoRotulo}>Idade</Text>
              <Text style={styles.resumoValor}>{dadosCao.idade}</Text>
            </View>

            <View style={styles.linhaResumoItem}>
              <Text style={styles.resumoRotulo}>Nascimento</Text>
              <Text style={styles.resumoValor}>{dadosCao.nascimento}</Text>
            </View>

            <View style={styles.linhaResumoItem}>
              <Text style={styles.resumoRotulo}>Peso</Text>
              <Text style={styles.resumoValor}>{dadosCao.peso}</Text>
            </View>

            <View style={styles.linhaResumoItem}>
              <Text style={styles.resumoRotulo}>Classificação</Text>
              {renderizarBadgeClassificacao()}
            </View>
          </View>

          <View style={styles.caixaObservacoes}>
            <Text style={styles.observacoesLabel}>OBSERVAÇÕES</Text>
            <Text style={styles.observacoesTexto}>{dadosCao.observacoes}</Text>
          </View>

          <View style={styles.botoesAcaoRapidaContainer}>
            <TouchableOpacity
              style={styles.botaoPrimarioLaranja}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Vacinas' })}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={15} color="#FFFFFF" />
              <Text style={styles.botaoPrimarioLaranjaTexto}>Registar Vacina</Text>
            </TouchableOpacity>

            <View style={styles.botoesSecundariosLinha}>
              <TouchableOpacity
                style={styles.botaoSecundarioBege}
                onPress={abrirModalEditar}
                activeOpacity={0.85}
              >
                <Feather name="edit-2" size={14} color="#1C1105" />
                <Text style={styles.botaoSecundarioCastanhoTexto}>Editar Cão</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoSecundarioExcluir}
                onPress={abrirModalExcluir}
                activeOpacity={0.85}
              >
                <Feather name="trash-2" size={14} color="#EF4444" />
                <Text style={styles.botaoSecundarioExcluirTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.barraAbas}
        >
          <TouchableOpacity
            style={obterEstiloBotaoAba('informacoes')}
            onPress={() => selecionarAba('informacoes')}
          >
            <Text style={obterEstiloTextoAba('informacoes')}>Informações</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoAba('vacinas')}
            onPress={() => selecionarAba('vacinas')}
          >
            <Text style={obterEstiloTextoAba('vacinas')}>Vacinas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoAba('cio')}
            onPress={() => selecionarAba('cio')}
          >
            <Text style={obterEstiloTextoAba('cio')}>Ciclo Reprodutivo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={obterEstiloBotaoAba('ninhadas')}
            onPress={() => selecionarAba('ninhadas')}
          >
            <Text style={obterEstiloTextoAba('ninhadas')}>Ninhadas</Text>
          </TouchableOpacity>
        </ScrollView>

        {renderizarConteudoAba()}
      </ScrollView>

      <Modal
        visible={modalVacinaVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalVacina}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Registar Vacina</Text>
              <TouchableOpacity onPress={fecharModalVacina}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Nome da Vacina *</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="Ex: V10 ou Antirrábica"
                placeholderTextColor="#9CA3AF"
                value={nomeVacina}
                onChangeText={setNomeVacina}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Descrição / Proteção</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="Ex: Dose anual de reforço"
                placeholderTextColor="#9CA3AF"
                value={descVacina}
                onChangeText={setDescVacina}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Data da Última Dose *</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                value={dataUltimaDose}
                onChangeText={setDataUltimaDose}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Próxima Dose *</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                value={dataProximaDose}
                onChangeText={setDataProximaDose}
              />
            </View>

            <View style={styles.modalAcoesLinha}>
              <TouchableOpacity
                style={styles.botaoModalCancelar}
                onPress={fecharModalVacina}
              >
                <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoModalSalvarLaranja}
                onPress={salvarNovaVacina}
              >
                <Text style={styles.botaoModalSalvarTexto}>Salvar Vacina</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalEditarVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalEditar}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Editar Cachorro</Text>
              <TouchableOpacity onPress={fecharModalEditar}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Nome *</Text>
              <TextInput
                style={styles.inputModal}
                value={editNome}
                onChangeText={setEditNome}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Raça *</Text>
              <TextInput
                style={styles.inputModal}
                value={editRaca}
                onChangeText={setEditRaca}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Idade</Text>
              <TextInput
                style={styles.inputModal}
                value={editIdade}
                onChangeText={setEditIdade}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Peso</Text>
              <TextInput
                style={styles.inputModal}
                value={editPeso}
                onChangeText={setEditPeso}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Observações</Text>
              <TextInput
                style={styles.inputModal}
                value={editObs}
                onChangeText={setEditObs}
              />
            </View>

            <View style={styles.modalAcoesLinha}>
              <TouchableOpacity
                style={styles.botaoModalCancelar}
                onPress={fecharModalEditar}
              >
                <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoModalSalvarLaranja}
                onPress={salvarEdicaoCao}
              >
                <Text style={styles.botaoModalSalvarTexto}>Salvar Alterações</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalExcluirVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalExcluir}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCardCentralizado}>
            <View style={styles.iconeAlertaCirculo}>
              <Feather name="alert-circle" size={24} color="#EF4444" />
            </View>
            <Text style={styles.modalTitulo}>Excluir Cachorro</Text>
            <Text style={styles.modalSubtituloConfirmacao}>
              Tem certeza que deseja excluir {dadosCao.nome}? Esta ação removerá a ficha do canil.
            </Text>

            <View style={styles.modalAcoesLinha}>
              <TouchableOpacity
                style={styles.botaoModalCancelar}
                onPress={fecharModalExcluir}
              >
                <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoModalConfirmarExcluir}
                onPress={confirmarExclusaoCao}
              >
                <Text style={styles.botaoModalSalvarTexto}>Sim, excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalCioVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalCio}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCardComScroll}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitulo}>{obterTituloModalCio()}</Text>
                <TouchableOpacity onPress={fecharModalCio}>
                  <Feather name="x" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <View style={styles.linhaDuplaCioModal}>
                <View style={styles.colunaDuplaCioModal}>
                  <Text style={styles.labelModal}>Início do Cio *</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={cioDataInicio}
                    onChangeText={function (texto) {
                      setCioDataInicio(aplicarMascaraData(texto));
                    }}
                  />
                </View>

                <View style={styles.colunaDuplaCioModal}>
                  <Text style={styles.labelModal}>Fim do Cio</Text>
                  <TextInput
                    style={styles.inputModal}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    maxLength={10}
                    value={cioDataFim}
                    onChangeText={function (texto) {
                      setCioDataFim(aplicarMascaraData(texto));
                    }}
                  />
                </View>
              </View>

              <View style={styles.campoGrupoModal}>
                <Text style={styles.labelModal}>Status *</Text>
                <View style={styles.linhaStatusCioModal}>
                  <TouchableOpacity
                    style={obterEstiloStatusCioModal('Em andamento')}
                    onPress={() => setCioStatus('Em andamento')}
                  >
                    <Text style={obterEstiloTextoStatusCioModal('Em andamento')}>
                      Em andamento
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusCioModal('Cruzou')}
                    onPress={() => setCioStatus('Cruzou')}
                  >
                    <Text style={obterEstiloTextoStatusCioModal('Cruzou')}>Cruzou</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloStatusCioModal('Finalizado')}
                    onPress={() => setCioStatus('Finalizado')}
                  >
                    <Text style={obterEstiloTextoStatusCioModal('Finalizado')}>Finalizado</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoGrupoModal}>
                <Text style={styles.labelModal}>Datas de Cruzamento</Text>
                <View style={styles.listaDatasCioDinamicas}>
                  {cioDatasCruzamento.map(function (dataValor, indice) {
                    return (
                      <View key={String(indice)} style={styles.linhaInputDataCio}>
                        <TextInput
                          style={styles.inputDataCioDinamica}
                          placeholder="DD/MM/AAAA"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="numeric"
                          maxLength={10}
                          value={dataValor}
                          onChangeText={function (texto) {
                            alterarDataCruzamentoCio(indice, texto);
                          }}
                        />
                        {renderizarBotaoRemoverDataCio(indice)}
                      </View>
                    );
                  })}

                  <TouchableOpacity
                    style={styles.botaoAdicionarDataCio}
                    onPress={adicionarDataCruzamentoCio}
                    activeOpacity={0.8}
                  >
                    <Feather name="plus" size={14} color="#D97706" />
                    <Text style={styles.botaoAdicionarDataCioTexto}>
                      Adicionar outro dia de cruzamento
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoGrupoModal}>
                <Text style={styles.labelModal}>Observações</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Detalhes do ciclo ou cruzamentos..."
                  placeholderTextColor="#9CA3AF"
                  value={cioObservacao}
                  onChangeText={setCioObservacao}
                />
              </View>

              <View style={styles.modalAcoesLinha}>
                <TouchableOpacity
                  style={styles.botaoModalCancelar}
                  onPress={fecharModalCio}
                >
                  <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoModalSalvarLaranja}
                  onPress={salvarCio}
                >
                  <Text style={styles.botaoModalSalvarTexto}>Salvar Cio</Text>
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
  headerTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8F5F0',
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
  },
  botaoVoltarQuadrado: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloHeaderTopo: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '900',
    color: '#1C1105',
  },
  espacadorHeader: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  linkVoltarLista: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  linkVoltarListaTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  cardPerfilPrincipal: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 28,
    padding: 20,
    marginBottom: 18,
  },
  fotoDestaqueImagem: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    backgroundColor: '#EFECE6',
    marginBottom: 16,
  },
  fotoDestaquePlaceholder: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    backgroundColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarCirculoDestaque: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FEF3C7',
    borderWidth: 2,
    borderColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetraDestaque: {
    fontFamily: 'serif',
    fontSize: 36,
    fontWeight: '900',
    color: '#D97706',
  },
  linhaNomeAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  grupoNomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  nomeDestaque: {
    fontFamily: 'serif',
    fontSize: 26,
    fontWeight: '900',
    color: '#111827',
  },
  racaSubtitulo: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 14,
  },
  badgeMacho: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeMachoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  badgeFemea: {
    backgroundColor: '#FCE7F3',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeFemeaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  badgeFilhote: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeFilhoteTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#D97706',
  },
  badgeAdulto: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeAdultoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
  },
  tabelaResumo: {
    borderTopWidth: 1,
    borderTopColor: '#EFECE6',
    paddingTop: 14,
    gap: 10,
    marginBottom: 16,
  },
  linhaResumoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resumoRotulo: {
    fontSize: 12,
    color: '#6B7280',
  },
  resumoValor: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  caixaObservacoes: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  observacoesLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  observacoesTexto: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 18,
  },
  botoesAcaoRapidaContainer: {
    gap: 10,
  },
  botaoPrimarioLaranja: {
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botaoPrimarioLaranjaTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  botoesSecundariosLinha: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoSecundarioBege: {
    flex: 1,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botaoSecundarioCastanhoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1105',
  },
  botaoSecundarioExcluir: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  botaoSecundarioExcluirTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EF4444',
  },
  barraAbas: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 4,
    gap: 4,
    marginBottom: 16,
  },
  abaBotao: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  abaBotaoAtivo: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
  },
  abaTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  abaTextoAtivo: {
    color: '#111827',
    fontWeight: '800',
  },
  painelAbaCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 28,
    padding: 20,
  },
  painelAbaCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  painelAbaCabecalhoEntre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  painelAbaTitulo: {
    fontFamily: 'serif',
    fontSize: 19,
    fontWeight: '900',
    color: '#111827',
  },
  grelhaBlocosInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 10,
  },
  blocoInfoItem: {
    width: '48%',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 14,
  },
  blocoInfoItemLarguraTotal: {
    width: '100%',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 14,
  },
  blocoInfoLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 4,
  },
  blocoInfoValor: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  botaoRegistrarVerde: {
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  botaoRegistrarTexto: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  listaItensAba: {
    gap: 12,
  },
  cartaoInternoAba: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    padding: 14,
  },
  cartaoInternoTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cartaoInternoTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  cartaoInternoDescricao: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  datasVacinaLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EFECE6',
  },
  dataVacinaTexto: {
    fontSize: 11,
    color: '#6B7280',
  },
  dataVacinaForte: {
    fontWeight: '700',
    color: '#1C1105',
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
    marginBottom: 16,
  },
  modalTitulo: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1105',
  },
  campoGrupoModal: {
    marginBottom: 12,
  },
  labelModal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1105',
    marginBottom: 5,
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
  modalAcoesLinha: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    width: '100%',
  },
  botaoModalCancelar: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoModalCancelarTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1105',
  },
  botaoModalSalvarLaranja: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoModalConfirmarExcluir: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoModalSalvarTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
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
    marginBottom: 8,
  },
  botaoRegistrarLaranjaPequeno: {
    backgroundColor: '#D97706',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cartaoInternoTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  blocoChipsCioCard: {
    marginTop: 6,
    marginBottom: 8,
  },
  labelChipsCioCard: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  chipsCioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipCioData: {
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
  chipCioDataTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  modalCardComScroll: {
    backgroundColor: '#F8F5F0',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#EFECE6',
    maxHeight: '88%',
  },
  linhaDuplaCioModal: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  colunaDuplaCioModal: {
    flex: 1,
  },
  linhaStatusCioModal: {
    flexDirection: 'row',
    gap: 8,
  },
  opcaoStatusCioBotao: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  opcaoStatusCioBotaoAtivo: {
    backgroundColor: '#FEF3C7',
    borderColor: '#D97706',
  },
  opcaoStatusCioTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  opcaoStatusCioTextoAtivo: {
    color: '#D97706',
    fontWeight: '800',
  },
  listaDatasCioDinamicas: {
    gap: 8,
  },
  linhaInputDataCio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputDataCioDinamica: {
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
  botaoRemoverDataCio: {
    width: 40,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoAdicionarDataCio: {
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
  botaoAdicionarDataCioTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
});
