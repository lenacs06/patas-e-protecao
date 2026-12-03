import "dotenv/config";
import express from "express";
import db from "./db.js";
import auth, { autenticar } from "./auth.js";
import pessoas from "./routes/pessoas.js";
import insumos from "./routes/insumos.js";
import doacoes from "./routes/doacoes.js";
import animais from "./routes/animais.js";

if (!process.env.JWT_SECRET) {
  console.error("Defina JWT_SECRET no arquivo .env");
  process.exit(1);
}

const app = express();
app.use(express.json());

// Rotas públicas
app.get("/api/health", async (req, res) => {
  try {
    await db.execute("SELECT 1");
    res.json({ status: "ok", banco: "ok" });
  } catch {
    res.status(500).json({ status: "ok", banco: "erro" });
  }
});
app.use("/api/auth", auth);

// Daqui para baixo, toda rota exige token
app.use("/api", autenticar);
app.use("/api/pessoas", pessoas);
app.use("/api/insumos", insumos);
app.use("/api/doacoes", doacoes);
app.use("/api/animais", animais);

// Tratador de erros: qualquer erro não tratado vira 500
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
