import { listarDoacoes, listarDoadores, listarItens, registrarDoacao } from "../api.js";
import { el, esconderMensagem, estado, formatarData, hoje, mostrarMensagem } from "../ui.js";

const obterIdPessoa = (doador) => doador.id_pessoa ?? doador.id ?? doador.id_doador;
const obterIdInsumo = (item) => item.id_insumo ?? item.id ?? item.id_item;

// Tela: registrar doação
export async function telaNovaDoacao(app) {
  app.innerHTML = `
    <h1>Registrar doação</h1>
    <form id="form-doacao" class="cartao formulario-doacao">
      <label>
        Doador
        <select name="id_pessoa" required>
          <option value="">Carregando...</option>
        </select>
      </label>
      <label>
        Data da doação
        <input name="data_doacao" type="date" required />
      </label>
      <label>
        Descrição <span class="obrigatorio">(Obrigatório)</span>
        <textarea name="descricao" maxlength="255" rows="2" required></textarea>
      </label>
      <fieldset>
        <legend>Itens doados</legend>
        <div id="linhas-itens"></div>
        <button type="button" id="adicionar-item" class="secundario">+ Adicionar item</button>
      </fieldset>
      <div class="acoes">
        <button type="submit">Registrar doação</button>
        <a href="#/doacoes">Ver doações registradas</a>
      </div>
      <p id="msg" class="mensagem" role="status" hidden></p>
    </form>
  `;

  const form = app.querySelector("#form-doacao");
  const selectDoador = form.elements.id_pessoa;
  const linhasItens = app.querySelector("#linhas-itens");
  const botaoSalvar = form.querySelector('button[type="submit"]');
  const msg = app.querySelector("#msg");
  let catalogo = [];

  form.elements.data_doacao.value = hoje();

  // Cada linha tem um select com o catálogo, agrupado por categoria, e a quantidade
  function adicionarLinha() {
    const grupos = new Map();
    for (const item of catalogo) {
      const idInsumo = obterIdInsumo(item);
      if (!grupos.has(item.categoria)) {
        grupos.set(item.categoria, el("optgroup", { label: item.categoria }));
      }
      grupos
        .get(item.categoria)
        .append(el("option", { value: idInsumo }, `${item.nome} (${item.unidade})`));
    }

    const linha = el(
      "div",
      { class: "linha-item" },
      el(
        "label",
        {},
        "Item",
        el(
          "select",
          { required: "" },
          el("option", { value: "" }, "Selecione"),
          ...grupos.values(),
        ),
      ),
      el(
        "label",
        {},
        "Quantidade",
        el("input", { type: "number", min: "1", step: "1", value: "1", required: "" }),
      ),
      el(
        "button",
        { type: "button", class: "secundario", onclick: () => removerLinha(linha) },
        "Remover",
      ),
    );
    linhasItens.append(linha);
  }

  function removerLinha(linha) {
    if (linhasItens.children.length === 1) {
      mostrarMensagem(msg, "A doação precisa de pelo menos um item.", "erro");
      return;
    }
    linha.remove();
  }

  app.querySelector("#adicionar-item").addEventListener("click", adicionarLinha);

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const linhas = [...linhasItens.querySelectorAll(".linha-item")];

    const doacao = {
      id_pessoa: Number(form.elements.id_pessoa.value),
      data_doacao: form.elements.data_doacao.value,
      descricao: form.elements.descricao.value.trim(),
      itens: linhas.map((linha) => ({
        id_insumo: Number(linha.querySelector("select").value),
        quantidade: Number(linha.querySelector("input").value),
      })),
    };

    botaoSalvar.disabled = true;
    esconderMensagem(msg);
    try {
      const nova = await registrarDoacao(doacao);
      const idDoacao = nova.id_doacao ?? nova.id ?? "";
      const qtdItens = Array.isArray(nova.itens) ? nova.itens.length : doacao.itens.length;
      mostrarMensagem(
        msg,
        `Doação${idDoacao ? ` nº ${idDoacao}` : ""} registrada com ${qtdItens} item(ns).`,
      );
      form.reset();
      form.elements.data_doacao.value = hoje();
      linhasItens.replaceChildren();
      adicionarLinha();
    } catch (erro) {
      mostrarMensagem(msg, erro.message, "erro");
    } finally {
      botaoSalvar.disabled = false;
    }
  });

  // Carrega doadores e catálogo ao mesmo tempo
  try {
    const [doadores, itens] = await Promise.all([listarDoadores(), listarItens()]);
    catalogo = itens;
    if (doadores.length === 0) {
      selectDoador.replaceChildren(el("option", { value: "" }, "Nenhum doador cadastrado"));
      mostrarMensagem(msg, "Cadastre um doador antes de registrar uma doação.", "erro");
      botaoSalvar.disabled = true;
      return;
    }
    selectDoador.replaceChildren(
      el("option", { value: "" }, "Selecione o doador"),
      ...doadores.map((doador) => el("option", { value: obterIdPessoa(doador) }, doador.nome)),
    );
    adicionarLinha();
  } catch (erro) {
    mostrarMensagem(msg, erro.message, "erro");
    botaoSalvar.disabled = true;
  }
}

// Tela: listagem de doações
export async function telaDoacoes(app) {
  app.innerHTML = `
    <div class="titulo-tela">
      <h1>Doações</h1>
      <a class="botao" href="#/doacoes/nova">+ Registrar doação</a>
    </div>
    <p id="resumo" class="resumo"></p>
    <p id="msg" class="mensagem" role="status" hidden></p>
    <ul id="lista-doacoes" class="lista"></ul>
  `;

  const lista = app.querySelector("#lista-doacoes");
  const resumo = app.querySelector("#resumo");
  const msg = app.querySelector("#msg");

  lista.replaceChildren(estado("Carregando..."));
  try {
    const doacoes = await listarDoacoes();
    if (doacoes.length === 0) {
      lista.replaceChildren(estado("Nenhuma doação registrada ainda."));
      return;
    }
    resumo.textContent = `${doacoes.length} doação(ões) registrada(s)`;
    lista.replaceChildren(...doacoes.map(cartaoDoacao));
  } catch (erro) {
    lista.replaceChildren();
    mostrarMensagem(msg, erro.message, "erro");
  }
}

function cartaoDoacao(doacao) {
  const nomeDoador = doacao.doador?.nome ?? doacao.pessoa?.nome ?? doacao.nome_pessoa ?? "Doador";
  const textoDescricao = doacao.descricao ?? doacao.observacao ?? "";
  const itensDoacao = Array.isArray(doacao.itens) ? doacao.itens : [];

  return el(
    "li",
    { class: "cartao doacao" },
    el(
      "div",
      { class: "doacao-topo" },
      el("strong", {}, nomeDoador),
      el("time", { datetime: doacao.data_doacao }, formatarData(doacao.data_doacao)),
    ),
    el(
      "ul",
      { class: "itens" },
      ...itensDoacao.map((item) =>
        el(
          "li",
          {},
          el("span", { class: "qtd" }, String(item.quantidade)),
          el("span", {}, item.nome),
          el("span", { class: "unidade" }, item.unidade),
        ),
      ),
    ),
    textoDescricao ? el("p", { class: "observacao" }, textoDescricao) : null,
  );
}
