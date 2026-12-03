// Todas as chamadas à API passam por aqui
const CHAVE_TOKEN = "patas_e_protecao_token";
const CHAVE_NOME = "patas_e_protecao_usuario";

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function lerNomeUsuario() {
  return localStorage.getItem(CHAVE_NOME);
}

export function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_NOME);
}

async function requisicao(metodo, url, corpo) {
  const opcoes = { method: metodo, headers: {} };
  if (corpo) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(corpo);
  }
  const token = lerToken();
  if (token) opcoes.headers.Authorization = `Bearer ${token}`;

  const resposta = await fetch(url, opcoes);
  if (resposta.status === 204) return null;
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || `Erro ${resposta.status}`);
  return dados;
}

export async function entrar(email, senha) {
  const dados = await requisicao("POST", "/api/auth/login", { email, senha });
  localStorage.setItem(CHAVE_TOKEN, dados.token);
  localStorage.setItem(CHAVE_NOME, dados.usuario.nome);
  return dados.usuario;
}

export const listarDoadores = () => requisicao("GET", "/api/pessoas");
export const cadastrarDoador = (doador) => requisicao("POST", "/api/pessoas", doador);
export const editarDoador = (id, doador) => requisicao("PUT", `/api/pessoas/${id}`, doador);
export const excluirDoador = (id) => requisicao("DELETE", `/api/pessoas/${id}`);

// Aliases compatíveis com src/pages/doadores.js
export const criarDoador = cadastrarDoador;
export const atualizarDoador = editarDoador;

export const listarItens = () => requisicao("GET", "/api/insumos");
export const listarDoacoes = () => requisicao("GET", "/api/doacoes");
export const registrarDoacao = (doacao) => requisicao("POST", "/api/doacoes", doacao);
