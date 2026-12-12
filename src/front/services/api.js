import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'https://sistema-de-gerenciador-de-canil.vercel.app/api';

const CHAVE_TOKEN = '@canilmanager:token';
const CHAVE_USUARIO = '@canilmanager:usuario';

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

export async function salvarSessao(dadosLogin) {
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

    const objetoUsuario = {
      id: idUsuario,
      nome: nomeUsuario,
      email: emailUsuario,
    };

    await AsyncStorage.setItem(CHAVE_USUARIO, JSON.stringify(objetoUsuario));
  }
}

export async function obterSessao() {
  const token = await AsyncStorage.getItem(CHAVE_TOKEN);
  const usuarioTexto = await AsyncStorage.getItem(CHAVE_USUARIO);
  let usuario = null;

  if (usuarioTexto) {
    try {
      usuario = JSON.parse(usuarioTexto);
    } catch (e) {
      usuario = null;
    }
  }

  return {
    token: token,
    usuario: usuario,
  };
}

export async function limparSessao() {
  await AsyncStorage.removeItem(CHAVE_TOKEN);
  await AsyncStorage.removeItem(CHAVE_USUARIO);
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

export const authApi = {
  login: function (email, senha) {
    return api.post('/usuarios/login', { email: email, senha: senha });
  },
  cadastrar: function (nome, email, senha) {
    return api.post('/usuarios/cadastro', { nome: nome, email: email, senha: senha });
  },
  obterPerfil: function () {
    return api.get('/usuarios/me');
  },
  atualizarPerfil: function (nome, email) {
    return api.put('/usuarios/me', { nome: nome, email: email });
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
  fecharSaco: function (id) {
    return api.put('/consumo/' + String(id) + '/fechar');
  },
};

export default api;
