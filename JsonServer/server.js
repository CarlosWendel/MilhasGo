require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { router: authRoutes } = require("../JsonServer/api-login/routes/auth");

const userRoutes = require("../JsonServer/api-login/routes/users");
const cadastroRoutes = require("../JsonServer/api-login/routes/cadastroCliente");
const pacoteRoutes = require("../JsonServer/api-login/routes/cadastroPacote");
const carrinhoRoutes = require("../JsonServer/api-login/routes/carrinho");
const carteiraRouter = require("../JsonServer/api-login/routes/carteira");
const aviationRouter = require("../JsonServer/api-login/routes/aviation");
const historicoRouter = require("../JsonServer/api-login/routes/historico");

const app = express();
app.use(cors());
app.use(express.json());

// 👉 Servir pastas de uploads corretamente
app.use("/uploads", express.static("uploads"));

app.get("/teste", (req, res) => {
  res.send("Servidor está funcionando!");
});

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/cadastro", cadastroRoutes);
app.use("/pacotes", pacoteRoutes);
app.use("/carrinho", carrinhoRoutes);
app.use("/carteira", carteiraRouter);
app.use("/aviation", aviationRouter);
app.use("/historico", historicoRouter);


app.listen(8080, "0.0.0.0", () =>
  console.log("🚀 Servidor rodando em http://localhost:8080")
);
