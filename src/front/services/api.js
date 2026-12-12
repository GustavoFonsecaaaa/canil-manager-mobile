import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'https://sistema-de-gerenciador-de-canil.vercel.app/api';

const CHAVE_TOKEN = '@canilmanager:token';
const CHAVE_USUARIO = '@canilmanager:usuario';
const CHAVE_MANTER_CONECTADO = '@canilmanager:manter_conectado';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async function (config) {
    const token = await AsyncStorage.getItem(CHAVE_TOKEN);
    if (token) {
      if (token !== '') {
        if (!config.headers) {
          config.headers = {};
        }
        config.headers.Authorization = 'Bearer ' + token;
      }
    }
    return config;
  },
  function (erro) {
    return Promise.reject(erro);
  }
);

export async function salvarSessao(dadosLogin, manterConectado) {
  if (dadosLogin) {
    if (dadosLogin.token) {
      await AsyncStorage.setItem(CHAVE_TOKEN, String(dadosLogin.token));
    }

    let idUsuario = '';
    if (dadosLogin.usuarioId) {
      idUsuario = String(dadosLogin.usuarioId);
    } else if (dadosLogin.id) {
      idUsuario = String(dadosLogin.id);
    }

    let nomeUsuario = 'Criador';
    if (dadosLogin.nome) {
      nomeUsuario = String(dadosLogin.nome);
    }

    let emailUsuario = '';
    if (dadosLogin.email) {
      emailUsuario = String(dadosLogin.email);
    }

    let fotoUsuario = '';
    if (dadosLogin.foto) {
      fotoUsuario = String(dadosLogin.foto);
    }

    const objetoUsuario = {
      id: idUsuario,
      nome: nomeUsuario,
      email: emailUsuario,
      foto: fotoUsuario,
    };

    await AsyncStorage.setItem(CHAVE_USUARIO, JSON.stringify(objetoUsuario));

    if (manterConectado === true) {
      await AsyncStorage.setItem(CHAVE_MANTER_CONECTADO, 'true');
    } else if (manterConectado === false) {
      await AsyncStorage.setItem(CHAVE_MANTER_CONECTADO, 'false');
    }
  }
}

export async function obterSessao() {
  const token = await AsyncStorage.getItem(CHAVE_TOKEN);
  const usuarioTexto = await AsyncStorage.getItem(CHAVE_USUARIO);
  const manterTexto = await AsyncStorage.getItem(CHAVE_MANTER_CONECTADO);
  let usuario = null;

  if (usuarioTexto) {
    try {
      usuario = JSON.parse(usuarioTexto);
    } catch (e) {
      usuario = null;
    }
  }

  let manterConectado = false;
  if (manterTexto === 'true') {
    manterConectado = true;
  }

  return {
    token: token,
    usuario: usuario,
    manterConectado: manterConectado,
  };
}

export async function limparSessao() {
  await AsyncStorage.removeItem(CHAVE_TOKEN);
  await AsyncStorage.removeItem(CHAVE_USUARIO);
  await AsyncStorage.removeItem(CHAVE_MANTER_CONECTADO);
}

export function extrairMensagemErro(erro, mensagemPadrao) {
  if (erro) {
    if (erro.response) {
      if (erro.response.data) {
        if (erro.response.data.mensagem) {
          return String(erro.response.data.mensagem);
        }
      }
    }
    if (erro.code === 'ECONNABORTED') {
      return 'Tempo limite excedido ao conectar com o servidor.';
    }
    if (erro.message === 'Network Error') {
      return 'Sem conexão com o servidor. Verifique sua internet.';
    }
  }
  return mensagemPadrao;
}

export function converterDataBrParaIso(dataBr) {
  if (!dataBr) {
    return '';
  }
  const limpa = String(dataBr).trim();
  if (limpa.length !== 10) {
    return limpa;
  } else {
    const partes = limpa.split('/');
    if (partes.length === 3) {
      return partes[2] + '-' + partes[1] + '-' + partes[0];
    } else {
      return limpa;
    }
  }
}

export function converterDataIsoParaBr(dataIso) {
  if (!dataIso) {
    return '';
  }
  const texto = String(dataIso).trim();
  const somenteData = texto.slice(0, 10);
  const partes = somenteData.split('-');
  if (partes.length === 3) {
    return partes[2] + '/' + partes[1] + '/' + partes[0];
  } else {
    return texto;
  }
}

export function calcularIdadeEClassificacao(dataIso) {
  if (!dataIso) {
    return { idadeTexto: 'Idade não informada', classificacao: 'Adulto' };
  }
  const somenteData = String(dataIso).trim().slice(0, 10);
  const partes = somenteData.split('-');
  if (partes.length !== 3) {
    return { idadeTexto: 'Idade não informada', classificacao: 'Adulto' };
  }

  const anoNasc = parseInt(partes[0], 10);
  const mesNasc = parseInt(partes[1], 10) - 1;
  const diaNasc = parseInt(partes[2], 10);
  const nascimento = new Date(anoNasc, mesNasc, diaNasc);
  const hoje = new Date();

  if (isNaN(nascimento.getTime())) {
    return { idadeTexto: 'Idade não informada', classificacao: 'Adulto' };
  }

  let totalMeses = (hoje.getFullYear() - nascimento.getFullYear()) * 12;
  totalMeses = totalMeses + (hoje.getMonth() - nascimento.getMonth());
  if (hoje.getDate() < nascimento.getDate()) {
    totalMeses = totalMeses - 1;
  }
  if (totalMeses < 0) {
    totalMeses = 0;
  }

  let classificacao = 'Adulto';
  if (totalMeses < 12) {
    classificacao = 'Filhote';
  }

  let idadeTexto = '';
  if (totalMeses < 1) {
    idadeTexto = 'Menos de 1 mês';
  } else if (totalMeses === 1) {
    idadeTexto = '1 mês';
  } else if (totalMeses < 12) {
    idadeTexto = String(totalMeses) + ' meses';
  } else {
    const anos = Math.floor(totalMeses / 12);
    const mesesRestantes = totalMeses % 12;
    let parteAnos = '';
    if (anos === 1) {
      parteAnos = '1 ano';
    } else {
      parteAnos = String(anos) + ' anos';
    }

    if (mesesRestantes === 0) {
      idadeTexto = parteAnos;
    } else if (mesesRestantes === 1) {
      idadeTexto = parteAnos + ' e 1 mês';
    } else {
      idadeTexto = parteAnos + ' e ' + String(mesesRestantes) + ' meses';
    }
  }

  return { idadeTexto: idadeTexto, classificacao: classificacao };
}

export const authApi = {
  login: function (email, senha, manterConectado) {
    return api.post('/usuarios/login', {
      email: email,
      senha: senha,
      manterConectado: manterConectado,
    });
  },
  cadastrar: function (nome, email, senha) {
    return api.post('/usuarios/cadastro', { nome: nome, email: email, senha: senha });
  },
  obterPerfil: function () {
    return api.get('/usuarios/me');
  },
  atualizarPerfil: function (dados) {
    return api.put('/usuarios/me', dados);
  },
  solicitarCodigo: function (tipo, novoValor) {
    return api.post('/usuarios/solicitar-codigo', {
      tipo: tipo,
      novoValor: novoValor,
    });
  },
  confirmarAlteracao: function (tipo, codigo) {
    return api.post('/usuarios/confirmar-alteracao', {
      tipo: tipo,
      codigo: codigo,
    });
  },
  excluirConta: function () {
    return api.delete('/usuarios/me');
  },
};

export const cachorrosApi = {
  listar: function () {
    return api.get('/cachorros');
  },
  cadastrar: function (dados) {
    return api.post('/cachorros', dados);
  },
  atualizar: function (id, dados) {
    return api.put('/cachorros/' + String(id), dados);
  },
  excluir: function (id) {
    return api.delete('/cachorros/' + String(id));
  },
};

export const vacinasApi = {
  listar: function () {
    return api.get('/vacinas');
  },
  cadastrar: function (dados) {
    return api.post('/vacinas', dados);
  },
  atualizar: function (id, dados) {
    return api.put('/vacinas/' + String(id), dados);
  },
  excluir: function (id) {
    return api.delete('/vacinas/' + String(id));
  },
};

export const maternidadeApi = {
  listarNinhadas: function () {
    return api.get('/ninhadas');
  },
  cadastrarNinhada: function (dados) {
    return api.post('/ninhadas', dados);
  },
  atualizarNinhada: function (id, dados) {
    return api.put('/ninhadas/' + String(id), dados);
  },
  excluirNinhada: function (id) {
    return api.delete('/ninhadas/' + String(id));
  },
  listarCios: function () {
    return api.get('/cios');
  },
  cadastrarCio: function (dados) {
    return api.post('/cios', dados);
  },
  atualizarCio: function (id, dados) {
    return api.put('/cios/' + String(id), dados);
  },
  excluirCio: function (id) {
    return api.delete('/cios/' + String(id));
  },
  listarCruzamentosPorCio: function (cioId) {
    return api.get('/cruzamentos/cio/' + String(cioId));
  },
  cadastrarCruzamento: function (dados) {
    return api.post('/cruzamentos', dados);
  },
  atualizarCruzamento: function (id, dados) {
    return api.put('/cruzamentos/' + String(id), dados);
  },
  excluirCruzamento: function (id) {
    return api.delete('/cruzamentos/' + String(id));
  },
};

export const racoesApi = {
  listar: function () {
    return api.get('/racoes');
  },
  cadastrar: function (dados) {
    return api.post('/racoes', dados);
  },
  atualizar: function (id, dados) {
    return api.put('/racoes/' + String(id), dados);
  },
  excluir: function (id) {
    return api.delete('/racoes/' + String(id));
  },
  listarConsumo: function () {
    return api.get('/consumo');
  },
  abrirSaco: function (dados) {
    return api.post('/consumo/abrir', dados);
  },
  fecharSaco: function (id, dataFim) {
    return api.put('/consumo/' + String(id) + '/fechar', { data_fim: dataFim });
  },
};

export default api;
