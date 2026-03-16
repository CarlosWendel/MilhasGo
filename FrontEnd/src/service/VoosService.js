import axios from "axios";

const API = "http://98.94.182.89:8080";

export async function buscarVoos(origem, destino, data) {
  try {
    const response = await axios.get(`${API}/aviation/voos`, {
      params: { origem, destino, data },
    });
    return response.data;
  } catch (e) {
    
    console.error("Erro ao buscar voos externos:", {
      status: e.response?.status,
      data: e.response?.data,
      message: e.message,
    });

    
    throw new Error("Não foi possível buscar voos externos no momento.");
  }
}
