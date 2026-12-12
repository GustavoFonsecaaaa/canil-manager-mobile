import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import {
  cachorrosApi,
  vacinasApi,
  maternidadeApi,
  racoesApi,
  converterDataIsoParaBr,
  calcularIdadeEClassificacao,
} from '../../services/api';
import {
  solicitarPermissaoNotificacoes,
  sincronizarNotificacoesCanil,
} from '../../services/notificacoes';

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const [totalCaes, setTotalCaes] = useState(0);
  const [totalMachos, setTotalMachos] = useState(0);
  const [totalFemeas, setTotalFemeas] = useState(0);
  const [totalFilhotes, setTotalFilhotes] = useState(0);
  const [vacinasAlerta, setVacinasAlerta] = useState(0);
  const [totalNinhadas, setTotalNinhadas] = useState(0);
  const [racoesBaixas, setRacoesBaixas] = useState(0);

  const [ultimosCios, setUltimosCios] = useState([]);
  const [caesRecentes, setCaesRecentes] = useState([]);

  async function carregarDashboard(ehRefresh) {
    if (ehRefresh === true) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }

    try {
      const [respCaes, respVacinas, respNinhadas, respCios, respRacoes, respConsumos] =
        await Promise.all([
          cachorrosApi.listar(),
          vacinasApi.listar(),
          maternidadeApi.listarNinhadas(),
          maternidadeApi.listarCios(),
          racoesApi.listar(),
          racoesApi.listarConsumo(),
        ]);

      if (Array.isArray(respCaes.data)) {
        const lista = respCaes.data;
        let machos = 0;
        let femeas = 0;
        let filhotes = 0;
        const recentes = [];

        for (let i = 0; i < lista.length; i++) {
          const item = lista[i];
          const calculo = calcularIdadeEClassificacao(item.data_nascimento);

          let sexoFormatado = 'Fêmea';
          if (item.sexo === 'Macho') {
            machos = machos + 1;
            sexoFormatado = 'Macho';
          } else if (item.sexo === 'macho') {
            machos = machos + 1;
            sexoFormatado = 'Macho';
          } else {
            femeas = femeas + 1;
          }

          if (calculo.classificacao === 'Filhote') {
            filhotes = filhotes + 1;
          }

          if (recentes.length < 4) {
            let fotoStr = '';
            if (item.foto) {
              fotoStr = String(item.foto);
            }
            recentes.push({
              id: String(item.id),
              nome: item.nome,
              raca: item.raca,
              sexo: sexoFormatado,
              idade: calculo.idadeTexto,
              nascimento: converterDataIsoParaBr(item.data_nascimento),
              classificacao: calculo.classificacao,
              inicial: String(item.nome).charAt(0).toUpperCase(),
              fotoUrl: fotoStr,
            });
          }
        }

        setTotalCaes(lista.length);
        setTotalMachos(machos);
        setTotalFemeas(femeas);
        setTotalFilhotes(filhotes);
        setCaesRecentes(recentes);
      }

      if (Array.isArray(respVacinas.data)) {
        let alertasV = 0;
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        for (let i = 0; i < respVacinas.data.length; i++) {
          const v = respVacinas.data[i];
          if (v.proxima_dose) {
            const partes = String(v.proxima_dose).slice(0, 10).split('-');
            if (partes.length === 3) {
              const dt = new Date(
                parseInt(partes[0], 10),
                parseInt(partes[1], 10) - 1,
                parseInt(partes[2], 10)
              );
              const diffDias = Math.ceil((dt.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
              if (diffDias <= 7) {
                alertasV = alertasV + 1;
              }
            }
          }
        }
        setVacinasAlerta(alertasV);
      }

      if (Array.isArray(respNinhadas.data)) {
        setTotalNinhadas(respNinhadas.data.length);
      }

      if (Array.isArray(respCios.data)) {
        const listaC = [];
        for (let i = 0; i < respCios.data.length; i++) {
          if (listaC.length < 3) {
            const c = respCios.data[i];
            let statusCio = 'Em andamento';
            if (c.cruzou === 1) {
              statusCio = 'Cruzou';
            } else if (c.cruzou === true) {
              statusCio = 'Cruzou';
            }
            listaC.push({
              id: String(c.id),
              cachorroNome: c.cachorro_nome,
              periodo:
                converterDataIsoParaBr(c.data_inicio) +
                ' — ' +
                converterDataIsoParaBr(c.data_fim),
              status: statusCio,
            });
          }
        }
        setUltimosCios(listaC);
      }

      if (Array.isArray(respRacoes.data)) {
        let baixas = 0;
        for (let i = 0; i < respRacoes.data.length; i++) {
          const r = respRacoes.data[i];
          const unidadesNum = Number(r.unidades);
          if (unidadesNum <= 3) {
            baixas = baixas + 1;
          }
        }
        setRacoesBaixas(baixas);
      }

      const notificacoesPermitidas = await solicitarPermissaoNotificacoes();
      if (notificacoesPermitidas === true) {
        await sincronizarNotificacoesCanil(
          respVacinas.data,
          respNinhadas.data,
          respRacoes.data,
          respCios.data,
          respCaes.data,
          respConsumos.data
        );
      }
    } catch (erro) {
      setCarregando(false);
      setAtualizando(false);
    }

    setCarregando(false);
    setAtualizando(false);
  }

  useEffect(function () {
    carregarDashboard(false);

    const removerListener = navigation.addListener('focus', function () {
      carregarDashboard(false);
    });

    return removerListener;
  }, [navigation]);

  function irParaPerfil() {
    navigation.navigate('Perfil');
  }

  function irParaCachorros() {
    navigation.navigate('Cachorros');
  }

  function irParaVacinas() {
    navigation.navigate('Vacinas');
  }

  function irParaMaternidade() {
    navigation.navigate('Maternidade');
  }

  function irParaRacoes() {
    navigation.navigate('Racoes');
  }

  function renderizarAvatarCao(cao) {
    if (cao.fotoUrl !== '') {
      return (
        <Image
          source={{ uri: cao.fotoUrl }}
          style={styles.caoAvatarImagem}
        />
      );
    } else {
      return (
        <View style={styles.caoAvatarInicialBox}>
          <Text style={styles.caoAvatarInicialTexto}>{cao.inicial}</Text>
        </View>
      );
    }
  }

  function obterEstiloBadgeSexo(sexo) {
    if (sexo === 'Macho') {
      return styles.badgeMacho;
    } else {
      return styles.badgeFemea;
    }
  }

  function obterEstiloTextoBadgeSexo(sexo) {
    if (sexo === 'Macho') {
      return styles.badgeMachoTexto;
    } else {
      return styles.badgeFemeaTexto;
    }
  }

  function renderizarCios() {
    if (ultimosCios.length === 0) {
      return (
        <Text style={styles.vazioTexto}>Nenhum cio registrado ainda.</Text>
      );
    } else {
      return ultimosCios.map(function (cio) {
        return (
          <View key={cio.id} style={styles.itemInternoCard}>
            <View style={styles.iconeCalendarioBox}>
              <Feather name="calendar" size={18} color="#D97706" />
            </View>

            <View style={styles.itemCentroTextos}>
              <Text style={styles.itemNome}>{cio.cachorroNome}</Text>
              <Text style={styles.itemData}>{cio.periodo}</Text>
            </View>

            <View style={styles.badgeCruzou}>
              <Text style={styles.badgeCruzouTexto}>{cio.status}</Text>
            </View>
          </View>
        );
      });
    }
  }

  function renderizarCaesRecentes() {
    if (caesRecentes.length === 0) {
      return (
        <Text style={styles.vazioTexto}>Nenhum cachorro cadastrado ainda.</Text>
      );
    } else {
      return caesRecentes.map(function (cao) {
        return (
          <TouchableOpacity
            key={cao.id}
            style={styles.itemInternoCard}
            onPress={() => navigation.navigate('DetalhesCachorro', { cao: cao })}
            activeOpacity={0.8}
          >
            {renderizarAvatarCao(cao)}

            <View style={styles.itemCentroTextos}>
              <Text style={styles.itemNome}>{cao.nome}</Text>
              <Text style={styles.itemRaca}>{cao.raca}</Text>
            </View>

            <View style={obterEstiloBadgeSexo(cao.sexo)}>
              <Text style={obterEstiloTextoBadgeSexo(cao.sexo)}>
                {cao.sexo}
              </Text>
            </View>
          </TouchableOpacity>
        );
      });
    }
  }

  function renderizarConteudoPrincipal() {
    if (carregando === true) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#D97706" />
          <Text style={styles.loadingTexto}>Carregando visão geral...</Text>
        </View>
      );
    } else {
      return (
        <View>
          <View style={styles.listaKpis}>
            <View style={styles.kpiCard}>
              <View>
                <Text style={styles.kpiLabel}>TOTAL DE CÃES</Text>
                <Text style={styles.kpiValor}>{totalCaes}</Text>
              </View>
              <View style={styles.kpiIconeBoxBege}>
                <Feather name="heart" size={18} color="#D97706" />
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View>
                <Text style={styles.kpiLabel}>MACHOS</Text>
                <Text style={styles.kpiValor}>{totalMachos}</Text>
              </View>
              <View style={styles.kpiIconeBoxVerde}>
                <Feather name="user" size={18} color="#10B981" />
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View>
                <Text style={styles.kpiLabel}>FÊMEAS</Text>
                <Text style={styles.kpiValor}>{totalFemeas}</Text>
              </View>
              <View style={styles.kpiIconeBoxRosa}>
                <Feather name="user" size={18} color="#EC4899" />
              </View>
            </View>

            <View style={styles.kpiCard}>
              <View>
                <Text style={styles.kpiLabel}>FILHOTES</Text>
                <Text style={styles.kpiValor}>{totalFilhotes}</Text>
              </View>
              <View style={styles.kpiIconeBoxBege}>
                <Feather name="smile" size={18} color="#D97706" />
              </View>
            </View>
          </View>

          <View style={styles.alertasResumoRow}>
            <TouchableOpacity
              style={styles.alertaMiniCard}
              onPress={irParaVacinas}
              activeOpacity={0.8}
            >
              <Feather name="shield" size={16} color="#D97706" />
              <Text style={styles.alertaMiniValor}>{vacinasAlerta}</Text>
              <Text style={styles.alertaMiniLabel}>Vacinas alerta</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.alertaMiniCard}
              onPress={irParaMaternidade}
              activeOpacity={0.8}
            >
              <Feather name="users" size={16} color="#10B981" />
              <Text style={styles.alertaMiniValor}>{totalNinhadas}</Text>
              <Text style={styles.alertaMiniLabel}>Ninhadas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.alertaMiniCard}
              onPress={irParaRacoes}
              activeOpacity={0.8}
            >
              <Feather name="package" size={16} color="#EF4444" />
              <Text style={styles.alertaMiniValor}>{racoesBaixas}</Text>
              <Text style={styles.alertaMiniLabel}>Ração baixa</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.painelCard}>
            <View style={styles.painelHeader}>
              <Text style={styles.painelTituloSerif}>
                Últimos Cios{'\n'}Registrados
              </Text>
              <TouchableOpacity
                style={styles.botaoLinkCios}
                onPress={irParaCachorros}
                activeOpacity={0.75}
              >
                <Text style={styles.linkTextoLaranja}>
                  Ver todas as{'\n'}fêmeas
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.listaCaesContainer}>{renderizarCios()}</View>
          </View>

          <View style={styles.painelCard}>
            <Text style={styles.painelTituloIsoladoSerif}>Cães Recentes</Text>

            <View style={styles.listaCaesContainer}>{renderizarCaesRecentes()}</View>

            <TouchableOpacity
              style={styles.botaoVerTodosCaes}
              onPress={irParaCachorros}
              activeOpacity={0.85}
            >
              <Text style={styles.botaoVerTodosCaesTexto}>
                Ver todos os cachorros
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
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
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => carregarDashboard(true)}
            colors={['#D97706']}
            tintColor="#D97706"
          />
        }
      >
        <View style={styles.cabecalhoPagina}>
          <Text style={styles.tituloPagina}>Tela Principal</Text>
          <Text style={styles.subtituloPagina}>
            Visão geral em tempo real do seu canil
          </Text>
        </View>

        {renderizarConteudoPrincipal()}
      </ScrollView>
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
  cabecalhoPagina: {
    marginBottom: 22,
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
  loadingContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  },
  loadingTexto: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  listaKpis: {
    gap: 14,
    marginBottom: 16,
  },
  kpiCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  kpiValor: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginTop: 4,
  },
  kpiIconeBoxBege: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeBoxVerde: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconeBoxRosa: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertasResumoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  alertaMiniCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  alertaMiniValor: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1105',
  },
  alertaMiniLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    textAlign: 'center',
  },
  painelCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 28,
    padding: 22,
    marginBottom: 22,
  },
  painelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  painelTituloSerif: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 26,
  },
  painelTituloIsoladoSerif: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 18,
  },
  botaoLinkCios: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  linkTextoLaranja: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
    lineHeight: 16,
  },
  listaCaesContainer: {
    gap: 12,
  },
  vazioTexto: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    paddingVertical: 12,
  },
  itemInternoCard: {
    backgroundColor: '#FAF8F5',
    borderWidth: 1,
    borderColor: '#EFECE6',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconeCalendarioBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  caoAvatarImagem: {
    width: 44,
    height: 44,
    borderRadius: 13,
    marginRight: 14,
    backgroundColor: '#EFECE6',
  },
  caoAvatarInicialBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#EFECE6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  caoAvatarInicialTexto: {
    fontSize: 15,
    fontWeight: '800',
    color: '#D97706',
  },
  itemCentroTextos: {
    flex: 1,
    paddingRight: 10,
  },
  itemNome: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  itemData: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  itemRaca: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  badgeCruzou: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeCruzouTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  badgeMacho: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 5,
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
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeFemeaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EC4899',
  },
  botaoVerTodosCaes: {
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  botaoVerTodosCaesTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B45309',
  },
});
