import { Router } from "express";
import db from "../db.js";
import { validarDoacao } from "../validacao.js";

const router = Router();

router.get("/", async (req, res) => {
  const [linhas] = await db.execute(
    `SELECT d.id_doacao, d.data_doacao, d.descricao,
            p.id_pessoa, p.nome AS nome_doador,
            i.id_insumo, i.nome AS nome_insumo, di.quantidade
     FROM Doacao d
     LEFT JOIN Pessoa p ON p.id_pessoa = d.id_pessoa
     JOIN Doacao_Insumo di ON di.id_doacao = d.id_doacao
     JOIN Insumo i ON i.id_insumo = di.id_insumo
     ORDER BY d.data_doacao DESC, d.id_doacao DESC`,
  );

  const doacoes = new Map();
  for (const linha of linhas) {
    if (!doacoes.has(linha.id_doacao)) {
      doacoes.set(linha.id_doacao, {
        id_doacao: linha.id_doacao,
        data_doacao: linha.data_doacao,
        descricao: linha.descricao,
        doador: linha.id_pessoa
          ? { id_pessoa: linha.id_pessoa, nome: linha.nome_doador }
          : { nome: "Doador Não Identificado" },
        itens: [],
      });
    }
    doacoes.get(linha.id_doacao).itens.push({
      id_insumo: linha.id_insumo,
      nome: linha.nome_insumo,
      quantidade: linha.quantidade,
    });
  }

  res.json([...doacoes.values()]);
});

router.post("/", async (req, res) => {
  const erro = validarDoacao(req.body);
  if (erro) return res.status(400).json({ erro });

  const id_pessoa = req.body.id_pessoa ?? null;
  const { data_doacao, itens } = req.body;
  const descricao = req.body.descricao.trim();

  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.execute(
      "INSERT INTO Doacao (id_pessoa, data_doacao, descricao) VALUES (?, ?, ?)",
      [id_pessoa, data_doacao, descricao],
    );

    for (const item of itens) {
      await conexao.execute(
        "INSERT INTO Doacao_Insumo (id_doacao, id_insumo, quantidade) VALUES (?, ?, ?)",
        [resultado.insertId, item.id_insumo, item.quantidade],
      );
      await conexao.execute("UPDATE Insumo SET quantidade = quantidade + ? WHERE id_insumo = ?", [
        item.quantidade,
        item.id_insumo,
      ]);
    }

    await conexao.commit();
    res.status(201).json({
      id_doacao: resultado.insertId,
      id_pessoa,
      data_doacao,
      descricao,
      itens,
    });
  } catch (e) {
    await conexao.rollback();
    if (e.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ erro: "Pessoa doadora ou insumo não encontrado" });
    }
    throw e;
  } finally {
    conexao.release();
  }
});

export default router;
