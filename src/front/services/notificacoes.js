import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cachorrosApi, vacinasApi, maternidadeApi, racoesApi } from './api';

const CANAL_ALERTAS_ID = 'alertas-canil';
export const CHAVE_PREFS_NOTIFICACOES = '@canil_prefs_notificacoes';

Notifications.setNotificationHandler({
  handleNotification: async function () {
    return {
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      priority: Notifications.AndroidNotificationPriority.MAX,
    };
  },
});

export function obterPreferenciasPadrao() {
  return {
    geral: true,
    cio: true,
    vacinas: true,
    parto: true,
    racao: true,
  };
}

export async function obterPreferenciasNotificacoes() {
  try {
    const salvo = await AsyncStorage.getItem(CHAVE_PREFS_NOTIFICACOES);
    if (!salvo) {
      return obterPreferenciasPadrao();
    } else {
      const parsed = JSON.parse(salvo);
      const padrao = obterPreferenciasPadrao();
      let geral = padrao.geral;
      if (typeof parsed.geral === 'boolean') {
        geral = parsed.geral;
      }
      let cio = padrao.cio;
      if (typeof parsed.cio === 'boolean') {
        cio = parsed.cio;
      }
      let vacinas = padrao.vacinas;
      if (typeof parsed.vacinas === 'boolean') {
        vacinas = parsed.vacinas;
      }
      let parto = padrao.parto;
      if (typeof parsed.parto === 'boolean') {
        parto = parsed.parto;
      }
      let racao = padrao.racao;
      if (typeof parsed.racao === 'boolean') {
        racao = parsed.racao;
      }

      return {
        geral: geral,
        cio: cio,
        vacinas: vacinas,
        parto: parto,
        racao: racao,
      };
    }
  } catch (erro) {
    return obterPreferenciasPadrao();
  }
}

export async function salvarPreferenciasNotificacoes(prefs) {
  try {
    await AsyncStorage.setItem(CHAVE_PREFS_NOTIFICACOES, JSON.stringify(prefs));
  } catch (erro) {
    return;
  }
}

function parsearDataIso(dataIso) {
  if (!dataIso) {
    return null;
  }
  const somenteData = String(dataIso).trim().slice(0, 10);
  const partes = somenteData.split('-');
  if (partes.length !== 3) {
    return null;
  }

  const ano = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10) - 1;
  const dia = parseInt(partes[2], 10);
  const dataObj = new Date(ano, mes, dia, 9, 0, 0, 0);

  if (isNaN(dataObj.getTime())) {
    return null;
  } else {
    return dataObj;
  }
}

function formatarDataBr(dataObj) {
  const dia = String(dataObj.getDate()).padStart(2, '0');
  const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
  const ano = String(dataObj.getFullYear());
  return dia + '/' + mes + '/' + ano;
}

function adicionarDias(dataBase, dias) {
  const novaData = new Date(
    dataBase.getFullYear(),
    dataBase.getMonth(),
    dataBase.getDate(),
    9,
    0,
    0,
    0
  );
  novaData.setDate(novaData.getDate() + dias);
  return novaData;
}

function criarDataNoveHorasFutura(dataIso, diasAntes) {
  const dataBase = parsearDataIso(dataIso);
  if (dataBase === null) {
    return null;
  }
  const dataAlvo = adicionarDias(dataBase, -diasAntes);
  if (dataAlvo.getTime() > Date.now()) {
    return dataAlvo;
  } else {
    return null;
  }
}

export async function solicitarPermissaoNotificacoes() {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL_ALERTAS_ID, {
        name: 'Alertas do Canil',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D97706',
        enableVibrate: true,
        enableLights: true,
      });
    }

    const permissaoAtual = await Notifications.getPermissionsAsync();
    let statusFinal = permissaoAtual.status;

    if (statusFinal !== 'granted') {
      const novaPermissao = await Notifications.requestPermissionsAsync();
      statusFinal = novaPermissao.status;
    }

    if (statusFinal === 'granted') {
      return true;
    } else {
      return false;
    }
  } catch (erro) {
    return false;
  }
}

async function agendarAlertaPorData(titulo, corpo, dataDisparo) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: titulo,
      body: corpo,
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: dataDisparo,
      channelId: CANAL_ALERTAS_ID,
    },
  });
}

async function agendarAlertaEmSegundos(titulo, corpo, segundos) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: titulo,
      body: corpo,
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.MAX,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: segundos,
      repeats: false,
      channelId: CANAL_ALERTAS_ID,
    },
  });
}

function calcularMediaDuracaoSaco(racao, consumos) {
  let pesoSaco = Number(racao.peso_saco_kg);
  if (isNaN(pesoSaco)) {
    pesoSaco = 0;
  }

  let consumoDiario = 0;
  if (racao.consumo_diario_kg) {
    consumoDiario = Number(racao.consumo_diario_kg);
  } else if (racao.consumoDiarioKg) {
    consumoDiario = Number(racao.consumoDiarioKg);
  }

  if (consumoDiario > 0) {
    if (pesoSaco > 0) {
      let diasEstimados = Math.round(pesoSaco / consumoDiario);
      if (diasEstimados < 1) {
        diasEstimados = 1;
      }
      return diasEstimados;
    }
  }

  if (Array.isArray(consumos)) {
    const marcaAlvo = String(racao.marca).trim().toLowerCase();
    let somaDias = 0;
    let qtdFechados = 0;

    for (let i = 0; i < consumos.length; i++) {
      const c = consumos[i];
      if (c.marca) {
        const marcaConsumo = String(c.marca).trim().toLowerCase();
        if (marcaConsumo === marcaAlvo) {
          if (c.data_abertura) {
            if (c.data_fim) {
              const dtInicio = parsearDataIso(c.data_abertura);
              const dtFim = parsearDataIso(c.data_fim);
              if (dtInicio !== null) {
                if (dtFim !== null) {
                  const diffMs = dtFim.getTime() - dtInicio.getTime();
                  const dias = Math.round(diffMs / (1000 * 60 * 60 * 24));
                  if (dias > 0) {
                    somaDias = somaDias + dias;
                    qtdFechados = qtdFechados + 1;
                  }
                }
              }
            }
          }
        }
      }
    }

    if (qtdFechados > 0) {
      return Math.max(1, Math.round(somaDias / qtdFechados));
    }
  }

  return 15;
}

function obterDataAberturaSacoAtivo(marca, consumos) {
  if (Array.isArray(consumos)) {
    const marcaAlvo = String(marca).trim().toLowerCase();
    for (let i = 0; i < consumos.length; i++) {
      const c = consumos[i];
      if (!c.data_fim) {
        if (c.marca) {
          if (String(c.marca).trim().toLowerCase() === marcaAlvo) {
            const dtAbertura = parsearDataIso(c.data_abertura);
            if (dtAbertura !== null) {
              return dtAbertura;
            }
          }
        }
      }
    }
  }
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 9, 0, 0, 0);
}

export async function sincronizarNotificacoesCanil(
  vacinas,
  ninhadas,
  racoes,
  cios,
  cachorros,
  consumos
) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const prefs = await obterPreferenciasNotificacoes();
    if (prefs.geral === false) {
      return;
    }

    const agora = Date.now();
    const hojeInicio = new Date();
    hojeInicio.setHours(0, 0, 0, 0);

    if (prefs.vacinas === true) {
      if (Array.isArray(vacinas)) {
        const atrasadasLista = [];

        for (let i = 0; i < vacinas.length; i++) {
          const v = vacinas[i];
          let nomeVacina = 'Vacina';
          if (v.nome_vacina) {
            nomeVacina = String(v.nome_vacina);
          }
          let nomeCao = 'seu cão';
          if (v.cachorro_nome) {
            nomeCao = String(v.cachorro_nome);
          }

          const dataDose = parsearDataIso(v.proxima_dose);
          if (dataDose !== null) {
            const dataDoseDia = new Date(
              dataDose.getFullYear(),
              dataDose.getMonth(),
              dataDose.getDate(),
              0,
              0,
              0,
              0
            );

            if (dataDoseDia.getTime() <= hojeInicio.getTime()) {
              atrasadasLista.push(nomeVacina + ' (' + nomeCao + ')');
            } else {
              const dataTresDiasAntes = adicionarDias(dataDose, -3);
              if (dataTresDiasAntes.getTime() > agora) {
                await agendarAlertaPorData(
                  'Vacina vencendo em breve',
                  nomeVacina + ' de ' + nomeCao + ' vence em 3 dias.',
                  dataTresDiasAntes
                );
              }

              if (dataDose.getTime() > agora) {
                await agendarAlertaPorData(
                  'Dia de vacinar!',
                  'Lembrete: hoje é o dia de aplicar ' + nomeVacina + ' em ' + nomeCao + '.',
                  dataDose
                );
              }
            }
          }
        }

        if (atrasadasLista.length > 0) {
          await agendarAlertaEmSegundos(
            'Vacina atrasada!',
            'Atenção para vacinas vencidas ou para hoje: ' + atrasadasLista.join(', ') + '.',
            5
          );
        }
      }
    }

    if (prefs.cio === true) {
      if (Array.isArray(cios)) {
        const mapaFemeas = {};
        if (Array.isArray(cachorros)) {
          for (let i = 0; i < cachorros.length; i++) {
            const cao = cachorros[i];
            const sexoMin = String(cao.sexo).toLowerCase();
            if (sexoMin.startsWith('fem')) {
              mapaFemeas[String(cao.id)] = String(cao.nome);
            }
          }
        }

        const ultimoCioPorFemea = {};
        for (let i = 0; i < cios.length; i++) {
          const cio = cios[i];
          const caoId = String(cio.cachorro_id);
          const dtInicio = parsearDataIso(cio.data_inicio);

          if (dtInicio !== null) {
            let nomeMatriz = '';
            if (mapaFemeas[caoId]) {
              nomeMatriz = mapaFemeas[caoId];
            } else if (cio.cachorro_nome) {
              nomeMatriz = String(cio.cachorro_nome);
            } else {
              nomeMatriz = 'Matriz';
            }

            if (!ultimoCioPorFemea[caoId]) {
              ultimoCioPorFemea[caoId] = {
                data: dtInicio,
                nome: nomeMatriz,
              };
            } else {
              if (dtInicio.getTime() > ultimoCioPorFemea[caoId].data.getTime()) {
                ultimoCioPorFemea[caoId] = {
                  data: dtInicio,
                  nome: nomeMatriz,
                };
              }
            }
          }
        }

        const chavesFemeas = Object.keys(ultimoCioPorFemea);
        for (let i = 0; i < chavesFemeas.length; i++) {
          const registro = ultimoCioPorFemea[chavesFemeas[i]];
          const dataEstimadaCio = adicionarDias(registro.data, 180);

          if (dataEstimadaCio.getTime() > agora) {
            const dataEstimadaBr = formatarDataBr(dataEstimadaCio);
            const seteDiasAntes = adicionarDias(dataEstimadaCio, -7);

            if (seteDiasAntes.getTime() > agora) {
              await agendarAlertaPorData(
                'Cio se aproximando 🐾',
                'Previsão de entrada no cio da matriz ' + registro.nome + ' em ' + dataEstimadaBr + '.',
                seteDiasAntes
              );
            }

            await agendarAlertaPorData(
              'Previsão de entrada no cio',
              'Hoje (' + dataEstimadaBr + ') é a data estimada para entrada no cio de ' + registro.nome + '.',
              dataEstimadaCio
            );
          }
        }
      }
    }

    if (prefs.parto === true) {
      if (Array.isArray(ninhadas)) {
        for (let i = 0; i < ninhadas.length; i++) {
          const n = ninhadas[i];
          let nomeMae = 'Matriz';
          if (n.mae_nome) {
            nomeMae = String(n.mae_nome);
          }

          const partoTresDiasAntes = criarDataNoveHorasFutura(n.data_nascimento, 3);
          if (partoTresDiasAntes !== null) {
            await agendarAlertaPorData(
              'Previsão de parto em 3 dias',
              'O parto da matriz ' + nomeMae + ' está previsto para daqui a 3 dias.',
              partoTresDiasAntes
            );
          }

          const partoNoDia = criarDataNoveHorasFutura(n.data_nascimento, 0);
          if (partoNoDia !== null) {
            await agendarAlertaPorData(
              'Previsão de parto hoje!',
              'Hoje é a data prevista para o parto da matriz ' + nomeMae + '.',
              partoNoDia
            );
          }
        }
      }
    }

    if (prefs.racao === true) {
      if (Array.isArray(racoes)) {
        const esgotadasLista = [];
        let delaySegundos = 6;

        for (let i = 0; i < racoes.length; i++) {
          const r = racoes[i];
          const unidadesNum = Number(r.unidades);
          let nomeMarca = 'Ração';
          if (r.marca) {
            nomeMarca = String(r.marca);
          }

          if (unidadesNum <= 0) {
            esgotadasLista.push(nomeMarca);
          } else if (unidadesNum === 1) {
            const mediaDias = calcularMediaDuracaoSaco(r, consumos);
            const dataInicioSaco = obterDataAberturaSacoAtivo(nomeMarca, consumos);
            const dataEstimadaFim = adicionarDias(dataInicioSaco, mediaDias);
            const dataFimBr = formatarDataBr(dataEstimadaFim);

            await agendarAlertaEmSegundos(
              'Último saco de ' + nomeMarca + '!',
              'Último saco de ' + nomeMarca + '! Estimativa de durar até ' + dataFimBr + '.',
              delaySegundos
            );
            delaySegundos = delaySegundos + 2;

            const doisDiasAntes = adicionarDias(dataEstimadaFim, -2);
            if (doisDiasAntes.getTime() > agora) {
              await agendarAlertaPorData(
                'Comprar reposição de ração',
                'O último saco de ' + nomeMarca + ' tem previsão de acabar em ' + dataFimBr + '. Hora de repor o estoque.',
                doisDiasAntes
              );
            }
          }
        }

        if (esgotadasLista.length > 0) {
          await agendarAlertaEmSegundos(
            'Ração esgotada no estoque!',
            'Reposição urgente necessária para: ' + esgotadasLista.join(', ') + '.',
            delaySegundos
          );
        }
      }
    }
  } catch (erro) {
    return;
  }
}

export async function reSincronizarNotificacoesComApi() {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    const prefs = await obterPreferenciasNotificacoes();
    if (prefs.geral === false) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return;
    }

    const permitido = await solicitarPermissaoNotificacoes();
    if (permitido === false) {
      return;
    }

    const [respCaes, respVacinas, respNinhadas, respCios, respRacoes, respConsumos] =
      await Promise.all([
        cachorrosApi.listar(),
        vacinasApi.listar(),
        maternidadeApi.listarNinhadas(),
        maternidadeApi.listarCios(),
        racoesApi.listar(),
        racoesApi.listarConsumo(),
      ]);

    await sincronizarNotificacoesCanil(
      respVacinas.data,
      respNinhadas.data,
      respRacoes.data,
      respCios.data,
      respCaes.data,
      respConsumos.data
    );
  } catch (erro) {
    return;
  }
}
