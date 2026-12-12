import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import {
  cachorrosApi,
  vacinasApi,
  maternidadeApi,
  extrairMensagemErro,
  converterDataBrParaIso,
  converterDataIsoParaBr,
  calcularIdadeEClassificacao,
} from '../../services/api';

export default function DetalhesCachorroScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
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
      let nascimentoPadrao = '';
      if (recebido.nascimento) {
        nascimentoPadrao = recebido.nascimento;
      } else if (recebido.data_nascimento) {
        nascimentoPadrao = converterDataIsoParaBr(recebido.data_nascimento);
      }

      let classificacaoPadrao = 'Adulto';
      if (recebido.classificacao) {
        classificacaoPadrao = recebido.classificacao;
      }
      let idadePadrao = 'Não informada';
      if (recebido.idade) {
        idadePadrao = recebido.idade;
      }
      let fotoPadrao = '';
      if (recebido.fotoUrl) {
        fotoPadrao = recebido.fotoUrl;
      } else if (recebido.foto) {
        fotoPadrao = recebido.foto;
      }

      let sexoPadrao = 'Fêmea';
      if (recebido.sexo === 'Macho') {
        sexoPadrao = 'Macho';
      }

      return {
        id: String(recebido.id),
        nome: recebido.nome,
        raca: recebido.raca,
        sexo: sexoPadrao,
        idade: idadePadrao,
        nascimento: nascimentoPadrao,
        classificacao: classificacaoPadrao,
        inicial: String(recebido.nome).charAt(0).toUpperCase(),
        fotoUrl: fotoPadrao,
      };
    } else {
      return {
        id: '',
        nome: 'Cachorro',
        raca: '',
        sexo: 'Fêmea',
        idade: '',
        nascimento: '',
        classificacao: 'Adulto',
        inicial: 'C',
        fotoUrl: '',
      };
    }
  }

  const [dadosCao, setDadosCao] = useState(obterCaoInicial());
  const [abaAtiva, setAbaAtiva] = useState('informacoes');
  const [carregandoAbas, setCarregandoAbas] = useState(false);
  const [salvandoAcao, setSalvandoAcao] = useState(false);

  const [modalVacinaVisivel, setModalVacinaVisivel] = useState(false);
  const [modalEditarVisivel, setModalEditarVisivel] = useState(false);
  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);
  const [modalCioVisivel, setModalCioVisivel] = useState(false);

  const [nomeVacina, setNomeVacina] = useState('');
  const [dataUltimaDose, setDataUltimaDose] = useState('');
  const [dataProximaDose, setDataProximaDose] = useState('');

  const [editNome, setEditNome] = useState(dadosCao.nome);
  const [editRaca, setEditRaca] = useState(dadosCao.raca);
  const [editSexo, setEditSexo] = useState(dadosCao.sexo);
  const [editNascimento, setEditNascimento] = useState(dadosCao.nascimento);
  const [editFotoPreview, setEditFotoPreview] = useState(dadosCao.fotoUrl);
  const [editFotoBase64, setEditFotoBase64] = useState('');

  const [listaVacinas, setListaVacinas] = useState([]);
  const [listaCios, setListaCios] = useState([]);
  const [listaNinhadas, setListaNinhadas] = useState([]);

  const [editCioId, setEditCioId] = useState('');
  const [cioDataInicio, setCioDataInicio] = useState('');
  const [cioDataFim, setCioDataFim] = useState('');
  const [cioStatus, setCioStatus] = useState('Cruzou');
  const [cioParceiro, setCioParceiro] = useState('');
  const [cioDatasCruzamento, setCioDatasCruzamento] = useState(['']);
  const [cioObservacao, setCioObservacao] = useState('');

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

  function calcularStatusVacina(proximaIso) {
    if (!proximaIso) {
      return 'Em dia';
    }
    const partes = String(proximaIso).slice(0, 10).split('-');
    if (partes.length !== 3) {
      return 'Em dia';
    }
    const dataAlvo = new Date(
      parseInt(partes[0], 10),
      parseInt(partes[1], 10) - 1,
      parseInt(partes[2], 10)
    );
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const diffDias = Math.ceil((dataAlvo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDias < 0) {
      return 'Atrasada';
    } else if (diffDias <= 7) {
      return 'Pendente';
    } else {
      return 'Em dia';
    }
  }

  async function carregarDadosRelacionados() {
    if (dadosCao.id === '') {
      return;
    }
    setCarregandoAbas(true);
    try {
      const [respVacinas, respCios, respNinhadas] = await Promise.all([
        vacinasApi.listar(),
        maternidadeApi.listarCios(),
        maternidadeApi.listarNinhadas(),
      ]);

      if (Array.isArray(respVacinas.data)) {
        const vacinasDoCao = [];
        for (let i = 0; i < respVacinas.data.length; i++) {
          const v = respVacinas.data[i];
          if (String(v.cachorro_id) === String(dadosCao.id)) {
            vacinasDoCao.push({
              id: String(v.id),
              nome: v.nome_vacina,
              ultimaDose: converterDataIsoParaBr(v.data_aplicacao),
              proximaDose: converterDataIsoParaBr(v.proxima_dose),
              status: calcularStatusVacina(v.proxima_dose),
            });
          }
        }
        setListaVacinas(vacinasDoCao);
      }

      if (Array.isArray(respCios.data)) {
        const ciosDoCao = [];
        for (let i = 0; i < respCios.data.length; i++) {
          const c = respCios.data[i];
          if (String(c.cachorro_id) === String(dadosCao.id)) {
            let datasCruz = [];
            try {
              const respCruz = await maternidadeApi.listarCruzamentosPorCio(c.id);
              if (Array.isArray(respCruz.data)) {
                for (let j = 0; j < respCruz.data.length; j++) {
                  datasCruz.push(converterDataIsoParaBr(respCruz.data[j].data_cruzamento));
                }
              }
            } catch (errCruz) {
              datasCruz = [];
            }

            let statusTexto = 'Em andamento';
            if (c.cruzou === 1) {
              statusTexto = 'Cruzou';
            } else if (c.cruzou === true) {
              statusTexto = 'Cruzou';
            }

            let obsTexto = 'Sem observações registadas.';
            if (c.observacoes) {
              obsTexto = String(c.observacoes);
            }

            ciosDoCao.push({
              id: String(c.id),
              dataInicio: converterDataIsoParaBr(c.data_inicio),
              dataFim: converterDataIsoParaBr(c.data_fim),
              status: statusTexto,
              datasCruzamento: datasCruz,
              observacao: obsTexto,
            });
          }
        }
        setListaCios(ciosDoCao);
      }

      if (Array.isArray(respNinhadas.data)) {
        const ninhadasDoCao = [];
        for (let i = 0; i < respNinhadas.data.length; i++) {
          const n = respNinhadas.data[i];
          if (String(n.mae_id) === String(dadosCao.id)) {
            ninhadasDoCao.push({
              id: String(n.id),
              dataParto: converterDataIsoParaBr(n.data_nascimento),
              filhotes: String(n.quantidade_filhotes) + ' filhotes',
            });
          }
        }
        setListaNinhadas(ninhadasDoCao);
      }
    } catch (erro) {
      setCarregandoAbas(false);
    }
    setCarregandoAbas(false);
  }

  useEffect(function () {
    carregarDadosRelacionados();
  }, [dadosCao.id]);

  function voltarParaLista() {
    navigation.navigate('MainTabs', { screen: 'Cachorros' });
  }

  function selecionarAba(novaAba) {
    setAbaAtiva(novaAba);
  }

  function abrirModalVacina() {
    setNomeVacina('');
    setDataUltimaDose('');
    setDataProximaDose('');
    setModalVacinaVisivel(true);
  }

  function fecharModalVacina() {
    setModalVacinaVisivel(false);
  }

  function abrirModalEditar() {
    setEditNome(dadosCao.nome);
    setEditRaca(dadosCao.raca);
    setEditSexo(dadosCao.sexo);
    setEditNascimento(dadosCao.nascimento);
    setEditFotoPreview(dadosCao.fotoUrl);
    setEditFotoBase64('');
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

  async function selecionarNovaFotoGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissao.granted === false) {
      Alert.alert('Permissão necessária', 'Autorize o acesso à galeria para trocar a foto.');
      return;
    } else {
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (resultado.canceled === false) {
        if (resultado.assets) {
          if (resultado.assets.length > 0) {
            const ativo = resultado.assets[0];
            setEditFotoPreview(ativo.uri);
            if (ativo.base64) {
              setEditFotoBase64('data:image/jpeg;base64,' + ativo.base64);
            }
          }
        }
      }
    }
  }

  async function salvarEdicaoCao() {
    if (salvandoAcao === true) {
      return;
    }

    const nomeLimpo = editNome.trim();
    const racaLimpa = editRaca.trim();
    const nascLimpo = editNascimento.trim();

    if (nomeLimpo === '') {
      Alert.alert('Atenção', 'Informe o nome do cachorro.');
      return;
    } else if (racaLimpa === '') {
      Alert.alert('Atenção', 'Informe a raça do cachorro.');
      return;
    } else if (nascLimpo.length !== 10) {
      Alert.alert('Atenção', 'Informe a data de nascimento no formato DD/MM/AAAA.');
      return;
    } else {
      setSalvandoAcao(true);
      try {
        const dataIso = converterDataBrParaIso(nascLimpo);
        let sexoApi = 'Femea';
        if (editSexo === 'Macho') {
          sexoApi = 'Macho';
        }

        const payload = {
          nome: nomeLimpo,
          raca: racaLimpa,
          sexo: sexoApi,
          data_nascimento: dataIso,
        };
        if (editFotoBase64 !== '') {
          payload.foto = editFotoBase64;
        }

        const resposta = await cachorrosApi.atualizar(dadosCao.id, payload);
        if (resposta.status === 200) {
          const calculo = calcularIdadeEClassificacao(dataIso);
          let fotoAtualizada = dadosCao.fotoUrl;
          if (editFotoBase64 !== '') {
            fotoAtualizada = editFotoBase64;
          }

          setDadosCao({
            id: dadosCao.id,
            nome: nomeLimpo,
            raca: racaLimpa,
            sexo: editSexo,
            idade: calculo.idadeTexto,
            nascimento: nascLimpo,
            classificacao: calculo.classificacao,
            inicial: nomeLimpo.charAt(0).toUpperCase(),
            fotoUrl: fotoAtualizada,
          });
          setModalEditarVisivel(false);
        }
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível atualizar o cachorro.');
        Alert.alert('Erro', msg);
      }
      setSalvandoAcao(false);
    }
  }

  async function confirmarExclusaoCao() {
    if (salvandoAcao === true) {
      return;
    }
    setSalvandoAcao(true);
    try {
      await cachorrosApi.excluir(dadosCao.id);
      setModalExcluirVisivel(false);
      navigation.navigate('MainTabs', { screen: 'Cachorros' });
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível excluir o cachorro.');
      Alert.alert('Erro', msg);
    }
    setSalvandoAcao(false);
  }

  async function salvarNovaVacina() {
    if (salvandoAcao === true) {
      return;
    }
    const nomeLimpo = nomeVacina.trim();
    const doseLimpa = dataUltimaDose.trim();
    const proximaLimpa = dataProximaDose.trim();

    if (nomeLimpo === '') {
      Alert.alert('Atenção', 'Informe o nome da vacina.');
      return;
    } else if (doseLimpa.length !== 10) {
      Alert.alert('Atenção', 'Informe a data da aplicação no formato DD/MM/AAAA.');
      return;
    } else if (proximaLimpa.length !== 10) {
      Alert.alert('Atenção', 'Informe a data da próxima dose no formato DD/MM/AAAA.');
      return;
    } else {
      setSalvandoAcao(true);
      try {
        await vacinasApi.cadastrar({
          cachorro_id: Number(dadosCao.id),
          nome_vacina: nomeLimpo,
          data_aplicacao: converterDataBrParaIso(doseLimpa),
          proxima_dose: converterDataBrParaIso(proximaLimpa),
        });
        setModalVacinaVisivel(false);
        setAbaAtiva('vacinas');
        await carregarDadosRelacionados();
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível registrar a vacina.');
        Alert.alert('Erro', msg);
      }
      setSalvandoAcao(false);
    }
  }

  function abrirModalNovoCio() {
    setEditCioId('');
    setCioDataInicio('');
    setCioDataFim('');
    setCioStatus('Cruzou');
    setCioParceiro('');
    setCioDatasCruzamento(['']);
    setCioObservacao('');
    setModalCioVisivel(true);
  }

  function abrirModalEditarCio(cio) {
    setEditCioId(cio.id);
    setCioDataInicio(cio.dataInicio);
    setCioDataFim(cio.dataFim);
    setCioStatus(cio.status);
    setCioParceiro('');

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

  async function salvarCio() {
    if (salvandoAcao === true) {
      return;
    }
    const inicioLimpo = cioDataInicio.trim();
    const fimLimpo = cioDataFim.trim();

    if (inicioLimpo.length !== 10) {
      Alert.alert('Atenção', 'Informe a data de início do cio no formato DD/MM/AAAA.');
      return;
    } else if (fimLimpo.length !== 10) {
      Alert.alert('Atenção', 'Informe a data de fim do cio no formato DD/MM/AAAA.');
      return;
    } else {
      setSalvandoAcao(true);
      try {
        const datasValidas = [];
        for (let i = 0; i < cioDatasCruzamento.length; i++) {
          const limpa = cioDatasCruzamento[i].trim();
          if (limpa.length === 10) {
            datasValidas.push(limpa);
          }
        }

        let cruzouFlag = false;
        if (cioStatus === 'Cruzou') {
          cruzouFlag = true;
        } else if (datasValidas.length > 0) {
          cruzouFlag = true;
        }

        let idCioSalvo = editCioId;
        if (editCioId === '') {
          const respCio = await maternidadeApi.cadastrarCio({
            cachorro_id: Number(dadosCao.id),
            data_inicio: converterDataBrParaIso(inicioLimpo),
            data_fim: converterDataBrParaIso(fimLimpo),
            cruzou: cruzouFlag,
            observacoes: cioObservacao.trim(),
          });
          if (respCio.data) {
            if (respCio.data.cioId) {
              idCioSalvo = String(respCio.data.cioId);
            }
          }
        } else {
          await maternidadeApi.atualizarCio(editCioId, {
            data_inicio: converterDataBrParaIso(inicioLimpo),
            data_fim: converterDataBrParaIso(fimLimpo),
            cruzou: cruzouFlag,
            observacoes: cioObservacao.trim(),
          });
        }

        if (idCioSalvo !== '') {
          if (datasValidas.length > 0) {
            let nomeParceiro = 'Padreador não informado';
            if (cioParceiro.trim() !== '') {
              nomeParceiro = cioParceiro.trim();
            }
            if (editCioId === '') {
              for (let i = 0; i < datasValidas.length; i++) {
                await maternidadeApi.cadastrarCruzamento({
                  cio_id: Number(idCioSalvo),
                  data_cruzamento: converterDataBrParaIso(datasValidas[i]),
                  macho_parceiro: nomeParceiro,
                  observacoes: cioObservacao.trim(),
                });
              }
            }
          }
        }

        setModalCioVisivel(false);
        await carregarDadosRelacionados();
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível salvar o ciclo reprodutivo.');
        Alert.alert('Erro', msg);
      }
      setSalvandoAcao(false);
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

  function renderizarBadgeStatusVacina(status) {
    if (status === 'Atrasada') {
      return (
        <View style={styles.badgeVermelho}>
          <Text style={styles.badgeVermelhoTexto}>Atrasada</Text>
        </View>
      );
    } else if (status === 'Pendente') {
      return (
        <View style={styles.badgeFilhote}>
          <Text style={styles.badgeFilhoteTexto}>Pendente</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.badgeMacho}>
          <Text style={styles.badgeMachoTexto}>Em dia</Text>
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

  function obterEstiloSexoEditModal(opcao) {
    if (editSexo === opcao) {
      return [styles.opcaoStatusCioBotao, styles.opcaoStatusCioBotaoAtivo];
    } else {
      return styles.opcaoStatusCioBotao;
    }
  }

  function obterEstiloTextoSexoEditModal(opcao) {
    if (editSexo === opcao) {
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

  function renderizarPreviewFotoEdit() {
    if (editFotoPreview !== '') {
      return (
        <Image source={{ uri: editFotoPreview }} style={styles.previewFotoEdit} />
      );
    } else {
      return null;
    }
  }

  function renderizarConteudoAba() {
    if (carregandoAbas === true) {
      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.loadingAbaBox}>
            <ActivityIndicator size="small" color="#D97706" />
            <Text style={styles.loadingAbaTexto}>Sincronizando dados...</Text>
          </View>
        </View>
      );
    } else if (abaAtiva === 'informacoes') {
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
              <Text style={styles.blocoInfoLabel}>Classificação</Text>
              <Text style={styles.blocoInfoValor}>{dadosCao.classificacao}</Text>
            </View>
          </View>
        </View>
      );
    } else if (abaAtiva === 'vacinas') {
      let conteudoVacinas = null;
      if (listaVacinas.length === 0) {
        conteudoVacinas = (
          <Text style={styles.vazioAbaTexto}>Nenhuma vacina cadastrada para este cão.</Text>
        );
      } else {
        conteudoVacinas = listaVacinas.map(function (vacina) {
          return (
            <View key={vacina.id} style={styles.cartaoInternoAba}>
              <View style={styles.cartaoInternoTopo}>
                <Text style={styles.cartaoInternoTitulo}>{vacina.nome}</Text>
                {renderizarBadgeStatusVacina(vacina.status)}
              </View>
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
        });
      }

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

          <View style={styles.listaItensAba}>{conteudoVacinas}</View>
        </View>
      );
    } else if (abaAtiva === 'cio') {
      let conteudoCios = null;
      if (listaCios.length === 0) {
        conteudoCios = (
          <Text style={styles.vazioAbaTexto}>Nenhum registro de cio cadastrado para este cão.</Text>
        );
      } else {
        conteudoCios = listaCios.map(function (cio) {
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
        });
      }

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

          <View style={styles.listaItensAba}>{conteudoCios}</View>
        </View>
      );
    } else {
      let conteudoNinhadas = null;
      if (listaNinhadas.length === 0) {
        conteudoNinhadas = (
          <Text style={styles.vazioAbaTexto}>Nenhuma ninhada registrada para este cão.</Text>
        );
      } else {
        conteudoNinhadas = listaNinhadas.map(function (ninhada) {
          return (
            <View key={ninhada.id} style={styles.cartaoInternoAba}>
              <View style={styles.cartaoInternoTopo}>
                <Text style={styles.cartaoInternoTitulo}>Parto em {ninhada.dataParto}</Text>
                <View style={styles.badgeAdulto}>
                  <Text style={styles.badgeAdultoTexto}>{ninhada.filhotes}</Text>
                </View>
              </View>
            </View>
          );
        });
      }

      return (
        <View style={styles.painelAbaCard}>
          <View style={styles.painelAbaCabecalhoEntre}>
            <View style={styles.painelAbaCabecalho}>
              <Feather name="heart" size={18} color="#EC4899" />
              <Text style={styles.painelAbaTitulo}>Histórico de Ninhadas</Text>
            </View>
          </View>

          <View style={styles.listaItensAba}>{conteudoNinhadas}</View>
        </View>
      );
    }
  }

  return (
    <View style={styles.safeArea}>
      <View style={[styles.headerTopo, { paddingTop: insets.top + 10 }]}>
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
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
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
              <Text style={styles.resumoRotulo}>Classificação</Text>
              {renderizarBadgeClassificacao()}
            </View>
          </View>

          <View style={styles.botoesAcaoRapidaContainer}>
            <TouchableOpacity
              style={styles.botaoPrimarioLaranja}
              onPress={abrirModalVacina}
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
              <Text style={styles.labelModal}>Data da Aplicação *</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
                value={dataUltimaDose}
                onChangeText={function (t) {
                  setDataUltimaDose(aplicarMascaraData(t));
                }}
              />
            </View>

            <View style={styles.campoGrupoModal}>
              <Text style={styles.labelModal}>Próxima Dose *</Text>
              <TextInput
                style={styles.inputModal}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                maxLength={10}
                value={dataProximaDose}
                onChangeText={function (t) {
                  setDataProximaDose(aplicarMascaraData(t));
                }}
              />
            </View>

            <View style={styles.modalAcoesLinha}>
              <TouchableOpacity
                style={styles.botaoModalCancelar}
                onPress={fecharModalVacina}
                disabled={salvandoAcao}
              >
                <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoModalSalvarLaranja}
                onPress={salvarNovaVacina}
                disabled={salvandoAcao}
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
          <View style={styles.modalCardComScroll}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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
                <Text style={styles.labelModal}>Sexo *</Text>
                <View style={styles.linhaStatusCioModal}>
                  <TouchableOpacity
                    style={obterEstiloSexoEditModal('Macho')}
                    onPress={() => setEditSexo('Macho')}
                  >
                    <Text style={obterEstiloTextoSexoEditModal('Macho')}>Macho</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={obterEstiloSexoEditModal('Fêmea')}
                    onPress={() => setEditSexo('Fêmea')}
                  >
                    <Text style={obterEstiloTextoSexoEditModal('Fêmea')}>Fêmea</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.campoGrupoModal}>
                <Text style={styles.labelModal}>Data de Nascimento *</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="DD/MM/AAAA"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  maxLength={10}
                  value={editNascimento}
                  onChangeText={function (t) {
                    setEditNascimento(aplicarMascaraData(t));
                  }}
                />
              </View>

              <View style={styles.campoGrupoModal}>
                <Text style={styles.labelModal}>Foto do Cachorro</Text>
                <TouchableOpacity
                  style={styles.botaoAdicionarDataCio}
                  onPress={selecionarNovaFotoGaleria}
                  activeOpacity={0.8}
                >
                  <Feather name="image" size={15} color="#D97706" />
                  <Text style={styles.botaoAdicionarDataCioTexto}>
                    Trocar Foto da Galeria
                  </Text>
                </TouchableOpacity>
                {renderizarPreviewFotoEdit()}
              </View>

              <View style={styles.modalAcoesLinha}>
                <TouchableOpacity
                  style={styles.botaoModalCancelar}
                  onPress={fecharModalEditar}
                  disabled={salvandoAcao}
                >
                  <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoModalSalvarLaranja}
                  onPress={salvarEdicaoCao}
                  disabled={salvandoAcao}
                >
                  <Text style={styles.botaoModalSalvarTexto}>Salvar Alterações</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
                disabled={salvandoAcao}
              >
                <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoModalConfirmarExcluir}
                onPress={confirmarExclusaoCao}
                disabled={salvandoAcao}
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
                  <Text style={styles.labelModal}>Fim do Cio *</Text>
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
                <Text style={styles.labelModal}>Macho Parceiro (Padreador)</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="Ex: Thor"
                  placeholderTextColor="#9CA3AF"
                  value={cioParceiro}
                  onChangeText={setCioParceiro}
                />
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
                  disabled={salvandoAcao}
                >
                  <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoModalSalvarLaranja}
                  onPress={salvarCio}
                  disabled={salvandoAcao}
                >
                  <Text style={styles.botaoModalSalvarTexto}>Salvar Cio</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
  badgeVermelho: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeVermelhoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF4444',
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
  loadingAbaBox: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 8,
  },
  loadingAbaTexto: {
    fontSize: 12,
    color: '#6B7280',
  },
  vazioAbaTexto: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    paddingVertical: 16,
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
  botaoRegistrarLaranjaPequeno: {
    backgroundColor: '#D97706',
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
  cartaoInternoTopoDireita: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  previewFotoEdit: {
    width: 90,
    height: 90,
    borderRadius: 14,
    alignSelf: 'center',
    marginTop: 10,
    backgroundColor: '#EFECE6',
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
  modalCardComScroll: {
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
