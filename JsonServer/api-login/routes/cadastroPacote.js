const express = require("express");
const fs = require("fs");
const path = require("path");
const { verificaToken, verificarRole } = require("../routes/auth");
const upload = require("./upload");

const router = express.Router();
const pacotesFile = path.join(__dirname, "../users/pacoteDB.json");

// Função para ler JSON
function lerPacotes() {
  try {
    const data = fs.readFileSync(pacotesFile, "utf8");
    return data.trim() ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Erro ao ler pacotes:", error);
    return [];
  }
}

// Função para salvar JSON
function salvarPacotes(pacotes) {
  try {
    fs.writeFileSync(pacotesFile, JSON.stringify(pacotes, null, 2));
    return true;
  } catch (error) {
    console.error("Erro ao salvar pacotes:", error);
    return false;
  }
}

// LISTAR PACOTES ATIVOS
router.get("/", (req, res) => {
  const pacotes = lerPacotes();
  const API = "http://192.168.1.8:3001";

  const pacotesComUrl = pacotes
    .filter(p => p.status === "ativo")
    .map(p => ({
      ...p,
      imagemUrl: p.imagem ? `${API}${p.imagem}` : null
    }));

  res.json(pacotesComUrl);
});

// CRIAR PACOTE (ADMIN) - CORRIGIDO
router.post("/", 
  verificaToken, 
  verificarRole("admin"),
  upload.single("imagem"),
  (req, res) => {
    
    console.log("📥 RECEBENDO PACOTE...");
    console.log("🟩 FILE:", req.file);
    console.log("🟦 BODY:", req.body);

    // Validação dos campos obrigatórios
    const { titulo, destino, preco } = req.body;
    if (!titulo || !destino || !preco) {
      return res.status(400).json({ error: "Título, destino e preço são obrigatórios" });
    }

    const pacotes = lerPacotes();

    const novoPacote = {
      id: String(Date.now()),
      titulo,
      destino,
      preco: parseFloat(preco),
      descricao: req.body.descricao || "",
      milhasNecessarias: req.body.milhasNecessarias ? parseInt(req.body.milhasNecessarias) : 0,
      dataIda: req.body.dataIda || "",
      dataVolta: req.body.dataVolta || "",
      categoria: req.body.categoria || "",
      vagas: req.body.vagas ? parseInt(req.body.vagas) : 0,
      imagem: req.file ? `/uploads/pacotes/${req.file.filename}` : null,
      status: "ativo",
      dataCriacao: new Date().toISOString()
    };

    pacotes.push(novoPacote);
    const salvou = salvarPacotes(pacotes);

    if (!salvou) {
      return res.status(500).json({ error: "Erro ao salvar pacote" });
    }

    res.json({
      message: "Pacote criado com sucesso!",
      pacote: novoPacote
    });
  }
);

// ATUALIZAR PACOTE (ADMIN) - CORRIGIDO
router.put("/:id",
  verificaToken,
  verificarRole("admin"),
  upload.single("imagem"),
  (req, res) => {
    
    console.log("📥 ATUALIZANDO PACOTE...");
    console.log("🟩 FILE:", req.file);
    console.log("🟦 BODY:", req.body);

    const pacotes = lerPacotes();
    const index = pacotes.findIndex(p => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: "Pacote não encontrado" });
    }

    const pacoteAtual = pacotes[index];

    // Determina a imagem (nova ou mantém a antiga)
    let imagemNova = pacoteAtual.imagem;
    if (req.file) {
      imagemNova = `/uploads/pacotes/${req.file.filename}`;
    }

    // Atualiza apenas os campos fornecidos
    pacotes[index] = {
      ...pacoteAtual,
      ...req.body,
      imagem: imagemNova,
      dataAtualizacao: new Date().toISOString()
    };

    const salvou = salvarPacotes(pacotes);

    if (!salvou) {
      return res.status(500).json({ error: "Erro ao atualizar pacote" });
    }

    res.json({
      message: "Pacote atualizado com sucesso!",
      pacote: pacotes[index]
    });
  }
);

// ARQUIVAR PACOTE (SOFT DELETE)
router.delete("/:id", verificaToken, verificarRole("admin"), (req, res) => {
  const pacotes = lerPacotes();
  const index = pacotes.findIndex(p => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Pacote não encontrado" });
  }

  pacotes[index].status = "inativo";
  pacotes[index].dataInativacao = new Date().toISOString();

  const salvou = salvarPacotes(pacotes);

  if (!salvou) {
    return res.status(500).json({ error: "Erro ao arquivar pacote" });
  }

  res.json({
    message: "Pacote arquivado com sucesso!",
    pacote: pacotes[index]
  });
});

module.exports = router;