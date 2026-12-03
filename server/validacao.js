const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_CPF = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

const ESPECIES_VALIDAS = ["cachorro", "gato"];
const PORTES_VALIDOS = ["pequeno", "medio", "grande"];
const STATUS_VALIDOS = ["disponivel", "adotado", "em_tratamento"];

export function validarPessoa(dados = {}) {
  const { nome, cpf, email, telefone } = dados;

  if (typeof nome !== "string" || nome.trim() === "") {
    return "Nome é obrigatório";
  }
  if (nome.trim().length > 150) {
    return "Nome deve ter no máximo 150 caracteres";
  }
  if (typeof cpf !== "string" || !FORMATO_CPF.test(cpf.trim())) {
    return "CPF obrigatório no formato 000.000.000-00";
  }
  if (typeof email !== "string" || !FORMATO_EMAIL.test(email.trim())) {
    return "E-mail obrigatório e válido";
  }
  if (email.trim().length > 100) {
    return "E-mail deve ter no máximo 100 caracteres";
  }
  if (telefone !== undefined && telefone !== null && telefone !== "") {
    if (typeof telefone !== "string" || telefone.trim().length > 20) {
      return "Telefone deve ter no máximo 20 caracteres";
    }
  }

  return null;
}

export function validarAnimal(dados = {}) {
  const { nome, especie, porte, status } = dados;

  if (typeof nome !== "string" || nome.trim() === "") {
    return "Nome do animal é obrigatório";
  }
  if (nome.trim().length > 100) {
    return "Nome do animal deve ter no máximo 100 caracteres";
  }
  if (!ESPECIES_VALIDAS.includes(especie)) {
    return "Espécie deve ser 'cachorro' ou 'gato'";
  }
  if (!PORTES_VALIDOS.includes(porte)) {
    return "Porte deve ser 'pequeno', 'medio' ou 'grande'";
  }
  if (status !== undefined && !STATUS_VALIDOS.includes(status)) {
    return "Status deve ser 'disponivel', 'adotado' ou 'em_tratamento'";
  }

  return null;
}

export function validarDoacao(dados = {}) {
  const { id_pessoa, data_doacao, descricao, itens } = dados;

  if (
    id_pessoa !== undefined &&
    id_pessoa !== null &&
    (!Number.isInteger(id_pessoa) || id_pessoa <= 0)
  ) {
    return "Pessoa doadora inválida";
  }
  if (typeof data_doacao !== "string" || !FORMATO_DATA.test(data_doacao)) {
    return "Data da doação deve estar no formato AAAA-MM-DD";
  }
  if (typeof descricao !== "string" || descricao.trim() === "") {
    return "Descrição da doação é obrigatória";
  }
  if (!Array.isArray(itens) || itens.length === 0) {
    return "A doação deve conter pelo menos um insumo";
  }

  const idsVistos = new Set();
  for (const item of itens) {
    if (!item || !Number.isInteger(item.id_insumo) || item.id_insumo <= 0) {
      return "Insumo inválido na lista";
    }
    if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
      return "Quantidade deve ser um inteiro maior que zero";
    }
    if (idsVistos.has(item.id_insumo)) {
      return "Não repita o mesmo insumo na mesma doação";
    }
    idsVistos.add(item.id_insumo);
  }

  return null;
}

export function validarLogin(dados) {
  if (!dados.email || !dados.senha) return "Informe e-mail e senha";
  return null;
}
