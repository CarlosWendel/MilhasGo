const express = require("express");
const fs = require("fs");
const path = require("path");
const { verificaToken } = require("./auth");

const router = express.Router();
const historicoFile = path.join(__dirname, "../users/historicoDB.json");
const carteiraFile = path.join(__dirname, "../users/carteiraDB.json");

// Ler histórico
function lerHistorico() {
    try {
        const data = fs.readFileSync(historicoFile, "utf8");
        return data.trim() ? JSON.parse(data) : [];
    } catch (err) {
        console.error("Erro ao ler histórico:", err);
        return [];
    }
}

// Ler carteira
function lerCarteira() {
    try {
        const data = fs.readFileSync(carteiraFile, "utf8");
        return data.trim() ? JSON.parse(data) : [];
    } catch (err) {
        console.error("Erro ao ler carteira:", err);
        return [];
    }
}

// Dashboard do usuário
router.get("/dashboard", verificaToken, (req, res) => {
    const historico = lerHistorico();
    const carteira = lerCarteira();
    const userId = req.user.id;

    const meusPedidos = historico.filter(h => h.userId === userId);
    const minhaCarteira = carteira.find(c => c.userId === userId);

    // SOMA TOTAL EM DINHEIRO
    const totalDinheiro = meusPedidos.reduce((acc, pedido) =>
        acc + pedido.itens.reduce((sum, item) =>
            sum + Number(item.pagoDinheiro || 0), 0)
        , 0);

    // SOMA TOTAL EM MILHAS GASTAS
    const totalMilhas = meusPedidos.reduce((acc, pedido) =>
        acc + pedido.itens.reduce((sum, item) =>
            sum + Number(item.pagoMilhas || 0), 0)
        , 0);

    
    // TOTAL DE MILHAS GANHAS NA VIDA (sem descontar gastos)
    const milhasAcumuladas = meusPedidos.reduce((acc, pedido) => {
        return acc + pedido.itens.reduce((sum, item) => {
            return sum + Number(item.milhasGanhas || 0);
        }, 0);
    }, 0);


    res.json({
        totalPedidos: meusPedidos.length,
        totalDinheiro,
        totalMilhas,
        milhasAcumuladas,
        pedidos: meusPedidos.sort((a, b) => new Date(b.data) - new Date(a.data))
    });
});

module.exports = router;
