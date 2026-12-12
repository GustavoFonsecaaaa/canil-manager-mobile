import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CANAL_ALERTAS_ID = 'alertas-canil';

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

function criarDataNoveHorasFutura(dataIso, diasAntes) {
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
  const dataAlvo = new Date(ano, mes, dia, 9, 0, 0, 0);

  if (isNaN(dataAlvo.getTime())) {
    return null;
  }

  if (diasAntes > 0) {
    dataAlvo.setDate(dataAlvo.getDate() - diasAntes);
  }

  const agora = Date.now();
  if (dataAlvo.getTime() > agora) {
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

export async function sincronizarNotificacoesCanil(vacinas, ninhadas, racoes) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    if (Array.isArray(vacinas)) {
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

        const dataTresDiasAntes = criarDataNoveHorasFutura(v.proxima_dose, 3);
        if (dataTresDiasAntes !== null) {
          await agendarAlertaPorData(
            'Vacina próxima do vencimento',
            nomeVacina + ' de ' + nomeCao + ' vence em 3 dias.',
            dataTresDiasAntes
          );
        }

        const dataNoDia = criarDataNoveHorasFutura(v.proxima_dose, 0);
        if (dataNoDia !== null) {
          await agendarAlertaPorData(
            'Vacina vence hoje!',
            'Hoje é o dia da dose de ' + nomeVacina + ' para ' + nomeCao + '.',
            dataNoDia
          );
        }
      }
    }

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

    if (Array.isArray(racoes)) {
      const itensReposicao = [];
      for (let i = 0; i < racoes.length; i++) {
        const r = racoes[i];
        const unidadesNum = Number(r.unidades);
        if (unidadesNum <= 3) {
          let nomeMarca = 'Ração';
          if (r.marca) {
            nomeMarca = String(r.marca);
          }
          if (unidadesNum <= 0) {
            itensReposicao.push(nomeMarca + ' (esgotada)');
          } else {
            itensReposicao.push(nomeMarca + ' (' + String(unidadesNum) + ' un.)');
          }
        }
      }

      if (itensReposicao.length > 0) {
        const listaTexto = itensReposicao.join(', ');
        await agendarAlertaEmSegundos(
          'Alerta de Estoque de Ração',
          'Reposição necessária: ' + listaTexto + '.',
          5
        );
      }
    }
  } catch (erro) {
    return;
  }
}

export async function dispararNotificacaoTeste() {
  if (Platform.OS === 'web') {
    return false;
  }

  const permitido = await solicitarPermissaoNotificacoes();
  if (permitido === false) {
    return false;
  } else {
    try {
      await agendarAlertaEmSegundos(
        'CanilManager',
        'Notificações ativas! Você receberá alertas de vacinas, partos e ração.',
        5
      );
      return true;
    } catch (erro) {
      return false;
    }
  }
}
