const express = require("express");
const fs = require("fs");
const path = require("path");
const { verificaToken } = require("../routes/auth");

const router = express.Router();

const pacotesFile = path.join(__dirname, "../users/pacoteDB.json");
const usuariosFile = path.join(__dirname, "../users/usersDB.json");
const carrinhoFile = path.join(__dirname, "../users/carrinhoDB.json");
const historicoFile = path.join(__dirname, "../users/historicoDB.json");

// Função para carregar arquivo
const loadFile = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.log(`Erro ao carregar arquivo ${file}:`, error);
    return [];
  }
};

// Função para salvar arquivo
const saveFile = (file, data) => {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.log(`Erro ao salvar arquivo ${file}:`, error);
    return false;
  }
};

router.post("/", verificaToken, (req, res) => {
  const { pacoteId, usarMilhas = 0, usarDinheiro = 0 } = req.body;
  const userId = req.user.id;


  try {
    const pacotes = loadFile(pacotesFile);
    const users = loadFile(usuariosFile);
    const carrinho = loadFile(carrinhoFile);

    let pacote = pacotes.find((p) => String(p.id) === String(pacoteId));
    
    if (!pacote && String(pacoteId).startsWith("externo_")) {
      pacote = req.body.pacote; 
    }

    if (!pacote) {
      return res.status(404).json({ error: "Pacote não encontrado" });
    }

    const itemExistente = carrinho.find(
      (i) =>
        String(i.userId) === String(userId) &&
        String(i.pacoteId) === String(pacoteId)
    );

    if (itemExistente) {
      itemExistente.quantidade = (itemExistente.quantidade || 1) + 1;

      if (saveFile(carrinhoFile, carrinho)) {
        return res.json({
          message: "Quantidade do item aumentada!",
          item: itemExistente,
        });
      } else {
        return res.status(500).json({ error: "Erro ao salvar carrinho" });
      }
    }

    // SE NÃO EXISTE, ADICIONA NOVO ITEM
    const novoItem = {
      id: Date.now().toString(),
      userId,
      pacoteId,
      titulo: pacote.titulo,
      destino: pacote.destino,
      preco: pacote.preco,
      milhasNecessarias: pacote.milhasNecessarias,
      precoTotal: pacote.preco,
      pagoMilhas: usarMilhas,
      pagoDinheiro: usarDinheiro,
      quantidade: 1,
      data: new Date().toISOString(),
    };

    carrinho.push(novoItem);

    if (saveFile(carrinhoFile, carrinho)) {
      res.json({
        message: "Pacote adicionado ao carrinho com sucesso!",
        compra: novoItem,
      });
    } else {
      res.status(500).json({ error: "Erro ao salvar carrinho" });
    }
  } catch (error) {
    console.error("Erro em POST /carrinho:", error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.get("/", verificaToken, (req, res) => {
  const userId = req.user.id;

  try {
    const carrinho = loadFile(carrinhoFile);
    const itensUsuario = carrinho.filter(
      (item) => String(item.userId) === String(userId)
    );

    res.json(itensUsuario);
  } catch (error) {
    console.error("Erro em GET /carrinho:", error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});

router.delete("/", verificaToken, (req, res) => {
  const userId = req.user.id;

  try {
    const carrinho = loadFile(carrinhoFile);

    const novoCarrinho = carrinho.filter(
      (item) => String(item.userId) !== String(userId)
    );

    if (saveFile(carrinhoFile, novoCarrinho)) {
      res.json({
        message: "Carrinho limpo com sucesso!",
      });
    } else {
      res.status(500).json({ error: "Erro ao salvar carrinho" });
    }
  } catch (error) {
    console.error("Erro em DELETE /carrinho:", error);
    res.status(500).json({ error: "Erro interno do servidor" });
  }
});


//    FINALIZAR COMPRA
router.post("/finalizar", verificaToken, (req, res) => {
  const { itens, pagarDinheiro, pagarMilhas } = req.body;
  const userId = req.user.id;

  console.log(`Finalizando compra para usuário: ${userId}`);

  try {
    const users = loadFile(usuariosFile);
    const carrinho = loadFile(carrinhoFile);
    const historico = loadFile(historicoFile);

    const carteiraPath = path.join(__dirname, "../users/carteiraDB.json");
    const carteiras = loadFile(carteiraPath);

    const carteira = carteiras.find((c) => String(c.userId) === String(userId));
    const usuario = users.find((u) => String(u.id) === String(userId));

    if (!usuario) return res.status(404).json({ error: "Usuário não encontrado" });
    if (!carteira) return res.status(404).json({ error: "Carteira não encontrada" });

    // DESCONTAR SALDO E MILHAS
    carteira.saldo -= Number(pagarDinheiro);
    carteira.milhas -= Number(pagarMilhas);

    // REGISTRAR NO EXTRATO
    carteira.transacoes.unshift({
      tipo: "compra",
      valor: pagarDinheiro,
      milhasGastas: pagarMilhas,
      data: new Date().toISOString(),
    });

    saveFile(carteiraPath, carteiras);

   
    // PROCESSAR ITENS
   const qtdItens = itens.length;


const valorUnitarioDinheiro = pagarDinheiro / qtdItens;
const valorUnitarioMilhas = pagarMilhas / qtdItens;

const itensProcessados = itens.map(item => {
  const milhasGanhas = Math.floor(valorUnitarioDinheiro / 5);

  return {
    ...item,
    pagoDinheiro: valorUnitarioDinheiro,
    pagoMilhas: valorUnitarioMilhas,
    milhasGanhas
  };
});

    // SALVAR HISTÓRICO COMPLETO
    const compra = {
      id: Date.now().toString(),
      userId,
      itens: itensProcessados,
      totalDinheiro: Number(pagarDinheiro),
      totalMilhas: Number(pagarMilhas),
      data: new Date().toISOString(),
    };

    historico.push(compra);
    saveFile(historicoFile, historico);

    // LIMPAR CARRINHO
    const novoCarrinho = carrinho.filter(
      (item) => String(item.userId) !== String(userId)
    );
    saveFile(carrinhoFile, novoCarrinho);

    res.json({
      message: "Compra finalizada com sucesso!",
      compraId: compra.id,
    });
  } catch (error) {
    console.error("Erro em POST /carrinho/finalizar:", error);
    res.status(500).json({ error: "Erro interno ao finalizar compra" });
  }
});

// LISTAR HISTÓRICO
router.get("/historico", verificaToken, (req, res) => {
  try {
    const userId = req.user.id;
    const historico = loadFile(historicoFile);

    const itensUsuario = historico.filter(
      (h) => String(h.userId) === String(userId)
    );

    return res.json(itensUsuario);
  } catch (error) {
    console.error("Erro em GET /carrinho/historico:", error);
    return res.status(500).json({ error: "Erro interno ao listar histórico" });
  }
});

module.exports = router;
