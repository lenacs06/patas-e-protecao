import { Router } from "express";
import db from "../db.js";
import { validarPessoa } from "../validacao.js";

const router = Router();

router.get("/", async (req, res) => {
  const [pessoas] = await db.execute(
    "SELECT id_pessoa, nome, cpf, email, telefone, ativo FROM Pessoa WHERE ativo = TRUE ORDER BY nome",
  );
  res.json(pessoas);
});

router.get("/:id", async (req, res) => {
  const [linhas] = await db.execute(
    "SELECT id_pessoa, nome, cpf, email, telefone, ativo FROM Pessoa WHERE id_pessoa = ?",
    [req.params.id],
  );
  if (linhas.length === 0) {
    return res.status(404).json({ erro: "Pessoa não encontrada" });
  }
  res.json(linhas[0]);
});

router.post("/", async (req, res) => {
  const erro = validarPessoa(req.body);
  if (erro) return res.status(400).json({ erro });

  const nome = req.body.nome.trim();
  const cpf = req.body.cpf.trim();
  const email = req.body.email.trim();
  const telefone = req.body.telefone?.trim() || null;

  try {
    const [resultado] = await db.execute(
      "INSERT INTO Pessoa (nome, cpf, email, telefone) VALUES (?, ?, ?, ?)",
      [nome, cpf, email, telefone],
    );
    res.status(201).json({ id_pessoa: resultado.insertId, nome, cpf, email, telefone });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ erro: "CPF ou e-mail já cadastrado" });
    }
    throw e;
  }
});

router.put("/:id", async (req, res) => {
  const erro = validarPessoa(req.body);
  if (erro) return res.status(400).json({ erro });

  const nome = req.body.nome.trim();
  const cpf = req.body.cpf.trim();
  const email = req.body.email.trim();
  const telefone = req.body.telefone?.trim() || null;

  try {
    const [resultado] = await db.execute(
      "UPDATE Pessoa SET nome = ?, cpf = ?, email = ?, telefone = ? WHERE id_pessoa = ?",
      [nome, cpf, email, telefone, req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Pessoa não encontrada" });
    }
    res.json({ id_pessoa: Number(req.params.id), nome, cpf, email, telefone });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ erro: "CPF ou e-mail já cadastrado" });
    }
    throw e;
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const [resultado] = await db.execute("DELETE FROM Pessoa WHERE id_pessoa = ?", [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Pessoa não encontrada" });
    }
    res.status(204).end();
  } catch (e) {
    if (e.code === "ER_ROW_IS_REFERENCED_2" || e.errno === 1451) {
      return res.status(409).json({ erro: "Pessoa possui doações ou adoções vinculadas" });
    }
    throw e;
  }
});

export default router;
