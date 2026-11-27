import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  const [insumos] = await db.execute(
    `SELECT i.id_insumo, i.nome, i.quantidade, i.ativo, c.nome AS categoria
     FROM Insumo i
     JOIN Categoria c ON c.id_categoria = i.id_categoria
     WHERE i.ativo = TRUE
     ORDER BY c.nome, i.nome`,
  );
  res.json(insumos);
});

export default router;
