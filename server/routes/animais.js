import { Router } from "express";
import db from "../db.js";
import { validarAnimal } from "../validacao.js";

const router = Router();

router.get("/", async (req, res) => {
  const { nome, especie, status } = req.query;
  const filtros = [];
  const params = [];

  if (nome) {
    filtros.push("nome LIKE ?");
    params.push(`%${nome}%`);
  }
  if (especie) {
    filtros.push("especie = ?");
    params.push(especie);
  }
  if (status) {
    filtros.push("status = ?");
    params.push(status);
  }

  const where = filtros.length > 0 ? `WHERE ${filtros.join(" AND ")}` : "";
  const [animais] = await db.execute(
    `SELECT id_animal, id_adotante, nome, especie, porte, status, data_cadastro
     FROM Animal ${where}
     ORDER BY nome`,
    params,
  );
  res.json(animais);
});

router.get("/:id", async (req, res) => {
  const [linhas] = await db.execute(
    "SELECT id_animal, id_adotante, nome, especie, porte, status, data_cadastro FROM Animal WHERE id_animal = ?",
    [req.params.id],
  );
  if (linhas.length === 0) {
    return res.status(404).json({ erro: "Animal não encontrado" });
  }
  res.json(linhas[0]);
});

router.post("/", async (req, res) => {
  const erro = validarAnimal(req.body);
  if (erro) return res.status(400).json({ erro });

  const nome = req.body.nome.trim();
  const { especie, porte } = req.body;
  const status = req.body.status || "disponivel";

  const [resultado] = await db.execute(
    "INSERT INTO Animal (nome, especie, porte, status) VALUES (?, ?, ?, ?)",
    [nome, especie, porte, status],
  );

  res.status(201).json({
    id_animal: resultado.insertId,
    nome,
    especie,
    porte,
    status,
  });
});

export default router;
