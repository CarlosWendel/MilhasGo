require("dotenv").config();
const express = require("express");
const axios = require("axios");

const router = express.Router();

// Função para transformar voo da aviation em pacote
function transformarVooEmPacote(f) {
  const precoBase = Math.floor(Math.random() * 2000) + 800;
  const milhas = Math.floor(precoBase / 10);

  const dataIda = f.departure?.scheduled?.slice(0, 10) || "2025-12-10";

  // calcular data de volta (3 a 10 dias depois)
  const d = new Date(dataIda);
  d.setDate(d.getDate() + (Math.floor(Math.random() * 7) + 3));
  const dataVolta = d.toISOString().slice(0, 10);

  return {
    id: `externo_${f.flight?.number}_${f.flight_date}_${f.departure?.iata}_${f.arrival?.iata}`,
    titulo: `${f.airline?.name || "Companhia"} - ${f.flight?.iata}`,
    destino: f.arrival?.airport || f.arrival?.iata || "Desconhecido",
    preco: precoBase,
    milhasNecessarias: milhas,
    dataIda,
    dataVolta,
    imagem: "https://picsum.photos/400/200?random=" + Math.random(),
  };
}

// Rota para buscar voos
router.get("/voos", async (req, res) => {
  const { origem, destino } = req.query;

  try {
    const response = await axios.get("http://api.aviationstack.com/v1/flights", {
      params: {
        access_key: process.env.AVIATIONSTACK_API_KEY,
        dep_iata: origem,
        arr_iata: destino,
        limit: 10
      }
    });

    const pacotes = response.data.data.map(transformarVooEmPacote);
    res.json(pacotes);

  } catch (err) {
    console.error("ERRO AVIATION:", err.message);
    res.status(500).json({ error: "Erro ao buscar voos externos." });
  }
});

module.exports = router;
