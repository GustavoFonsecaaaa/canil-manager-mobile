import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Modal,
  Switch,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import {
  authApi,
  obterSessao,
  salvarSessao,
  limparSessao,
  extrairMensagemErro,
} from '../../services/api';
import {
  obterPreferenciasNotificacoes,
  salvarPreferenciasNotificacoes,
  reSincronizarNotificacoesComApi,
} from '../../services/notificacoes';

export default function PerfilScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [usuarioId, setUsuarioId] = useState('');
  const [tokenAtual, setTokenAtual] = useState('');
  const [manterConectadoAtual, setManterConectadoAtual] = useState(true);
  const [nomeUsuario, setNomeUsuario] = useState('Criador');
  const [emailUsuario, setEmailUsuario] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [fotoBase64Nova, setFotoBase64Nova] = useState('');

  const [carregandoPerfil, setCarregandoPerfil] = useState(true);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);

  const [prefsNotif, setPrefsNotif] = useState({
    geral: true,
    cio: true,
    vacinas: true,
    parto: true,
    racao: true,
  });

  const [modalEmailVisivel, setModalEmailVisivel] = useState(false);
  const [etapaEmail, setEtapaEmail] = useState(1);
  const [novoEmail, setNovoEmail] = useState('');
  const [confirmarNovoEmail, setConfirmarNovoEmail] = useState('');
  const [codigoEmail, setCodigoEmail] = useState('');
  const [processandoEmail, setProcessandoEmail] = useState(false);

  const [modalSenhaVisivel, setModalSenhaVisivel] = useState(false);
  const [etapaSenha, setEtapaSenha] = useState(1);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);
  const [codigoSenha, setCodigoSenha] = useState('');
  const [processandoSenha, setProcessandoSenha] = useState(false);

  useEffect(function () {
    carregarDadosIniciais();
  }, []);

  async function carregarDadosIniciais() {
    setCarregandoPerfil(true);
    try {
      const [sessao, prefsSalvas] = await Promise.all([
        obterSessao(),
        obterPreferenciasNotificacoes(),
      ]);

      setPrefsNotif(prefsSalvas);
      setManterConectadoAtual(sessao.manterConectado);
      if (sessao.token) {
        setTokenAtual(sessao.token);
      }

      if (sessao.usuario) {
        if (sessao.usuario.id) {
          setUsuarioId(String(sessao.usuario.id));
        }
        if (sessao.usuario.nome) {
          setNomeUsuario(String(sessao.usuario.nome));
        }
        if (sessao.usuario.email) {
          setEmailUsuario(String(sessao.usuario.email));
        }
        if (sessao.usuario.foto) {
          setFotoUrl(String(sessao.usuario.foto));
        }
      }

      if (sessao.token) {
        const resposta = await authApi.obterPerfil();
        if (resposta.status === 200) {
          if (resposta.data) {
            if (resposta.data.id) {
              setUsuarioId(String(resposta.data.id));
            }
            if (resposta.data.nome) {
              setNomeUsuario(String(resposta.data.nome));
            }
            if (resposta.data.email) {
              setEmailUsuario(String(resposta.data.email));
            }
            if (resposta.data.foto) {
              setFotoUrl(String(resposta.data.foto));
            }
            await salvarSessao(
              {
                token: sessao.token,
                id: resposta.data.id,
                nome: resposta.data.nome,
                email: resposta.data.email,
                foto: resposta.data.foto,
              },
              sessao.manterConectado
            );
          }
        }
      }
    } catch (erro) {
      setCarregandoPerfil(false);
    }
    setCarregandoPerfil(false);
  }

  function obterInicialUsuario() {
    const limpo = nomeUsuario.trim();
    if (limpo !== '') {
      return limpo.charAt(0).toUpperCase();
    } else {
      return 'C';
    }
  }

  function voltarParaDashboard() {
    navigation.navigate('MainTabs', { screen: 'Dashboard' });
  }

  async function selecionarFotoPerfil() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissao.granted === false) {
      Alert.alert(
        'Permissão necessária',
        'Autorize o acesso à galeria para atualizar sua foto de perfil.'
      );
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
            setFotoUrl(ativo.uri);
            if (ativo.base64) {
              setFotoBase64Nova('data:image/jpeg;base64,' + ativo.base64);
            }
          }
        }
      }
    }
  }

  async function salvarAlteracoesPerfil() {
    if (salvandoPerfil === true) {
      return;
    }
    const nomeLimpo = nomeUsuario.trim();
    if (nomeLimpo === '') {
      Alert.alert('Atenção', 'Informe o seu nome para salvar o perfil.');
      return;
    }

    setSalvandoPerfil(true);
    try {
      const payload = {
        nome: nomeLimpo,
        email: emailUsuario,
      };
      if (fotoBase64Nova !== '') {
        payload.foto = fotoBase64Nova;
      }

      const resposta = await authApi.atualizarPerfil(payload);
      if (resposta.status === 200) {
        let fotoFinal = fotoUrl;
        if (fotoBase64Nova !== '') {
          fotoFinal = fotoBase64Nova;
        }
        await salvarSessao(
          {
            token: tokenAtual,
            id: usuarioId,
            nome: nomeLimpo,
            email: emailUsuario,
            foto: fotoFinal,
          },
          manterConectadoAtual
        );
        setFotoUrl(fotoFinal);
        setFotoBase64Nova('');
        Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      }
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Não foi possível atualizar o perfil.');
      Alert.alert('Erro', msg);
    }
    setSalvandoPerfil(false);
  }

  function abrirModalEmail() {
    setEtapaEmail(1);
    setNovoEmail('');
    setConfirmarNovoEmail('');
    setCodigoEmail('');
    setModalEmailVisivel(true);
  }

  function fecharModalEmail() {
    if (processandoEmail === true) {
      return;
    }
    setModalEmailVisivel(false);
  }

  function validarFormatoEmail(texto) {
    const limpo = texto.trim();
    if (limpo.includes('@')) {
      if (limpo.includes('.')) {
        return true;
      }
    }
    return false;
  }

  async function enviarCodigoEmail() {
    if (processandoEmail === true) {
      return;
    }
    const emailLimpo = novoEmail.trim();
    const confirmaLimpo = confirmarNovoEmail.trim();

    if (validarFormatoEmail(emailLimpo) === false) {
      Alert.alert('Atenção', 'Informe um endereço de e-mail válido.');
      return;
    } else if (emailLimpo !== confirmaLimpo) {
      Alert.alert('Atenção', 'Os dois endereços de e-mail não coincidem.');
      return;
    } else {
      setProcessandoEmail(true);
      try {
        await authApi.solicitarCodigo('email', emailLimpo);
        setEtapaEmail(2);
        Alert.alert(
          'Código enviado',
          'Enviamos um código de 6 dígitos para ' + emailLimpo + '.'
        );
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível enviar o código de verificação.');
        Alert.alert('Erro', msg);
      }
      setProcessandoEmail(false);
    }
  }

  async function confirmarTrocaEmail() {
    if (processandoEmail === true) {
      return;
    }
    const codigoLimpo = codigoEmail.trim();
    if (codigoLimpo.length !== 6) {
      Alert.alert('Atenção', 'Digite o código numérico de 6 dígitos.');
      return;
    }

    setProcessandoEmail(true);
    try {
      await authApi.confirmarAlteracao('email', codigoLimpo);
      const emailAtualizado = novoEmail.trim();
      setEmailUsuario(emailAtualizado);
      await salvarSessao(
        {
          token: tokenAtual,
          id: usuarioId,
          nome: nomeUsuario,
          email: emailAtualizado,
          foto: fotoUrl,
        },
        manterConectadoAtual
      );
      setModalEmailVisivel(false);
      Alert.alert('Sucesso', 'Seu e-mail foi alterado com sucesso!');
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Código inválido ou expirado.');
      Alert.alert('Erro', msg);
    }
    setProcessandoEmail(false);
  }

  function abrirModalSenha() {
    setEtapaSenha(1);
    setNovaSenha('');
    setConfirmarNovaSenha('');
    setMostrarNovaSenha(false);
    setCodigoSenha('');
    setModalSenhaVisivel(true);
  }

  function fecharModalSenha() {
    if (processandoSenha === true) {
      return;
    }
    setModalSenhaVisivel(false);
  }

  function alternarVisibilidadeNovaSenha() {
    if (mostrarNovaSenha === true) {
      setMostrarNovaSenha(false);
    } else {
      setMostrarNovaSenha(true);
    }
  }

  function obterSecureNovaSenha() {
    if (mostrarNovaSenha === true) {
      return false;
    } else {
      return true;
    }
  }

  function renderizarOlhoNovaSenha() {
    if (mostrarNovaSenha === true) {
      return <Feather name="eye-off" size={16} color="#6B7280" />;
    } else {
      return <Feather name="eye" size={16} color="#6B7280" />;
    }
  }

  async function enviarCodigoSenha() {
    if (processandoSenha === true) {
      return;
    }
    if (novaSenha.length < 6) {
      Alert.alert('Atenção', 'A nova senha deve ter no mínimo 6 caracteres.');
      return;
    } else if (novaSenha !== confirmarNovaSenha) {
      Alert.alert('Atenção', 'As senhas informadas não coincidem.');
      return;
    } else {
      setProcessandoSenha(true);
      try {
        await authApi.solicitarCodigo('senha', novaSenha);
        setEtapaSenha(2);
        Alert.alert(
          'Código enviado',
          'Enviamos um código de 6 dígitos para o seu e-mail atual (' + emailUsuario + ').'
        );
      } catch (erro) {
        const msg = extrairMensagemErro(erro, 'Não foi possível enviar o código de verificação.');
        Alert.alert('Erro', msg);
      }
      setProcessandoSenha(false);
    }
  }

  async function confirmarTrocaSenha() {
    if (processandoSenha === true) {
      return;
    }
    const codigoLimpo = codigoSenha.trim();
    if (codigoLimpo.length !== 6) {
      Alert.alert('Atenção', 'Digite o código numérico de 6 dígitos.');
      return;
    }

    setProcessandoSenha(true);
    try {
      await authApi.confirmarAlteracao('senha', codigoLimpo);
      setModalSenhaVisivel(false);
      Alert.alert('Sucesso', 'Sua senha foi atualizada com sucesso!');
    } catch (erro) {
      const msg = extrairMensagemErro(erro, 'Código inválido ou expirado.');
      Alert.alert('Erro', msg);
    }
    setProcessandoSenha(false);
  }

  async function alternarPreferenciaNotificacao(chave, novoValor) {
    const novasPrefs = {
      geral: prefsNotif.geral,
      cio: prefsNotif.cio,
      vacinas: prefsNotif.vacinas,
      parto: prefsNotif.parto,
      racao: prefsNotif.racao,
    };

    if (chave === 'geral') {
      novasPrefs.geral = novoValor;
    } else if (chave === 'cio') {
      novasPrefs.cio = novoValor;
    } else if (chave === 'vacinas') {
      novasPrefs.vacinas = novoValor;
    } else if (chave === 'parto') {
      novasPrefs.parto = novoValor;
    } else if (chave === 'racao') {
      novasPrefs.racao = novoValor;
    }

    setPrefsNotif(novasPrefs);
    await salvarPreferenciasNotificacoes(novasPrefs);
    await reSincronizarNotificacoesComApi();
  }

  async function sairDaConta() {
    await limparSessao();
    navigation.replace('Login');
  }

  function renderizarAvatarPerfil() {
    if (fotoUrl !== '') {
      return (
        <Image source={{ uri: fotoUrl }} style={styles.avatarFoto} />
      );
    } else {
      return (
        <View style={styles.avatarGrande}>
          <Text style={styles.avatarGrandeTexto}>{obterInicialUsuario()}</Text>
        </View>
      );
    }
  }

  function renderizarConteudoBotaoSalvarPerfil() {
    if (salvandoPerfil === true) {
      return <ActivityIndicator size="small" color="#FFFFFF" />;
    } else {
      return <Text style={styles.botaoSalvarPerfilTexto}>Salvar Perfil</Text>;
    }
  }

  function renderizarEtapaModalEmail() {
    if (etapaEmail === 1) {
      return (
        <View>
          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Novo e-mail *</Text>
            <TextInput
              style={styles.inputModal}
              placeholder="novo@email.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              value={novoEmail}
              onChangeText={setNovoEmail}
            />
          </View>

          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Confirmar novo e-mail *</Text>
            <TextInput
              style={styles.inputModal}
              placeholder="Repita o novo e-mail"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              value={confirmarNovoEmail}
              onChangeText={setConfirmarNovoEmail}
            />
          </View>

          <View style={styles.modalBotoesLinha}>
            <TouchableOpacity
              style={styles.botaoModalCancelar}
              onPress={fecharModalEmail}
              disabled={processandoEmail}
            >
              <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoModalConfirmar}
              onPress={enviarCodigoEmail}
              disabled={processandoEmail}
            >
              <Text style={styles.botaoModalConfirmarTexto}>Enviar Código</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    } else {
      return (
        <View>
          <Text style={styles.descricaoEtapaCodigo}>
            Digite o código de 6 dígitos enviado para {novoEmail.trim()}.
          </Text>
          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Código de Verificação *</Text>
            <TextInput
              style={styles.inputCodigoModal}
              placeholder="000000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              maxLength={6}
              value={codigoEmail}
              onChangeText={setCodigoEmail}
            />
          </View>

          <View style={styles.modalBotoesLinha}>
            <TouchableOpacity
              style={styles.botaoModalCancelar}
              onPress={() => setEtapaEmail(1)}
              disabled={processandoEmail}
            >
              <Text style={styles.botaoModalCancelarTexto}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoModalConfirmar}
              onPress={confirmarTrocaEmail}
              disabled={processandoEmail}
            >
              <Text style={styles.botaoModalConfirmarTexto}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  }

  function renderizarEtapaModalSenha() {
    if (etapaSenha === 1) {
      return (
        <View>
          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Nova senha *</Text>
            <View style={styles.inputSenhaRow}>
              <TextInput
                style={styles.inputSenhaFlex}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={obterSecureNovaSenha()}
                value={novaSenha}
                onChangeText={setNovaSenha}
              />
              <TouchableOpacity
                style={styles.botaoOlho}
                onPress={alternarVisibilidadeNovaSenha}
              >
                {renderizarOlhoNovaSenha()}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Confirmar nova senha *</Text>
            <TextInput
              style={styles.inputModal}
              placeholder="Repita a nova senha"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={obterSecureNovaSenha()}
              value={confirmarNovaSenha}
              onChangeText={setConfirmarNovaSenha}
            />
          </View>

          <View style={styles.modalBotoesLinha}>
            <TouchableOpacity
              style={styles.botaoModalCancelar}
              onPress={fecharModalSenha}
              disabled={processandoSenha}
            >
              <Text style={styles.botaoModalCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoModalConfirmar}
              onPress={enviarCodigoSenha}
              disabled={processandoSenha}
            >
              <Text style={styles.botaoModalConfirmarTexto}>Enviar Código</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    } else {
      return (
        <View>
          <Text style={styles.descricaoEtapaCodigo}>
            Digite o código de 6 dígitos enviado para {emailUsuario}.
          </Text>
          <View style={styles.campoModal}>
            <Text style={styles.labelModal}>Código de Verificação *</Text>
            <TextInput
              style={styles.inputCodigoModal}
              placeholder="000000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              maxLength={6}
              value={codigoSenha}
              onChangeText={setCodigoSenha}
            />
          </View>

          <View style={styles.modalBotoesLinha}>
            <TouchableOpacity
              style={styles.botaoModalCancelar}
              onPress={() => setEtapaSenha(1)}
              disabled={processandoSenha}
            >
              <Text style={styles.botaoModalCancelarTexto}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoModalConfirmar}
              onPress={confirmarTrocaSenha}
              disabled={processandoSenha}
            >
              <Text style={styles.botaoModalConfirmarTexto}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  }

  function obterCorThumb(ativo) {
    if (ativo === true) {
      return '#D97706';
    } else {
      return '#9CA3AF';
    }
  }

  function renderizarCorpoTela() {
    if (carregandoPerfil === true) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97706" />
          <Text style={styles.loadingTexto}>Carregando perfil...</Text>
        </View>
      );
    } else {
      return (
        <View style={styles.blocosContainer}>
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.avatarTouchable}
              onPress={selecionarFotoPerfil}
              activeOpacity={0.8}
            >
              {renderizarAvatarPerfil()}
              <View style={styles.badgeCamera}>
                <Feather name="camera" size={14} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
            <Text style={styles.dicaFotoTexto}>Toque na foto para alterar</Text>

            <View style={styles.campoFormulario}>
              <Text style={styles.labelCampo}>Nome do Canil / Criador</Text>
              <TextInput
                style={styles.inputCampo}
                value={nomeUsuario}
                onChangeText={setNomeUsuario}
                placeholder="Seu nome"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.campoFormulario}>
              <Text style={styles.labelCampo}>E-mail atual</Text>
              <View style={styles.campoSomenteLeitura}>
                <Text style={styles.campoSomenteLeituraTexto}>{emailUsuario}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.botaoSalvarPerfil}
              onPress={salvarAlteracoesPerfil}
              disabled={salvandoPerfil}
              activeOpacity={0.85}
            >
              {renderizarConteudoBotaoSalvarPerfil()}
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cabecalhoSecao}>
              <Feather name="lock" size={16} color="#D97706" />
              <Text style={styles.tituloSecao}>Segurança da Conta</Text>
            </View>

            <TouchableOpacity
              style={styles.botaoOpcaoSeguranca}
              onPress={abrirModalEmail}
              activeOpacity={0.8}
            >
              <View style={styles.opcaoSegurancaEsquerda}>
                <Feather name="mail" size={16} color="#1C1105" />
                <Text style={styles.opcaoSegurancaTexto}>Alterar E-mail</Text>
              </View>
              <Feather name="chevron-right" size={16} color="#9CA3AF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoOpcaoSeguranca}
              onPress={abrirModalSenha}
              activeOpacity={0.8}
            >
              <View style={styles.opcaoSegurancaEsquerda}>
                <Feather name="key" size={16} color="#1C1105" />
                <Text style={styles.opcaoSegurancaTexto}>Alterar Senha</Text>
              </View>
              <Feather name="chevron-right" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <View style={styles.cabecalhoSecao}>
              <Feather name="bell" size={16} color="#D97706" />
              <Text style={styles.tituloSecao}>Central de Notificações</Text>
            </View>

            <View style={styles.linhaSwitchDestaque}>
              <View style={styles.switchTextoGrupo}>
                <Text style={styles.switchTituloPrincipal}>Ativar todas as notificações</Text>
                <Text style={styles.switchSubtitulo}>Chave geral dos alertas do aparelho</Text>
              </View>
              <Switch
                value={prefsNotif.geral}
                onValueChange={(v) => alternarPreferenciaNotificacao('geral', v)}
                trackColor={{ false: '#EFECE6', true: '#FDE68A' }}
                thumbColor={obterCorThumb(prefsNotif.geral)}
              />
            </View>

            <View style={styles.linhaSwitch}>
              <Text style={styles.switchTitulo}>Entrada no cio</Text>
              <Switch
                value={prefsNotif.cio}
                disabled={prefsNotif.geral === false}
                onValueChange={(v) => alternarPreferenciaNotificacao('cio', v)}
                trackColor={{ false: '#EFECE6', true: '#FDE68A' }}
                thumbColor={obterCorThumb(prefsNotif.cio)}
              />
            </View>

            <View style={styles.linhaSwitch}>
              <Text style={styles.switchTitulo}>Vacinas (vencendo e atrasadas)</Text>
              <Switch
                value={prefsNotif.vacinas}
                disabled={prefsNotif.geral === false}
                onValueChange={(v) => alternarPreferenciaNotificacao('vacinas', v)}
                trackColor={{ false: '#EFECE6', true: '#FDE68A' }}
                thumbColor={obterCorThumb(prefsNotif.vacinas)}
              />
            </View>

            <View style={styles.linhaSwitch}>
              <Text style={styles.switchTitulo}>Previsão de parto</Text>
              <Switch
                value={prefsNotif.parto}
                disabled={prefsNotif.geral === false}
                onValueChange={(v) => alternarPreferenciaNotificacao('parto', v)}
                trackColor={{ false: '#EFECE6', true: '#FDE68A' }}
                thumbColor={obterCorThumb(prefsNotif.parto)}
              />
            </View>

            <View style={styles.linhaSwitchUltima}>
              <Text style={styles.switchTitulo}>Estoque de ração (último saco)</Text>
              <Switch
                value={prefsNotif.racao}
                disabled={prefsNotif.geral === false}
                onValueChange={(v) => alternarPreferenciaNotificacao('racao', v)}
                trackColor={{ false: '#EFECE6', true: '#FDE68A' }}
                thumbColor={obterCorThumb(prefsNotif.racao)}
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.botaoSair}
            onPress={sairDaConta}
            activeOpacity={0.85}
          >
            <Feather name="log-out" size={16} color="#FFFFFF" />
            <Text style={styles.botaoSairTexto}>Sair da conta</Text>
          </TouchableOpacity>
        </View>
      );
    }
  }

  return (
    <View style={styles.safeArea}>
      <View style={[styles.headerTopo, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.botaoVoltarQuadrado}
          onPress={voltarParaDashboard}
          activeOpacity={0.75}
        >
          <Feather name="arrow-left" size={20} color="#1C1105" />
        </TouchableOpacity>

        <Text style={styles.tituloHeaderTopo}>Meu Perfil</Text>

        <View style={styles.espacadorHeader} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderizarCorpoTela()}
      </ScrollView>

      <Modal
        visible={modalEmailVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalEmail}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Alterar E-mail</Text>
              <TouchableOpacity onPress={fecharModalEmail}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {renderizarEtapaModalEmail()}
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalSenhaVisivel}
        transparent
        animationType="fade"
        onRequestClose={fecharModalSenha}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Alterar Senha</Text>
              <TouchableOpacity onPress={fecharModalSenha}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            {renderizarEtapaModalSenha()}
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
    paddingTop: 18,
    paddingBottom: 40,
  },
  loadingContainer: {
    paddingVertical: 64,
    alignItems: 'center',
    gap: 12,
  },
  loadingTexto: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  blocosContainer: {
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 24,
    padding: 20,
  },
  avatarTouchable: {
    alignSelf: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  avatarGrande: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGrandeTexto: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
  },
  avatarFoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#EFECE6',
  },
  badgeCamera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1C1105',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dicaFotoTexto: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  campoFormulario: {
    marginBottom: 14,
  },
  labelCampo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1105',
    marginBottom: 6,
  },
  inputCampo: {
    height: 46,
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1C1105',
    fontWeight: '600',
  },
  campoSomenteLeitura: {
    height: 46,
    backgroundColor: '#EFECE6',
    borderRadius: 14,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  campoSomenteLeituraTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  botaoSalvarPerfil: {
    height: 48,
    backgroundColor: '#D97706',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  botaoSalvarPerfilTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  cabecalhoSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  tituloSecao: {
    fontFamily: 'serif',
    fontSize: 17,
    fontWeight: '900',
    color: '#1C1105',
  },
  botaoOpcaoSeguranca: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  opcaoSegurancaEsquerda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  opcaoSegurancaTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  linhaSwitchDestaque: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  switchTextoGrupo: {
    flex: 1,
    paddingRight: 10,
  },
  switchTituloPrincipal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C1105',
  },
  switchSubtitulo: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  linhaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFECE6',
  },
  linhaSwitchUltima: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  switchTitulo: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1105',
    flex: 1,
    paddingRight: 10,
  },
  botaoSair: {
    width: '100%',
    height: 50,
    backgroundColor: '#EF4444',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  botaoSairTexto: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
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
  descricaoEtapaCodigo: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 14,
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
  inputCodigoModal: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#D97706',
    borderRadius: 14,
    height: 50,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 8,
    color: '#1C1105',
  },
  inputSenhaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 14,
    height: 44,
  },
  inputSenhaFlex: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#1C1105',
  },
  botaoOlho: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
  },
  modalBotoesLinha: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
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
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1105',
  },
  botaoModalConfirmar: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoModalConfirmarTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
