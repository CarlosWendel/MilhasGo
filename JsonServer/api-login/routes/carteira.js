const express = require("express");
const fs = require("fs");
const path = require("path");
const { verificaToken } = require("../routes/auth");

const router = express.Router();

const carteiraFile = path.join(__dirname, "../users/carteiraDB.json");

if (!fs.existsSync(carteiraFile)) {
  fs.writeFileSync(carteiraFile, JSON.stringify([], null, 2));
}

function lerCarteiras() {
  return JSON.parse(fs.readFileSync(carteiraFile, "utf8"));
}

function salvarCarteiras(data) {
  fs.writeFileSync(carteiraFile, JSON.stringify(data, null, 2));
}

/**
 * 📌 GET /carteira
 * Retorna saldo, milhas e extrato do usuário logado
 */
router.get("/", verificaToken, (req, res) => {
  const carteiras = lerCarteiras();

  let carteira = carteiras.find((c) => c.userId === req.user.id);

  if (!carteira) {
    carteira = {
      userId: req.user.id,
      saldo: 0,
      milhas: 0,
      transacoes: [],
    };
    carteiras.unshift(carteira);
    salvarCarteiras(carteiras);
  }

  res.json(carteira);
});

/**
 * 📌 POST /carteira/depositar
 */
router.post("/depositar", verificaToken, (req, res) => {
  let { valor } = req.body;
  valor = Number(valor);

  if (!valor || valor <= 0)
    return res.status(400).json({ error: "Valor inválido" });

  let carteiras = lerCarteiras();
  let carteira = carteiras.find((c) => c.userId === req.user.id);

  carteira.saldo = Number(carteira.saldo);

  carteira.saldo += valor;

  const milhasGanhas = Math.floor(valor / 20);
  carteira.milhas += milhasGanhas;

  carteira.transacoes.unshift({
    tipo: "depósito",
    valor: valor,
    milhasGanhas,
    data: new Date().toISOString(),
  });

  salvarCarteiras(carteiras);

  res.json({
    message: "Depósito realizado!",
    saldo: carteira.saldo,
    milhas: carteira.milhas,
    transacoes: carteira.transacoes,
  });
});


 // POST /carteira/debitar
router.post("/debitar", verificaToken, (req, res) => {
  const { valor } = req.body;

  if (!valor || valor <= 0)
    return res.status(400).json({ error: "Valor inválido" });

  const carteiras = lerCarteiras();
  const carteira = carteiras.find((c) => c.userId === req.user.id);

  if (carteira.saldo < valor)
    return res.status(400).json({ error: "Saldo insuficiente!" });

  carteira.saldo -= valor;

  const milhasGanhas = Math.floor(valor / 10);
  carteira.milhas += milhasGanhas;

  carteira.transacoes.unshift({
    tipo: "compra",
    valor,
    milhasGanhas,
    data: new Date().toISOString(),
  });

  salvarCarteiras(carteiras);

  res.json({
    message: "Pagamento efetuado!",
    saldo: carteira.saldo,
    milhas: carteira.milhas,
  });
});


 // POST /carteira/milhas

router.post("/milhas", verificaToken, (req, res) => {
  const { milhas } = req.body;

  if (!milhas || milhas < 1)
    return res.status(400).json({ error: "Milhas inválidas" });

  const carteiras = lerCarteiras();
  const carteira = carteiras.find((c) => c.userId === req.user.id);

  carteira.milhas += milhas;

  carteira.transacoes.push({
    tipo: "milhas extras",
    milhas,
    data: new Date().toISOString(),
  });

  salvarCarteiras(carteiras);

  res.json({
    message: "Milhas adicionadas!",
    milhas: carteira.milhas,
  });
});

module.exports = router;
