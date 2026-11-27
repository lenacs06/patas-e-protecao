import "dotenv/config";
import express from "express";
import pessoas from "./routes/pessoas.js";
import animais from "./routes/animais.js";
import insumos from "./routes/insumos.js";
import doacoes from "./routes/doacoes.js";

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "SG-Patas - Patas & Proteção",
    hora: new Date().toISOString(),
  });
});

app.use("/api/pessoas", pessoas);
app.use("/api/animais", animais);
app.use("/api/insumos", insumos);
app.use("/api/doacoes", doacoes);

app.use((erro, req, res, _next) => {
  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido no corpo da requisição" });
  }
  console.error(erro);
  res.status(500).json({ erro: "Erro interno no servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API SG-Patas rodando em http://localhost:${PORT}`);
});
