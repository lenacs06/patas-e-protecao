// Todas as chamadas à API passam por aqui. As telas nunca usam fetch diretamente.

async function requisicao(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers: { "Content-Type": "application/json", ...opcoes.headers },
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se o frontend está rodando.");
  }

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(
      dados?.erro ?? `A API não respondeu (erro ${resposta.status}). Ela está rodando?`,
    );
  }
  return dados;
}

// Doadores (/api/pessoas)
export const listarDoadores = () => requisicao("/pessoas");

export const criarDoador = (doador) =>
  requisicao("/pessoas", { method: "POST", body: JSON.stringify(doador) });

export const atualizarDoador = (id, doador) =>
  requisicao(`/pessoas/${id}`, { method: "PUT", body: JSON.stringify(doador) });

export const excluirDoador = (id) => requisicao(`/pessoas/${id}`, { method: "DELETE" });

// Itens (/api/insumos) e doações (/api/doacoes)
export const listarItens = () => requisicao("/insumos");

export const listarDoacoes = () => requisicao("/doacoes");

export const registrarDoacao = (doacao) =>
  requisicao("/doacoes", { method: "POST", body: JSON.stringify(doacao) });

// Saúde da API e do banco
export const verificarSaude = () => requisicao("/health");
